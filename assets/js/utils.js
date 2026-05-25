/* ============================================================
   UTILS.JS — Date Helpers, Export, Search, Validation, PDF
   CRM Application | All-in-One
   ============================================================ */

/* ---- Date Helpers ---- */
const DateHelper = {
  format(date, pattern = 'short') {
    if (!date) return '—';
    const d = new Date(date);
    if (isNaN(d.getTime())) return '—';
    const pad = n => String(n).padStart(2, '0');
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const fullMonths = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    switch (pattern) {
      case 'short':    return `${pad(d.getDate())} ${months[d.getMonth()]} ${d.getFullYear()}`;
      case 'long':     return `${pad(d.getDate())} ${fullMonths[d.getMonth()]} ${d.getFullYear()}`;
      case 'datetime': return `${pad(d.getDate())} ${months[d.getMonth()]} ${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
      case 'time':     return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
      case 'iso':      return d.toISOString().split('T')[0];
      case 'input':    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
      case 'month':    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
      case 'monthLabel': return `${months[d.getMonth()]} ${d.getFullYear()}`;
      case 'dd/mm/yyyy': return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
      default: return d.toLocaleDateString();
    }
  },

  relative(date) {
    if (!date) return '';
    const d = new Date(date);
    const now = new Date();
    const diffMs = now - d;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);
    if (diffMs < 0) {
      const abs = Math.abs(diffDay);
      if (abs === 0) return 'Today';
      if (abs === 1) return 'Tomorrow';
      if (abs < 7) return `In ${abs} days`;
      return DateHelper.format(date, 'short');
    }
    if (diffSec < 60)  return 'Just now';
    if (diffMin < 60)  return `${diffMin}m ago`;
    if (diffHour < 24) return `${diffHour}h ago`;
    if (diffDay === 1) return 'Yesterday';
    if (diffDay < 7)   return `${diffDay} days ago`;
    if (diffDay < 30)  return `${Math.floor(diffDay / 7)} weeks ago`;
    return DateHelper.format(date, 'short');
  },

  isToday(date) {
    const d = new Date(date);
    const t = new Date();
    return d.toDateString() === t.toDateString();
  },

  isPast(date) {
    if (!date) return false;
    return new Date(date) < new Date();
  },

  isFuture(date) {
    if (!date) return false;
    return new Date(date) > new Date();
  },

  today() {
    return new Date().toISOString().split('T')[0];
  },

  currentMonth() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  },

  daysFromNow(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().split('T')[0];
  },

  range(from, to) {
    const dates = [];
    const start = new Date(from);
    const end = new Date(to);
    while (start <= end) {
      dates.push(start.toISOString().split('T')[0]);
      start.setDate(start.getDate() + 1);
    }
    return dates;
  },

  lastNDays(n) {
    const dates = [];
    for (let i = n - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  },

  /** Get last N months as 'YYYY-MM' strings */
  lastNMonths(n) {
    const months = [];
    const d = new Date();
    for (let i = n - 1; i >= 0; i--) {
      const m = new Date(d.getFullYear(), d.getMonth() - i, 1);
      months.push(`${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, '0')}`);
    }
    return months;
  },

  /** Count working days between two dates excluding weekends + holidays */
  workingDays(from, to, holidays = []) {
    let count = 0;
    const start = new Date(from);
    const end = new Date(to);
    const holidaySet = new Set(holidays.map(h => h.date));
    while (start <= end) {
      const day = start.getDay();
      const iso = start.toISOString().split('T')[0];
      if (day !== 0 && day !== 6 && !holidaySet.has(iso)) count++;
      start.setDate(start.getDate() + 1);
    }
    return count;
  },

  /** Get month label from YYYY-MM string */
  monthLabel(ym) {
    if (!ym) return '';
    const [y, m] = ym.split('-');
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return `${months[parseInt(m) - 1]} ${y}`;
  }
};

/* ---- Currency Formatter ---- */
const Currency = {
  format(amount) {
    if (amount === null || amount === undefined || isNaN(amount)) return '₹0.00';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency', currency: 'INR', minimumFractionDigits: 2
    }).format(Number(amount));
  },
  formatNumber(num) {
    if (num === null || num === undefined) return '0';
    return new Intl.NumberFormat('en-IN').format(num);
  },
  parse(str) {
    if (!str) return 0;
    return parseFloat(String(str).replace(/[^0-9.-]/g, '')) || 0;
  }
};

/* ---- Export Utilities ---- */
const Export = {
  toCSV(data, filename = 'export') {
    if (!data || data.length === 0) { Toast?.warning('No data to export'); return; }
    const headers = Object.keys(data[0]);
    const csvRows = [headers.map(h => `"${h}"`).join(',')];
    data.forEach(row => {
      csvRows.push(headers.map(h => {
        let val = row[h];
        if (val === null || val === undefined) val = '';
        return `"${String(val).replace(/"/g, '""')}"`;
      }).join(','));
    });
    Export._download(csvRows.join('\n'), `${filename}.csv`, 'text/csv;charset=utf-8;');
  },

  toExcel(data, filename = 'export') {
    if (!data || data.length === 0) { Toast?.warning('No data to export'); return; }
    const headers = Object.keys(data[0]);
    const csvRows = [headers.map(h => `"${h}"`).join(',')];
    data.forEach(row => {
      csvRows.push(headers.map(h => {
        let val = row[h];
        if (val === null || val === undefined) val = '';
        return `"${String(val).replace(/"/g, '""')}"`;
      }).join(','));
    });
    const BOM = '\uFEFF';
    Export._download(BOM + csvRows.join('\n'), `${filename}.xlsx`, 'application/vnd.ms-excel;charset=utf-8;');
  },

  print(elementId) {
    const element = document.getElementById(elementId);
    if (!element) return;
    const printWindow = window.open('', '_blank');
    const isModule = window.location.pathname.includes('/modules/');
    const prefix = isModule ? '../' : '';
    printWindow.document.write(`<html><head><title>Print</title>
      <link rel="stylesheet" href="${prefix}assets/css/global.css">
      <link rel="stylesheet" href="${prefix}assets/css/components.css">
      <style>body{padding:20px;background:white;}.no-print{display:none!important;}</style>
      </head><body>${element.innerHTML}</body></html>`);
    printWindow.document.close();
    printWindow.onload = () => { printWindow.print(); printWindow.close(); };
  },

  _download(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
};

