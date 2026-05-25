/* ============================================================
   UI.JS — Sidebar Toggle, Modals, Toasts, Notifications
   CRM Application | All-in-One
   ============================================================ */

/* ---- Toast Notification System ---- */
const Toast = {
  _container: null,

  /**
   * Initialize toast container
   */
  _init() {
    if (Toast._container) return;
    Toast._container = document.createElement('div');
    Toast._container.className = 'toast-container';
    Toast._container.id = 'toastContainer';
    document.body.appendChild(Toast._container);
  },

  /**
   * Show a toast notification
   * @param {string} message
   * @param {string} type - 'success', 'error', 'warning', 'info'
   * @param {number} duration - Auto-dismiss in ms
   */
  show(message, type = 'info', duration = 3000) {
    Toast._init();

    const icons = {
      success: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
      error: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
      warning: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
      info: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
    };

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <span class="toast-icon">${icons[type] || icons.info}</span>
      <span class="toast-message">${message}</span>
      <button class="toast-close" onclick="this.closest('.toast').remove()">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    `;

    Toast._container.appendChild(toast);

    // Auto dismiss
    if (duration > 0) {
      setTimeout(() => {
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 300);
      }, duration);
    }
  },

  success(message) { Toast.show(message, 'success'); },
  error(message) { Toast.show(message, 'error', 5000); },
  warning(message) { Toast.show(message, 'warning', 4000); },
  info(message) { Toast.show(message, 'info'); }
};

/* ---- Modal System ---- */
const Modal = {
  /**
   * Open a modal
   * @param {Object} options - { title, content, size, onConfirm, onCancel, confirmText, cancelText, danger }
   */
  open(options = {}) {
    const {
      title = 'Modal',
      content = '',
      size = '',
      onConfirm = null,
      onCancel = null,
      confirmText = 'Confirm',
      cancelText = 'Cancel',
      danger = false,
      showFooter = true,
      id = 'genericModal'
    } = options;

    // Remove existing modal if any
    Modal.close();

    const sizeClass = size ? `modal-${size}` : '';
    const dangerClass = danger ? 'modal-danger' : '';

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = `${id}Overlay`;
    overlay.innerHTML = `
      <div class="modal-content ${sizeClass} ${dangerClass}">
        <div class="modal-header">
          <h3>${title}</h3>
          <button class="modal-close" id="${id}Close">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div class="modal-body">${content}</div>
        ${showFooter ? `
        <div class="modal-footer">
          <button class="btn btn-secondary" id="${id}Cancel">${cancelText}</button>
          ${onConfirm ? `<button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" id="${id}Confirm">${confirmText}</button>` : ''}
        </div>` : ''}
      </div>
    `;

    document.body.appendChild(overlay);

    // Activate with slight delay for animation
    requestAnimationFrame(() => {
      overlay.classList.add('active');
    });

    // Bind events
    const closeBtn = document.getElementById(`${id}Close`);
    const cancelBtn = document.getElementById(`${id}Cancel`);
    const confirmBtn = document.getElementById(`${id}Confirm`);

    const closeFn = () => {
      if (onCancel) onCancel();
      Modal.close(id);
    };

    if (closeBtn) closeBtn.addEventListener('click', closeFn);
    if (cancelBtn) cancelBtn.addEventListener('click', closeFn);
    if (confirmBtn && onConfirm) {
      confirmBtn.addEventListener('click', () => {
        onConfirm();
        Modal.close(id);
      });
    }

    // Close on overlay click
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeFn();
    });

    // Close on Escape
    const escHandler = (e) => {
      if (e.key === 'Escape') {
        closeFn();
        document.removeEventListener('keydown', escHandler);
      }
    };
    document.addEventListener('keydown', escHandler);

    return overlay;
  },

  /**
   * Open a delete confirmation modal
   * @param {Object} options - { title, message, onConfirm }
   */
  confirm(options = {}) {
    const {
      title = 'Confirm Delete',
      message = 'Are you sure you want to delete this item? This action cannot be undone.',
      onConfirm = null,
      confirmText = 'Delete',
      cancelText = 'Cancel'
    } = options;

    return Modal.open({
      title,
      content: `
        <div class="text-center">
          <div class="modal-icon" style="margin: 0 auto var(--space-4); width: 56px; height: 56px; border-radius: 50%; background: var(--danger-light); display: flex; align-items: center; justify-content: center;">
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--danger)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
          </div>
          <p style="color: var(--text-primary); font-size: var(--text-md); margin-bottom: var(--space-2);">${message}</p>
        </div>
      `,
      danger: true,
      onConfirm,
      confirmText,
      cancelText
    });
  },

  /**
   * Close a modal
   * @param {string} id - Modal ID (optional, closes all if not specified)
   */
  close(id) {
    const selector = id ? `#${id}Overlay` : '.modal-overlay';
    document.querySelectorAll(selector).forEach(overlay => {
      overlay.classList.remove('active');
      setTimeout(() => overlay.remove(), 250);
    });
  }
};

