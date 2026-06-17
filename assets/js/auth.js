/* ============================================================
   AUTH.JS — Login, Logout, Session Management
   CRM Application | All-in-One
   ============================================================ */

const Auth = {
  SESSION_KEY: 'crm_session',
  TIMEOUT_MS: 8 * 60 * 60 * 1000, // 8 hours
  _activityTimer: null,

  /** Attempt login with email and password */
  login(email, password) {
    if (!email || !password) {
      return { success: false, message: 'Email and password are required.' };
    }

    const users = DB.get('users');
    const user = users.find(u => u.email.toLowerCase().trim() === email.toLowerCase().trim());

    if (!user) {
      return { success: false, message: 'Invalid email or password.' };
    }

    if (user.password !== password) {
      return { success: false, message: 'Invalid email or password.' };
    }

    if (user.status === 'inactive' || user.status === 'deleted') {
      return { success: false, message: 'Your account has been deactivated. Contact your administrator.' };
    }

    // --- Multi-tenant: Check company status ---
    if (user.companyId) {
      const getFn  = (typeof DB._getAll !== 'undefined' ? DB._getAll : DB.get).bind(DB);
      const company = (getFn || DB.get)('companies')?.find?.(c => c.id === user.companyId);
      if (company) {
        if (company.status === 'suspended') {
          return { success: false, message: `Account suspended: ${company.suspendReason || 'Contact support.'}` };
        }
        if (company.status === 'deleted') {
          return { success: false, message: 'Company account not found.' };
        }
        if (company.status === 'expired') {
          return { success: false, message: 'Subscription expired. Please contact your administrator to renew.' };
        }
      }
    }

    // Build session object
    const session = {
      userId:     user.id,
      name:       user.name,
      email:      user.email,
      role:       user.role,
      roleId:     user.roleId || user.role,
      avatar:     user.avatar || null,
      department: user.department || '',
      companyId:  user.companyId  || null,
      branchId:   user.branchId   || null,
      loginAt:    new Date().toISOString(),
      lastActivity: new Date().toISOString()
    };

    localStorage.setItem(Auth.SESSION_KEY, JSON.stringify(session));

    // Update user record
    DB.update('users', user.id, {
      lastLogin:   new Date().toISOString(),
      loginStatus: 'online'
    });

    // Write login to activity_log
    DB.create('activity_log', {
      module:      'auth',
      recordId:    user.id,
      recordSeqId: user.email,
      action:      'login',
      note:        `${user.name} logged in`,
      userId:      user.id,
      userName:    user.name,
      companyId:   user.companyId || null
    });

    // Write to login_history (for HR Login History tab)
    DB.create('login_history', {
      userId:    user.id,
      userName:  user.name,
      email:     user.email,
      role:      user.role,
      loginTime: new Date().toISOString(),
      logoutTime: null,
      ip:        '127.0.0.1',
      device:    navigator.userAgent.substring(0, 80),
      companyId: user.companyId || null
    });

    return { success: true, message: 'Login successful!', user: session };
  },


  /** Logout the current user */
  logout(redirect = true) {
    const session = Auth.getSession();

    if (session) {
      // Update user to offline
      DB.update('users', session.userId, { loginStatus: 'offline' });

      // Write logout to activity_log
      DB.create('activity_log', {
        module:      'auth',
        recordId:    session.userId,
        recordSeqId: session.email,
        action:      'logout',
        note:        `${session.name} logged out`,
        userId:      session.userId,
        userName:    session.name
      });

      // Update login_history with logout time
      const history = DB.get('login_history');
      const lastEntry = [...history]
        .reverse()
        .find(h => h.userId === session.userId && !h.logoutTime);
      if (lastEntry) {
        DB.update('login_history', lastEntry.id, { logoutTime: new Date().toISOString() });
      }
    }

    localStorage.removeItem(Auth.SESSION_KEY);
    if (Auth._activityTimer) {
      clearInterval(Auth._activityTimer);
      Auth._activityTimer = null;
    }

    if (redirect) {
      const currentPath = window.location.pathname;
      if (currentPath.includes('/modules/')) {
        window.location.href = '../index.html';
      } else {
        window.location.href = 'index.html';
      }
    }
  },

  /** Get the current user session */
  getSession() {
    try {
      const data = localStorage.getItem(Auth.SESSION_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  /** Check if user is authenticated (with timeout check) */
  isAuthenticated() {
    const session = Auth.getSession();
    if (!session) return false;

    const lastActivity = new Date(session.lastActivity).getTime();
    if (Date.now() - lastActivity > Auth.TIMEOUT_MS) {
      Auth.logout(false);
      return false;
    }
    return true;
  },

  /**
   * Auth guard — call on every protected page
   * Returns true if authenticated, false + redirects otherwise
   */
  guard() {
    if (!Auth.isAuthenticated()) {
      const currentPath = window.location.pathname;
      if (currentPath.includes('/modules/')) {
        window.location.href = '../index.html';
      } else {
        window.location.href = 'index.html';
      }
      return false;
    }

    // Verify user still exists and is active in DB
    const session = Auth.getSession();
    const user = DB.find('users', session.userId);
    if (!user || user.status === 'inactive' || user.status === 'deleted') {
      Auth.logout(true);
      return false;
    }

    Auth.trackActivity();
    return true;
  },

  /** Update lastActivity timestamp in session */
  updateActivity() {
    const session = Auth.getSession();
    if (session) {
      session.lastActivity = new Date().toISOString();
      localStorage.setItem(Auth.SESSION_KEY, JSON.stringify(session));
    }
  },

  /** Track user interaction to reset inactivity timeout */
  trackActivity() {
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    const updateFn = debounce(() => Auth.updateActivity(), 30000);
    events.forEach(e => document.addEventListener(e, updateFn, { passive: true }));

    if (!Auth._activityTimer) {
      Auth._activityTimer = setInterval(() => {
        if (!Auth.isAuthenticated()) Auth.logout(true);
      }, 5 * 60 * 1000);
    }
  },

  /** Get current user's full details from users store */
  getCurrentUser() {
    const session = Auth.getSession();
    if (!session) return null;
    return DB.find('users', session.userId) || null;
  },

  /** Change password for current user */
  changePassword(currentPassword, newPassword) {
    const session = Auth.getSession();
    if (!session) return { success: false, message: 'Not authenticated.' };

    const user = DB.find('users', session.userId);
    if (!user) return { success: false, message: 'User not found.' };

    if (user.password !== currentPassword) {
      return { success: false, message: 'Current password is incorrect.' };
    }

    if (!newPassword || newPassword.length < 6) {
      return { success: false, message: 'New password must be at least 6 characters.' };
    }
    if (!/[A-Z]/.test(newPassword)) {
      return { success: false, message: 'Password must contain at least one uppercase letter.' };
    }
    if (!/[0-9]/.test(newPassword)) {
      return { success: false, message: 'Password must contain at least one number.' };
    }

    DB.update('users', session.userId, { password: newPassword });

    ActivityLog.log({
      module: 'auth',
      recordId: session.userId,
      recordSeqId: session.email,
      action: 'update',
      field: 'password',
      note: 'Password changed'
    });

    return { success: true, message: 'Password changed successfully!' };
  },

  getUserName()  { const s = Auth.getSession(); return s ? s.name  : 'Guest'; },
  getUserRole()  { const s = Auth.getSession(); return s ? s.role  : ''; },
  getUserEmail() { const s = Auth.getSession(); return s ? s.email : ''; }
};
