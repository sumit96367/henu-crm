/* ============================================================
   COMPANY SERVICE — Company CRUD, Stats, Lifecycle Management
   Multi-Tenant CRM | God-Mode Layer
   ============================================================ */

/**
 * CompanyService — full lifecycle management of companies.
 * All write operations use DB._originalCreate to bypass tenant patching
 * since companies are a global (SA-only) collection.
 */
const CompanyService = {

  /**
   * Create a new company with default admin user, branch, and trial subscription.
   * @param {Object} data - Company fields
   * @returns {{ success, company, defaultAdmin, defaultBranch } | { success: false, errors }}
   */
  create(data) {
    const errors = CompanyService._validate(data);
    if (errors.length) return { success: false, errors };

    // Duplicate email check
    const getFn = DB._getAll || DB.get;
    const existing = getFn('companies');
    if (existing.find(c => c.email === data.email && c.status !== 'deleted')) {
      return { success: false, errors: ['A company with this email already exists.'] };
    }

    const createFn = DB._originalCreate || DB.create;

    // Create company record
    const company = createFn('companies', {
      name:                   data.name.trim(),
      gstinNo:                data.gstinNo    || '',
      contactPerson:          data.contactPerson || '',
      phone:                  data.phone.trim(),
      email:                  data.email.trim(),
      website:                data.website   || '',
      address:                data.address   || '',
      logo:                   data.logo      || '',
      status:                 'trial',
      subscriptionPlanId:     data.subscriptionPlanId || null,
      subscriptionStartDate:  new Date().toISOString().split('T')[0],
      subscriptionEndDate:    CompanyService._addDays(data.trialDays || 14),
      trialDays:              data.trialDays  || 14,
      createdBy:              SuperAuth.current()?.saId || 'system'
    });

    // Auto-create default Admin user for this company
    const defaultAdmin = createFn('users', {
      name:        data.contactPerson || data.name + ' Admin',
      email:       data.email,
      phone:       data.phone,
      password:    data.defaultPassword || 'Admin@123',
      role:        'admin',
      roleId:      'admin',
      department:  'Administration',
      companyId:   company.id,
      branchId:    null,
      departmentId: null,
      status:      'active',
      empId:       'EMP-001',
      designation: 'Administrator',
      loginStatus: 'offline',
      lastLogin:   null
    });

    // Auto-create default Head Office branch
    const defaultBranch = createFn('branches', {
      name:       'Head Office',
      companyId:  company.id,
      address:    data.address || '',
      phone:      data.phone   || '',
      email:      data.email   || '',
      managerId:  defaultAdmin.id,
      isDefault:  true,
      status:     'active',
      createdBy:  SuperAuth.current()?.saId || 'system'
    });

    // If a plan was assigned, set subscription
    if (data.subscriptionPlanId) {
      SubscriptionService.assignPlan(company.id, data.subscriptionPlanId);
    }

    SuperAudit.log(
      'COMPANY_CREATED',
      `Company "${company.name}" created with default admin and Head Office branch`,
      company.id
    );

    return { success: true, company, defaultAdmin, defaultBranch };
  },

  /**
   * Update company fields.
   */
  update(companyId, data) {
    const updated = DB.update('companies', companyId, data);
    if (!updated) return { success: false, error: 'Company not found' };

    SuperAudit.log(
      'COMPANY_UPDATED',
      `Company "${updated.name}" updated`,
      companyId
    );
    return { success: true, company: updated };
  },

  /**
   * Suspend a company with a reason.
   */
  suspend(companyId, reason = '') {
    DB.update('companies', companyId, {
      status:      'suspended',
      suspendedAt: new Date().toISOString(),
      suspendReason: reason
    });
    SuperAudit.log(
      'COMPANY_SUSPENDED',
      `Company suspended. Reason: ${reason || '(none given)'}`,
      companyId
    );
    return { success: true };
  },

  /**
   * Reactivate a suspended or expired company.
   */
  activate(companyId) {
    DB.update('companies', companyId, {
      status:        'active',
      suspendedAt:   null,
      suspendReason: null
    });
    SuperAudit.log('COMPANY_ACTIVATED', 'Company reactivated', companyId);
    return { success: true };
  },

  /**
   * Soft-delete a company (never hard-delete; marks as deleted).
   */
  delete(companyId) {
    const getFn  = DB._getAll || DB.get;
    const company = getFn('companies').find(c => c.id === companyId);
    if (!company) return { success: false, error: 'Company not found' };

    DB.update('companies', companyId, {
      status:    'deleted',
      deletedAt: new Date().toISOString(),
      deletedBy: SuperAuth.current()?.saId || 'system'
    });

    SuperAudit.log(
      'COMPANY_DELETED',
      `Company "${company.name}" soft-deleted`,
      companyId
    );
    return { success: true };
  },

  /**
   * Find a company by ID using the unfiltered getter.
   */
  find(companyId) {
    const getFn = DB._getAll || DB.get;
    return getFn('companies').find(c => c.id === companyId) || null;
  },

  /**
   * Get all non-deleted companies with enriched subscription + stats info.
   * Used by the Super Admin dashboard company table.
   */
  getAllWithStatus() {
    const getFn     = DB._getAll || DB.get;
    const companies = getFn('companies').filter(c => c.status !== 'deleted');

    return companies.map(company => {
      const daysLeft = SubscriptionService._daysUntil(company.subscriptionEndDate);
      const plan     = SubscriptionService.find(company.subscriptionPlanId);
      return {
        ...company,
        isExpired: daysLeft <= 0,
        daysLeft,
        plan:  plan || null,
        stats: CompanyService.getStats(company.id)
      };
    });
  },

  /**
   * Get key stats for one company (for the SA dashboard overview cards).
   */
  getStats(companyId) {
    const getFn = DB._getAll || DB.get;
    const filterByCompany = key => getFn(key).filter(r => r.companyId === companyId);

    const invoices = filterByCompany('invoices');
    return {
      totalUsers:    getFn('users').filter(u => u.companyId === companyId && u.status !== 'deleted').length,
      totalBranches: getFn('branches').filter(b => b.companyId === companyId && b.status !== 'deleted').length,
      totalLeads:    filterByCompany('leads').length,
      totalTickets:  filterByCompany('tickets').length,
      totalRevenue:  invoices
        .filter(i => i.status === 'paid')
        .reduce((s, i) => s + (parseFloat(i.grandTotal) || 0), 0)
    };
  },

  /** Add N days to today */
  _addDays(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().split('T')[0];
  },

  /** Validate required company fields */
  _validate(data) {
    const errors = [];
    if (!data.name?.trim())  errors.push('Company name is required.');
    if (!data.email?.trim()) errors.push('Company email is required.');
    if (!data.phone?.trim()) errors.push('Contact phone is required.');
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      errors.push('Invalid email format.');
    }
    return errors;
  }
};