/* ---- Drawer System ---- */
const Drawer = {
  /**
   * Open a side drawer
   * @param {string} title - Drawer title
   * @param {string} contentHTML - HTML content
   * @param {Object} options - { width, onClose, footer }
   * @returns {HTMLElement} The drawer element
   */
  open(title, contentHTML, options = {}) {
    const { width = '600px', onClose = null, footer = '' } = options;

    // Remove existing drawer
    Drawer.close();

    // Create overlay
    const overlay = document.createElement('div');
    overlay.className = 'drawer-overlay';
    overlay.id = 'drawerOverlay';
    document.body.appendChild(overlay);

    // Create drawer
    const drawer = document.createElement('div');
    drawer.className = 'drawer';
    drawer.id = 'sideDrawer';
    drawer.style.width = width;
    drawer.innerHTML = `
      <div class="drawer-header">
        <h3>${title}</h3>
        <button class="modal-close" id="drawerClose">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
      <div class="drawer-body">${contentHTML}</div>
      ${footer ? `<div class="drawer-footer">${footer}</div>` : ''}
    `;
    document.body.appendChild(drawer);

    // Activate with animation
    requestAnimationFrame(() => {
      overlay.classList.add('active');
      drawer.classList.add('active');
    });

    // Close events
    const closeFn = () => {
      if (onClose) onClose();
      Drawer.close();
    };

    document.getElementById('drawerClose').addEventListener('click', closeFn);
    overlay.addEventListener('click', closeFn);

    document.addEventListener('keydown', function escHandler(e) {
      if (e.key === 'Escape') {
        closeFn();
        document.removeEventListener('keydown', escHandler);
      }
    });

    return drawer;
  },

  /**
   * Close the drawer
   */
  close() {
    const overlay = document.getElementById('drawerOverlay');
    const drawer = document.getElementById('sideDrawer');
    if (overlay) {
      overlay.classList.remove('active');
      setTimeout(() => overlay.remove(), 250);
    }
    if (drawer) {
      drawer.classList.remove('active');
      setTimeout(() => drawer.remove(), 300);
    }
  },

  /**
   * Get the drawer body element for dynamic content updates
   * @returns {HTMLElement|null}
   */
  getBody() {
    const drawer = document.getElementById('sideDrawer');
    return drawer ? drawer.querySelector('.drawer-body') : null;
  }
};

/* ---- Sidebar Management ---- */
const Sidebar = {
  /**
   * Initialize sidebar interactions
   */
  init() {
    // Toggle sidebar collapse
    const toggleBtn = document.getElementById('sidebarToggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', Sidebar.toggle);
    }

    // Sub-menu expand/collapse
    document.querySelectorAll('.nav-item.has-submenu > .nav-item-link').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const navItem = link.closest('.nav-item');
        navItem.classList.toggle('open');
      });
    });

    // Restore collapsed state
    if (localStorage.getItem('crm_sidebar_collapsed') === 'true') {
      document.querySelector('.sidebar')?.classList.add('collapsed');
      document.body.classList.add('sidebar-collapsed');
    }

    // Set active nav item
    Sidebar.setActiveItem();

    // Mobile sidebar
    const mobileBtn = document.getElementById('mobileMenuBtn');
    if (mobileBtn) {
      mobileBtn.addEventListener('click', Sidebar.toggleMobile);
    }

    const sidebarOverlay = document.getElementById('sidebarOverlay');
    if (sidebarOverlay) {
      sidebarOverlay.addEventListener('click', Sidebar.closeMobile);
    }
  },

  /**
   * Toggle sidebar collapsed state
   */
  toggle() {
    const sidebar = document.querySelector('.sidebar');
    if (!sidebar) return;

    sidebar.classList.toggle('collapsed');
    document.body.classList.toggle('sidebar-collapsed');

    const isCollapsed = sidebar.classList.contains('collapsed');
    localStorage.setItem('crm_sidebar_collapsed', isCollapsed);
  },

  /**
   * Toggle mobile sidebar
   */
  toggleMobile() {
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    if (sidebar) sidebar.classList.toggle('mobile-open');
    if (overlay) overlay.classList.toggle('active');
  },

  /**
   * Close mobile sidebar
   */
  closeMobile() {
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    if (sidebar) sidebar.classList.remove('mobile-open');
    if (overlay) overlay.classList.remove('active');
  },

  /**
   * Set active navigation item based on current page
   */
  setActiveItem() {
    const currentPage = window.location.pathname.split('/').pop().replace('.html', '');
    const currentPath = window.location.pathname;

    document.querySelectorAll('.nav-item-link').forEach(link => {
      link.classList.remove('active');
    });

    // Find matching nav link
    let activeLink = null;
    document.querySelectorAll('.nav-item-link[href]').forEach(link => {
      const href = link.getAttribute('href');
      if (!href) return;

      const linkPage = href.split('/').pop().replace('.html', '');
      if (linkPage === currentPage || href === currentPath) {
        activeLink = link;
      }
    });

    if (activeLink) {
      activeLink.classList.add('active');
      // Open parent sub-menus
      let parent = activeLink.closest('.nav-submenu');
      while (parent) {
        parent.closest('.nav-item')?.classList.add('open');
        parent = parent.parentElement?.closest('.nav-submenu');
      }
    }
  }
};

