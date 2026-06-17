/* ============================================================
   SUPERAUTH.JS — Super Admin Authentication & Audit Engine
   Multi-Tenant CRM | God-Mode Layer
   ============================================================ */

/**
 * SuperAuth — Handles Super Admin login, session, guard, logout.
 * Uses a completely separate localStorage key from regular CRM auth.
 * SA session key: 'crm_sa_session'
 * SA users key:   'crm_super_admins'
 */
const SuperAuth = {
  SA_SESSION_KEY: 'crm_sa_session',
  SA_USERS_KEY:   'crm_super_admins',
  TIMEOUT_MS:     12 * 60 * 60 * 1000, // 12 hours

  /**
   * Attempt Super Admin login.
   * Uses plain-text password matching (consistent with existing CRM Auth.login).
   */
  login(email, password) {
    if (!email || !password) {
      return { success: false, error: 'Email and password are required.' };
    }

    const admins = DB.get(SuperAuth.SA_USERS_KEY);
    const admin  = admins.find(
      a => a.email.toLowerCase().trim() === email.toLowerCase().trim() && a.status === 'active'
    );

    if (!admin) {
      return { success: false, error: 'Super Admin account not found or inactive.' };
    }

    // Plain-text password comparison (consistent with existing CRM auth pattern)
    if (admin.password !== password) {
      return { success: false, error: 'Invalid password.' };
    }

    const session = {
      saId:         admin.id,
      name:         admin.name,
      email:        admin.email,
      role:         'super_admin',
      loginTime:    new Date().toISOString(),
      lastActivity: new Date().toISOString(),
      impersonating: null
    };

    localStorage.setItem(SuperAuth.SA_SESSION_KEY, JSON.stringify(session));

    // Audit: log the login event using raw DB to bypass tenant patches
    DB.create(SuperAuth.SA_USERS_KEY.replace('super_admins', 'sa_audit_log') === 'crm_sa_audit_log'
      ? 'sa_audit_log' : 'sa_audit_log', {
      action:          'SA_LOGIN',
      saId:            admin.id,
      performedByName: admin.name,
      details:         `Super Admin "${admin.name}" logged in`,
      companyId:       null,
      impersonating:   null,
      userAgent:       navigator.userAgent,
      timestamp:       new Date().toISOString()
    });

    return { success: true, session };
  },

  /** Logout Super Admin and clear session */
  logout() {
    const session = SuperAuth.current();
    if (session) {
      DB.create('sa_audit_log', {
        action:          'SA_LOGOUT',
        saId:            session.saId,
        performedByName: session.name,
        details:         `Super Admin "${session.name}" logged out`,
        companyId:       null,
        impersonating:   session.impersonating,
        userAgent:       navigator.userAgent,
        timestamp:       new Date().toISOString()
      });
    }
    localStorage.removeItem(SuperAuth.SA_SESSION_KEY);
    window.location.href = SuperAuth._loginPath();
  },

  /** Get current Super Admin session object */
  current() {
    try {
      const data = localStorage.getItem(SuperAuth.SA_SESSION_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  /**
   * Auth guard — call at the top of every Super Admin page.
   * Returns true if authenticated, redirects and returns false otherwise.
   */
  guard() {
    const session = SuperAuth.current();
    if (!session) {
      window.location.href = SuperAuth._loginPath();
      return false;
    }

    // Session timeout check
    const elapsed = Date.now() - new Date(session.lastActivity).getTime();
    if (elapsed > SuperAuth.TIMEOUT_MS) {
      SuperAuth.logout();
      return false;
    }

    // Refresh lastActivity
    session.lastActivity = new Date().toISOString();
    localStorage.setItem(SuperAuth.SA_SESSION_KEY, JSON.stringify(session));
    return true;
  },

  /** Returns true if there is an active Super Admin session */
  isSuperAdmin() {
    return SuperAuth.current()?.role === 'super_admin';
  },

  /** Update session after impersonation context change */
  updateSession(changes) {
    const session = SuperAuth.current();
    if (!session) return;
    Object.assign(session, changes);
    session.lastActivity = new Date().toISOString();
    localStorage.setItem(SuperAuth.SA_SESSION_KEY, JSON.stringify(session));
  },

  /**
   * Seed the default Super Admin account on first run.
   * Credentials: superadmin@crm.com / SuperAdmin@123
   */
  seedDefaultSuperAdmin() {
    const existing = DB.get(SuperAuth.SA_USERS_KEY);
    if (existing.length > 0) return;

    DB.create(SuperAuth.SA_USERS_KEY, {
      name:     'Super Admin',
      email:    'superadmin@crm.com',
      password: 'SuperAdmin@123',   // plain-text, consistent with existing CRM
      status:   'active',
      avatar:   '',
      createdAt: new Date().toISOString()
    });
    console.log('%c✅ Default Super Admin seeded: superadmin@crm.com / SuperAdmin@123', 'color:#6366F1;font-weight:bold;');
  },

  /** Determine the correct path to the SA login page based on current location */
  _loginPath() {
    // Works whether served from /super-admin/ sub-folder or root
    const p = window.location.pathname;
    if (p.includes('/super-admin/')) return 'index.html';
    return 'super-admin/index.html';
  }
};

/* ============================================================
   SUPERAUDIT — Global audit log helper for Super Admin actions
   ============================================================ */
const SuperAudit = {
  /**
   * Write an entry to the Super Admin audit log.
   * @param {string} action     - e.g. 'COMPANY_CREATED'
   * @param {string} details    - Human-readable description
   * @param {string|null} companyId - Affected company ID (null = global)
   */
  log(action, details, companyId = null) {
    try {
      const saSession      = SuperAuth.current();
      const companySession = Auth ? Auth.getSession() : null;

      DB.create('sa_audit_log', {
        action,
        details,
        companyId,
        performedBy:     saSession?.saId || companySession?.userId || 'system',
        performedByName: saSession?.name || companySession?.name   || 'System',
        performerRole:   saSession ? 'super_admin' : 'company_user',
        impersonating:   saSession?.impersonating || null,
        userAgent:       navigator.userAgent,
        timestamp:       new Date().toISOString()
      });
    } catch (e) {
      // Never let audit logging break the main flow
      console.warn('SuperAudit.log error:', e);
    }
  },

  /**
   * Retrieve audit log entries with optional filters.
   * @param {Object} filters - { companyId, action, from (YYYY-MM-DD), to (YYYY-MM-DD) }
   */
  getAll(filters = {}) {
    let logs = DB.get('sa_audit_log');

    if (filters.companyId) {
      logs = logs.filter(l => l.companyId === filters.companyId);
    }
    if (filters.action) {
      logs = logs.filter(l => l.action === filters.action);
    }
    if (filters.from) {
      logs = logs.filter(l => l.timestamp >= filters.from);
    }
    if (filters.to) {
      logs = logs.filter(l => l.timestamp <= filters.to + 'T23:59:59');
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      logs = logs.filter(l =>
        (l.details || '').toLowerCase().includes(q) ||
        (l.performedByName || '').toLowerCase().includes(q) ||
        (l.action || '').toLowerCase().includes(q)
      );
    }

    return logs.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }
};