/* ============================================================
   BRANCH SERVICE — Branch CRUD per Company
   ============================================================ */
const BranchService = {

  create(data) {
    if (!data.companyId) return { success: false, errors: ['Company ID is required.'] };
    if (!data.name?.trim()) return { success: false, errors: ['Branch name is required.'] };

    // Check plan branch limit
    const limitCheck = SubscriptionService.checkLimit(data.companyId, 'branches');
    if (!limitCheck.allowed) {
      return {
        success: false,
        errors: [`Branch limit reached (${limitCheck.limit} on current plan). Used: ${limitCheck.current}.`]
      };
    }

    const createFn = DB._originalCreate || DB.create;
    const branch = createFn('branches', {
      ...data,
      name:      data.name.trim(),
      status:    'active',
      isDefault: false,
      createdBy: SuperAuth.current()?.saId || 'system'
    });

    SuperAudit.log('BRANCH_CREATED', `Branch "${branch.name}" created`, data.companyId);
    return { success: true, branch };
  },

  getByCompany(companyId) {
    const getFn = DB._getAll || DB.get;
    return getFn('branches').filter(b => b.companyId === companyId && b.status !== 'deleted');
  },

  find(branchId) {
    const getFn = DB._getAll || DB.get;
    return getFn('branches').find(b => b.id === branchId) || null;
  },

  update(id, data) {
    const updated = DB.update('branches', id, data);
    if (!updated) return { success: false, error: 'Branch not found' };
    SuperAudit.log('BRANCH_UPDATED', `Branch "${updated.name}" updated`, updated.companyId);
    return { success: true, branch: updated };
  },

  deactivate(id) {
    const getFn  = DB._getAll || DB.get;
    const branch = getFn('branches').find(b => b.id === id);
    if (!branch) return { success: false, error: 'Branch not found' };

    // Check no active users in this branch
    const activeUsers = getFn('users').filter(u => u.branchId === id && u.status === 'active');
    if (activeUsers.length) {
      return {
        success: false,
        error: `Cannot deactivate: ${activeUsers.length} active user(s) are still assigned to this branch.`
      };
    }

    DB.update('branches', id, { status: 'inactive' });
    SuperAudit.log('BRANCH_DEACTIVATED', `Branch "${branch.name}" deactivated`, branch.companyId);
    return { success: true };
  },

  delete(id) {
    const getFn  = DB._getAll || DB.get;
    const branch = getFn('branches').find(b => b.id === id);
    if (!branch) return { success: false, error: 'Branch not found' };
    if (branch.isDefault) return { success: false, error: 'Cannot delete the default Head Office branch.' };

    DB.update('branches', id, { status: 'deleted', deletedAt: new Date().toISOString() });
    SuperAudit.log('BRANCH_DELETED', `Branch "${branch.name}" deleted`, branch.companyId);
    return { success: true };
  }
};