/* ---- Profile Dropdown ---- */
const ProfileMenu = {
  init() {
    const trigger = document.querySelector('.profile-trigger');
    const dropdown = document.querySelector('.profile-dropdown');

    if (trigger && dropdown) {
      trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('open');
      });

      document.addEventListener('click', () => {
        dropdown.classList.remove('open');
      });
    }

    // Logout button
    document.getElementById('logoutBtn')?.addEventListener('click', () => {
      Auth.logout(true);
    });

    document.getElementById('topbarLogoutBtn')?.addEventListener('click', () => {
      Auth.logout(true);
    });
  }
};

/* ---- Notification Panel ---- */
const NotificationPanel = {
  init() {
    const bellBtn = document.getElementById('notifBell');
    const panel = document.getElementById('notifPanel');

    if (bellBtn && panel) {
      bellBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        panel.classList.toggle('open');
      });

      document.addEventListener('click', (e) => {
        if (!panel.contains(e.target)) {
          panel.classList.remove('open');
        }
      });
    }
  }
};

/* ---- Tab System ---- */
const Tabs = {
  /**
   * Initialize tabs in a container
   * @param {string} containerId - Container element ID
   * @param {Function} onTabChange - Callback when tab changes (receives tab key)
   */
  init(containerId, onTabChange = null) {
    const container = document.getElementById(containerId) || document;

    container.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tabKey = btn.dataset.tab;

        // Update active tab button and hide all related tab contents
        container.querySelectorAll('.tab-btn').forEach(b => {
          b.classList.remove('active');
          const content = document.getElementById(`tab-${b.dataset.tab}`);
          if (content) content.classList.remove('active');
        });
        
        btn.classList.add('active');

        const targetContent = document.getElementById(`tab-${tabKey}`);
        if (targetContent) {
          targetContent.classList.add('active');
        }

        if (onTabChange) onTabChange(tabKey);
      });
    });
  }
};

/* ---- Accordion System ---- */
const Accordion = {
  /**
   * Initialize accordions in a container
   * @param {string} containerId
   */
  init(containerId) {
    const container = document.getElementById(containerId) || document;

    container.querySelectorAll('.accordion-header').forEach(header => {
      header.addEventListener('click', () => {
        const item = header.closest('.accordion-item');
        const isOpen = item.classList.contains('open');

        // Optional: close others
        // item.parentElement.querySelectorAll('.accordion-item').forEach(i => i.classList.remove('open'));

        item.classList.toggle('open', !isOpen);
      });
    });
  }
};

