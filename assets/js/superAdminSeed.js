/* ============================================================
   SUPER-ADMIN-SEED.JS — Bootstrap multi-tenant demo data
   Multi-Tenant CRM | God-Mode Layer
   ============================================================ */

/**
 * SuperAdminSeed — seeds the Super Admin account, subscription plans,
 * and patches the existing CRM demo data with a default company.
 *
 * Run once on Super Admin login page load to ensure the system is ready.
 * Idempotent — safe to call multiple times.
 */
const SuperAdminSeed = {

  SA_SEED_KEY: 'crm_sa_seeded_v1',

  /**
   * Full bootstrap: call this from super-admin/index.html
   */
  run() {
    // Idempotency check
    if (localStorage.getItem(SuperAdminSeed.SA_SEED_KEY)) {
      console.log('ℹ️ SA seed already applied.');
      return;
    }

    console.log('%c🌱 Seeding Super Admin system...', 'color:#6366F1;font-weight:bold;');

    // 1. Seed super admin account
    SuperAuth.seedDefaultSuperAdmin();

    // 2. Seed subscription plans
    SubscriptionService.seedPlans();

    // 3. Create default demo company for existing CRM seed data
    SuperAdminSeed._seedDemoCompany();

    // 4. Patch existing users with the demo company ID
    SuperAdminSeed._patchExistingUsers();

    localStorage.setItem(SuperAdminSeed.SA_SEED_KEY, '1');
    console.log('%c✅ SA seed complete!', 'color:#10B981;font-weight:bold;');
  },

  /**
   * Create "Henuos Demo Pvt Ltd" as the default demo company.
   * Uses unpatched DB._originalCreate to bypass tenant filtering.
   */
  _seedDemoCompany() {
    const getFn    = DB._getAll || DB.get;
    const existing = getFn('companies').find(c => c.name === 'Henuos Demo Pvt Ltd');
    if (existing) {
      SuperAdminSeed._demoCompanyId = existing.id;
      return;
    }

    const createFn = DB._originalCreate || DB.create;

    // Get the "Pro" plan
    const plans    = SubscriptionService.getAll();
    const proPlan  = plans.find(p => p.key === 'pro') || plans[0];

    const today = new Date().toISOString().split('T')[0];
    const d90   = new Date();
    d90.setDate(d90.getDate() + 90);

    const company = createFn('companies', {
      id:                    'company-demo-001',
      name:                  'Henuos Demo Pvt Ltd',
      gstinNo:               '27AAACH7409R1ZZ',
      contactPerson:         'Rajesh Kumar',
      phone:                 '9876543210',
      email:                 'admin@crm.com',
      website:               'https://henucrm.com',
      address:               '12, Tech Hub, Jaipur - 302001, Rajasthan',
      logo:                  '',
      status:                'active',
      subscriptionPlanId:    proPlan?.id || null,
      subscriptionStartDate: today,
      subscriptionEndDate:   d90.toISOString().split('T')[0],
      trialDays:             0,
      createdBy:             'system'
    });

    SuperAdminSeed._demoCompanyId = company.id;

    // Create Head Office branch
    createFn('branches', {
      id:        'branch-hq-001',
      name:      'Head Office — Jaipur',
      companyId: company.id,
      address:   '12, Tech Hub, Jaipur - 302001',
      phone:     '9876543210',
      email:     'admin@crm.com',
      managerId: 'u1',
      isDefault: true,
      status:    'active',
      createdBy: 'system'
    });

    // Create Mumbai branch
    createFn('branches', {
      id:        'branch-mum-001',
      name:      'Mumbai Office',
      companyId: company.id,
      address:   '45, Business Park, Andheri East, Mumbai - 400069',
      phone:     '9876500001',
      email:     'mumbai@crm.com',
      managerId: 'u2',
      isDefault: false,
      status:    'active',
      createdBy: 'system'
    });

    // Create default departments
    ['Sales', 'Support', 'HR', 'Management', 'Development'].forEach((deptName, i) => {
      createFn('departments', {
        id:        `dept-demo-${i + 1}`,
        name:      deptName,
        companyId: company.id,
        branchId:  'branch-hq-001',
        status:    'active'
      });
    });

    console.log(`%c🏢 Demo company created: ${company.name} (ID: ${company.id})`, 'color:#6366F1;');

    // Add to subscription history
    createFn('subscription_history', {
      companyId:    company.id,
      planId:       proPlan?.id || null,
      planName:     proPlan?.name || 'Pro',
      startDate:    today,
      endDate:      d90.toISOString().split('T')[0],
      durationDays: 90,
      assignedBy:   'system',
      action:       'PLAN_ASSIGNED',
      timestamp:    new Date().toISOString()
    });
  },

  /**
   * Patch all existing CRM seed users (u1–u8) and their records
   * with companyId = 'company-demo-001' so they are tenant-aware.
   */
  _patchExistingUsers() {
    const companyId = SuperAdminSeed._demoCompanyId || 'company-demo-001';
    const getFn     = DB._getAll || DB.get;

    // Patch users
    const users = getFn('users').filter(u => !u.companyId);
    users.forEach(u => {
      DB.update('users', u.id, {
        companyId: companyId,
        branchId:  'branch-hq-001',
        departmentId: null
      });
    });
    if (users.length) {
      console.log(`%c👥 Patched ${users.length} existing users with companyId`, 'color:#10B981;');
    }

    // Patch other collections if not yet tagged
    const collectionsToTag = [
      'leads', 'tickets', 'tasks', 'sales', 'sale_orders', 'quotations',
      'invoices', 'payments', 'activities', 'remarks', 'salary',
      'hr_leaves', 'attendance', 'employees', 'projects', 'sales_targets'
    ];

    collectionsToTag.forEach(key => {
      const records = getFn(key).filter(r => !r.companyId);
      if (records.length) {
        records.forEach(r => DB.update(key, r.id, { companyId }));
        console.log(`%c📋 Patched ${records.length} ${key} with companyId`, 'color:#10B981;');
      }
    });
  },

  /** Get the demo company ID (available after run()) */
  get demoCompanyId() {
    return this._demoCompanyId || 'company-demo-001';
  }
};

// Auto-run on page load (only on SA pages)
if (document.currentScript?.src?.includes('superAdminSeed')) {
  document.addEventListener('DOMContentLoaded', () => {
    try {
      SuperAdminSeed.run();
    } catch (e) {
      console.error('SA Seed error:', e);
    }
  });
}