/* ============================================================
   DEPARTMENT SERVICE — Department CRUD per Branch
   ============================================================ */
const DepartmentService = {

  create(data) {
    if (!data.name?.trim())  return { success: false, errors: ['Department name is required.'] };
    if (!data.companyId)     return { success: false, errors: ['Company is required.'] };
    if (!data.branchId)      return { success: false, errors: ['Branch is required.'] };

    const createFn = DB._originalCreate || DB.create;
    const dept = createFn('departments', {
      ...data,
      name:       data.name.trim(),
      status:     'active',
      headUserId: data.headUserId || null
    });

    SuperAudit.log('DEPARTMENT_CREATED', `Department "${dept.name}" created`, data.companyId);
    return { success: true, dept };
  },

  getByBranch(branchId) {
    const getFn = DB._getAll || DB.get;
    return getFn('departments').filter(d => d.branchId === branchId && d.status !== 'deleted');
  },

  getByCompany(companyId) {
    const getFn = DB._getAll || DB.get;
    return getFn('departments').filter(d => d.companyId === companyId && d.status !== 'deleted');
  },

  find(deptId) {
    const getFn = DB._getAll || DB.get;
    return getFn('departments').find(d => d.id === deptId) || null;
  },

  update(id, data) {
    const updated = DB.update('departments', id, data);
    if (!updated) return { success: false, error: 'Department not found' };
    return { success: true, dept: updated };
  },

  delete(id) {
    const getFn = DB._getAll || DB.get;
    const dept  = getFn('departments').find(d => d.id === id);
    if (!dept) return { success: false, error: 'Department not found' };

    DB.update('departments', id, { status: 'deleted', deletedAt: new Date().toISOString() });
    SuperAudit.log('DEPARTMENT_DELETED', `Department "${dept.name}" deleted`, dept.companyId);
    return { success: true };
  }
};