/* ---- Global Search ---- */
const GlobalSearch = {
  init() {
    const searchInput = document.getElementById('globalSearchInput');
    if (!searchInput) return;

    const resultsDropdown = document.getElementById('searchResultsDropdown');
    if (!resultsDropdown) return;

    searchInput.addEventListener('input', debounce((e) => {
      const query = e.target.value.trim();
      if (query.length < 2) {
        resultsDropdown.classList.remove('active');
        return;
      }

      const filter = document.getElementById('searchFilter')?.value || 'all';
      GlobalSearch.search(query, filter, resultsDropdown);
    }, 300));

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.topbar-search')) {
        resultsDropdown.classList.remove('active');
      }
    });
  },

  search(query, filter, dropdown) {
    const results = [];

    // Search leads
    if (filter === 'all' || filter === 'lead') {
      const leads = DB.search('leads', query, ['name', 'email', 'phone', 'company']);
      leads.slice(0, 5).forEach(l => results.push({
        type: 'Lead',
        title: l.name,
        subtitle: l.email || l.phone,
        url: 'modules/leads.html',
        icon: '👤'
      }));
    }

    // Search tickets
    if (filter === 'all' || filter === 'ticket') {
      const tickets = DB.search('tickets', query, ['subject', 'seqId', 'customerName']);
      tickets.slice(0, 5).forEach(t => results.push({
        type: 'Ticket',
        title: `${t.seqId || ''} ${t.subject}`,
        subtitle: t.customerName,
        url: 'modules/tickets.html',
        icon: '🎫'
      }));
    }

    // Search tasks
    if (filter === 'all' || filter === 'task') {
      const tasks = DB.search('tasks', query, ['title', 'description']);
      tasks.slice(0, 5).forEach(t => results.push({
        type: 'Task',
        title: t.title,
        subtitle: t.project || '',
        url: 'modules/tasks.html',
        icon: '✅'
      }));
    }

    // Search contacts/users
    if (filter === 'all' || filter === 'contact') {
      const users = DB.search('users', query, ['name', 'email', 'phone']);
      users.slice(0, 3).forEach(u => results.push({
        type: 'Contact',
        title: u.name,
        subtitle: u.email,
        url: 'modules/users.html',
        icon: '📇'
      }));
    }

    GlobalSearch.renderResults(results, dropdown, query);
  },

  renderResults(results, dropdown, query) {
    if (results.length === 0) {
      dropdown.innerHTML = `
        <div style="padding: 20px; text-align: center; color: var(--text-muted); font-size: var(--text-sm);">
          No results found for "${query}"
        </div>
      `;
      dropdown.classList.add('active');
      return;
    }

    // Group by type
    const grouped = {};
    results.forEach(r => {
      if (!grouped[r.type]) grouped[r.type] = [];
      grouped[r.type].push(r);
    });

    let html = '';
    Object.entries(grouped).forEach(([type, items]) => {
      html += `<div class="search-group">
        <div class="search-group-title">${type}s</div>
        ${items.map(item => {
          // Determine correct path
          const currentPath = window.location.pathname;
          const prefix = currentPath.includes('/modules/') ? '../' : '';
          return `
          <a href="${prefix}${item.url}" class="search-result-item">
            <span style="font-size: 16px;">${item.icon}</span>
            <div>
              <div style="font-weight: 500; font-size: var(--text-sm);">${item.title}</div>
              ${item.subtitle ? `<div style="font-size: var(--text-xs); color: var(--text-muted);">${item.subtitle}</div>` : ''}
            </div>
          </a>`;
        }).join('')}
      </div>`;
    });

    dropdown.innerHTML = html;
    dropdown.classList.add('active');
  }
};

/* ---- Pagination Renderer ---- */
const PaginationUI = {
  /**
   * Render pagination controls
   * @param {string} containerId - Container element ID
   * @param {Object} pageData - { page, totalPages, total, perPage }
   * @param {Function} onPageChange - Callback with new page number
   */
  render(containerId, pageData, onPageChange) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const { page, totalPages, total, perPage } = pageData;
    const start = (page - 1) * perPage + 1;
    const end = Math.min(page * perPage, total);

    let pagesHTML = '';

    // Previous button
    pagesHTML += `<button class="pagination-btn" ${page <= 1 ? 'disabled' : ''} data-page="${page - 1}">
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
    </button>`;

    // Page numbers
    const maxVisible = 5;
    let startPage = Math.max(1, page - Math.floor(maxVisible / 2));
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);
    startPage = Math.max(1, endPage - maxVisible + 1);

    if (startPage > 1) {
      pagesHTML += `<button class="pagination-btn" data-page="1">1</button>`;
      if (startPage > 2) pagesHTML += `<span style="padding: 0 4px; color: var(--text-muted);">...</span>`;
    }

    for (let i = startPage; i <= endPage; i++) {
      pagesHTML += `<button class="pagination-btn ${i === page ? 'active' : ''}" data-page="${i}">${i}</button>`;
    }

    if (endPage < totalPages) {
      if (endPage < totalPages - 1) pagesHTML += `<span style="padding: 0 4px; color: var(--text-muted);">...</span>`;
      pagesHTML += `<button class="pagination-btn" data-page="${totalPages}">${totalPages}</button>`;
    }

    // Next button
    pagesHTML += `<button class="pagination-btn" ${page >= totalPages ? 'disabled' : ''} data-page="${page + 1}">
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
    </button>`;

    container.innerHTML = `
      <div class="pagination">
        <div class="pagination-info">
          Showing ${total > 0 ? start : 0} to ${end} of ${total} entries
        </div>
        <div class="pagination-controls">${pagesHTML}</div>
      </div>
    `;

    // Bind page click events
    container.querySelectorAll('.pagination-btn[data-page]').forEach(btn => {
      btn.addEventListener('click', () => {
        const newPage = parseInt(btn.dataset.page);
        if (newPage >= 1 && newPage <= totalPages && newPage !== page) {
          onPageChange(newPage);
        }
      });
    });
  }
};
