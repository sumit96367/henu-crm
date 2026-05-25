/* ============================================================
   APP.JS — App Bootstrap, Routing, Layout Injection
   CRM Application | All-in-One
   ============================================================ */

/**
 * App — Main application bootstrap
 * Handles layout injection, initialization, and global event setup
 */
const App = {
  /**
   * Initialize the application on every protected page
   */
  init() {
    // Load seed data on first visit
    if (!DB.isSeeded() && typeof SeedData !== 'undefined') {
      SeedData.seed();
    }

    // Auth guard — redirect to login if not authenticated
    if (!Auth.guard()) return;

    // Initialize RBAC
    RBAC.init();

    // Inject layout (sidebar + topbar)
    App.injectLayout();

    // Initialize UI components
    Sidebar.init();
    ProfileMenu.init();
    NotificationPanel.init();
    GlobalSearch.init();

    // Apply RBAC to navigation
    RBAC.filterNav();

    // Add page enter animation
    const mainContent = document.querySelector('.main-content');
    if (mainContent) {
      mainContent.classList.add('page-enter');
    }

    // Populate user info in sidebar and topbar
    App.populateUserInfo();
  },

  /**
   * Inject sidebar and topbar HTML into the page
   */
  injectLayout() {
    const session = Auth.getSession();
    if (!session) return;

    const isModulePage = window.location.pathname.includes('/modules/');
    const pathPrefix = isModulePage ? '../' : '';

    // Build sidebar HTML
    const sidebarHTML = App.buildSidebar(pathPrefix, session);
    const topbarHTML = App.buildTopbar(pathPrefix, session);

    // Insert sidebar at beginning of body
    const sidebarContainer = document.getElementById('sidebar');
    if (sidebarContainer) {
      sidebarContainer.outerHTML = sidebarHTML;
    } else {
      document.body.insertAdjacentHTML('afterbegin', sidebarHTML);
    }

    // Insert topbar
    const topbarContainer = document.getElementById('topbar');
    if (topbarContainer) {
      topbarContainer.outerHTML = topbarHTML;
    } else {
      const sidebar = document.querySelector('.sidebar');
      if (sidebar) {
        sidebar.insertAdjacentHTML('afterend', topbarHTML);
      }
    }

    // Insert sidebar overlay for mobile
    if (!document.getElementById('sidebarOverlay')) {
      document.body.insertAdjacentHTML('beforeend', '<div class="sidebar-overlay" id="sidebarOverlay"></div>');
    }

    // Apply saved collapsed state
    if (localStorage.getItem('crm_sidebar_collapsed') === 'true') {
      document.querySelector('.sidebar')?.classList.add('collapsed');
      document.body.classList.add('sidebar-collapsed');
    }
  },

  /**
   * Build sidebar navigation HTML
   */
  buildSidebar(prefix, session) {
    const mp = prefix + 'modules/'; // modules path

    return `
    <aside class="sidebar" id="appSidebar">
      <!-- Brand -->
      <div class="sidebar-brand">
        <div class="brand-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
        </div>
        <span class="brand-name">HenuCRM</span>
      </div>

      <!-- User -->
      <div class="sidebar-user">
        <div class="user-avatar" id="sidebarAvatar">${getInitials(session.name)}</div>
        <div class="user-info">
          <div class="user-name" id="sidebarUserName">${session.name}</div>
          <div class="user-role" id="sidebarUserRole">${RBAC.getRoleName(session.role)}</div>
        </div>
      </div>

      <!-- Navigation -->
      <nav class="sidebar-nav" id="sidebarNav">
        <div class="nav-section-label">Main</div>

        <!-- Quick Links -->
        <div class="nav-item" data-module="dashboard">
          <a href="${prefix}quick-links.html" class="nav-item-link">
            <svg class="nav-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
            <span class="nav-label">Quick Links</span>
          </a>
        </div>

        <!-- Dashboard -->
        <div class="nav-item" data-module="dashboard">
          <a href="${prefix}dashboard.html" class="nav-item-link">
            <svg class="nav-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>
            <span class="nav-label">Dashboard</span>
          </a>
        </div>

        <div class="nav-section-label">Modules</div>

        <!-- Master -->
        <div class="nav-item has-submenu" data-module="master">
          <a class="nav-item-link" href="javascript:void(0)">
            <svg class="nav-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>
            <span class="nav-label">Master</span>
            <svg class="nav-chevron" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </a>
          <div class="nav-submenu">
            <div class="nav-item"><a href="${mp}master.html#email" class="nav-item-link"><span class="nav-label">Email</span></a></div>
            <div class="nav-item"><a href="${mp}master.html#expense-type" class="nav-item-link"><span class="nav-label">Expense Type</span></a></div>
            <div class="nav-item has-submenu">
              <a class="nav-item-link" href="javascript:void(0)"><span class="nav-label">HR Management</span>
                <svg class="nav-chevron" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
              </a>
              <div class="nav-submenu">
                <div class="nav-item"><a href="${mp}master.html#departments" class="nav-item-link"><span class="nav-label">Departments</span></a></div>
                <div class="nav-item"><a href="${mp}master.html#time-management" class="nav-item-link"><span class="nav-label">Time Management</span></a></div>
                <div class="nav-item"><a href="${mp}master.html#leave-names" class="nav-item-link"><span class="nav-label">Leave Names</span></a></div>
              </div>
            </div>
            <div class="nav-item"><a href="${mp}master.html#indiamart" class="nav-item-link"><span class="nav-label">IndiaMart Setting</span></a></div>
            <div class="nav-item"><a href="${mp}master.html#item-type" class="nav-item-link"><span class="nav-label">Item Type</span></a></div>
            <div class="nav-item has-submenu">
              <a class="nav-item-link" href="javascript:void(0)"><span class="nav-label">Lead Management</span>
                <svg class="nav-chevron" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
              </a>
              <div class="nav-submenu">
                <div class="nav-item"><a href="${mp}master.html#lead-sources" class="nav-item-link"><span class="nav-label">Lead Sources</span></a></div>
                <div class="nav-item"><a href="${mp}master.html#lead-statuses" class="nav-item-link"><span class="nav-label">Lead Statuses</span></a></div>
              </div>
            </div>
            <div class="nav-item"><a href="${mp}master.html#product-type" class="nav-item-link"><span class="nav-label">Product Types</span></a></div>
            <div class="nav-item has-submenu">
              <a class="nav-item-link" href="javascript:void(0)"><span class="nav-label">Task Management</span>
                <svg class="nav-chevron" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
              </a>
              <div class="nav-submenu">
                <div class="nav-item"><a href="${mp}master.html#task-categories" class="nav-item-link"><span class="nav-label">Task Categories</span></a></div>
                <div class="nav-item"><a href="${mp}master.html#task-priorities" class="nav-item-link"><span class="nav-label">Task Priorities</span></a></div>
              </div>
            </div>
            <div class="nav-item has-submenu">
              <a class="nav-item-link" href="javascript:void(0)"><span class="nav-label">Ticket Management</span>
                <svg class="nav-chevron" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
              </a>
              <div class="nav-submenu">
                <div class="nav-item"><a href="${mp}master.html#error-types" class="nav-item-link"><span class="nav-label">Error Types</span></a></div>
                <div class="nav-item"><a href="${mp}master.html#urgency-types" class="nav-item-link"><span class="nav-label">Urgency Types</span></a></div>
                <div class="nav-item"><a href="${mp}master.html#ticket-statuses" class="nav-item-link"><span class="nav-label">Ticket Statuses</span></a></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Leads -->
        <div class="nav-item has-submenu" data-module="leads">
          <a class="nav-item-link" href="javascript:void(0)">
            <svg class="nav-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            <span class="nav-label">Leads</span>
            <svg class="nav-chevron" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </a>
          <div class="nav-submenu">
            <div class="nav-item"><a href="${mp}leads.html#assign-report" class="nav-item-link"><span class="nav-label">Assign To/By Report</span></a></div>
            <div class="nav-item"><a href="${mp}leads.html#create" class="nav-item-link"><span class="nav-label">Create New Lead</span></a></div>
            <div class="nav-item"><a href="${mp}leads.html#files" class="nav-item-link"><span class="nav-label">File Manager</span></a></div>
            <div class="nav-item"><a href="${mp}leads.html#my-leads" class="nav-item-link"><span class="nav-label">Leads Assigned To Me</span></a></div>
            <div class="nav-item"><a href="${mp}leads.html#summary" class="nav-item-link"><span class="nav-label">Leads Summary</span></a></div>
            <div class="nav-item"><a href="${mp}leads.html" class="nav-item-link"><span class="nav-label">View Leads</span></a></div>
          </div>
        </div>

        <!-- Tickets -->
        <div class="nav-item has-submenu" data-module="tickets">
          <a class="nav-item-link" href="javascript:void(0)">
            <svg class="nav-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5v2"/><path d="M15 11v2"/><path d="M15 17v2"/><path d="M5 5a2 2 0 0 0-2 2v3c1.1 0 2 .9 2 2s-.9 2-2 2v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3c-1.1 0-2-.9-2-2s.9-2 2-2V7a2 2 0 0 0-2-2H5z"/></svg>
            <span class="nav-label">Tickets</span>
            <svg class="nav-chevron" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </a>
          <div class="nav-submenu">
            <div class="nav-item"><a href="${mp}tickets.html#create" class="nav-item-link"><span class="nav-label">Create Ticket</span></a></div>
            <div class="nav-item"><a href="${mp}tickets.html" class="nav-item-link"><span class="nav-label">View Tickets</span></a></div>
          </div>
        </div>

        <!-- Tasks -->
        <div class="nav-item has-submenu" data-module="tasks">
          <a class="nav-item-link" href="javascript:void(0)">
            <svg class="nav-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            <span class="nav-label">Tasks</span>
            <svg class="nav-chevron" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </a>
          <div class="nav-submenu">
            <div class="nav-item"><a href="${mp}tasks.html#create" class="nav-item-link"><span class="nav-label">Create and Assign Task</span></a></div>
            <div class="nav-item"><a href="${mp}tasks.html#projects" class="nav-item-link"><span class="nav-label">Projects</span></a></div>
            <div class="nav-item"><a href="${mp}tasks.html" class="nav-item-link"><span class="nav-label">View Assigned Tasks</span></a></div>
          </div>
        </div>

        <!-- Sales -->
        <div class="nav-item has-submenu" data-module="sales">
          <a class="nav-item-link" href="javascript:void(0)">
            <svg class="nav-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            <span class="nav-label">Sales</span>
            <svg class="nav-chevron" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </a>
          <div class="nav-submenu">
            <div class="nav-item"><a href="${mp}sales.html#map" class="nav-item-link"><span class="nav-label">Map-View Sales Team</span></a></div>
            <div class="nav-item"><a href="${mp}sales.html#performance" class="nav-item-link"><span class="nav-label">Sales Target & Performance</span></a></div>
            <div class="nav-item"><a href="${mp}sales.html#track" class="nav-item-link"><span class="nav-label">Track Sales Team</span></a></div>
            <div class="nav-item"><a href="${mp}sales.html" class="nav-item-link"><span class="nav-label">View Sales</span></a></div>
          </div>
        </div>

        <!-- Quotation -->
        <div class="nav-item has-submenu" data-module="quotation">
          <a class="nav-item-link" href="javascript:void(0)">
            <svg class="nav-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
            <span class="nav-label">Quotation</span>
            <svg class="nav-chevron" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </a>
          <div class="nav-submenu">
            <div class="nav-item"><a href="${mp}quotation.html#create" class="nav-item-link"><span class="nav-label">Create Quotation</span></a></div>
            <div class="nav-item"><a href="${mp}quotation.html" class="nav-item-link"><span class="nav-label">View Quotations</span></a></div>
          </div>
        </div>

        <!-- Sale Order -->
        <div class="nav-item has-submenu" data-module="sale-order">
          <a class="nav-item-link" href="javascript:void(0)">
            <svg class="nav-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
            <span class="nav-label">Sale Order</span>
            <svg class="nav-chevron" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </a>
          <div class="nav-submenu">
            <div class="nav-item"><a href="${mp}sale-order.html#create" class="nav-item-link"><span class="nav-label">Create Sale Order</span></a></div>
            <div class="nav-item"><a href="${mp}sale-order.html" class="nav-item-link"><span class="nav-label">View Sale Orders</span></a></div>
          </div>
        </div>

        <!-- General -->
        <div class="nav-item has-submenu" data-module="general">
          <a class="nav-item-link" href="javascript:void(0)">
            <svg class="nav-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>
            <span class="nav-label">General</span>
            <svg class="nav-chevron" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </a>
          <div class="nav-submenu">
            <div class="nav-item"><a href="${mp}general.html#create" class="nav-item-link"><span class="nav-label">Create Daily Remark</span></a></div>
            <div class="nav-item"><a href="${mp}general.html" class="nav-item-link"><span class="nav-label">View Daily Remarks</span></a></div>
          </div>
        </div>

        <div class="nav-section-label">Admin</div>

        <!-- Users -->
        <div class="nav-item has-submenu" data-module="users">
          <a class="nav-item-link" href="javascript:void(0)">
            <svg class="nav-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            <span class="nav-label">Users</span>
            <svg class="nav-chevron" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </a>
          <div class="nav-submenu">
            <div class="nav-item"><a href="${mp}users.html#roles" class="nav-item-link"><span class="nav-label">Manage Roles</span></a></div>
            <div class="nav-item"><a href="${mp}users.html" class="nav-item-link"><span class="nav-label">Manage Users</span></a></div>
          </div>
        </div>

        <!-- HR -->
        <div class="nav-item has-submenu" data-module="hr">
          <a class="nav-item-link" href="javascript:void(0)">
            <svg class="nav-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
            <span class="nav-label">HR</span>
            <svg class="nav-chevron" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </a>
          <div class="nav-submenu">
            <div class="nav-item"><a href="${mp}hr.html#interview" class="nav-item-link"><span class="nav-label">Interview Schedule</span></a></div>
            <div class="nav-item"><a href="${mp}hr.html#attendance" class="nav-item-link"><span class="nav-label">Attendance Summary</span></a></div>
            <div class="nav-item"><a href="${mp}hr.html#leaves" class="nav-item-link"><span class="nav-label">Leave Requests</span></a></div>
            <div class="nav-item"><a href="${mp}hr.html#login-history" class="nav-item-link"><span class="nav-label">Login History</span></a></div>
            <div class="nav-item"><a href="${mp}hr.html" class="nav-item-link"><span class="nav-label">Manage Employees</span></a></div>
            <div class="nav-item"><a href="${mp}hr.html#expenses" class="nav-item-link"><span class="nav-label">Manage Expenses</span></a></div>
            <div class="nav-item"><a href="${mp}hr.html#extra-pay" class="nav-item-link"><span class="nav-label">Extra Payment</span></a></div>
            <div class="nav-item"><a href="${mp}hr.html#form16" class="nav-item-link"><span class="nav-label">Form16 Requests</span></a></div>
            <div class="nav-item"><a href="${mp}hr.html#holidays" class="nav-item-link"><span class="nav-label">Holidays List</span></a></div>
            <div class="nav-item"><a href="${mp}hr.html#salary" class="nav-item-link"><span class="nav-label">Manage Salary</span></a></div>
            <div class="nav-item"><a href="${mp}hr.html#manual-attendance" class="nav-item-link"><span class="nav-label">Manual Attendance</span></a></div>
          </div>
        </div>

        <!-- Developers -->
        <div class="nav-item has-submenu" data-module="developers">
          <a class="nav-item-link" href="javascript:void(0)">
            <svg class="nav-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
            <span class="nav-label">Developers</span>
            <svg class="nav-chevron" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </a>
          <div class="nav-submenu">
            <div class="nav-item"><a href="${mp}developers.html#create" class="nav-item-link"><span class="nav-label">Create Activity</span></a></div>
            <div class="nav-item"><a href="${mp}developers.html" class="nav-item-link"><span class="nav-label">View Activities</span></a></div>
          </div>
        </div>

        <!-- Billing -->
        <div class="nav-item" data-module="billing">
          <a href="${mp}billing.html" class="nav-item-link">
            <svg class="nav-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
            <span class="nav-label">Billing & Accounting</span>
          </a>
        </div>
      </nav>

      <!-- Sidebar Toggle -->
      <button class="sidebar-toggle" id="sidebarToggle" title="Toggle Sidebar">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
      </button>
    </aside>`;
  },

  /**
   * Build topbar HTML
   */
  buildTopbar(prefix, session) {
    return `
    <header class="topbar" id="appTopbar">
      <!-- Mobile Menu Button -->
      <button class="mobile-menu-btn" id="mobileMenuBtn">
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
      </button>

      <!-- Search -->
      <div class="topbar-search" style="position: relative;">
        <div class="search-wrapper">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <select class="search-filter" id="searchFilter">
            <option value="all">All</option>
            <option value="lead">Leads</option>
            <option value="ticket">Tickets</option>
            <option value="task">Tasks</option>
            <option value="contact">Contacts</option>
          </select>
          <input type="text" class="search-input" id="globalSearchInput" placeholder="Search leads, tickets, tasks...">
        </div>
        <div class="search-results-dropdown" id="searchResultsDropdown"></div>
      </div>

      <!-- Actions -->
      <div class="topbar-actions">
        <!-- Notifications -->
        <div style="position: relative;">
          <button class="topbar-action-btn" id="notifBell" title="Notifications">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
            <span class="notification-badge" id="notifCount">3</span>
          </button>
          <div class="notification-panel" id="notifPanel">
            <div class="notification-panel-header">
              <h4>Notifications</h4>
              <button class="btn btn-ghost btn-xs text-brand">Mark all read</button>
            </div>
            <div class="notification-panel-body" id="notifList">
              <div class="notification-item unread">
                <div class="notif-icon" style="background: var(--info-light); color: var(--info);">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
                </div>
                <div class="notif-content">
                  <div class="notif-text">3 new leads have been assigned to you</div>
                  <div class="notif-time">2 minutes ago</div>
                </div>
              </div>
              <div class="notification-item unread">
                <div class="notif-icon" style="background: var(--warning-light); color: var(--warning);">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                </div>
                <div class="notif-content">
                  <div class="notif-text">Ticket TKT-012 has been escalated</div>
                  <div class="notif-time">15 minutes ago</div>
                </div>
              </div>
              <div class="notification-item">
                <div class="notif-icon" style="background: var(--accent-light); color: var(--accent);">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 4 12 14.01 9 11.01"/></svg>
                </div>
                <div class="notif-content">
                  <div class="notif-text">Quotation QT-005 accepted by client</div>
                  <div class="notif-time">1 hour ago</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Notes -->
        <button class="topbar-action-btn" title="Notes">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/></svg>
        </button>

        <!-- Profile Dropdown -->
        <div class="profile-dropdown" id="profileDropdown">
          <div class="profile-trigger">
            <div class="profile-avatar" id="topbarAvatar">${getInitials(session.name)}</div>
            <span class="profile-name" id="topbarName">${session.name}</span>
            <svg class="profile-chevron" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
          </div>
          <div class="profile-menu">
            <div class="profile-menu-header">
              <div class="pm-name" id="pmName">${session.name}</div>
              <div class="pm-email" id="pmEmail">${session.email}</div>
            </div>
            <a class="profile-menu-item" onclick="App.showProfile()">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              View Profile
            </a>
            <a class="profile-menu-item" onclick="App.showChangePassword()">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              Change Password
            </a>
            <div class="profile-menu-divider"></div>
            <a class="profile-menu-item danger" id="logoutBtn">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
              Logout
            </a>
          </div>
        </div>

        <!-- Power Button -->
        <button class="topbar-action-btn" id="topbarLogoutBtn" title="Logout" style="color: rgba(239, 68, 68, 0.8);">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/></svg>
        </button>
      </div>
    </header>`;
  },

  /**
   * Populate user info in sidebar and topbar
   */
  populateUserInfo() {
    const session = Auth.getSession();
    if (!session) return;

    const initials = getInitials(session.name);

    // Update sidebar
    const sidebarAvatar = document.getElementById('sidebarAvatar');
    if (sidebarAvatar) sidebarAvatar.textContent = initials;

    const sidebarName = document.getElementById('sidebarUserName');
    if (sidebarName) sidebarName.textContent = session.name;

    const sidebarRole = document.getElementById('sidebarUserRole');
    if (sidebarRole) sidebarRole.textContent = RBAC.getRoleName(session.role);

    // Update topbar
    const topbarAvatar = document.getElementById('topbarAvatar');
    if (topbarAvatar) topbarAvatar.textContent = initials;

    const topbarName = document.getElementById('topbarName');
    if (topbarName) topbarName.textContent = session.name;
  },

  /**
   * Show user profile modal
   */
  showProfile() {
    const user = Auth.getCurrentUser();
    if (!user) return;

    Modal.open({
      title: 'My Profile',
      size: 'lg',
      showFooter: false,
      content: `
        <div style="text-align: center; margin-bottom: var(--space-6);">
          <div class="avatar avatar-xl mx-auto mb-4" style="background: ${getAvatarGradient(user.name)}; margin: 0 auto 16px;">
            ${getInitials(user.name)}
          </div>
          <h3 style="margin-bottom: 4px;">${user.name}</h3>
          <p style="color: var(--text-muted); margin: 0;">${RBAC.getRoleName(user.role)}</p>
        </div>
        <div class="grid grid-cols-2" style="gap: var(--space-4);">
          <div class="form-group">
            <label class="form-label">Email</label>
            <div style="color: var(--text-secondary); font-size: var(--text-sm);">${user.email}</div>
          </div>
          <div class="form-group">
            <label class="form-label">Phone</label>
            <div style="color: var(--text-secondary); font-size: var(--text-sm);">${user.phone || '—'}</div>
          </div>
          <div class="form-group">
            <label class="form-label">Department</label>
            <div style="color: var(--text-secondary); font-size: var(--text-sm);">${user.department || '—'}</div>
          </div>
          <div class="form-group">
            <label class="form-label">Last Login</label>
            <div style="color: var(--text-secondary); font-size: var(--text-sm);">${DateHelper.format(user.lastLogin, 'datetime')}</div>
          </div>
        </div>
      `
    });
  },

  /**
   * Show change password modal
   */
  showChangePassword() {
    Modal.open({
      title: 'Change Password',
      confirmText: 'Update Password',
      content: `
        <div class="form-group">
          <label class="form-label">Current Password <span class="required">*</span></label>
          <input type="password" class="form-control" id="cpCurrentPwd" required>
        </div>
        <div class="form-group">
          <label class="form-label">New Password <span class="required">*</span></label>
          <input type="password" class="form-control" id="cpNewPwd" required>
        </div>
        <div class="form-group">
          <label class="form-label">Confirm New Password <span class="required">*</span></label>
          <input type="password" class="form-control" id="cpConfirmPwd" required>
        </div>
      `,
      onConfirm: () => {
        const current = document.getElementById('cpCurrentPwd').value;
        const newPwd = document.getElementById('cpNewPwd').value;
        const confirm = document.getElementById('cpConfirmPwd').value;

        if (!current || !newPwd || !confirm) {
          Toast.warning('All fields are required.');
          return;
        }

        if (newPwd !== confirm) {
          Toast.error('New passwords do not match.');
          return;
        }

        const result = Auth.changePassword(current, newPwd);
        if (result.success) {
          Toast.success(result.message);
        } else {
          Toast.error(result.message);
        }
      }
    });
  }
};

/* Initialize when DOM is ready */
document.addEventListener('DOMContentLoaded', () => {
  // Don't init on login page
  const isLoginPage = window.location.pathname.endsWith('index.html') ||
    window.location.pathname === '/' ||
    window.location.pathname.endsWith('/');

  // Check if this is the login page (has login form)
  const loginForm = document.getElementById('loginForm');
  if (loginForm) return; // Don't inject layout on login page

  App.init();
});
