/* ============================================================
   TENANT MANAGER — Multi-Tenant Data Isolation Engine
   Multi-Tenant CRM | God-Mode Layer
   ============================================================ */

/**
 * TenantManager — Enforces companyId/branchId data isolation for all
 * Storage operations. Super Admin bypasses isolation. Company users are
 * auto-filtered to their own company.
 *
 * IMPORTANT: This file must be loaded AFTER storage.js and superAuth.js,
 * but BEFORE any module JS. It patches DB.create() and DB.filter() at
 * load time so all downstream code is automatically tenant-aware.
 */
const TenantManager = {

  /**
   * Collections that are GLOBAL (Super Admin scope only).
   * These are never filtered by companyId.
   */
  SA_COLLECTIONS: new Set([
    'crm_companies',
    'crm_super_admins',
    'crm_sa_audit_log',
    'crm_subscription_plans',
    'crm_subscription_history',
    'crm_sa_notifications',
    // DB keys without 'crm_' prefix (as used internally in storage.js)
    'companies',
    'super_admins',
    'sa_audit_log',
    'subscription_plans',
    'subscription_history',
    'sa_notifications'
  ]),

  /**
   * Determine the active companyId for all data queries.
   * Returns null if Super Admin is NOT impersonating (sees all data).
   */
  getActiveCompanyId() {
    // 1. Super Admin impersonating a company?
    const saSession = SuperAuth.current();
    if (saSession?.impersonating?.companyId) {
      return saSession.impersonating.companyId;
    }

    // 2. Super Admin NOT impersonating → no filter (sees all)
    if (saSession) return null;

    // 3. Regular company user
    const companySession = (typeof Auth !== 'undefined') ? Auth.getSession() : null;
    return companySession?.companyId || null;
  },

  /**
   * Determine the active branchId for data creation.
   * Returns null for Super Admin (not impersonating).
   */
  getActiveBranchId() {
    const saSession = SuperAuth.current();
    if (saSession?.impersonating) return saSession.impersonating.branchId || null;
    if (saSession) return null;

    const companySession = (typeof Auth !== 'undefined') ? Auth.getSession() : null;
    return companySession?.branchId || null;
  },

  /**
   * Auto-inject companyId and branchId into a record before creation.
   * Only injects if the record doesn't already have these fields.
   */
  injectTenantFields(record) {
    const companyId = TenantManager.getActiveCompanyId();
    const branchId  = TenantManager.getActiveBranchId();
    return {
      ...record,
      companyId: record.companyId !== undefined ? record.companyId : (companyId || null),
      branchId:  record.branchId  !== undefined ? record.branchId  : (branchId  || null)
    };
  },

  /**
   * Filter an array of records by the current tenant context.
   * Returns all records if Super Admin is not impersonating.
   */
  filterByTenant(records) {
    const companyId = TenantManager.getActiveCompanyId();
    if (!companyId) return records; // SA sees all
    return records.filter(r => r.companyId === companyId);
  },

  /**
   * Check if the current session can access data belonging to a company.
   */
  canAccessCompany(companyId) {
    if (SuperAuth.isSuperAdmin()) return true;
    const session = (typeof Auth !== 'undefined') ? Auth.getSession() : null;
    return session?.companyId === companyId;
  },

  /**
   * Returns true if the key refers to a Super Admin / global collection.
   */
  _isSACollection(key) {
    // key comes in both with and without 'crm_' prefix from DB layer
    return TenantManager.SA_COLLECTIONS.has(key) ||
           TenantManager.SA_COLLECTIONS.has('crm_' + key) ||
           TenantManager.SA_COLLECTIONS.has(key.replace(/^crm_/, ''));
  }
};

/* ============================================================
   PATCH DB.create — auto-inject tenant fields
   ============================================================ */
(function patchDBCreate() {
  const _orig = DB.create.bind(DB);
  DB.create = function(key, record) {
    // Skip injection for super-admin global collections
    if (!TenantManager._isSACollection(key)) {
      record = TenantManager.injectTenantFields(record);
    }
    return _orig(key, record);
  };
  // Expose original for internal use (CompanyService, SubscriptionService, etc.)
  DB._originalCreate = _orig;
})();

/* ============================================================
   PATCH DB.get — auto-filter by tenant context
   ============================================================ */
(function patchDBGet() {
  const _origGet = DB.get.bind(DB);
  DB.get = function(key) {
    const records = _origGet(key);
    // Skip filtering for super-admin global collections
    if (TenantManager._isSACollection(key)) return records;

    // Apply tenant filter
    const companyId = TenantManager.getActiveCompanyId();
    if (!companyId) return records; // SA sees all
    return records.filter(r => r.companyId === companyId || r.companyId === undefined);
  };

  // Expose unfiltered getter for internal SA use
  DB._getAll = _origGet;
})();
