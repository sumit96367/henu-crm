/* ============================================================
   SEED.JS — Demo Seed Data for localStorage
   CRM Application | All-in-One
   Seeds realistic Indian business data on first load
   ============================================================ */

const SeedData = {
  seed() {
    if (DB.isSeeded()) return;

    console.log('🌱 Seeding CRM demo data...');

    SeedData.seedUsers();
    SeedData.seedLeads();
    SeedData.seedTickets();
    SeedData.seedProjects();
    SeedData.seedTasks();
    SeedData.seedSales();
    SeedData.seedQuotations();
    SeedData.seedSaleOrders();
    SeedData.seedEmployees();
    SeedData.seedAttendance();
    SeedData.seedLeaves();
    SeedData.seedSalary();
    SeedData.seedHolidays();
    SeedData.seedActivities();
    SeedData.seedInvoices();
    SeedData.seedRemarks();
    SeedData.seedMasterData();

    // Initialize RBAC roles
    RBAC.seedDefaultRoles();

    DB.markSeeded();
    console.log('✅ CRM demo data seeded successfully!');
  },

  /* ---- Users ---- */
  seedUsers() {
    const users = [
      { id: 'u1', name: 'Rajesh Kumar', email: 'admin@crm.com', password: 'Admin@123', phone: '9876543210', role: 'admin', roleId: 'admin', department: 'Management', designation: 'Administrator', status: 'active', loginStatus: 'offline', lastLogin: SeedData._daysAgo(0), avatar: null },
      { id: 'u2', name: 'Priya Sharma', email: 'manager@crm.com', password: 'Manager@123', phone: '9876543211', role: 'manager', roleId: 'manager', department: 'Sales', designation: 'Sales Manager', status: 'active', loginStatus: 'offline', lastLogin: SeedData._daysAgo(0), avatar: null },
      { id: 'u3', name: 'Amit Patel', email: 'sales@crm.com', password: 'Sales@123', phone: '9876543212', role: 'sales_agent', roleId: 'sales_agent', department: 'Sales', designation: 'Sales Executive', status: 'active', loginStatus: 'offline', lastLogin: SeedData._daysAgo(1), avatar: null },
      { id: 'u4', name: 'Neha Gupta', email: 'neha@crm.com', password: 'Neha@123', phone: '9876543213', role: 'support_agent', roleId: 'support_agent', department: 'Support', designation: 'Support Executive', status: 'active', loginStatus: 'offline', lastLogin: SeedData._daysAgo(0), avatar: null },
      { id: 'u5', name: 'Vikram Singh', email: 'vikram@crm.com', password: 'Vikram@123', phone: '9876543214', role: 'sales_agent', roleId: 'sales_agent', department: 'Sales', designation: 'Senior Sales Executive', status: 'active', loginStatus: 'offline', lastLogin: SeedData._daysAgo(2), avatar: null },
      { id: 'u6', name: 'Ananya Reddy', email: 'ananya@crm.com', password: 'Ananya@123', phone: '9876543215', role: 'hr_manager', roleId: 'hr_manager', department: 'HR', designation: 'HR Manager', status: 'active', loginStatus: 'offline', lastLogin: SeedData._daysAgo(1), avatar: null },
      { id: 'u7', name: 'Rohit Mehta', email: 'rohit@crm.com', password: 'Rohit@123', phone: '9876543216', role: 'sales_agent', roleId: 'sales_agent', department: 'Sales', designation: 'Business Development', status: 'active', loginStatus: 'offline', lastLogin: SeedData._daysAgo(3), avatar: null },
      { id: 'u8', name: 'Deepika Jain', email: 'deepika@crm.com', password: 'Deepika@123', phone: '9876543217', role: 'support_agent', roleId: 'support_agent', department: 'Support', designation: 'Technical Support', status: 'inactive', loginStatus: 'offline', lastLogin: SeedData._daysAgo(15), avatar: null }
    ];
    users.forEach(u => { u.createdAt = SeedData._daysAgo(90); u.updatedAt = SeedData._daysAgo(0); });
    DB.set('users', users);
  },

  /* ---- Leads ---- */
  seedLeads() {
    const statuses = ['New', 'Follow-Up', 'Closed', 'Not Interested', 'Suspect', 'Prospect'];
    const sources = ['IndiaMart', 'Website', 'Referral', 'Cold Call', 'LinkedIn', 'Trade Show', 'Google Ads'];
    const leads = [
      { name: 'TechnoSoft Solutions', phone: '9123456001', email: 'info@technosoft.in', company: 'TechnoSoft Pvt Ltd', source: 'IndiaMart', product: 'ERP Software', assignedTo: 'u3', assignedBy: 'u2', status: 'New', followUpDate: SeedData._daysFromNow(2), notes: 'Interested in ERP for manufacturing' },
      { name: 'GreenLeaf Organics', phone: '9123456002', email: 'purchase@greenleaf.co', company: 'GreenLeaf Organics', source: 'Website', product: 'CRM System', assignedTo: 'u5', assignedBy: 'u2', status: 'Follow-Up', followUpDate: SeedData._daysFromNow(1), notes: 'Follow up on pricing discussion' },
      { name: 'Bharath Electricals', phone: '9123456003', email: 'bharath.elec@gmail.com', company: 'Bharath Electricals', source: 'Referral', product: 'Billing Software', assignedTo: 'u3', assignedBy: 'u2', status: 'Prospect', followUpDate: SeedData._daysFromNow(3), notes: 'Referred by existing client Suresh' },
      { name: 'MegaSteel Industries', phone: '9123456004', email: 'procurement@megasteel.in', company: 'MegaSteel Industries', source: 'Trade Show', product: 'Inventory Management', assignedTo: 'u7', assignedBy: 'u2', status: 'Follow-Up', followUpDate: SeedData._daysAgo(1), notes: 'Met at IndiaExpo 2025' },
      { name: 'Sunrise Pharma', phone: '9123456005', email: 'admin@sunrisepharma.com', company: 'Sunrise Pharma Ltd', source: 'Google Ads', product: 'HR Software', assignedTo: 'u5', assignedBy: 'u2', status: 'New', followUpDate: SeedData._daysFromNow(5), notes: 'Looking for attendance management' },
      { name: 'NovaTech Systems', phone: '9123456006', email: 'sales@novatech.in', company: 'NovaTech Systems', source: 'LinkedIn', product: 'Custom Development', assignedTo: 'u3', assignedBy: 'u1', status: 'Closed', followUpDate: SeedData._daysAgo(5), notes: 'Deal closed ₹4,50,000' },
      { name: 'Krishna Textiles', phone: '9123456007', email: 'krishna.textiles@yahoo.com', company: 'Krishna Textiles', source: 'Cold Call', product: 'ERP Software', assignedTo: 'u7', assignedBy: 'u2', status: 'Not Interested', followUpDate: SeedData._daysAgo(10), notes: 'Already using competitor product' },
      { name: 'Diamond Auto Parts', phone: '9123456008', email: 'diamond.auto@gmail.com', company: 'Diamond Auto Parts', source: 'IndiaMart', product: 'Billing Software', assignedTo: 'u3', assignedBy: 'u2', status: 'Suspect', followUpDate: SeedData._daysFromNow(4), notes: 'Budget concerns, needs follow up' },
      { name: 'Prism Infotech', phone: '9123456009', email: 'contact@prism.tech', company: 'Prism Infotech Pvt Ltd', source: 'Website', product: 'CRM System', assignedTo: 'u5', assignedBy: 'u2', status: 'New', followUpDate: SeedData._daysFromNow(1), notes: 'Startup looking for CRM solution' },
      { name: 'Royal Constructions', phone: '9123456010', email: 'info@royalcon.in', company: 'Royal Constructions', source: 'Referral', product: 'Project Management', assignedTo: 'u7', assignedBy: 'u1', status: 'Prospect', followUpDate: SeedData._daysFromNow(7), notes: 'Large construction company, potential big deal' },
      { name: 'Vivaan Foods', phone: '9123456011', email: 'purchase@vivaanfoods.com', company: 'Vivaan Foods Pvt Ltd', source: 'IndiaMart', product: 'Inventory Management', assignedTo: 'u3', assignedBy: 'u2', status: 'Follow-Up', followUpDate: SeedData._daysFromNow(0), notes: 'Scheduled demo today' },
      { name: 'Skyline Properties', phone: '9123456012', email: 'skyline.prop@outlook.com', company: 'Skyline Properties', source: 'Google Ads', product: 'CRM System', assignedTo: 'u5', assignedBy: 'u2', status: 'New', followUpDate: SeedData._daysFromNow(3), notes: 'Real estate company needs lead tracking' },
      { name: 'Apex Manufacturing', phone: '9123456013', email: 'ops@apexmfg.in', company: 'Apex Manufacturing Ltd', source: 'Trade Show', product: 'ERP Software', assignedTo: 'u7', assignedBy: 'u2', status: 'Follow-Up', followUpDate: SeedData._daysAgo(2), notes: 'Missed follow-up, reschedule urgently' },
      { name: 'Zenith Softwares', phone: '9123456014', email: 'info@zenithsw.com', company: 'Zenith Softwares', source: 'LinkedIn', product: 'Custom Development', assignedTo: 'u3', assignedBy: 'u1', status: 'Closed', followUpDate: SeedData._daysAgo(8), notes: 'Project signed ₹2,80,000' },
      { name: 'Patel Chemicals', phone: '9123456015', email: 'chem.patel@gmail.com', company: 'Patel Chemicals', source: 'Cold Call', product: 'Billing Software', assignedTo: 'u5', assignedBy: 'u2', status: 'New', followUpDate: SeedData._daysFromNow(6), notes: 'Small business, needs simple billing' },
      { name: 'Harmony Interiors', phone: '9123456016', email: 'design@harmonyinteriors.in', company: 'Harmony Interiors', source: 'Website', product: 'CRM System', assignedTo: 'u3', assignedBy: 'u2', status: 'Follow-Up', followUpDate: SeedData._daysFromNow(2), notes: 'Interior design firm' },
      { name: 'BlueOcean Logistics', phone: '9123456017', email: 'info@blueocean.in', company: 'BlueOcean Logistics', source: 'Referral', product: 'Fleet Management', assignedTo: 'u7', assignedBy: 'u2', status: 'Prospect', followUpDate: SeedData._daysFromNow(4), notes: 'Large fleet, high-value potential' },
      { name: 'Metro Healthcare', phone: '9123456018', email: 'admin@metrohealth.in', company: 'Metro Healthcare', source: 'Google Ads', product: 'HR Software', assignedTo: 'u5', assignedBy: 'u2', status: 'Suspect', followUpDate: SeedData._daysFromNow(5), notes: 'Hospital chain, needs HR module' },
      { name: 'Global Exports Ltd', phone: '9123456019', email: 'export@globalltd.com', company: 'Global Exports Ltd', source: 'IndiaMart', product: 'ERP Software', assignedTo: 'u3', assignedBy: 'u1', status: 'Closed', followUpDate: SeedData._daysAgo(3), notes: 'Lost to competitor — price mismatch' },
      { name: 'SecureNet IT', phone: '9123456020', email: 'bizdev@securenet.in', company: 'SecureNet IT Solutions', source: 'LinkedIn', product: 'Custom Development', assignedTo: 'u7', assignedBy: 'u2', status: 'New', followUpDate: SeedData._daysFromNow(1), notes: 'Cybersecurity firm needs internal tools' }
    ];

    leads.forEach((l, i) => {
      l.id = `ld-${i + 1}`;
      l.seqId = `LD-${String(i + 1).padStart(3, '0')}`;
      l.createdAt = SeedData._daysAgo(Math.floor(Math.random() * 30));
      l.updatedAt = SeedData._daysAgo(Math.floor(Math.random() * 5));
      l.createdBy = l.assignedBy;
    });
    DB.set('leads', leads);
  },

  /* ---- Tickets ---- */
  seedTickets() {
    const tickets = [
      { subject: 'Login page not loading', customerName: 'TechnoSoft Solutions', phone: '9123456001', email: 'support@technosoft.in', errorType: 'Bug', urgency: 'High', status: 'Open', description: 'Users unable to access login page since morning. Shows blank white screen.', assignedTo: 'u4' },
      { subject: 'Invoice PDF not generating', customerName: 'GreenLeaf Organics', phone: '9123456002', email: 'help@greenleaf.co', errorType: 'Bug', urgency: 'Critical', status: 'In Progress', description: 'Invoice download button gives error 500. Production blocker.', assignedTo: 'u4' },
      { subject: 'Feature request: Dark mode', customerName: 'Prism Infotech', phone: '9123456009', email: 'feedback@prism.tech', errorType: 'Feature Request', urgency: 'Low', status: 'Open', description: 'Client requesting dark mode support for the CRM dashboard.', assignedTo: 'u8' },
      { subject: 'Data export failing for large datasets', customerName: 'MegaSteel Industries', phone: '9123456004', email: 'it@megasteel.in', errorType: 'Performance', urgency: 'Medium', status: 'Open', description: 'Excel export times out when exporting more than 10,000 rows.', assignedTo: 'u4' },
      { subject: 'Mobile layout broken on dashboard', customerName: 'Skyline Properties', phone: '9123456012', email: 'support@skyline.com', errorType: 'UI/UX', urgency: 'Medium', status: 'Resolved', description: 'Dashboard charts overflow on mobile screens. Fixed by responsive update.', assignedTo: 'u4' },
      { subject: 'Email notifications not sent', customerName: 'Bharath Electricals', phone: '9123456003', email: 'it@bharath.com', errorType: 'Bug', urgency: 'High', status: 'In Progress', description: 'SMTP configuration seems incorrect. No follow-up emails being sent.', assignedTo: 'u8' },
      { subject: 'Cannot assign leads to new user', customerName: 'Royal Constructions', phone: '9123456010', email: 'admin@royalcon.in', errorType: 'Bug', urgency: 'Medium', status: 'Open', description: 'New user created but not appearing in lead assignment dropdown.', assignedTo: 'u4' },
      { subject: 'Billing module rounding errors', customerName: 'Diamond Auto Parts', phone: '9123456008', email: 'accounts@diamond.com', errorType: 'Bug', urgency: 'High', status: 'Resolved', description: 'Tax calculations showing ₹0.01 rounding discrepancy on large invoices.', assignedTo: 'u4' },
      { subject: 'Request for API integration guide', customerName: 'NovaTech Systems', phone: '9123456006', email: 'dev@novatech.in', errorType: 'Documentation', urgency: 'Low', status: 'Closed', description: 'Client needs API documentation for third-party integration.', assignedTo: 'u8' },
      { subject: 'Slow page load on reports', customerName: 'Vivaan Foods', phone: '9123456011', email: 'support@vivaanfoods.com', errorType: 'Performance', urgency: 'Medium', status: 'Open', description: 'Monthly reports page takes 15+ seconds to load.', assignedTo: 'u4' }
    ];

    tickets.forEach((t, i) => {
      t.id = `tk-${i + 1}`;
      t.seqId = `TKT-${String(i + 1).padStart(3, '0')}`;
      t.createdAt = SeedData._daysAgo(Math.floor(Math.random() * 20));
      t.updatedAt = SeedData._daysAgo(Math.floor(Math.random() * 3));
      t.createdBy = 'u1';
    });
    DB.set('tickets', tickets);
  },

  /* ---- Projects ---- */
  seedProjects() {
    const projects = [
      { id: 'p1', name: 'CRM v2.0 Redesign', description: 'Complete redesign of the CRM dashboard and modules', startDate: SeedData._daysAgo(30), endDate: SeedData._daysFromNow(60), status: 'In Progress', team: ['u1', 'u3', 'u5'], createdBy: 'u1', createdAt: SeedData._daysAgo(30), updatedAt: SeedData._daysAgo(1) },
      { id: 'p2', name: 'Mobile App Development', description: 'Build native mobile apps for iOS and Android', startDate: SeedData._daysAgo(15), endDate: SeedData._daysFromNow(90), status: 'In Progress', team: ['u1', 'u7'], createdBy: 'u1', createdAt: SeedData._daysAgo(15), updatedAt: SeedData._daysAgo(2) },
      { id: 'p3', name: 'Client Onboarding Automation', description: 'Automate the client onboarding workflow with email sequences', startDate: SeedData._daysAgo(60), endDate: SeedData._daysAgo(5), status: 'Completed', team: ['u2', 'u3', 'u4'], createdBy: 'u2', createdAt: SeedData._daysAgo(60), updatedAt: SeedData._daysAgo(5) }
    ];
    DB.set('projects', projects);
  },

  /* ---- Tasks ---- */
  seedTasks() {
    const tasks = [
      { id: 't1', title: 'Design new dashboard layout', project: 'CRM v2.0 Redesign', projectId: 'p1', assignedTo: ['u3'], dueDate: SeedData._daysFromNow(5), priority: 'High', status: 'In Progress', description: 'Create wireframes and high-fidelity mockups for the new dashboard', createdBy: 'u1' },
      { id: 't2', title: 'Implement lead scoring algorithm', project: 'CRM v2.0 Redesign', projectId: 'p1', assignedTo: ['u5'], dueDate: SeedData._daysFromNow(10), priority: 'Medium', status: 'To Do', description: 'Build an automated lead scoring system based on engagement metrics', createdBy: 'u2' },
      { id: 't3', title: 'Fix email notification bug', project: 'CRM v2.0 Redesign', projectId: 'p1', assignedTo: ['u4'], dueDate: SeedData._daysFromNow(2), priority: 'Critical', status: 'In Progress', description: 'SMTP config causing emails to fail. Debug and fix.', createdBy: 'u1' },
      { id: 't4', title: 'Write API documentation', project: 'Mobile App Development', projectId: 'p2', assignedTo: ['u7'], dueDate: SeedData._daysFromNow(15), priority: 'Low', status: 'To Do', description: 'Document all REST API endpoints for mobile team', createdBy: 'u1' },
      { id: 't5', title: 'Setup CI/CD pipeline', project: 'Mobile App Development', projectId: 'p2', assignedTo: ['u1'], dueDate: SeedData._daysFromNow(7), priority: 'High', status: 'Review', description: 'Configure GitHub Actions for automated build and deployment', createdBy: 'u1' },
      { id: 't6', title: 'Create onboarding email templates', project: 'Client Onboarding Automation', projectId: 'p3', assignedTo: ['u2'], dueDate: SeedData._daysAgo(10), priority: 'Medium', status: 'Completed', description: 'Design 5 email templates for the onboarding sequence', createdBy: 'u2' },
      { id: 't7', title: 'User acceptance testing', project: 'CRM v2.0 Redesign', projectId: 'p1', assignedTo: ['u3', 'u5'], dueDate: SeedData._daysFromNow(20), priority: 'Medium', status: 'To Do', description: 'Conduct UAT with 3 pilot clients', createdBy: 'u2' },
      { id: 't8', title: 'Migrate database schema', project: 'CRM v2.0 Redesign', projectId: 'p1', assignedTo: ['u1'], dueDate: SeedData._daysFromNow(3), priority: 'Critical', status: 'To Do', description: 'Update DB schema for new features, write migration scripts', createdBy: 'u1' },
      { id: 't9', title: 'Performance optimization sprint', project: 'CRM v2.0 Redesign', projectId: 'p1', assignedTo: ['u7'], dueDate: SeedData._daysFromNow(12), priority: 'High', status: 'To Do', description: 'Optimize page load times to under 2 seconds', createdBy: 'u1' },
      { id: 't10', title: 'Setup push notifications', project: 'Mobile App Development', projectId: 'p2', assignedTo: ['u7'], dueDate: SeedData._daysFromNow(25), priority: 'Medium', status: 'To Do', description: 'Implement Firebase push notifications for mobile app', createdBy: 'u1' },
      { id: 't11', title: 'Design mobile app UI', project: 'Mobile App Development', projectId: 'p2', assignedTo: ['u3'], dueDate: SeedData._daysFromNow(8), priority: 'High', status: 'In Progress', description: 'Create Figma designs for all mobile screens', createdBy: 'u1' },
      { id: 't12', title: 'QA testing automation', project: 'Client Onboarding Automation', projectId: 'p3', assignedTo: ['u4'], dueDate: SeedData._daysAgo(7), priority: 'Low', status: 'Completed', description: 'Write automated tests for onboarding workflow', createdBy: 'u2' }
    ];

    tasks.forEach(t => {
      t.createdAt = SeedData._daysAgo(Math.floor(Math.random() * 30));
      t.updatedAt = SeedData._daysAgo(Math.floor(Math.random() * 5));
    });
    DB.set('tasks', tasks);
  },

  /* ---- Sales ---- */
  seedSales() {
    const sales = [
      { id: 's1', seqId: 'SL-001', customer: 'NovaTech Systems', product: 'Custom Development', amount: 450000, saleDate: SeedData._daysAgo(5), salesperson: 'u3', status: 'Completed', leadId: 'ld-6' },
      { id: 's2', seqId: 'SL-002', customer: 'Zenith Softwares', product: 'Custom Development', amount: 280000, saleDate: SeedData._daysAgo(8), salesperson: 'u3', status: 'Completed', leadId: 'ld-14' },
      { id: 's3', seqId: 'SL-003', customer: 'GreenLeaf Organics', product: 'CRM System', amount: 180000, saleDate: SeedData._daysAgo(15), salesperson: 'u5', status: 'Completed', leadId: 'ld-2' },
      { id: 's4', seqId: 'SL-004', customer: 'Royal Constructions', product: 'Project Management', amount: 350000, saleDate: SeedData._daysAgo(3), salesperson: 'u7', status: 'Pending', leadId: 'ld-10' },
      { id: 's5', seqId: 'SL-005', customer: 'Vivaan Foods', product: 'Inventory Management', amount: 120000, saleDate: SeedData._daysAgo(20), salesperson: 'u3', status: 'Completed', leadId: 'ld-11' },
      { id: 's6', seqId: 'SL-006', customer: 'Metro Healthcare', product: 'HR Software', amount: 290000, saleDate: SeedData._daysAgo(1), salesperson: 'u5', status: 'Processing', leadId: 'ld-18' },
      { id: 's7', seqId: 'SL-007', customer: 'BlueOcean Logistics', product: 'Fleet Management', amount: 520000, saleDate: SeedData._daysAgo(12), salesperson: 'u7', status: 'Completed', leadId: 'ld-17' },
      { id: 's8', seqId: 'SL-008', customer: 'Prism Infotech', product: 'CRM System', amount: 95000, saleDate: SeedData._daysAgo(2), salesperson: 'u5', status: 'Pending', leadId: 'ld-9' }
    ];

    sales.forEach(s => { s.createdAt = s.saleDate; s.updatedAt = SeedData._daysAgo(0); });
    DB.set('sales', sales);

    // Sales targets
    const targets = [
      { id: 'st1', userId: 'u3', userName: 'Amit Patel', targetAmount: 1500000, achievedAmount: 850000, month: new Date().toISOString().slice(0, 7) },
      { id: 'st2', userId: 'u5', userName: 'Vikram Singh', targetAmount: 1200000, achievedAmount: 565000, month: new Date().toISOString().slice(0, 7) },
      { id: 'st3', userId: 'u7', userName: 'Rohit Mehta', targetAmount: 1000000, achievedAmount: 870000, month: new Date().toISOString().slice(0, 7) }
    ];
    DB.set('sales_targets', targets);
  },

  /* ---- Quotations ---- */
  seedQuotations() {
    const quotations = [
      {
        id: 'q1', seqId: 'QT-001', customerName: 'TechnoSoft Solutions', email: 'purchase@technosoft.in', phone: '9123456001',
        quotationDate: SeedData._daysAgo(5), validUntil: SeedData._daysFromNow(25), status: 'Sent',
        items: [
          { product: 'ERP Software License', description: 'Enterprise license for 50 users', qty: 1, unitPrice: 300000, discount: 10, tax: 18 },
          { product: 'Implementation Service', description: 'On-site implementation (5 days)', qty: 5, unitPrice: 15000, discount: 0, tax: 18 },
          { product: 'Annual Support', description: '12-month premium support', qty: 1, unitPrice: 50000, discount: 5, tax: 18 }
        ],
        terms: 'Payment: 50% advance, 50% on delivery.\nDelivery: 30 business days.\nValidity: 30 days from quotation date.',
        subtotal: 395000, discountAmount: 32500, taxAmount: 65250, grandTotal: 427750,
        createdBy: 'u3', createdAt: SeedData._daysAgo(5), updatedAt: SeedData._daysAgo(3)
      },
      {
        id: 'q2', seqId: 'QT-002', customerName: 'Sunrise Pharma', email: 'admin@sunrisepharma.com', phone: '9123456005',
        quotationDate: SeedData._daysAgo(3), validUntil: SeedData._daysFromNow(27), status: 'Draft',
        items: [
          { product: 'HR Software License', description: 'HR module for 200 employees', qty: 1, unitPrice: 180000, discount: 5, tax: 18 },
          { product: 'Attendance Hardware', description: 'Biometric devices (3 locations)', qty: 3, unitPrice: 25000, discount: 0, tax: 18 }
        ],
        terms: 'Payment: 100% advance.\nInstallation included.',
        subtotal: 255000, discountAmount: 9000, taxAmount: 44280, grandTotal: 290280,
        createdBy: 'u5', createdAt: SeedData._daysAgo(3), updatedAt: SeedData._daysAgo(3)
      },
      {
        id: 'q3', seqId: 'QT-003', customerName: 'Apex Manufacturing', email: 'ops@apexmfg.in', phone: '9123456013',
        quotationDate: SeedData._daysAgo(10), validUntil: SeedData._daysAgo(0), status: 'Accepted',
        items: [
          { product: 'ERP Full Suite', description: 'Manufacturing ERP with inventory', qty: 1, unitPrice: 500000, discount: 15, tax: 18 },
          { product: 'Training', description: '10-day onsite training', qty: 10, unitPrice: 8000, discount: 0, tax: 18 }
        ],
        terms: 'Payment: EMI available.\nSupport: 24/7 for first year.',
        subtotal: 580000, discountAmount: 75000, taxAmount: 90900, grandTotal: 595900,
        createdBy: 'u7', createdAt: SeedData._daysAgo(10), updatedAt: SeedData._daysAgo(2)
      },
      {
        id: 'q4', seqId: 'QT-004', customerName: 'SecureNet IT', email: 'bizdev@securenet.in', phone: '9123456020',
        quotationDate: SeedData._daysAgo(1), validUntil: SeedData._daysFromNow(29), status: 'Sent',
        items: [
          { product: 'Custom Portal Development', description: 'Internal security dashboard', qty: 1, unitPrice: 400000, discount: 0, tax: 18 }
        ],
        terms: 'Payment: Milestone-based.\nTimeline: 45 days.',
        subtotal: 400000, discountAmount: 0, taxAmount: 72000, grandTotal: 472000,
        createdBy: 'u7', createdAt: SeedData._daysAgo(1), updatedAt: SeedData._daysAgo(0)
      },
      {
        id: 'q5', seqId: 'QT-005', customerName: 'Harmony Interiors', email: 'design@harmonyinteriors.in', phone: '9123456016',
        quotationDate: SeedData._daysAgo(7), validUntil: SeedData._daysFromNow(23), status: 'Rejected',
        items: [
          { product: 'CRM Basic', description: 'CRM with lead tracking', qty: 1, unitPrice: 80000, discount: 10, tax: 18 }
        ],
        terms: 'Payment: Full advance.',
        subtotal: 80000, discountAmount: 8000, taxAmount: 12960, grandTotal: 84960,
        createdBy: 'u3', createdAt: SeedData._daysAgo(7), updatedAt: SeedData._daysAgo(4)
      }
    ];
    DB.set('quotations', quotations);
  },

  /* ---- Sale Orders ---- */
  seedSaleOrders() {
    const orders = [
      {
        id: 'so1', seqId: 'SO-001', customerName: 'NovaTech Systems', quotationRef: 'QT-003',
        orderDate: SeedData._daysAgo(5), deliveryDate: SeedData._daysFromNow(25), status: 'Processing',
        shippingAddress: '45, Tech Park, Whitefield, Bangalore - 560066',
        paymentTerms: 'Net 30',
        items: [
          { product: 'ERP Full Suite', description: 'Manufacturing ERP', qty: 1, unitPrice: 425000, discount: 0, tax: 18 },
          { product: 'Training', description: '10-day training', qty: 10, unitPrice: 8000, discount: 0, tax: 18 }
        ],
        subtotal: 505000, taxAmount: 90900, grandTotal: 595900,
        createdBy: 'u7', createdAt: SeedData._daysAgo(5), updatedAt: SeedData._daysAgo(1)
      },
      {
        id: 'so2', seqId: 'SO-002', customerName: 'GreenLeaf Organics', quotationRef: '',
        orderDate: SeedData._daysAgo(15), deliveryDate: SeedData._daysAgo(2), status: 'Delivered',
        shippingAddress: '12, Green Avenue, Andheri East, Mumbai - 400069',
        paymentTerms: 'Advance',
        items: [
          { product: 'CRM System', description: 'Full CRM with support', qty: 1, unitPrice: 180000, discount: 0, tax: 18 }
        ],
        subtotal: 180000, taxAmount: 32400, grandTotal: 212400,
        createdBy: 'u5', createdAt: SeedData._daysAgo(15), updatedAt: SeedData._daysAgo(2)
      },
      {
        id: 'so3', seqId: 'SO-003', customerName: 'BlueOcean Logistics', quotationRef: '',
        orderDate: SeedData._daysAgo(12), deliveryDate: SeedData._daysFromNow(18), status: 'Pending',
        shippingAddress: '78, Logistics Hub, Gurgaon - 122001',
        paymentTerms: 'Net 45',
        items: [
          { product: 'Fleet Management Suite', description: 'GPS + Route + Maintenance', qty: 1, unitPrice: 520000, discount: 5, tax: 18 }
        ],
        subtotal: 520000, taxAmount: 88920, grandTotal: 582920,
        createdBy: 'u7', createdAt: SeedData._daysAgo(12), updatedAt: SeedData._daysAgo(5)
      }
    ];
    DB.set('sale_orders', orders);
  },

  /* ---- Employees ---- */
  seedEmployees() {
    const employees = [
      { id: 'e1', empId: 'EMP-001', name: 'Rajesh Kumar', department: 'Management', designation: 'CEO', phone: '9876543210', email: 'admin@crm.com', joinDate: '2020-01-15', status: 'Active', salary: 150000 },
      { id: 'e2', empId: 'EMP-002', name: 'Priya Sharma', department: 'Sales', designation: 'Sales Manager', phone: '9876543211', email: 'manager@crm.com', joinDate: '2020-06-01', status: 'Active', salary: 85000 },
      { id: 'e3', empId: 'EMP-003', name: 'Amit Patel', department: 'Sales', designation: 'Sales Executive', phone: '9876543212', email: 'sales@crm.com', joinDate: '2021-03-10', status: 'Active', salary: 45000 },
      { id: 'e4', empId: 'EMP-004', name: 'Neha Gupta', department: 'Support', designation: 'Support Executive', phone: '9876543213', email: 'neha@crm.com', joinDate: '2021-08-20', status: 'Active', salary: 40000 },
      { id: 'e5', empId: 'EMP-005', name: 'Vikram Singh', department: 'Sales', designation: 'Sr. Sales Executive', phone: '9876543214', email: 'vikram@crm.com', joinDate: '2020-11-05', status: 'Active', salary: 55000 },
      { id: 'e6', empId: 'EMP-006', name: 'Ananya Reddy', department: 'HR', designation: 'HR Manager', phone: '9876543215', email: 'ananya@crm.com', joinDate: '2020-04-12', status: 'Active', salary: 75000 },
      { id: 'e7', empId: 'EMP-007', name: 'Rohit Mehta', department: 'Sales', designation: 'Business Development', phone: '9876543216', email: 'rohit@crm.com', joinDate: '2022-01-15', status: 'Active', salary: 50000 },
      { id: 'e8', empId: 'EMP-008', name: 'Deepika Jain', department: 'Support', designation: 'Technical Support', phone: '9876543217', email: 'deepika@crm.com', joinDate: '2022-05-20', status: 'Inactive', salary: 38000 },
      { id: 'e9', empId: 'EMP-009', name: 'Arjun Nair', department: 'Development', designation: 'Full Stack Developer', phone: '9876543218', email: 'arjun@crm.com', joinDate: '2021-09-01', status: 'Active', salary: 70000 },
      { id: 'e10', empId: 'EMP-010', name: 'Kavita Iyer', department: 'Development', designation: 'Frontend Developer', phone: '9876543219', email: 'kavita@crm.com', joinDate: '2022-02-14', status: 'Active', salary: 55000 }
    ];
    employees.forEach(e => { e.createdAt = e.joinDate; e.updatedAt = SeedData._daysAgo(0); });
    DB.set('employees', employees);
  },

  /* ---- Attendance ---- */
  seedAttendance() {
    const attendance = [];
    const empIds = ['e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7', 'e9', 'e10'];
    empIds.forEach(empId => {
      attendance.push({
        id: generateId(), employeeId: empId, month: new Date().toISOString().slice(0, 7),
        present: 18 + Math.floor(Math.random() * 4),
        absent: Math.floor(Math.random() * 3),
        late: Math.floor(Math.random() * 4),
        leave: Math.floor(Math.random() * 3),
        createdAt: SeedData._daysAgo(0), updatedAt: SeedData._daysAgo(0)
      });
    });
    DB.set('attendance', attendance);
  },

  /* ---- Leaves ---- */
  seedLeaves() {
    const leaves = [
      { id: 'lv1', employeeId: 'e3', employeeName: 'Amit Patel', leaveType: 'Casual Leave', fromDate: SeedData._daysFromNow(5), toDate: SeedData._daysFromNow(6), days: 2, reason: 'Personal work', status: 'Pending' },
      { id: 'lv2', employeeId: 'e4', employeeName: 'Neha Gupta', leaveType: 'Sick Leave', fromDate: SeedData._daysAgo(3), toDate: SeedData._daysAgo(2), days: 2, reason: 'Fever and cold', status: 'Approved' },
      { id: 'lv3', employeeId: 'e7', employeeName: 'Rohit Mehta', leaveType: 'Earned Leave', fromDate: SeedData._daysFromNow(10), toDate: SeedData._daysFromNow(14), days: 5, reason: 'Family vacation', status: 'Pending' },
      { id: 'lv4', employeeId: 'e9', employeeName: 'Arjun Nair', leaveType: 'Casual Leave', fromDate: SeedData._daysAgo(7), toDate: SeedData._daysAgo(7), days: 1, reason: 'Doctor appointment', status: 'Approved' },
      { id: 'lv5', employeeId: 'e5', employeeName: 'Vikram Singh', leaveType: 'Sick Leave', fromDate: SeedData._daysAgo(1), toDate: SeedData._daysFromNow(0), days: 2, reason: 'Medical procedure', status: 'Rejected' }
    ];
    leaves.forEach(l => { l.createdAt = SeedData._daysAgo(10); l.updatedAt = SeedData._daysAgo(0); });
    DB.set('hr_leaves', leaves);
  },

  /* ---- Salary ---- */
  seedSalary() {
    const salaries = [];
    const month = new Date().toISOString().slice(0, 7);
    const employees = [
      { empId: 'e1', name: 'Rajesh Kumar', basic: 100000, allowances: 50000, deductions: 12000 },
      { empId: 'e2', name: 'Priya Sharma', basic: 60000, allowances: 25000, deductions: 8000 },
      { empId: 'e3', name: 'Amit Patel', basic: 30000, allowances: 15000, deductions: 5000 },
      { empId: 'e4', name: 'Neha Gupta', basic: 28000, allowances: 12000, deductions: 4500 },
      { empId: 'e5', name: 'Vikram Singh', basic: 38000, allowances: 17000, deductions: 6000 },
      { empId: 'e6', name: 'Ananya Reddy', basic: 50000, allowances: 25000, deductions: 7500 },
      { empId: 'e7', name: 'Rohit Mehta', basic: 35000, allowances: 15000, deductions: 5500 }
    ];
    employees.forEach((emp, i) => {
      salaries.push({
        id: `sal-${i + 1}`, employeeId: emp.empId, employeeName: emp.name, month,
        basicSalary: emp.basic, allowances: emp.allowances, deductions: emp.deductions,
        netSalary: emp.basic + emp.allowances - emp.deductions,
        paymentStatus: i < 4 ? 'Paid' : 'Pending',
        createdAt: SeedData._daysAgo(5), updatedAt: SeedData._daysAgo(0)
      });
    });
    DB.set('salary', salaries);
  },

  /* ---- Holidays ---- */
  seedHolidays() {
    const holidays = [
      { id: 'h1', name: 'Republic Day', date: '2026-01-26', day: 'Monday', type: 'Public' },
      { id: 'h2', name: 'Holi', date: '2026-03-17', day: 'Tuesday', type: 'Public' },
      { id: 'h3', name: 'Good Friday', date: '2026-04-03', day: 'Friday', type: 'Optional' },
      { id: 'h4', name: 'Independence Day', date: '2026-08-15', day: 'Saturday', type: 'Public' },
      { id: 'h5', name: 'Gandhi Jayanti', date: '2026-10-02', day: 'Friday', type: 'Public' },
      { id: 'h6', name: 'Diwali', date: '2026-10-20', day: 'Tuesday', type: 'Public' },
      { id: 'h7', name: 'Diwali (Day 2)', date: '2026-10-21', day: 'Wednesday', type: 'Public' },
      { id: 'h8', name: 'Christmas', date: '2026-12-25', day: 'Friday', type: 'Public' },
      { id: 'h9', name: 'Eid al-Fitr', date: '2026-03-31', day: 'Tuesday', type: 'Optional' },
      { id: 'h10', name: 'Raksha Bandhan', date: '2026-08-22', day: 'Saturday', type: 'Optional' }
    ];
    holidays.forEach(h => { h.createdAt = SeedData._daysAgo(90); h.updatedAt = SeedData._daysAgo(0); });
    DB.set('holidays', holidays);
  },

  /* ---- Developer Activities ---- */
  seedActivities() {
    const activities = [
      { id: 'a1', activityName: 'Deploy CRM v1.8.2', type: 'Deployment', description: 'Production deployment with bug fixes', date: SeedData._daysAgo(2), developer: 'u1', developerName: 'Rajesh Kumar', status: 'Completed' },
      { id: 'a2', activityName: 'Fix login timeout issue', type: 'Bug Fix', description: 'Fixed session timeout causing premature logout', date: SeedData._daysAgo(3), developer: 'u1', developerName: 'Rajesh Kumar', status: 'Completed' },
      { id: 'a3', activityName: 'Implement PDF export', type: 'Feature', description: 'Added PDF export for quotations and invoices', date: SeedData._daysAgo(5), developer: 'u1', developerName: 'Rajesh Kumar', status: 'Completed' },
      { id: 'a4', activityName: 'API integration with IndiaMart', type: 'API Call', description: 'Integrate IndiaMart lead API for auto-import', date: SeedData._daysAgo(1), developer: 'u1', developerName: 'Rajesh Kumar', status: 'In Progress' },
      { id: 'a5', activityName: 'Database backup script', type: 'Other', description: 'Automated daily backup cron job setup', date: SeedData._daysAgo(7), developer: 'u1', developerName: 'Rajesh Kumar', status: 'Completed' },
      { id: 'a6', activityName: 'Mobile responsive fixes', type: 'Bug Fix', description: 'Fix layout issues on tablets and mobile devices', date: SeedData._daysFromNow(0), developer: 'u1', developerName: 'Rajesh Kumar', status: 'In Progress' }
    ];
    activities.forEach(a => { a.createdAt = a.date; a.updatedAt = SeedData._daysAgo(0); });
    DB.set('activities', activities);
  },

  /* ---- Invoices ---- */
  seedInvoices() {
    const invoices = [
      { id: 'inv1', seqId: 'INV-001', customer: 'NovaTech Systems', amount: 450000, tax: 81000, total: 531000, issueDate: SeedData._daysAgo(5), dueDate: SeedData._daysFromNow(25), status: 'Pending', paymentMethod: '' },
      { id: 'inv2', seqId: 'INV-002', customer: 'GreenLeaf Organics', amount: 180000, tax: 32400, total: 212400, issueDate: SeedData._daysAgo(20), dueDate: SeedData._daysAgo(5), status: 'Paid', paymentMethod: 'Bank Transfer' },
      { id: 'inv3', seqId: 'INV-003', customer: 'Zenith Softwares', amount: 280000, tax: 50400, total: 330400, issueDate: SeedData._daysAgo(10), dueDate: SeedData._daysAgo(0), status: 'Overdue', paymentMethod: '' },
      { id: 'inv4', seqId: 'INV-004', customer: 'BlueOcean Logistics', amount: 520000, tax: 93600, total: 613600, issueDate: SeedData._daysAgo(12), dueDate: SeedData._daysFromNow(18), status: 'Pending', paymentMethod: '' },
      { id: 'inv5', seqId: 'INV-005', customer: 'Vivaan Foods', amount: 120000, tax: 21600, total: 141600, issueDate: SeedData._daysAgo(25), dueDate: SeedData._daysAgo(10), status: 'Paid', paymentMethod: 'Card' },
      { id: 'inv6', seqId: 'INV-006', customer: 'Metro Healthcare', amount: 290000, tax: 52200, total: 342200, issueDate: SeedData._daysAgo(1), dueDate: SeedData._daysFromNow(29), status: 'Pending', paymentMethod: '' }
    ];
    invoices.forEach(inv => { inv.createdAt = inv.issueDate; inv.updatedAt = SeedData._daysAgo(0); inv.createdBy = 'u1'; });
    DB.set('invoices', invoices);

    // Payments log
    const payments = [
      { id: 'pay1', invoiceRef: 'INV-002', customer: 'GreenLeaf Organics', amountPaid: 212400, paymentDate: SeedData._daysAgo(8), method: 'Bank Transfer' },
      { id: 'pay2', invoiceRef: 'INV-005', customer: 'Vivaan Foods', amountPaid: 141600, paymentDate: SeedData._daysAgo(12), method: 'Card' }
    ];
    payments.forEach(p => { p.createdAt = p.paymentDate; p.updatedAt = SeedData._daysAgo(0); });
    DB.set('payments', payments);
  },

  /* ---- Daily Remarks ---- */
  seedRemarks() {
    const remarks = [
      { id: 'r1', date: SeedData._daysAgo(0), category: 'Sales', remark: 'Followed up with 5 leads today. 2 showed strong interest in ERP solution. Scheduled demos for next week.', createdBy: 'u3', createdByName: 'Amit Patel' },
      { id: 'r2', date: SeedData._daysAgo(1), category: 'Support', remark: 'Resolved 3 critical tickets. Invoice PDF issue was due to outdated library — updated and tested.', createdBy: 'u4', createdByName: 'Neha Gupta' },
      { id: 'r3', date: SeedData._daysAgo(1), category: 'General', remark: 'Team meeting at 3 PM. Discussed Q2 targets and resource allocation for new projects.', createdBy: 'u2', createdByName: 'Priya Sharma' },
      { id: 'r4', date: SeedData._daysAgo(2), category: 'HR', remark: 'Conducted 2 interviews for developer position. Shortlisted Arjun Nair — strong React/Node skills.', createdBy: 'u6', createdByName: 'Ananya Reddy' },
      { id: 'r5', date: SeedData._daysAgo(3), category: 'Sales', remark: 'Closed deal with BlueOcean Logistics — ₹5.2L fleet management contract. Great teamwork!', createdBy: 'u7', createdByName: 'Rohit Mehta' }
    ];
    remarks.forEach(r => { r.createdAt = r.date; r.updatedAt = SeedData._daysAgo(0); });
    DB.set('remarks', remarks);
  },

  /* ---- Master Data ---- */
  seedMasterData() {
    DB.setObject('master_lead_sources', ['IndiaMart', 'Website', 'Referral', 'Cold Call', 'LinkedIn', 'Trade Show', 'Google Ads', 'Facebook Ads', 'JustDial', 'Walk-in']);
    DB.setObject('master_lead_statuses', ['New', 'Follow-Up', 'Closed', 'Not Interested', 'Suspect', 'Prospect']);
    DB.setObject('master_ticket_error_types', ['Bug', 'Feature Request', 'Performance', 'UI/UX', 'Documentation', 'Security', 'Other']);
    DB.setObject('master_ticket_urgencies', ['Low', 'Medium', 'High', 'Critical']);
    DB.setObject('master_ticket_statuses', ['Open', 'In Progress', 'Resolved', 'Closed']);
    DB.setObject('master_task_categories', ['Development', 'Design', 'Testing', 'Documentation', 'DevOps', 'Research', 'Meeting']);
    DB.setObject('master_task_priorities', ['Low', 'Medium', 'High', 'Critical']);
    DB.setObject('master_departments', ['Management', 'Sales', 'Support', 'HR', 'Development', 'Marketing', 'Finance', 'Operations']);
    DB.setObject('master_expense_types', ['Travel', 'Food', 'Office Supplies', 'Software', 'Hardware', 'Training', 'Marketing', 'Miscellaneous']);
    DB.setObject('master_item_types', ['Software', 'Hardware', 'Service', 'Subscription', 'Consultancy']);
    DB.setObject('master_product_types', ['ERP Software', 'CRM System', 'HR Software', 'Billing Software', 'Inventory Management', 'Custom Development', 'Project Management', 'Fleet Management']);
    DB.setObject('master_leave_names', ['Casual Leave', 'Sick Leave', 'Earned Leave', 'Maternity Leave', 'Paternity Leave', 'Compensatory Off']);
    DB.setObject('master_interview_statuses', ['Scheduled', 'Completed', 'Cancelled', 'Rescheduled', 'Selected', 'Rejected']);

    // Email/SMTP settings
    DB.setObject('master_email_settings', {
      host: 'smtp.gmail.com',
      port: 587,
      username: 'noreply@henucrm.com',
      password: '',
      ssl: true,
      ccEmail: 'admin@henucrm.com',
      displayName: 'HenuCRM Notifications'
    });
  },

  /* ---- Helper Functions ---- */
  _daysAgo(days) {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return d.toISOString();
  },

  _daysFromNow(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString();
  }
};
