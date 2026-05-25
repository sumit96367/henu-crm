/* ============================================================
   RBAC.JS — Role-Based Access Control Engine
   CRM Application | All-in-One
   ============================================================ */

const RBAC = {
  ROLES_KEY: 'roles',

  modules: [
    'dashboard','leads','tickets','tasks','sales',
    'quotation','sale_order','general','users','hr',
    'master','developers','billing'
  ],

  permissions: ['view','create','edit','delete','export'],

  moduleLabels: {
    dashboard: 'Dashboard', leads: 'Leads', tickets: 'Tickets',
    tasks: 'Tasks', sales: 'Sales', quotation: 'Quotation',
    sale_order: 'Sale Order', general: 'General', users: 'Users',
    hr: 'HR', master: 'Master', developers: 'Developers', billing: 'Billing'
  },

  /** Initialize RBAC — seed roles if not present */
  init() {
    const existing = DB.getObject(RBAC.ROLES_KEY);
    if (!existing || Object.keys(existing).length === 0) {
      RBAC.seedDefaultRoles();
    }
  },

  /** Seed default role permissions */
  seedDefaultRoles() {
    const all   = true;
    const none  = false;
    const view  = (p) => p === 'view';
    const vc    = (p) => p === 'view' || p === 'create';
    const ve    = (p) => p === 'view' || p === 'edit';
    const noD   = (p) => p !== 'delete';      // all except delete
    const noDE  = (p) => p === 'view' || p === 'create' || p === 'export';

    /* Permission matrix per role
       Format: module → function(perm) → boolean */
    const matrix = {
      admin: {
        dashboard: () => all, leads: () => all, tickets: () => all,
        tasks: () => all, sales: () => all, quotation: () => all,
        sale_order: () => all, general: () => all, users: () => all,
        hr: () => all, master: () => all, developers: () => all, billing: () => all
      },
      manager: {
        dashboard: () => all, leads: () => all, tickets: () => all,
        tasks: () => all, sales: () => all, quotation: () => all,
        sale_order: () => all, general: () => all,
        users: noD, hr: view, master: ve, developers: view, billing: () => all
      },
      sales_agent: {
        dashboard: view, leads: noD, tickets: vc, tasks: vc,
        sales: noD, quotation: noD, sale_order: noD, general: () => all,
        users: () => none, hr: () => none, master: () => none,
        developers: () => none, billing: view
      },
      support_agent: {
        dashboard: view, leads: view, tickets: noD, tasks: view,
        sales: () => none, quotation: () => none, sale_order: () => none,
        general: vc, users: () => none, hr: () => none, master: () => none,
        developers: () => none, billing: () => none
      },
      hr_manager: {
        dashboard: view, leads: () => none, tickets: () => none,
        tasks: view, sales: () => none, quotation: () => none,
        sale_order: () => none, general: vc, users: () => none,
        hr: () => all, master: ve, developers: () => none, billing: () => none
      }
    };

    const roles = {};
    Object.entries(matrix).forEach(([roleKey, moduleFns]) => {
      roles[roleKey] = {
        name: roleKey === 'sales_agent' ? 'Sales Agent'
            : roleKey === 'support_agent' ? 'Support Agent'
            : roleKey === 'hr_manager' ? 'HR Manager'
            : capitalize(roleKey),
        description: '',
        isSystem: true,
        permissions: {}
      };
      RBAC.modules.forEach(mod => {
        roles[roleKey].permissions[mod] = {};
        const fn = moduleFns[mod] || (() => false);
        RBAC.permissions.forEach(perm => {
          const result = fn(perm);
          roles[roleKey].permissions[mod][perm] = result === true || result === all;
        });
      });
    });

    DB.setObject(RBAC.ROLES_KEY, roles);
    return roles;
  },

  /** Check if current user has permission */
  can(module, action) {
    const session = Auth.getSession();
    if (!session) return false;
    if (session.role === 'admin') return true;

    let roles = DB.getObject(RBAC.ROLES_KEY);
    if (!roles) roles = RBAC.seedDefaultRoles();

    const roleKey = session.roleId || session.role;
    const role = roles[roleKey];
    if (!role || !role.permissions) return false;

    const modPerms = role.permissions[module];
    if (!modPerms) return false;

    return modPerms[action] === true;
  },

  canAccess(module) {
    return RBAC.can(module, 'view');
  },

  /** Hide element if user lacks permission */
  hideIfCannot(module, action, selector) {
    const elements = typeof selector === 'string'
      ? document.querySelectorAll(selector)
      : [selector];
    elements.forEach(el => {
      if (el) el.style.display = RBAC.can(module, action) ? '' : 'none';
    });
  },

  showIf(module, action, selector) {
    RBAC.hideIfCannot(module, action, selector);
  },

  /** Check permission and show error toast if not allowed */
  require(module, action) {
    if (!RBAC.can(module, action)) {
      Toast.error('You do not have permission to perform this action.');
      return false;
    }
    return true;
  },

  /** Filter sidebar nav items by user permissions */
  filterNav() {
    const navMapping = {
      'dashboard': 'dashboard', 'leads': 'leads', 'tickets': 'tickets',
      'tasks': 'tasks', 'sales': 'sales', 'quotation': 'quotation',
      'sale-order': 'sale_order', 'general': 'general', 'users': 'users',
      'hr': 'hr', 'master': 'master', 'developers': 'developers', 'billing': 'billing'
    };
    document.querySelectorAll('.nav-item[data-module]').forEach(item => {
      const moduleAttr = item.dataset.module;
      const module = navMapping[moduleAttr] || moduleAttr;
      item.style.display = RBAC.canAccess(module) ? '' : 'none';
    });
  },

  getAllRoles()              { return DB.getObject(RBAC.ROLES_KEY) || {}; },
  getPermissions(roleKey)   { return (RBAC.getAllRoles())[roleKey] || null; },

  setPermissions(roleKey, permissions) {
    const roles = RBAC.getAllRoles();
    if (roles[roleKey]) {
      roles[roleKey].permissions = permissions;
      DB.setObject(RBAC.ROLES_KEY, roles);
    }
  },

  createRole(roleKey, name, description, permissions) {
    const roles = RBAC.getAllRoles();
    roles[roleKey] = { name, description, isSystem: false, permissions: permissions || {} };
    if (!permissions) {
      RBAC.modules.forEach(mod => {
        roles[roleKey].permissions[mod] = {};
        RBAC.permissions.forEach(p => { roles[roleKey].permissions[mod][p] = false; });
      });
    }
    DB.setObject(RBAC.ROLES_KEY, roles);
  },

  deleteRole(roleKey) {
    const roles = RBAC.getAllRoles();
    if (roles[roleKey]?.isSystem) return false;
    delete roles[roleKey];
    DB.setObject(RBAC.ROLES_KEY, roles);
    return true;
  },

  getRoleName(roleKey) {
    const roles = RBAC.getAllRoles();
    return roles[roleKey]?.name || capitalize((roleKey || '').replace(/_/g, ' '));
  },

  getRoleOptions() {
    return Object.entries(RBAC.getAllRoles()).map(([key, role]) => ({ value: key, label: role.name }));
  }
};