/* ---- PDF Helper ---- */
const PDFHelper = {
  /**
   * Check if jsPDF is loaded
   */
  isAvailable() {
    return typeof window !== 'undefined' && window.jspdf && window.jspdf.jsPDF;
  },

  /** Get a new jsPDF instance */
  newDoc(orientation = 'p', unit = 'mm', format = 'a4') {
    if (!PDFHelper.isAvailable()) {
      Toast.error('PDF library not loaded. Please check your internet connection.');
      return null;
    }
    return new window.jspdf.jsPDF(orientation, unit, format);
  },

  /** Add company header to PDF */
  addHeader(doc, title) {
    const pageW = doc.internal.pageSize.getWidth();
    // Company name
    doc.setFillColor(67, 97, 238);
    doc.rect(0, 0, pageW, 22, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('HenuCRM', 14, 10);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Your All-in-One Business Management System', 14, 16);
    // Document title
    doc.setTextColor(40, 40, 40);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text(title, pageW / 2, 33, { align: 'center' });
    doc.setDrawColor(220, 220, 220);
    doc.line(14, 37, pageW - 14, 37);
    return 42; // return Y position after header
  },

  /** Add footer to each page */
  addFooter(doc, seqId) {
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(`${seqId} | Page ${i} of ${pageCount} | Generated by HenuCRM on ${DateHelper.format(new Date(), 'datetime')}`, pageW / 2, pageH - 8, { align: 'center' });
    }
  },

  /**
   * Generate Quotation or Invoice PDF
   * @param {Object} data - Quotation or Invoice record
   * @param {string} type - 'QUOTATION' | 'TAX INVOICE' | 'SALE ORDER'
   */
  generateDocument(data, type = 'QUOTATION') {
    const doc = PDFHelper.newDoc();
    if (!doc) return;
    const pageW = doc.internal.pageSize.getWidth();
    let y = PDFHelper.addHeader(doc, type);

    // Document info box
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(60, 60, 60);

    // Left: customer details
    doc.setFont('helvetica', 'bold');
    doc.text('Bill To:', 14, y);
    doc.setFont('helvetica', 'normal');
    y += 5;
    doc.text(data.customerName || data.customer || '', 14, y); y += 4;
    if (data.phone) { doc.text(`Phone: ${data.phone}`, 14, y); y += 4; }
    if (data.email) { doc.text(`Email: ${data.email}`, 14, y); y += 4; }
    if (data.shippingAddress) {
      const addrLines = doc.splitTextToSize(data.shippingAddress, 80);
      doc.text(addrLines, 14, y); y += addrLines.length * 4;
    }

    // Right: doc details
    const rightX = pageW - 60;
    let ry = 42;
    doc.setFont('helvetica', 'bold');
    doc.text(`${type} #:`, rightX, ry); doc.setFont('helvetica', 'normal');
    doc.text(data.seqId || '', rightX + 28, ry); ry += 5;
    doc.setFont('helvetica', 'bold');
    doc.text('Date:', rightX, ry); doc.setFont('helvetica', 'normal');
    doc.text(DateHelper.format(data.quotationDate || data.issueDate || data.orderDate, 'short'), rightX + 28, ry); ry += 5;
    if (data.validUntil || data.dueDate || data.deliveryDate) {
      const label = data.validUntil ? 'Valid Until:' : data.dueDate ? 'Due Date:' : 'Delivery:';
      const val   = data.validUntil || data.dueDate || data.deliveryDate;
      doc.setFont('helvetica', 'bold');
      doc.text(label, rightX, ry); doc.setFont('helvetica', 'normal');
      doc.text(DateHelper.format(val, 'short'), rightX + 28, ry); ry += 5;
    }
    doc.setFont('helvetica', 'bold');
    doc.text('Status:', rightX, ry); doc.setFont('helvetica', 'normal');
    doc.text(data.status || '', rightX + 28, ry);

    y = Math.max(y, ry) + 8;

    // Line items table
    const items = (data.items || []).map(item => {
      const base = (item.qty || 0) * (item.unitPrice || 0);
      const disc = base * ((item.discount || 0) / 100);
      const afterDisc = base - disc;
      const tax = afterDisc * ((item.tax || 0) / 100);
      const total = afterDisc + tax;
      return [
        item.product || '',
        item.description || '',
        String(item.qty || 0),
        Currency.format(item.unitPrice || 0),
        `${item.discount || 0}%`,
        `${item.tax || 0}%`,
        Currency.format(total)
      ];
    });

    doc.autoTable({
      startY: y,
      head: [['Product', 'Description', 'Qty', 'Unit Price', 'Discount', 'Tax', 'Total']],
      body: items,
      theme: 'striped',
      headStyles: { fillColor: [67, 97, 238], textColor: 255, fontStyle: 'bold' },
      styles: { fontSize: 8 },
      columnStyles: {
        0: { cellWidth: 30 },
        1: { cellWidth: 50 },
        2: { cellWidth: 12, halign: 'right' },
        3: { cellWidth: 25, halign: 'right' },
        4: { cellWidth: 18, halign: 'right' },
        5: { cellWidth: 12, halign: 'right' },
        6: { cellWidth: 25, halign: 'right' }
      }
    });

    // Totals
    y = doc.lastAutoTable.finalY + 5;
    const totalsX = pageW - 75;
    const addTotalRow = (label, value, bold = false) => {
      if (bold) { doc.setFont('helvetica', 'bold'); doc.setFontSize(10); }
      else { doc.setFont('helvetica', 'normal'); doc.setFontSize(9); }
      doc.text(label, totalsX, y);
      doc.text(value, pageW - 14, y, { align: 'right' });
      y += 5;
    };
    doc.setTextColor(60, 60, 60);
    addTotalRow('Subtotal:', Currency.format(data.subtotal || 0));
    if (data.discountAmount > 0) addTotalRow(`Discount:`, `- ${Currency.format(data.discountAmount || 0)}`);
    addTotalRow('GST/Tax:', Currency.format(data.taxAmount || 0));
    doc.setDrawColor(100, 100, 100);
    doc.line(totalsX, y - 1, pageW - 14, y - 1);
    doc.setTextColor(67, 97, 238);
    addTotalRow('GRAND TOTAL:', Currency.format(data.grandTotal || data.total || 0), true);
    doc.setTextColor(60, 60, 60);

    // Terms
    if (data.terms) {
      y += 5;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text('Terms & Conditions:', 14, y); y += 5;
      doc.setFont('helvetica', 'normal');
      const termLines = doc.splitTextToSize(data.terms, pageW - 28);
      doc.text(termLines, 14, y); y += termLines.length * 4;
    }

    // Notes
    if (data.notes) {
      y += 3;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text('Notes:', 14, y); y += 5;
      doc.setFont('helvetica', 'normal');
      const noteLines = doc.splitTextToSize(data.notes, pageW - 28);
      doc.text(noteLines, 14, y);
    }

    PDFHelper.addFooter(doc, data.seqId || 'DOC');
    doc.save(`${data.seqId || 'document'}.pdf`);
  },

  /**
   * Generate Payslip PDF
   * @param {Object} salary - Salary record
   * @param {Object} employee - Employee record
   */
  generatePayslip(salary, employee) {
    const doc = PDFHelper.newDoc();
    if (!doc) return;
    const pageW = doc.internal.pageSize.getWidth();
    let y = PDFHelper.addHeader(doc, 'SALARY PAYSLIP');

    // Employee Info
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('Employee Details', 14, y); y += 5;
    doc.setDrawColor(200, 200, 200);
    doc.line(14, y, pageW - 14, y); y += 4;

    const empDetails = [
      ['Employee Name', employee.name || '', 'Employee ID', employee.empId || ''],
      ['Department', employee.department || '', 'Designation', employee.designation || ''],
      ['Pay Month', DateHelper.monthLabel(salary.month), 'Payment Status', salary.paymentStatus || ''],
    ];

    doc.setFont('helvetica', 'normal');
    empDetails.forEach(row => {
      doc.setFont('helvetica', 'bold');
      doc.text(row[0] + ':', 14, y);
      doc.setFont('helvetica', 'normal');
      doc.text(row[1], 60, y);
      doc.setFont('helvetica', 'bold');
      doc.text(row[2] + ':', pageW / 2 + 5, y);
      doc.setFont('helvetica', 'normal');
      doc.text(row[3], pageW / 2 + 45, y);
      y += 6;
    });
    y += 4;

    // Earnings & Deductions tables
    const earnings = [
      ['Basic Salary', Currency.format(salary.basicSalary || 0)],
      ['Allowances', Currency.format(salary.allowances || 0)],
      ['Overtime / Extra', Currency.format(salary.overtimePay || 0)],
    ];
    const deductions = [
      ['Provident Fund', Currency.format(Math.round((salary.basicSalary || 0) * 0.12))],
      ['TDS', Currency.format(Math.round((salary.basicSalary || 0) * 0.05))],
      ['Other Deductions', Currency.format(Math.max(0, (salary.deductions || 0) - Math.round((salary.basicSalary || 0) * 0.17)))],
    ];

    const halfW = (pageW - 28) / 2 - 2;

    doc.autoTable({
      startY: y,
      head: [['Earnings', 'Amount']],
      body: earnings,
      theme: 'striped',
      headStyles: { fillColor: [16, 185, 129] },
      styles: { fontSize: 9 },
      tableWidth: halfW,
      margin: { left: 14 }
    });

    doc.autoTable({
      startY: y,
      head: [['Deductions', 'Amount']],
      body: deductions,
      theme: 'striped',
      headStyles: { fillColor: [239, 68, 68] },
      styles: { fontSize: 9 },
      tableWidth: halfW,
      margin: { left: 14 + halfW + 4 }
    });

    y = doc.lastAutoTable.finalY + 8;

    // Net Pay box
    doc.setFillColor(67, 97, 238);
    doc.roundedRect(pageW / 2 - 40, y, 80, 16, 3, 3, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('NET PAY: ' + Currency.format(salary.netSalary || 0), pageW / 2, y + 10, { align: 'center' });
    y += 24;

    doc.setTextColor(150, 150, 150);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    doc.text('This is a computer-generated payslip and does not require a signature.', pageW / 2, y, { align: 'center' });

    PDFHelper.addFooter(doc, salary.seqId || `SAL-${employee.empId}`);
    doc.save(`Payslip_${employee.empId}_${salary.month}.pdf`);
  }
};

/* ---- Form Validation ---- */
const Validate = {
  required(value) {
    return value !== null && value !== undefined && String(value).trim() !== '';
  },
  email(value) {
    if (!value) return false;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
  },
  phone(value) {
    if (!value) return false;
    const cleaned = String(value).replace(/[\s\-\(\)\+]/g, '');
    return /^\d{10,15}$/.test(cleaned);
  },
  minLength(value, min) {
    return value && String(value).length >= min;
  },
  number(value, min = 0) {
    const n = parseFloat(value);
    return !isNaN(n) && n >= min;
  },
  date(value) {
    if (!value) return false;
    return !isNaN(new Date(value).getTime());
  },
  field(input, message, validatorFn) {
    const isValid = validatorFn(input.value);
    const errorEl = input.parentElement.querySelector('.form-error');
    if (!isValid) {
      input.classList.add('error');
      if (errorEl) { errorEl.textContent = message; errorEl.style.display = 'flex'; }
      else {
        const err = document.createElement('div');
        err.className = 'form-error';
        err.textContent = message;
        input.parentElement.appendChild(err);
      }
    } else {
      input.classList.remove('error');
      if (errorEl) errorEl.style.display = 'none';
    }
    return isValid;
  },
  clearErrors(container) {
    container.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
    container.querySelectorAll('.form-error').forEach(el => el.remove());
  }
};

/* ---- Sorting Utilities ---- */
const Sort = {
  by(data, field, direction = 'asc') {
    return DB.sort(data, field, direction);
  }
};

/* ---- Table Sort ---- */
const TableSort = {
  /**
   * Initialize sortable headers. Calls renderFn with sorted data.
   * Note: renderFn receives sorted array as argument — use it, don't re-fetch.
   */
  init(tableId, renderFn, getDataFn) {
    const table = document.getElementById(tableId);
    if (!table) return;
    table.querySelectorAll('thead th[data-sort]').forEach(th => {
      th.style.cursor = 'pointer';
      const newTh = th.cloneNode(true);
      th.parentNode.replaceChild(newTh, th);
      newTh.addEventListener('click', () => {
        const field = newTh.dataset.sort;
        const current = newTh.classList.contains('sort-asc') ? 'asc' : newTh.classList.contains('sort-desc') ? 'desc' : null;
        const direction = current === 'asc' ? 'desc' : 'asc';
        table.querySelectorAll('thead th').forEach(h => h.classList.remove('sorted', 'sort-asc', 'sort-desc'));
        newTh.classList.add('sorted', `sort-${direction}`);
        const sorted = DB.sort(getDataFn(), field, direction);
        renderFn(sorted);
      });
    });
  }
};

/* ---- Misc Utilities ---- */
function debounce(fn, delay = 300) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

function getInitials(name) {
  if (!name) return '?';
  return name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
}

function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function truncateStr(str, maxLen = 50) {
  if (!str || str.length <= maxLen) return str || '';
  return str.substring(0, maxLen) + '...';
}

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

/** Escape HTML to prevent XSS */
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/** Generate sequential ID like LD-001, TKT-001 */
function generateSequentialId(prefix, key) {
  const records = DB.get(key);
  const maxNum = records.reduce((max, r) => {
    if (r.seqId) {
      const parts = r.seqId.split('-');
      const num = parseInt(parts[parts.length - 1]);
      return !isNaN(num) && num > max ? num : max;
    }
    return max;
  }, 0);
  return `${prefix}-${String(maxNum + 1).padStart(3, '0')}`;
}

function getRandomColor() {
  const colors = ['#6366F1','#8B5CF6','#EC4899','#EF4444','#F59E0B','#10B981','#06B6D4','#3B82F6'];
  return colors[Math.floor(Math.random() * colors.length)];
}

function getAvatarGradient(name) {
  const gradients = [
    'linear-gradient(135deg, #6366F1, #8B5CF6)',
    'linear-gradient(135deg, #EC4899, #F43F5E)',
    'linear-gradient(135deg, #3B82F6, #06B6D4)',
    'linear-gradient(135deg, #10B981, #34D399)',
    'linear-gradient(135deg, #F59E0B, #EF4444)',
    'linear-gradient(135deg, #8B5CF6, #EC4899)',
    'linear-gradient(135deg, #06B6D4, #3B82F6)',
    'linear-gradient(135deg, #F43F5E, #F59E0B)'
  ];
  const index = name ? name.charCodeAt(0) % gradients.length : 0;
  return gradients[index];
}

/** Convert a number to Indian word representation */
function numberToWords(num) {
  if (!num || isNaN(num)) return 'Zero Rupees Only';
  const ones = ['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine',
    'Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
  const tens = ['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
  function convert(n) {
    if (n < 20) return ones[n];
    if (n < 100) return tens[Math.floor(n/10)] + (n%10 ? ' ' + ones[n%10] : '');
    if (n < 1000) return ones[Math.floor(n/100)] + ' Hundred' + (n%100 ? ' ' + convert(n%100) : '');
    if (n < 100000) return convert(Math.floor(n/1000)) + ' Thousand' + (n%1000 ? ' ' + convert(n%1000) : '');
    if (n < 10000000) return convert(Math.floor(n/100000)) + ' Lakh' + (n%100000 ? ' ' + convert(n%100000) : '');
    return convert(Math.floor(n/10000000)) + ' Crore' + (n%10000000 ? ' ' + convert(n%10000000) : '');
  }
  const rupees = Math.floor(num);
  const paise  = Math.round((num - rupees) * 100);
  let result = convert(rupees) + ' Rupees';
  if (paise > 0) result += ' and ' + convert(paise) + ' Paise';
  return result + ' Only';
}

/** Shared line-item total calculator used by Quotation, Sale Order, Invoice */
function recalculateTotals(items) {
  let subtotalBeforeDisc = 0;
  let totalDiscount = 0;
  let totalTax = 0;
  (items || []).forEach(item => {
    const base    = (parseFloat(item.qty) || 0) * (parseFloat(item.unitPrice) || 0);
    const discAmt = base * ((parseFloat(item.discount) || 0) / 100);
    const afterDisc = base - discAmt;
    const taxAmt  = afterDisc * ((parseFloat(item.tax) || 0) / 100);
    subtotalBeforeDisc += base;
    totalDiscount += discAmt;
    totalTax += taxAmt;
  });
  const subtotal  = subtotalBeforeDisc - totalDiscount;
  const grandTotal = subtotal + totalTax;
  return {
    subtotalBeforeDisc,
    subtotal,
    discountAmount: totalDiscount,
    taxAmount: totalTax,
    grandTotal
  };
}
