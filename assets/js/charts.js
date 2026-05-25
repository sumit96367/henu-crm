/* ============================================================
   CHARTS.JS — Chart.js Wrappers & Dashboard Charts
   CRM Application | All-in-One
   ============================================================ */

/**
 * CRMCharts — Wrapper for Chart.js with design system integration
 * Uses CDN-loaded Chart.js
 */
const CRMCharts = {
  // Design system color palette for charts
  colors: {
    primary: '#4F46E5',
    primaryLight: '#818CF8',
    success: '#10B981',
    successLight: '#34D399',
    danger: '#EF4444',
    dangerLight: '#F87171',
    warning: '#F59E0B',
    warningLight: '#FBBF24',
    info: '#3B82F6',
    infoLight: '#60A5FA',
    purple: '#8B5CF6',
    pink: '#EC4899',
    teal: '#14B8A6',
    orange: '#F97316',
    gray: '#9CA3AF'
  },

  // Chart color sequences
  palette: [
    '#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
    '#EC4899', '#14B8A6', '#F97316', '#3B82F6', '#6366F1'
  ],

  paletteLight: [
    'rgba(79, 70, 229, 0.15)', 'rgba(16, 185, 129, 0.15)', 'rgba(245, 158, 11, 0.15)',
    'rgba(239, 68, 68, 0.15)', 'rgba(139, 92, 246, 0.15)', 'rgba(236, 72, 153, 0.15)',
    'rgba(20, 184, 166, 0.15)', 'rgba(249, 115, 22, 0.15)', 'rgba(59, 130, 246, 0.15)'
  ],

  // Common chart options
  defaultOptions: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          font: { family: "'DM Sans', sans-serif", size: 12 },
          padding: 16,
          usePointStyle: true,
          pointStyleWidth: 8,
          color: '#6B7280'
        }
      },
      tooltip: {
        backgroundColor: '#1E293B',
        titleFont: { family: "'DM Sans', sans-serif", size: 13, weight: '600' },
        bodyFont: { family: "'DM Sans', sans-serif", size: 12 },
        padding: 12,
        cornerRadius: 8,
        displayColors: true,
        boxPadding: 4
      }
    }
  },

  /**
   * Destroy existing chart on canvas if any
   */
  _destroy(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (canvas && canvas._chartInstance) {
      canvas._chartInstance.destroy();
    }
  },

  /**
   * Store chart instance reference
   */
  _store(canvasId, chart) {
    const canvas = document.getElementById(canvasId);
    if (canvas) canvas._chartInstance = chart;
  },

  /**
   * Lead Distribution — Doughnut Chart
   * @param {string} canvasId
   * @param {Object} data - { labels: [], values: [] }
   */
  leadDistribution(canvasId, data) {
    CRMCharts._destroy(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    const chart = new Chart(ctx.getContext('2d'), {
      type: 'doughnut',
      data: {
        labels: data.labels,
        datasets: [{
          data: data.values,
          backgroundColor: CRMCharts.palette.slice(0, data.labels.length),
          borderWidth: 0,
          hoverOffset: 8,
          borderRadius: 4
        }]
      },
      options: {
        ...CRMCharts.defaultOptions,
        cutout: '68%',
        plugins: {
          ...CRMCharts.defaultOptions.plugins,
          legend: {
            ...CRMCharts.defaultOptions.plugins.legend,
            position: 'bottom'
          },
          tooltip: {
            ...CRMCharts.defaultOptions.plugins.tooltip,
            callbacks: {
              label: function(context) {
                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                const pct = ((context.parsed / total) * 100).toFixed(1);
                return ` ${context.label}: ${context.parsed} (${pct}%)`;
              }
            }
          }
        },
        animation: {
          animateRotate: true,
          animateScale: true
        }
      }
    });
    CRMCharts._store(canvasId, chart);
    return chart;
  },

  /**
   * Daily Lead Summary — Grouped Bar Chart
   * @param {string} canvasId
   * @param {Object} data - { labels: [], datasets: [{ label, data, color }] }
   */
  dailyLeadSummary(canvasId, data) {
    CRMCharts._destroy(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    const datasets = data.datasets.map((ds, i) => ({
      label: ds.label,
      data: ds.data,
      backgroundColor: ds.color || CRMCharts.palette[i],
      borderRadius: 6,
      borderSkipped: false,
      barThickness: 16,
      maxBarThickness: 20
    }));

    const chart = new Chart(ctx.getContext('2d'), {
      type: 'bar',
      data: {
        labels: data.labels,
        datasets
      },
      options: {
        ...CRMCharts.defaultOptions,
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              font: { family: "'DM Sans', sans-serif", size: 11 },
              color: '#9CA3AF'
            }
          },
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(0,0,0,0.04)', drawBorder: false },
            ticks: {
              font: { family: "'DM Sans', sans-serif", size: 11 },
              color: '#9CA3AF',
              stepSize: 1
            }
          }
        },
        animation: {
          duration: 800,
          easing: 'easeOutQuart'
        }
      }
    });
    CRMCharts._store(canvasId, chart);
    return chart;
  },

  /**
   * Sales Performance — Line Chart
   * @param {string} canvasId
   * @param {Object} data - { labels: [], datasets: [{ label, data, color }] }
   */
  salesPerformance(canvasId, data) {
    CRMCharts._destroy(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    const datasets = data.datasets.map((ds, i) => ({
      label: ds.label,
      data: ds.data,
      borderColor: ds.color || CRMCharts.palette[i],
      backgroundColor: (ds.color || CRMCharts.palette[i]) + '20',
      borderWidth: 2.5,
      fill: true,
      tension: 0.4,
      pointBackgroundColor: ds.color || CRMCharts.palette[i],
      pointBorderColor: '#fff',
      pointBorderWidth: 2,
      pointRadius: 4,
      pointHoverRadius: 7
    }));

    const chart = new Chart(ctx.getContext('2d'), {
      type: 'line',
      data: { labels: data.labels, datasets },
      options: {
        ...CRMCharts.defaultOptions,
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { family: "'DM Sans', sans-serif", size: 11 }, color: '#9CA3AF' }
          },
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(0,0,0,0.04)', drawBorder: false },
            ticks: {
              font: { family: "'DM Sans', sans-serif", size: 11 },
              color: '#9CA3AF',
              callback: (val) => '₹' + (val / 1000) + 'K'
            }
          }
        },
        animation: { duration: 1000, easing: 'easeOutQuart' }
      }
    });
    CRMCharts._store(canvasId, chart);
    return chart;
  },

  /**
   * Target vs Achievement — Horizontal Bar Chart
   * @param {string} canvasId
   * @param {Object} data - { labels: [], target: [], achieved: [] }
   */
  targetVsAchievement(canvasId, data) {
    CRMCharts._destroy(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    const chart = new Chart(ctx.getContext('2d'), {
      type: 'bar',
      data: {
        labels: data.labels,
        datasets: [
          {
            label: 'Target',
            data: data.target,
            backgroundColor: 'rgba(79, 70, 229, 0.2)',
            borderColor: '#4F46E5',
            borderWidth: 1,
            borderRadius: 4,
            barThickness: 20
          },
          {
            label: 'Achieved',
            data: data.achieved,
            backgroundColor: '#10B981',
            borderRadius: 4,
            barThickness: 20
          }
        ]
      },
      options: {
        ...CRMCharts.defaultOptions,
        indexAxis: 'y',
        scales: {
          x: {
            beginAtZero: true,
            grid: { color: 'rgba(0,0,0,0.04)', drawBorder: false },
            ticks: {
              font: { family: "'DM Sans', sans-serif", size: 11 },
              color: '#9CA3AF',
              callback: (val) => '₹' + (val / 100000) + 'L'
            }
          },
          y: {
            grid: { display: false },
            ticks: { font: { family: "'DM Sans', sans-serif", size: 12 }, color: '#374151' }
          }
        },
        animation: { duration: 800, easing: 'easeOutQuart' }
      }
    });
    CRMCharts._store(canvasId, chart);
    return chart;
  },

  /**
   * Ticket Status — Pie Chart
   * @param {string} canvasId
   * @param {Object} data - { labels: [], values: [] }
   */
  ticketStatus(canvasId, data) {
    CRMCharts._destroy(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    const statusColors = {
      'Open': '#3B82F6',
      'In Progress': '#F59E0B',
      'Resolved': '#10B981',
      'Closed': '#9CA3AF'
    };

    const colors = data.labels.map(l => statusColors[l] || CRMCharts.palette[data.labels.indexOf(l)]);

    const chart = new Chart(ctx.getContext('2d'), {
      type: 'pie',
      data: {
        labels: data.labels,
        datasets: [{
          data: data.values,
          backgroundColor: colors,
          borderWidth: 2,
          borderColor: '#FFFFFF',
          hoverOffset: 6
        }]
      },
      options: {
        ...CRMCharts.defaultOptions,
        plugins: {
          ...CRMCharts.defaultOptions.plugins,
          legend: {
            ...CRMCharts.defaultOptions.plugins.legend,
            position: 'bottom'
          }
        },
        animation: { animateRotate: true, animateScale: true }
      }
    });
    CRMCharts._store(canvasId, chart);
    return chart;
  },

  /**
   * Monthly Revenue — Area Chart
   * @param {string} canvasId
   * @param {Object} data - { labels: [], values: [] }
   */
  monthlyRevenue(canvasId, data) {
    CRMCharts._destroy(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    const gradient = ctx.getContext('2d').createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, 'rgba(79, 70, 229, 0.25)');
    gradient.addColorStop(1, 'rgba(79, 70, 229, 0.01)');

    const chart = new Chart(ctx.getContext('2d'), {
      type: 'line',
      data: {
        labels: data.labels,
        datasets: [{
          label: 'Revenue',
          data: data.values,
          borderColor: '#4F46E5',
          backgroundColor: gradient,
          borderWidth: 2.5,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#4F46E5',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 7
        }]
      },
      options: {
        ...CRMCharts.defaultOptions,
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { family: "'DM Sans', sans-serif", size: 11 }, color: '#9CA3AF' }
          },
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(0,0,0,0.04)', drawBorder: false },
            ticks: {
              font: { family: "'DM Sans', sans-serif", size: 11 },
              color: '#9CA3AF',
              callback: (val) => '₹' + (val / 1000) + 'K'
            }
          }
        },
        plugins: {
          ...CRMCharts.defaultOptions.plugins,
          legend: { display: false },
          tooltip: {
            ...CRMCharts.defaultOptions.plugins.tooltip,
            callbacks: {
              label: (ctx) => ' Revenue: ₹' + ctx.parsed.y.toLocaleString('en-IN')
            }
          }
        },
        animation: { duration: 1200, easing: 'easeOutQuart' }
      }
    });
    CRMCharts._store(canvasId, chart);
    return chart;
  }
};
