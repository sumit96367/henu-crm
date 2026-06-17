/* ============================================================
   SUBSCRIPTION SERVICE — Plan Management, Limits, Enforcement
   Multi-Tenant CRM | God-Mode Layer
   ============================================================ */

/**
 * SubscriptionService — manages subscription plans, assignment,
 * renewal, feature-gate enforcement, and expiry tracking.
 */
const SubscriptionService = {

  /**
   * Seed the three default subscription plans on first run.
   * Uses DB._originalCreate to bypass tenant injection.
   */
  seedPlans() {
    const existing = DB._getAll ? DB._getAll('subscription_plans') : DB.get('subscription_plans');
    if (existing.length > 0) return;

    const plans = [
      {
        name: 'Basic', key: 'basic', price: 999, annualPrice: 9999,
        durationDays: 30, color: '#6B7280',
        features: {
          maxUsers: 5, maxBranches: 1, maxLeads: 500, maxTickets: 200,
          modules: {
            leads: true,  tickets: true,  tasks: true,  sales: false,
            quotation: false, sale_order: false, hr: false,
            billing: false, master: true, developers: false, general: true, users: true
          }
        }
      },
      {
        name: 'Pro', key: 'pro', price: 2499, annualPrice: 24999,
        durationDays: 30, color: '#3B82F6',
        features: {
          maxUsers: 25, maxBranches: 5, maxLeads: 5000, maxTickets: 2000,
          modules: {
            leads: true,  tickets: true,  tasks: true,  sales: true,
            quotation: true, sale_order: true, hr: false,
            billing: true, master: true, developers: true, general: true, users: true
          }
        }
      },
      {
        name: 'Enterprise', key: 'enterprise', price: 5999, annualPrice: 59999,
        durationDays: 30, color: '#8B5CF6',
        features: {
          maxUsers: 999, maxBranches: 999, maxLeads: 999999, maxTickets: 999999,
          modules: {
            leads: true,  tickets: true,  tasks: true,  sales: true,
            quotation: true, sale_order: true, hr: true,
            billing: true, master: true, developers: true, general: true, users: true
          }
        }
      }
    ];

    const createFn = DB._originalCreate || DB.create;
    plans.forEach(p => createFn('subscription_plans', p));
    console.log('%c✅ Subscription plans seeded (Basic, Pro, Enterprise)', 'color:#10B981;font-weight:bold;');
  },

  /** Get all plans */
  getAll() {
    const getFn = DB._getAll || DB.get;
    return getFn('subscription_plans').filter(p => p.isActive !== false);
  },

  /** Find a single plan by ID */
  find(planId) {
    const getFn = DB._getAll || DB.get;
    return getFn('subscription_plans').find(p => p.id === planId) || null;
  },

  /**
   * Assign a plan to a company.
   * @param {string} companyId
   * @param {string} planId
   * @param {number|null} durationDays - Override plan default duration
   */
  assignPlan(companyId, planId, durationDays = null) {
    const plan = SubscriptionService.find(planId);
    if (!plan) return { success: false, error: 'Plan not found' };

    const days      = durationDays || plan.durationDays;
    const startDate = new Date().toISOString().split('T')[0];
    const endDate   = SubscriptionService._addDays(days);

    DB.update('companies', companyId, {
      subscriptionPlanId:    planId,
      subscriptionStartDate: startDate,
      subscriptionEndDate:   endDate,
      status: 'active'
    });

    // History record using unpatched create
    const createFn = DB._originalCreate || DB.create;
    createFn('subscription_history', {
      companyId,
      planId,
      planName:     plan.name,
      startDate,
      endDate,
      durationDays: days,
      assignedBy:   SuperAuth.current()?.saId || 'system',
      action:       'PLAN_ASSIGNED',
      timestamp:    new Date().toISOString()
    });

    SuperAudit.log(
      'PLAN_ASSIGNED',
      `Plan "${plan.name}" assigned to company. Expires: ${endDate}`,
      companyId
    );

    return { success: true, startDate, endDate, planName: plan.name };
  },

  /**
   * Renew a company's subscription by adding more days.
   * Extends from current end date (not today) to preserve remaining days.
   */
  renew(companyId, additionalDays = null) {
    const getFn  = DB._getAll || DB.get;
    const company = getFn('companies').find(c => c.id === companyId);
    if (!company) return { success: false, error: 'Company not found' };

    const plan = SubscriptionService.find(company.subscriptionPlanId);
    const days = additionalDays || plan?.durationDays || 30;

    // Extend from whichever is later: current end date or today
    const currentEnd = new Date(company.subscriptionEndDate);
    const today      = new Date();
    const baseDate   = currentEnd > today ? currentEnd : today;
    baseDate.setDate(baseDate.getDate() + days);
    const newEndDate = baseDate.toISOString().split('T')[0];

    DB.update('companies', companyId, {
      subscriptionEndDate: newEndDate,
      status: 'active'
    });

    const createFn = DB._originalCreate || DB.create;
    createFn('subscription_history', {
      companyId,
      planId:         company.subscriptionPlanId,
      planName:       plan?.name || 'Unknown',
      action:         'RENEWED',
      additionalDays: days,
      newEndDate,
      assignedBy:     SuperAuth.current()?.saId || 'system',
      timestamp:      new Date().toISOString()
    });

    SuperAudit.log(
      'SUBSCRIPTION_RENEWED',
      `Subscription renewed for ${days} day(s). New expiry: ${newEndDate}`,
      companyId
    );

    return { success: true, newEndDate, days };
  },

  /**
   * Check if a company's subscription allows a specific module.
   * Also auto-expires companies that are past their end date.
   */
  canUseModule(companyId, moduleName) {
    if (!companyId) return true; // Super Admin bypass
    const getFn  = DB._getAll || DB.get;
    const company = getFn('companies').find(c => c.id === companyId);
    if (!company) return false;

    if (company.status === 'suspended' || company.status === 'deleted') return false;

    // Check expiry
    const today = new Date().toISOString().split('T')[0];
    if (company.subscriptionEndDate < today) {
      DB.update('companies', companyId, { status: 'expired' });
      return false;
    }

    const plan = SubscriptionService.find(company.subscriptionPlanId);
    if (!plan) return false;
    return plan.features?.modules?.[moduleName] === true;
  },

  /**
   * Check if a company has room for more of a resource (users, branches, etc.)
   */
  checkLimit(companyId, resource) {
    const getFn  = DB._getAll || DB.get;
    const company = getFn('companies').find(c => c.id === companyId);
    const plan    = SubscriptionService.find(company?.subscriptionPlanId);
    if (!plan) return { allowed: false, limit: 0, current: 0, remaining: 0 };

    const allRecords = getFn.bind ? getFn : DB.get; // use unfiltered getter

    const limitMap = {
      users:    {
        limit:   plan.features.maxUsers,
        current: (DB._getAll || DB.get)('users').filter(u => u.companyId === companyId && u.status !== 'deleted').length
      },
      branches: {
        limit:   plan.features.maxBranches,
        current: (DB._getAll || DB.get)('branches').filter(b => b.companyId === companyId && b.status !== 'deleted').length
      },
      leads:    {
        limit:   plan.features.maxLeads,
        current: (DB._getAll || DB.get)('leads').filter(l => l.companyId === companyId).length
      },
      tickets:  {
        limit:   plan.features.maxTickets,
        current: (DB._getAll || DB.get)('tickets').filter(t => t.companyId === companyId).length
      }
    };

    const { limit, current } = limitMap[resource] || { limit: 0, current: 0 };
    return { allowed: current < limit, limit, current, remaining: limit - current };
  },

  /**
   * Check all active companies for expiry and generate notifications.
   * Should be called on Super Admin dashboard load.
   */
  checkAllExpiries() {
    const today     = new Date().toISOString().split('T')[0];
    const getFn     = DB._getAll || DB.get;
    const companies = getFn('companies').filter(c => c.status === 'active' || c.status === 'trial');

    companies.forEach(company => {
      const daysLeft = SubscriptionService._daysUntil(company.subscriptionEndDate);

      if (daysLeft <= 0) {
        DB.update('companies', company.id, { status: 'expired' });
        SuperAudit.log(
          'SUBSCRIPTION_EXPIRED',
          `Subscription expired for "${company.name}"`,
          company.id
        );
      } else if (daysLeft <= 7) {
        // Check if we already created a warning today (avoid duplicates)
        const existingWarning = getFn('sa_notifications').find(
          n => n.companyId === company.id &&
               n.type === 'expiry_warning' &&
               n.createdAt?.startsWith(today)
        );
        if (!existingWarning) {
          const createFn = DB._originalCreate || DB.create;
          createFn('sa_notifications', {
            type:        'expiry_warning',
            companyId:   company.id,
            companyName: company.name,
            message:     `Subscription expiring in ${daysLeft} day(s)`,
            daysLeft,
            read:        false
          });
        }
      }
    });
  },

  /** Get full subscription history for a company */
  getHistory(companyId) {
    const getFn = DB._getAll || DB.get;
    return getFn('subscription_history')
      .filter(h => h.companyId === companyId)
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  },

  /**
   * Module enforcement for regular CRM pages.
   * Called on every company user page load. Blocks access if module not in plan.
   */
  enforceForCurrentUser() {
    // Super Admin always bypasses
    if (SuperAuth.isSuperAdmin()) return;

    const session = (typeof Auth !== 'undefined') ? Auth.getSession() : null;
    if (!session?.companyId) return;

    // Check account status first
    const getFn  = DB._getAll || DB.get;
    const company = getFn('companies').find(c => c.id === session.companyId);
    if (!company) return;

    if (company.status === 'suspended') {
      SubscriptionService._showBlock(
        '⛔ Account Suspended',
        company.suspendReason || 'Your account has been suspended.',
        'Please contact your administrator or support.'
      );
      return;
    }

    if (company.status === 'expired') {
      SubscriptionService._showBlock(
        '⏰ Subscription Expired',
        `Your subscription expired on ${company.subscriptionEndDate}.`,
        'Please contact your administrator to renew.'
      );
      return;
    }

    // Module-level gate
    const page = window.location.pathname;
    const moduleMap = {
      'sales':        '/modules/sales',
      'quotation':    '/modules/quotation',
      'sale-order':   '/modules/sale-order',
      'hr':           '/modules/hr',
      'billing':      '/modules/billing',
      'developers':   '/modules/developers'
    };

    Object.entries(moduleMap).forEach(([module, path]) => {
      if (page.includes(path) && !SubscriptionService.canUseModule(session.companyId, module)) {
        SubscriptionService._showBlock(
          `🔒 Module Not Available`,
          `The <strong>${module}</strong> module is not included in your current plan.`,
          'Please contact your administrator to upgrade your subscription.'
        );
      }
    });
  },

  /** Render an access block page */
  _showBlock(title, message, sub) {
    document.body.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;
                  justify-content:center;height:100vh;font-family:'DM Sans',sans-serif;
                  background:#0A0F1E;color:#F9FAFB;text-align:center;padding:24px;">
        <div style="font-size:48px;margin-bottom:16px;">${title.split(' ')[0]}</div>
        <h2 style="font-size:24px;font-weight:700;margin-bottom:8px;">${title.substring(title.indexOf(' ') + 1)}</h2>
        <p style="color:#9CA3AF;max-width:400px;margin-bottom:6px;">${message}</p>
        <p style="color:#6B7280;font-size:14px;margin-bottom:24px;">${sub}</p>
        <a href="../quick-links.html"
           style="padding:10px 28px;background:linear-gradient(135deg,#6366F1,#8B5CF6);
                  color:#fff;border-radius:8px;text-decoration:none;font-weight:600;">
          Go to Dashboard
        </a>
      </div>`;
  },

  /** Helper: add N days to today's date, return YYYY-MM-DD */
  _addDays(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().split('T')[0];
  },

  /** Helper: count days until a date string (negative = expired) */
  _daysUntil(dateStr) {
    if (!dateStr) return -999;
    return Math.ceil((new Date(dateStr) - new Date()) / 86400000);
  }
};
