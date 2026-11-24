/* Aira – interactive website demo.
   Plays scripted, randomised sample answers. No network calls, no real data. */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- random helpers ----------
  function rnd(a, b) { return Math.floor(a + Math.random() * (b - a + 1)); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(arr) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function aed(n) { return 'AED ' + n.toLocaleString('en-US'); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var CUSTOMERS = ['Al Noor Trading', 'Gulf Star Trading', 'Desert Rose Contracting', 'Marina Fitout LLC', 'Zayed Auto Spares', 'Blue Wave Logistics', 'Palm Tech Solutions', 'Oasis Foods', 'Creek Side Electricals', 'Falcon Building Materials'];
  var ITEMS = [['Brake pads BP-220', 'pcs'], ['Oil filter OF-118', 'pcs'], ['Cement 50 kg', 'bags'], ['LED panel 60x60', 'pcs'], ['A4 copy paper', 'boxes'], ['Spark plug SP-9', 'pcs'], ['PVC pipe 2 in', 'lengths'], ['Gypsum board 12 mm', 'sheets'], ['Engine oil 5W-30 4L', 'cans'], ['Wall paint white 18L', 'drums']];

  // ---------- answers (each returns {agent, html}) ----------
  var A = {
    kpis: function () {
      var s = rnd(28, 64) * 1000 + rnd(0, 999), c = rnd(18, 50) * 1000 + rnd(0, 999), o = rnd(9, 31), b = rnd(780, 1900) * 1000, d = rnd(-6, 18);
      return { agent: 'Finance agent', html:
        '<p>Here is today\'s snapshot across all branches:</p>' +
        '<div class="aid-kpis">' +
        kpi('Sales today', aed(s), (d >= 0 ? '+' : '') + d + '% vs avg', d >= 0) +
        kpi('Collected', aed(c), rnd(3, 9) + ' receipts', true) +
        kpi('Open orders', o, rnd(2, 6) + ' due today', true) +
        kpi('Cash in bank', aed(b), '3 accounts', true) + '</div>' +
        '<p class="aid-note">' + pick(['Collections are running ahead of last week.', 'Two large orders from ' + pick(CUSTOMERS) + ' are waiting for delivery.', 'Sales are on track for the monthly target.']) + '</p>' };
    },
    sales: function () {
      var last = rnd(380, 720) * 1000, ch = rnd(-9, 24), now = Math.round(last * (1 + ch / 100));
      var w = [rnd(40, 100), rnd(40, 100), rnd(40, 100), rnd(40, 100)];
      return { agent: 'Sales agent', html:
        '<p>Sales this month are <b>' + aed(now) + '</b>, ' + (ch >= 0 ? '<span class="up">up ' + ch + '%</span>' : '<span class="down">down ' + (-ch) + '%</span>') + ' on last month (' + aed(last) + ').</p>' +
        '<div class="aid-bars">' + w.map(function (v, i) { return '<div><i style="height:' + v + '%"></i><span>W' + (i + 1) + '</span></div>'; }).join('') + '</div>' +
        '<p class="aid-note">Top customer: <b>' + pick(CUSTOMERS) + '</b>. Best-selling item: <b>' + pick(ITEMS)[0] + '</b>.</p>' };
    },
    receivables: function () {
      var rows = shuffle(CUSTOMERS).slice(0, 4).map(function (n) { return [n, rnd(12, 96) * 1000 + rnd(0, 9) * 100, rnd(15, 120)]; }).sort(function (a, b) { return b[1] - a[1]; });
      var tot = rows.reduce(function (s, r) { return s + r[1]; }, 0);
      return { agent: 'Finance agent', html:
        '<p>Your top receivables total <b>' + aed(tot) + '</b>:</p>' +
        '<table class="aid-table"><thead><tr><th>Customer</th><th>Due</th><th>Age</th></tr></thead><tbody>' +
        rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + aed(r[1]) + '</td><td' + (r[2] > 90 ? ' class="down"' : '') + '>' + r[2] + 'd</td></tr>'; }).join('') + '</tbody></table>' +
        approve('Draft polite payment reminders for these ' + rows.length + ' customers?') };
    },
    stock: function () {
      var rows = shuffle(ITEMS).slice(0, 3).map(function (it) { var r = rnd(20, 80); return [it[0], rnd(0, Math.floor(r / 2)), r, it[1]]; });
      return { agent: 'Inventory agent', html:
        '<p>' + rows.length + ' items are below their reorder level:</p>' +
        '<table class="aid-table"><thead><tr><th>Item</th><th>On hand</th><th>Reorder</th></tr></thead><tbody>' +
        rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td class="down">' + r[1] + ' ' + r[3] + '</td><td>' + r[2] + '</td></tr>'; }).join('') + '</tbody></table>' +
        approve('Create purchase order PO-' + rnd(7100, 7999) + ' for the shortfall?') };
    },
    vat: function () {
      var out = rnd(60, 160) * 1000, inp = Math.round(out * rnd(45, 80) / 100), q = pick(['Q1', 'Q2', 'Q3', 'Q4']);
      return { agent: 'Finance agent', html:
        '<p>Your ' + q + ' VAT return is ready in FTA format:</p>' +
        '<div class="aid-kpis">' + kpi('Output VAT', aed(out), '5% standard rate', true) + kpi('Input VAT', aed(inp), 'recoverable', true) + kpi('VAT payable', aed(out - inp), 'due on the 28th', false) + '</div>' +
        '<p class="aid-note">' + rnd(2, 6) + ' purchase invoices are missing a supplier TRN. Want me to list them?</p>' };
    },
    profit: function () {
      var pts = (rnd(18, 55) / 10).toFixed(1), fr = rnd(14, 38);
      return { agent: 'Finance agent', html:
        '<p>Gross margin fell <b>' + pts + ' points</b> last month. The main drivers:</p>' +
        '<ul class="aid-list"><li>Freight on import orders rose <span class="down">' + fr + '%</span></li><li>Discounts to <b>' + pick(CUSTOMERS) + '</b> above the usual limit</li><li>Slow-moving stock written down by ' + aed(rnd(8, 30) * 1000) + '</li></ul>' +
        '<p class="aid-note">Want a P&amp;L comparison you can export to PDF?</p>' };
    },
    payroll: function () {
      var n = rnd(18, 140), amt = n * rnd(3800, 7600);
      return { agent: 'HR agent', html:
        '<p>Payroll for this month is calculated for <b>' + n + ' employees</b>:</p>' +
        '<div class="aid-kpis">' + kpi('Net salaries', aed(amt), 'WPS file ready', true) + kpi('Overtime', aed(rnd(4, 22) * 1000), rnd(6, 20) + ' employees', true) + kpi('On leave', rnd(1, 9), 'this week', true) + '</div>' +
        approve('Send the payroll for approval to the finance manager?') };
    },
    quote: function () {
      var c = pick(CUSTOMERS), it = pick(ITEMS), q = rnd(20, 200), p = rnd(12, 240), sub = q * p;
      return { agent: 'Sales agent', html:
        '<p>I drafted a quotation for <b>' + c + '</b> based on their last order:</p>' +
        '<table class="aid-table"><tbody><tr><td>' + it[0] + '</td><td>' + q + ' ' + it[1] + '</td><td>' + aed(sub) + '</td></tr><tr><td>VAT 5%</td><td></td><td>' + aed(Math.round(sub * 0.05)) + '</td></tr><tr class="tot"><td>Total</td><td></td><td>' + aed(Math.round(sub * 1.05)) + '</td></tr></tbody></table>' +
        approve('Create quotation QT-' + rnd(2100, 2999) + '?') };
    },
    cash: function () {
      var w = [], v = rnd(600, 1200);
      for (var i = 0; i < 8; i++) { v += rnd(-140, 160); w.push(Math.max(20, v)); }
      var max = Math.max.apply(null, w);
      return { agent: 'Risk agent', html:
        '<p>Cash forecast for the next 8 weeks (in AED thousands):</p>' +
        '<div class="aid-bars">' + w.map(function (x, i) { return '<div><i style="height:' + Math.round(x / max * 100) + '%"></i><span>' + (i + 1) + '</span></div>'; }).join('') + '</div>' +
        '<p class="aid-note">Lowest point is week ' + (w.indexOf(Math.min.apply(null, w)) + 1) + '. ' + pick(['No shortfall expected.', 'Consider collecting from ' + pick(CUSTOMERS) + ' early.']) + '</p>' };
    },
    barcode: function () {
      var n = rnd(40, 120), item = pick(ITEMS)[0];
      return { agent: 'Inventory agent', html:
        '<p>The goods receipt for <b>' + n + ' × ' + item + '</b> is posted. Each unit gets its own barcode:</p>' +
        '<div class="aid-codes"><span>U-000' + rnd(100, 300) + '</span><span>U-000' + rnd(301, 600) + '</span><span>… ' + (n - 2) + ' more</span></div>' +
        approve('Send ' + n + ' labels to the warehouse printer?') };
    },
    scan: function () {
      var sub = rnd(18, 260) * 100, v = Math.round(sub * 0.05), sup = pick(['Falcon Building Materials', 'Creek Side Electricals', 'Blue Wave Logistics', 'Oasis Foods']);
      return { agent: 'Purchase agent', html:
        '<p>I read the invoice you uploaded and drafted the bill:</p>' +
        '<table class="aid-table"><tbody><tr><td>Supplier</td><td>' + sup + '</td></tr><tr><td>Invoice no.</td><td>INV-' + rnd(10000, 99999) + '</td></tr><tr><td>Lines</td><td>' + rnd(2, 9) + ' items</td></tr><tr><td>VAT 5%</td><td>' + aed(v) + '</td></tr><tr class="tot"><td>Total</td><td>' + aed(sub + v) + '</td></tr></tbody></table>' +
        approve('Post purchase invoice PI-' + rnd(3000, 3999) + '?') };
    },
    recon: function () {
      var n = rnd(60, 180), m = n - rnd(1, 5);
      return { agent: 'Finance agent', html:
        '<p>I imported the latest statement and matched <b>' + m + ' of ' + n + '</b> lines to receipts, payments and transfers.</p>' +
        '<div class="aid-kpis">' + kpi('Matched', m, 'ready to confirm', true) + kpi('To review', n - m, 'no clear match', false) + kpi('Difference', aed(0), 'after matching', true) + '</div>' +
        approve('Confirm the ' + m + ' matched lines?') };
    },
    commission: function () {
      var rows = shuffle(['Rashid', 'Priya', 'Omar', 'Fatima', 'Joseph', 'Aisha']).slice(0, 3).map(function (n) { return [n, rnd(80, 420) * 1000]; }).sort(function (a, b) { return b[1] - a[1]; });
      return { agent: 'Sales agent', html:
        '<p>Commission for this month, using your rules:</p>' +
        '<table class="aid-table"><thead><tr><th>Salesman</th><th>Sales</th><th>Commission</th></tr></thead><tbody>' +
        rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + aed(r[1]) + '</td><td>' + aed(Math.round(r[1] * rnd(20, 45) / 1000)) + '</td></tr>'; }).join('') + '</tbody></table>' +
        '<p class="aid-note">' + rows[0][0] + ' passed the monthly target, so the bonus rate applied.</p>' };
    },
    report: function () {
      var w = [rnd(40, 100), rnd(40, 100), rnd(40, 100), rnd(40, 100), rnd(40, 100)];
      return { agent: 'Reports agent', html:
        '<p>Here is <b>Sales by emirate, last quarter</b>, built from your data:</p>' +
        '<div class="aid-bars">' + w.map(function (v, i) { return '<div><i style="height:' + v + '%"></i><span>' + ['DXB', 'AUH', 'SHJ', 'AJM', 'RAK'][i] + '</span></div>'; }).join('') + '</div>' +
        approve('Save this report to your favourites?') };
    },
    tally: function () {
      var n = rnd(60, 220);
      return { agent: 'Integrations agent', html:
        '<p>Tally sync is healthy. Today <b>' + n + ' vouchers</b> were posted to Tally automatically:</p>' +
        '<div class="aid-kpis">' + kpi('Sales', rnd(20, 90), 'vouchers', true) + kpi('Purchases', rnd(10, 40), 'vouchers', true) + kpi('Receipts', rnd(10, 50), 'vouchers', true) + kpi('Errors', 0, 'nothing pending', true) + '</div>' +
        '<p class="aid-note">Last sync ' + rnd(1, 9) + ' minutes ago.</p>' };
    },
    // help & support tab
    h_vat: function () { return help('Filing your VAT return', ['Open <b>Finance → Reports → Tax Return</b>.', 'Choose the period and branch.', 'Review the boxes and drill into any figure.', 'Export in FTA format and upload it to the FTA portal.']); },
    h_barcode: function () { return help('Printing a barcode for every unit', ['Turn on <b>Unit barcodes</b> on the item.', 'Post the goods receipt as usual.', 'Click <b>Print labels</b>: one unique label per unit.', 'Scan units on every transfer, sale and return.']); },
    h_wh: function () { return help('Adding a new warehouse', ['Go to <b>Inventory → Warehouses → New</b>.', 'Give it a name, branch and address.', 'Optionally add bins and locations.', 'Transfer opening stock from another warehouse.']); },
    h_wps: function () { return help('Setting up WPS payroll', ['Add employer and bank details under <b>HR → Settings</b>.', 'Fill in each employee\'s labour card and IBAN.', 'Run payroll for the month.', 'Download the SIF file and upload it to your bank.']); },
    h_mcp: function () { return help('Connecting Claude with MCP', ['Ask your Acodax admin to enable the MCP connection.', 'Add Acodax as a connector in Claude.', 'Sign in with your Acodax account.', 'Ask Claude about your data, within your permissions.']); },
    h_portal: function () { return help('Giving a customer portal access', ['Open the customer and go to <b>Portal Access</b>.', 'Enter their email and switch access on.', 'They receive an invite to set a password.', 'They can now see their invoices and statements.']); },
    h_user: function () { return help('Inviting a team member', ['Open <b>Administration → Users → Invite</b>.', 'Enter their email and choose a role.', 'Limit them to branches if needed.', 'They sign in with a passkey or password and 2FA.']); },
    fallback: function () {
      return { agent: 'Aira', html: '<p>' + pick(['Good question.', 'I can help with that.']) + ' In your real workspace I would answer from your live data. In this demo, try one of these:</p>' };
    }
  };
  function kpi(l, v, s, ok) { return '<div class="aid-kpi"><span>' + l + '</span><b>' + v + '</b><small class="' + (ok ? 'up' : 'down') + '">' + s + '</small></div>'; }
  function approve(t) { return '<div class="aid-approve"><span>' + t + '</span><button type="button" class="aid-ok">Approve</button></div>'; }
  function help(title, steps) { return { agent: 'Help & support', html: '<p><b>' + title + '</b></p><ol class="aid-list">' + steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>' }; }

  // ---------- suggestion pools ----------
  var POOL = {
    assistant: [
      ['kpis', 'bars', "Today's KPIs", 'Snapshot of the numbers', "Show me today's KPIs"],
      ['sales', 'trend', 'Sales trend', 'This month vs last', 'How are sales this month vs last month?'],
      ['receivables', 'users', 'Top receivables', 'Who owes the most', 'Who owes us the most?'],
      ['stock', 'box', 'Low stock', 'Below reorder level', 'Which items are below reorder level?'],
      ['vat', 'receipt', 'VAT return', 'This quarter', 'Prepare this quarter\'s VAT return'],
      ['profit', 'chart', 'Why did margin drop?', 'Explain last month', 'Why did our margin drop last month?'],
      ['payroll', 'wallet', 'Payroll status', 'This month', 'Is this month\'s payroll ready?'],
      ['quote', 'file', 'Draft a quote', 'Repeat last order', 'Draft a quote for a customer from their last order'],
      ['cash', 'coins', 'Cash forecast', 'Next 8 weeks', 'What does cash look like for the next 8 weeks?'],
      ['barcode', 'scan', 'Unit barcodes', 'Label new stock', 'Print barcodes for the new stock we received'],
      ['scan', 'file', 'Scan a purchase invoice', 'AI reads the bill', 'Read this supplier invoice and draft the bill'],
      ['recon', 'coins', 'Reconcile the bank', 'Match statement lines', 'Reconcile our latest bank statement'],
      ['commission', 'users', 'Salesman commission', 'This month', 'What commission has each salesman earned this month?'],
      ['report', 'bars', 'Build a report', 'Sales by emirate', 'Build a report of sales by emirate for last quarter'],
      ['tally', 'file', 'Tally sync', 'Posted today', 'What was posted to Tally today?']
    ],
    help: [
      ['h_vat', 'receipt', 'File a VAT return', 'Step by step', 'How do I file my VAT return?'],
      ['h_barcode', 'scan', 'Print unit barcodes', 'One label per unit', 'How do I print a barcode for every unit?'],
      ['h_wh', 'box', 'Add a warehouse', 'Inventory setup', 'How do I add a new warehouse?'],
      ['h_wps', 'wallet', 'Set up WPS payroll', 'HR & payroll', 'How do I set up WPS payroll?'],
      ['h_user', 'users', 'Invite a team member', 'Users & roles', 'How do I invite a team member?'],
      ['h_mcp', 'sparkles', 'Connect Claude (MCP)', 'Use Claude with Acodax', 'How do I connect Claude to Acodax with MCP?'],
      ['h_portal', 'users', 'Customer portal', 'Give a customer access', 'How do I give a customer portal access?']
    ]
  };
  var KEYWORDS = [
    [/tally/i, 'tally'],
    [/scan|upload|supplier invoice|bill/i, 'scan'], [/reconcil|statement/i, 'recon'], [/commission/i, 'commission'], [/report/i, 'report'],
    [/kpi|today|snapshot|overview|dashboard/i, 'kpis'], [/sales|revenue|trend/i, 'sales'],
    [/owe|receivable|outstanding|debtor|overdue|collect/i, 'receivables'], [/stock|inventory|reorder|item/i, 'stock'],
    [/vat|tax|fta/i, 'vat'], [/margin|profit|loss|p&l|drop/i, 'profit'], [/payroll|salary|salaries|wps|employee/i, 'payroll'],
    [/quot|quote|proposal/i, 'quote'], [/cash|forecast|bank/i, 'cash'], [/barcode|label|scan|serial/i, 'barcode']
  ];
  var ICONS = {
    sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 3v4M17 5h4"/>',
    bars: '<path d="M3 3v18h18"/><path d="M8 17V11M13 17V7M18 17v-4"/>', trend: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
    users: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M17 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6.3"/>',
    box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>', receipt: '<path d="M5 2h14v20l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 7h6M9 11h6M9 15h4"/>',
    chart: '<path d="M21 12a9 9 0 1 1-9-9v9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>', wallet: '<rect x="2" y="6" width="20" height="14" rx="2"/><path d="M2 10h20M16 15h2"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>', coins: '<circle cx="8" cy="8" r="6"/><path d="M18.1 10.4A6 6 0 1 1 10.4 18.1M7 6h1v4"/>',
    scan: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 8v8M10 8v8M13 8v8M17 8v8"/>'
  };
  function svg(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[n] || ICONS.bars) + '</svg>'; }
  var ARROW = '<svg class="aid-arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  function greeting() { var h = new Date().getHours(); return h < 12 ? 'Good morning,' : h < 17 ? 'Good afternoon,' : 'Good evening,'; }

  // ---------- widget ----------
  function init(root) {
    var body = root.querySelector('.aid-body'), welcome = root.querySelector('.aid-welcome'),
        sugg = root.querySelector('.aid-sugg'), log = root.querySelector('.aid-log'),
        form = root.querySelector('.aid-form'), input = root.querySelector('.aid-input'),
        tabs = root.querySelectorAll('.aid-tab'), tab = 'assistant', busy = false;
    var g = root.querySelector('.aid-hello'); if (g) g.textContent = greeting();

    function renderSugg(list) {
      sugg.innerHTML = list.map(function (s) {
        return '<button type="button" class="aid-card" data-k="' + s[0] + '" data-q="' + esc(s[4]) + '"><span class="aid-ic">' + svg(s[1]) + '</span><span class="aid-tx"><b>' + s[2] + '</b><small>' + s[3] + '</small></span>' + ARROW + '</button>';
      }).join('');
    }
    function chips() {
      return '<div class="aid-chips">' + shuffle(POOL[tab]).slice(0, 3).map(function (s) {
        return '<button type="button" class="aid-chip" data-k="' + s[0] + '" data-q="' + esc(s[4]) + '">' + s[2] + '</button>'; }).join('') + '</div>';
    }
    function reset() {
      log.innerHTML = ''; root.classList.remove('is-chat'); welcome.hidden = false;
      renderSugg(shuffle(POOL[tab]).slice(0, 4)); body.scrollTop = 0;
    }
    function scroll() { body.scrollTop = body.scrollHeight; }
    function add(cls, html) { var d = document.createElement('div'); d.className = 'aid-msg ' + cls; d.innerHTML = html; log.appendChild(d); scroll(); return d; }

    function ask(q, key) {
      if (busy || !q) return;
      busy = true; root.classList.add('is-chat'); welcome.hidden = true;
      add('me', esc(q));
      if (!key) { for (var i = 0; i < KEYWORDS.length; i++) if (KEYWORDS[i][0].test(q)) { key = KEYWORDS[i][1]; break; } }
      var ans = (A[key] || A.fallback)();
      if (!A[key]) ans.html += chips();
      var t = add('ai typing', '<span class="aid-dots"><i></i><i></i><i></i></span>');
      setTimeout(function () {
        t.className = 'aid-msg ai';
        t.innerHTML = '<small class="aid-agent">' + ans.agent + '</small><div class="aid-ans">' + ans.html + '</div>';
        var parts = t.querySelectorAll('.aid-ans > *');
        if (!reduce) {
          [].forEach.call(parts, function (p, i) { p.style.opacity = 0; p.style.transform = 'translateY(6px)';
            setTimeout(function () { p.style.transition = 'opacity .35s, transform .35s'; p.style.opacity = 1; p.style.transform = 'none'; scroll(); }, 160 * i); });
        }
        setTimeout(function () { busy = false; scroll(); }, reduce ? 0 : 160 * parts.length + 200);
      }, reduce ? 50 : rnd(650, 1100));
    }

    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-k]');
      if (b && root.contains(b)) { ask(b.getAttribute('data-q'), b.getAttribute('data-k')); return; }
      var ok = e.target.closest('.aid-ok');
      if (ok) { var box = ok.parentNode; box.classList.add('done'); box.innerHTML = '<span>✓ Done. Created by Aira, approved by you.</span>'; return; }
      if (e.target.closest('.aid-new')) { reset(); return; }
      var tb = e.target.closest('.aid-tab');
      if (tb) { tab = tb.getAttribute('data-tab'); [].forEach.call(tabs, function (x) { x.setAttribute('aria-selected', x === tb ? 'true' : 'false'); }); reset(); }
    });
    form.addEventListener('submit', function (e) { e.preventDefault(); var q = input.value.trim(); input.value = ''; ask(q); });
    var mic = root.querySelector('.aid-mic');
    if (mic) mic.addEventListener('click', function () { ask(pick(POOL[tab])[4]); });
    reset();
  }

  function boot() { [].forEach.call(document.querySelectorAll('[data-ai-demo]'), init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
