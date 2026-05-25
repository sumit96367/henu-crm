/* ============================================================
   STORAGE.JS — localStorage CRUD Data Layer
   CRM Application | All-in-One
   ============================================================ */

/**
 * DB — A clean localStorage CRUD wrapper for JSON data.
 * All keys are prefixed with 'crm_' to avoid collisions.
 */
const DB = {
  /** Get all records from a localStorage key */
  get(key) {
    try {
      const data = localStorage.getItem(`crm_${key}`);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error(`DB.get error for key "${key}":`, e);
      return [];
    }
  },

  /** Set/overwrite data for a key */
  set(key, data) {
    try {
      localStorage.setItem(`crm_${key}`, JSON.stringify(data));
    } catch (e) {
      console.error(`DB.set error for key "${key}":`, e);
      if (e.name === 'QuotaExceededError') {
        console.warn('localStorage quota exceeded.');
      }
    }
  },

  /** Get a single object from a key (non-array) */
  getObject(key) {
    try {
      const data = localStorage.getItem(`crm_${key}`);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error(`DB.getObject error for key "${key}":`, e);
      return null;
    }
  },

  /** Set a single object (non-array) for a key */
  setObject(key, data) {
    try {
      localStorage.setItem(`crm_${key}`, JSON.stringify(data));
    } catch (e) {
      console.error(`DB.setObject error for key "${key}":`, e);
    }
  },

  /** Find a single record by ID */
  find(key, id) {
    return DB.get(key).find(r => r.id === id) || null;
  },

  /**
   * Create a new record with auto-generated ID and timestamps
   * @returns {Object} The created record
   */
  create(key, record) {
    const records = DB.get(key);
    const newRecord = {
      id: generateId(),
      ...record,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    records.push(newRecord);
    DB.set(key, records);
    return newRecord;
  },

  /**
   * Update an existing record by ID
   * @returns {Object|null} Updated record or null if not found
   */
  update(key, id, changes) {
    const records = DB.get(key);
    const index = records.findIndex(r => r.id === id);
    if (index === -1) return null;
    records[index] = {
      ...records[index],
      ...changes,
      updatedAt: new Date().toISOString()
    };
    DB.set(key, records);
    return records[index];
  },

  /**
   * Upsert: update if exists (by a field match), otherwise create
   * @param {string} key - Collection key
   * @param {Object} matchFields - Fields to match for finding existing record
   * @param {Object} data - Full data to upsert
   */
  upsert(key, matchFields, data) {
    const records = DB.get(key);
    const index = records.findIndex(r =>
      Object.entries(matchFields).every(([field, value]) => r[field] === value)
    );
    if (index !== -1) {
      records[index] = { ...records[index], ...data, updatedAt: new Date().toISOString() };
      DB.set(key, records);
      return records[index];
    } else {
      return DB.create(key, data);
    }
  },

  /**
   * Delete a record by ID
   * @returns {boolean} True if deleted
   */
  delete(key, id) {
    const records = DB.get(key);
    const filtered = records.filter(r => r.id !== id);
    if (filtered.length === records.length) return false;
    DB.set(key, filtered);
    return true;
  },

  /** Search records by query across specified fields */
  search(key, query, fields) {
    if (!query || !query.trim()) return DB.get(key);
    const q = query.toLowerCase().trim();
    return DB.get(key).filter(record =>
      fields.some(field => {
        const value = record[field];
        return value && String(value).toLowerCase().includes(q);
      })
    );
  },

  /** Filter records by criteria object */
  filter(key, filters) {
    let records = DB.get(key);
    Object.entries(filters).forEach(([field, value]) => {
      if (value === '' || value === null || value === undefined || value === 'all') return;
      records = records.filter(r => {
        if (Array.isArray(value)) return value.includes(r[field]);
        if (Array.isArray(r[field])) return r[field].includes(value);
        return String(r[field]).toLowerCase() === String(value).toLowerCase();
      });
    });
    return records;
  },

  /** Get count of records */
  count(key) {
    return DB.get(key).length;
  },

  /**
   * Get records with pagination
   * @returns {Object} { records, total, page, perPage, totalPages }
   */
  paginate(key, page = 1, perPage = 10, data = null) {
    const allRecords = data !== null ? data : DB.get(key);
    const total = allRecords.length;
    const totalPages = Math.max(1, Math.ceil(total / perPage));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const start = (safePage - 1) * perPage;
    const records = allRecords.slice(start, start + perPage);
    return { records, total, page: safePage, perPage, totalPages };
  },

  /** Sort records by a field */
  sort(data, field, direction = 'asc') {
    return [...data].sort((a, b) => {
      let valA = a[field];
      let valB = b[field];
      if (valA == null) return direction === 'asc' ? 1 : -1;
      if (valB == null) return direction === 'asc' ? -1 : 1;
      if (typeof valA === 'string' && (valA.match(/^\d{4}-\d{2}-\d{2}/) || field.toLowerCase().includes('date') || field.toLowerCase().includes('at'))) {
        valA = new Date(valA).getTime();
        valB = new Date(valB).getTime();
      } else if (!isNaN(valA) && !isNaN(valB) && valA !== '' && valB !== '') {
        valA = Number(valA);
        valB = Number(valB);
      } else {
        valA = String(valA).toLowerCase();
        valB = String(valB).toLowerCase();
      }
      if (valA < valB) return direction === 'asc' ? -1 : 1;
      if (valA > valB) return direction === 'asc' ? 1 : -1;
      return 0;
    });
  },

  /** Clear all CRM data from localStorage */
  clearAll() {
    const keys = Object.keys(localStorage).filter(k => k.startsWith('crm_'));
    keys.forEach(k => localStorage.removeItem(k));
  },

  /** Reset and re-seed */
  reset() {
    DB.clearAll();
    if (typeof SeedData !== 'undefined') SeedData.seed();
  },

  isSeeded() {
    return localStorage.getItem('crm_seeded') === 'true';
  },

  markSeeded() {
    localStorage.setItem('crm_seeded', 'true');
  }
};

/* ============================================================
   ACTIVITY LOG — Global audit trail helper
   ============================================================ */
const ActivityLog = {
  /**
   * Write an activity log entry
   * @param {Object} opts
   * @param {string} opts.module     - Module name (leads, tickets, hr, etc.)
   * @param {string} opts.recordId   - UUID of the affected record
   * @param {string} opts.recordSeqId - Human-readable ID (LD-001, TKT-001, etc.)
   * @param {string} opts.action     - create | update | delete | status_changed | assigned | comment | login | logout
   * @param {string} [opts.field]    - Which field changed
   * @param {*}      [opts.oldValue] - Previous value
   * @param {*}      [opts.newValue] - New value
   * @param {string} [opts.note]     - Human-readable description
   */
  log(opts) {
    try {
      const session = Auth ? Auth.getSession() : null;
      DB.create('activity_log', {
        module:      opts.module || 'system',
        recordId:    opts.recordId || '',
        recordSeqId: opts.recordSeqId || '',
        action:      opts.action || 'update',
        field:       opts.field || null,
        oldValue:    opts.oldValue !== undefined ? String(opts.oldValue) : null,
        newValue:    opts.newValue !== undefined ? String(opts.newValue) : null,
        note:        opts.note || null,
        userId:      session ? session.userId : 'system',
        userName:    session ? session.name : 'System'
      });
    } catch (e) {
      // Never let logging break the main flow
      console.warn('ActivityLog.log error:', e);
    }
  },

  /** Get log entries for a specific record */
  forRecord(recordId) {
    return DB.get('activity_log')
      .filter(e => e.recordId === recordId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  /** Get recent entries (all modules, newest first) */
  recent(limit = 20) {
    return DB.get('activity_log')
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, limit);
  },

  /** Get entries relevant to a specific user (assigned to them, created by them) */
  forUser(userId, limit = 50) {
    return DB.get('activity_log')
      .filter(e => e.userId === userId || e.newValue === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, limit);
  },

  /**
   * Helper: compare old and new objects, log each changed field
   */
  logChanges(module, record, oldData, newData, skipFields = ['updatedAt', 'createdAt']) {
    Object.keys(newData).forEach(field => {
      if (skipFields.includes(field)) return;
      const oldVal = oldData[field];
      const newVal = newData[field];
      if (String(oldVal) !== String(newVal)) {
        ActivityLog.log({
          module,
          recordId: record.id,
          recordSeqId: record.seqId || '',
          action: 'update',
          field,
          oldValue: oldVal,
          newValue: newVal,
          note: `${field} changed`
        });
      }
    });
  }
};

/* ============================================================
   ID GENERATOR
   ============================================================ */
function generateId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
