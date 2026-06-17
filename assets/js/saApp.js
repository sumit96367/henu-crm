/* ============================================================
   SA-APP.JS — Super Admin Layout, Toasts, Modals, Init
   Multi-Tenant CRM | God-Mode Layer
   ============================================================ */

/**
 * SAApp — layout injection, sidebar active state, toast, modal system
 * for all Super Admin HTML pages.
 */
const SAApp = {

  /** Initialize the SA shell on every protected page */
  init(pageKey = '') {
    // Guard first
    if (!SuperAuth.guard()) return;

    // Seed data on first visit
    SuperAuth.seedDefaultSuperAdmin();
    SubscriptionService.seedPlans();

    // Inject layout
    SAApp.injectLayout(pageKey);

    // Check subscription expiries
    SubscriptionService.checkAllExpiries();

    // Render impersonation banner if active
    Impersonation.renderBanner();
  },

  /**
   * Inject sidebar + topbar into the page body.
   * @param {string} pageKey - Matches data-sa-page on nav items for active state
   */
  injectLayout(pageKey) {
    const session = SuperAuth.current();
    if (!session) return;

    // Inject sidebar
    const sidebarEl = document.getElementById('sa-sidebar');
    if (sidebarEl) {
      sidebarEl.innerHTML = SAApp._buildSidebar(session, pageKey);
    }

    // Inject topbar
    const topbarEl = document.getElementById('sa-topbar');
    if (topbarEl) {
      topbarEl.innerHTML = SAApp._buildTopbar(session);
    }

    // Wire logout
    document.getElementById('saLogoutBtn')?.addEventListener('click', () => {
      if (confirm('Logout from Super Admin?')) SuperAuth.logout();
    });

    document.getElementById('saMobileMenuBtn')?.addEventListener('click', () => {
      document.getElementById('sa-sidebar')?.classList.toggle('open');
    });
  },

  _buildSidebar(session, pageKey) {
    const nav = [
      { key: 'software', icon: 'software', label: 'Software', sub: [
        { key: 'companies', label: 'Company / Branch', href: 'companies.html' },
        { key: 'checkin-time', label: 'Checkin Time', href: 'checkin-time.html' },
        { key: 'terms-conditions', label: 'Terms and Conditions', href: 'terms-conditions.html' },
        { key: 'users', label: 'Users', href: 'users.html' },
        { key: 'invoice-settings', label: 'Invoice Settings', href: 'invoice-settings.html' },
        { key: 'bill-settings', label: 'Bill Settings', href: 'bill-settings.html' },
        { key: 'barcode-settings', label: 'Barcode Settings', href: 'barcode-settings.html' },
        { key: 'config-settings', label: 'Display Settings', href: 'config-settings.html' },
        { key: 'ecome-settings', label: 'E-commerce Settings', href: 'ecome-settings.html' },
        { key: 'text-edit', label: 'Text Edit', href: 'text-edit.html' },
        { key: 'e-invoice-setup', label: 'E Invoice Setup', href: 'e-invoice-setup.html' }
      ]},
      { key: 'website', icon: 'website', label: 'Website', sub: [
        { key: 'website-content', label: 'Website Content', href: 'javascript:void(0)', sub: [
          { key: 'add-company-details', label: 'Add Company Details', href: 'add-company-details.html' },
          { key: 'client-testimonial', label: 'Client Testimonial', href: 'client-testimonial.html' },
          { key: 'edit-other-pages', label: 'Edit Other Pages', href: 'edit-other-pages.html' },
          { key: 'contact-us-script', label: 'Contact Us Script', href: 'contact-us-script.html' },
          { key: 'review-ratings', label: 'Review & Ratings', href: 'review-ratings.html' },
          { key: 'faq', label: 'FAQ', href: 'faq.html' },
          { key: 'discount-coupon', label: 'Discount Coupon', href: 'discount-coupon.html' },
          { key: 'payment-setup', label: 'Payment Setup', href: 'payment-setup.html' },
          { key: 'reason-for-return', label: 'Reason for Return / Cancel', href: 'reason-for-return.html' },
          { key: 'website-headings', label: 'Website Headings', href: 'website-headings.html' },
          { key: 'add-statistics', label: 'Add Statistics', href: 'add-statistics.html' },
          { key: 'offers-detail', label: 'Offers Detail', href: 'discounted-offers.html' },
          { key: 'whatsapp-live-demo', label: 'WhatsApp for Live Demo', href: 'whatsapp-share.html' },
          { key: 'product-classification', label: 'Product Classification', href: 'product-classification.html' },
          { key: 'shipping-detail', label: 'Shipping Detail', href: 'shipping-details.html' },
          { key: 'size-chart', label: 'Size Chart', href: 'size-chart.html' }
        ]},
        { key: 'image-upload', label: 'Image Upload', href: 'javascript:void(0)', sub: [
          { key: 'services-image', label: 'Services Image', href: 'services-image.html' },
          { key: 'website-home-banner', label: 'Website Home Page Banner', href: 'website-home-banner.html' },
          { key: 'website-gallery', label: 'Website Gallery', href: 'website-gallery.html' },
          { key: 'website-images', label: 'Website Images', href: 'website-images.html' },
          { key: 'ecom-logo-favico', label: 'Ecom Logo Favico', href: 'ecom-logo-favico.html' }
        ]},
        { key: 'loyalty-points', label: 'Loyalty Points', href: 'loyalty-points.html' },
        { key: 'redeem-loyalty', label: 'Redeem Loyalty Points', href: 'redeem-loyalty.html' },
        { key: 'wallet-transactions', label: 'Wallet transactions', href: 'wallet-transactions.html' },
        { key: 'seo-settings', label: 'SEO Settings', href: 'seo-settings.html' }
      ]},
      { key: 'location', icon: 'location', label: 'Location', href: 'javascript:void(0)', sub: [
        { key: 'add-state', label: 'Add State', href: 'add-state.html' },
        { key: 'add-city', label: 'Add City', href: 'add-city.html' }
      ]},
      { key: 'message', icon: 'message', label: 'Message', href: 'javascript:void(0)', sub: [
        { key: 'email-settings', label: 'Email Settings', href: 'email-settings.html' },
        { key: 'sms-settings', label: 'SMS Settings', href: 'sms-settings.html' },
        { key: 'whatsapp-message', label: 'WhatsApp message', href: 'whatsapp-message.html' }
      ]},
      { key: 'connect-crm', icon: 'connect', label: 'Connect CRM', href: 'javascript:void(0)', sub: [
        { key: 'connect-facebook', label: 'Connect Facebook', href: 'connect-facebook.html' },
        { key: 'connect-google', label: 'Connect Google', href: 'connect-google.html' }
      ]},
      { key: 'subscription', icon: 'subscription', label: 'Subscription', href: 'subscriptions.html' },
      { key: 'support', icon: 'support', label: 'Support', href: 'javascript:void(0)', sub: [
        { key: 'view-tickets', label: 'View Tickets', href: 'support.html' },
        { key: 'customization', label: 'Customization', href: 'customization.html' }
      ]},
      { key: 'reseller', icon: 'reseller', label: 'Reseller', href: 'javascript:void(0)', sub: [
        { key: 'my-profile', label: 'My Profile', href: 'reseller-profile.html' },
        { key: 'customer', label: 'Customer', href: 'reseller-customer.html' }
      ]},
      { divider: true, label: 'Admin' },
      { key: 'dashboard', icon: 'dashboard', label: 'Dashboard', href: 'dashboard.html' },
      { key: 'settings', icon: 'settings', label: 'SA Settings', href: 'settings.html' },
    ];

    const icons = {
      dashboard:     `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>`,
      settings:      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
      software:      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
      website:       `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
      location:      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
      message:       `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>`,
      connect:       `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
      subscription:  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>`,
      support:       `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
      reseller:      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></svg>`
    };

    const navItems = nav.map(item => {
      if (item.divider) {
        return `<div class="sa-nav-section-label" style="margin-top:8px;">${item.label}</div>`;
      }

      let isParentActive = false;
      let subMenuHtml = '';
      if (item.sub) {
        isParentActive = item.sub.some(s => {
          if (s.key === pageKey) return true;
          if (s.sub && s.sub.some(ss => ss.key === pageKey)) return true;
          return false;
        }) || pageKey === item.key;
        
        subMenuHtml = `
          <div class="sa-nav-submenu ${isParentActive ? 'open' : ''}">
            ${item.sub.map(s => {
              const isSubActive = s.sub ? s.sub.some(ss => ss.key === pageKey) || pageKey === s.key : pageKey === s.key;
              if (s.sub) {
                return `
                  <div class="sa-nav-subgroup ${isSubActive ? 'active-group' : ''}">
                    <a href="javascript:void(0)" class="sa-nav-subitem ${isSubActive ? 'active expanded' : ''}" onclick="this.parentElement.querySelector('.sa-nav-sub-submenu').classList.toggle('open'); this.classList.toggle('expanded');" data-sa-page="${s.key}">
                      ${s.label}
                      <svg class="sa-nav-subchevron" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
                    </a>
                    <div class="sa-nav-sub-submenu ${isSubActive ? 'open' : ''}">
                      ${s.sub.map(ss => `
                        <a href="${ss.href}" class="sa-nav-subitem ${pageKey === ss.key ? 'active' : ''}" data-sa-page="${ss.key}">
                          ${ss.label}
                        </a>
                      `).join('')}
                    </div>
                  </div>
                `;
              } else {
                return `
                  <a href="${s.href}" class="sa-nav-subitem ${pageKey === s.key ? 'active' : ''}" data-sa-page="${s.key}">
                    ${s.label}
                  </a>
                `;
              }
            }).join('')}
          </div>
        `;
      } else {
        isParentActive = pageKey === item.key;
      }

      return `
      <div class="sa-nav-group ${isParentActive ? 'active-group' : ''}">
        <a href="${item.sub ? 'javascript:void(0)' : item.href}" class="sa-nav-item ${isParentActive ? 'active expanded' : ''}" ${item.sub ? `onclick="this.parentElement.querySelector('.sa-nav-submenu').classList.toggle('open'); this.classList.toggle('expanded');"` : ''} data-sa-page="${item.key}">
          ${icons[item.icon] || ''}
          ${item.label}
          ${item.sub ? `<svg class="sa-nav-chevron" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>` : ''}
        </a>
        ${subMenuHtml}
      </div>`;
    }).join('');

    return `
      <div class="sa-brand">
        <div class="sa-brand-icon">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
          </svg>
        </div>
        <div class="sa-brand-text">
          <div class="sa-brand-name">HenuCRM</div>
          <span class="sa-brand-badge">⚡ God Mode</span>
        </div>
      </div>

      <nav class="sa-nav">
        <div class="sa-nav-section-label">Control Panel</div>
        ${navItems}
      </nav>

      <div class="sa-nav-bottom">
        <a href="../quick-links.html" class="sa-nav-item" style="color:var(--sa-info);">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:16px;height:16px;">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
          </svg>
          Go to CRM
        </a>
        <button id="saLogoutBtn" class="sa-nav-item danger" style="width:100%;text-align:left;background:none;border:none;cursor:pointer;font-family:inherit;font-size:13px;font-weight:500;">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:16px;height:16px;">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          Logout
        </button>
      </div>`;
  },

  _buildTopbar(session) {
    const ctx = SuperAuth.current()?.impersonating;
    const impersonatingLabel = ctx
      ? `<span style="font-size:11px;background:rgba(245,158,11,0.15);color:var(--sa-gold);padding:2px 10px;border-radius:12px;border:1px solid rgba(245,158,11,0.3);">
           ⚡ Viewing: ${SAApp._esc(ctx.companyName)}
         </span>` : '';

    return `
      <button id="saMobileMenuBtn" style="display:none;background:none;border:none;color:var(--sa-text);cursor:pointer;padding:4px;">
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
      </button>
      <div class="sa-topbar-left">
        <div>
          <div class="sa-topbar-title" id="saPageTitle">Super Admin</div>
          <div class="sa-topbar-subtitle" id="saPageSubtitle">God-Mode Control Panel</div>
        </div>
        ${impersonatingLabel}
      </div>
      <div class="sa-topbar-right">
        <div style="text-align:right;">
          <div style="font-size:13px;font-weight:600;color:var(--sa-text);">${SAApp._esc(session.name)}</div>
          <div style="font-size:11px;color:var(--sa-text-muted);">${SAApp._esc(session.email)}</div>
        </div>
        <div style="width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,var(--sa-gold),var(--sa-accent));
                    display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:13px;">
          ${(session.name || 'SA').split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase()}
        </div>
      </div>`;
  },

  _esc(str) {
    if (!str) return '';
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }
};

/* ============================================================
   SA TOAST — lightweight toast system for Super Admin pages
   ============================================================ */
const SAToast = {
  _container: null,

  _getContainer() {
    if (!SAToast._container) {
      SAToast._container = document.createElement('div');
      SAToast._container.className = 'sa-toast-container';
      document.body.appendChild(SAToast._container);
    }
    return SAToast._container;
  },

  show(message, type = 'info', duration = 3500) {
    const icons = {
      success: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
      error:   `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
      warning: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
      info:    `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`
    };

    const toast = document.createElement('div');
    toast.className = `sa-toast ${type}`;
    toast.innerHTML = `${icons[type] || ''}<span>${message}</span>`;
    SAToast._getContainer().appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(20px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },

  success: (msg) => SAToast.show(msg, 'success'),
  error:   (msg) => SAToast.show(msg, 'error'),
  warning: (msg) => SAToast.show(msg, 'warning'),
  info:    (msg) => SAToast.show(msg, 'info')
};

/* ============================================================
   SA MODAL — simple modal manager for Super Admin pages
   ============================================================ */
const SAModal = {
  _overlay: null,

  open({ title = '', content = '', size = '', onConfirm = null, confirmText = 'Confirm', confirmClass = 'sa-btn-primary', showFooter = true } = {}) {
    SAModal.close(); // close any existing

    const overlay = document.createElement('div');
    overlay.className = 'sa-modal-overlay';
    overlay.id = 'saModalOverlay';

    const sizeClass = size ? `sa-modal-${size}` : '';

    overlay.innerHTML = `
      <div class="sa-modal ${sizeClass}" id="saModalBox" role="dialog" aria-modal="true">
        <div class="sa-modal-header">
          <div class="sa-modal-title">${title}</div>
          <button class="sa-modal-close" id="saModalClose">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div class="sa-modal-body" id="saModalBody">${content}</div>
        ${showFooter ? `
        <div class="sa-modal-footer">
          <button class="sa-btn sa-btn-ghost" id="saModalCancel">Cancel</button>
          ${onConfirm ? `<button class="sa-btn ${confirmClass}" id="saModalConfirm">${confirmText}</button>` : ''}
        </div>` : ''}
      </div>`;

    document.body.appendChild(overlay);
    SAModal._overlay = overlay;

    // Wire close buttons
    overlay.querySelector('#saModalClose')?.addEventListener('click', SAModal.close);
    overlay.querySelector('#saModalCancel')?.addEventListener('click', SAModal.close);
    overlay.addEventListener('click', e => { if (e.target === overlay) SAModal.close(); });

    // Wire confirm
    if (onConfirm) {
      overlay.querySelector('#saModalConfirm')?.addEventListener('click', () => {
        onConfirm();
      });
    }

    // Focus trap
    setTimeout(() => overlay.querySelector('.sa-input, .sa-select, #saModalConfirm')?.focus(), 50);
  },

  close() {
    SAModal._overlay?.remove();
    SAModal._overlay = null;
  },

  setContent(html) {
    const body = document.getElementById('saModalBody');
    if (body) body.innerHTML = html;
  }
};
