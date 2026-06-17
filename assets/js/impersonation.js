/* ============================================================
   IMPERSONATION.JS — God-Mode Company Context Switch Engine
   Multi-Tenant CRM | God-Mode Layer
   ============================================================ */

/**
 * Impersonation — Super Admin can enter any company's CRM context
 * without logging out. While impersonating, all DB queries are
 * auto-filtered to the target company (via TenantManager patches).
 * A glowing warning banner is injected on every CRM page load.
 */
const Impersonation = {

  /**
   * Enter a company's CRM context.
   * Stores impersonation context in the SA session, then navigates
   * to the company CRM dashboard.
   * @param {string} companyId
   * @param {string|null} branchId - Optional: restrict to specific branch
   */
  startImpersonating(companyId, branchId = null) {
    if (!SuperAuth.isSuperAdmin()) {
      if (typeof Toast !== 'undefined') Toast.error('Only Super Admin can impersonate.');
      return { success: false, error: 'Only Super Admin can impersonate.' };
    }

    const getFn  = DB._getAll || DB.get;
    const company = getFn('companies').find(c => c.id === companyId);
    if (!company) {
      if (typeof Toast !== 'undefined') Toast.error('Company not found.');
      return { success: false, error: 'Company not found.' };
    }

    const session = SuperAuth.current();
    session.impersonating = {
      companyId,
      companyName: company.name,
      branchId:    branchId || null,
      startedAt:   new Date().toISOString()
    };
    localStorage.setItem(SuperAuth.SA_SESSION_KEY, JSON.stringify(session));

    SuperAudit.log(
      'IMPERSONATION_START',
      `Started impersonating "${company.name}" (ID: ${companyId})${branchId ? ` — Branch: ${branchId}` : ''}`,
      companyId
    );

    // Navigate to the company CRM dashboard
    // Adjust relative path based on current location
    const isInSAFolder = window.location.pathname.includes('/super-admin/');
    const crmPath = isInSAFolder ? '../quick-links.html' : 'quick-links.html';
    window.location.href = crmPath;
    return { success: true };
  },

  /**
   * Exit the impersonation context and return to the SA dashboard.
   */
  stopImpersonating() {
    const session = SuperAuth.current();
    if (!session) return;

    const ctx = session.impersonating;
    if (ctx) {
      SuperAudit.log(
        'IMPERSONATION_END',
        `Stopped impersonating "${ctx.companyName}"`,
        ctx.companyId
      );
    }

    session.impersonating = null;
    localStorage.setItem(SuperAuth.SA_SESSION_KEY, JSON.stringify(session));

    // Navigate back to SA dashboard
    const isInModules = window.location.pathname.includes('/modules/');
    const dashPath = isInModules ? '../../super-admin/dashboard.html' : '../super-admin/dashboard.html';
    window.location.href = dashPath;
  },

  /** Returns true if SA is currently impersonating a company */
  isImpersonating() {
    return !!SuperAuth.current()?.impersonating;
  },

  /** Get the current impersonation context object (or null) */
  getImpersonationContext() {
    return SuperAuth.current()?.impersonating || null;
  },

  /**
   * Render the god-mode warning banner at the top of any CRM page.
   * Called automatically on DOMContentLoaded for all CRM pages.
   * The banner is injected ONLY when SA is actively impersonating.
   */
  renderBanner() {
    if (!Impersonation.isImpersonating()) return;
    const ctx = Impersonation.getImpersonationContext();

    // Remove existing banner if present (prevent duplicates)
    const existing = document.getElementById('saImpersonationBanner');
    if (existing) existing.remove();

    const banner = document.createElement('div');
    banner.id = 'saImpersonationBanner';
    banner.style.cssText = `
      position:fixed; top:0; left:0; right:0; z-index:99999;
      background:linear-gradient(90deg,#F59E0B,#EF4444);
      color:#000; font-weight:700; font-size:13px;
      padding:8px 20px;
      display:flex; justify-content:space-between; align-items:center;
      box-shadow: 0 2px 12px rgba(239,68,68,0.5);
      font-family:'DM Sans','Inter',sans-serif;
    `;

    const branchLabel = ctx.branchId
      ? ` &nbsp;|&nbsp; Branch: <em>${ctx.branchId}</em>`
      : ' &nbsp;|&nbsp; All Branches';

    banner.innerHTML = `
      <div style="display:flex;align-items:center;gap:10px;">
        <span style="font-size:16px;">⚡</span>
        <span>
          <strong>GOD MODE</strong> — Viewing as:
          <strong>${Impersonation._escapeHtml(ctx.companyName)}</strong>
          ${branchLabel}
          &nbsp;|&nbsp; Since: <em>${new Date(ctx.startedAt).toLocaleTimeString()}</em>
        </span>
      </div>
      <button
        id="exitGodModeBtn"
        onclick="Impersonation.stopImpersonating()"
        style="background:#000;color:#fff;border:none;padding:5px 16px;
               border-radius:6px;cursor:pointer;font-weight:700;font-size:12px;
               transition:background 0.2s;white-space:nowrap;">
        ✕ Exit God Mode
      </button>`;

    document.body.prepend(banner);

    // Push page content down so banner doesn't cover anything
    document.body.style.paddingTop = (
      (parseInt(document.body.style.paddingTop) || 0) + 42
    ) + 'px';
  },

  _escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
};

/* ============================================================
   Auto-render impersonation banner on every CRM page load.
   This runs on ALL pages — SA pages and company CRM pages alike.
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  Impersonation.renderBanner();
});
