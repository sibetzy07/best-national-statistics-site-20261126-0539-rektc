/* StatNusa — single-page statistics site. Hash router, hand-drawn canvas
   charts, sortable tables. No network requests: all data is in data.js. */
(function () {
  'use strict';
  var D = window.STATNUSA_DATA;
  var YEARS = D.years;
  var app = document.getElementById('app');
  var state = { route: 'overview', year: 2024, chart: {}, sort: {}, filter: {} };

  var COLORS = ['#b3122e', '#0e7a6d', '#14243d', '#c98a1b', '#4a6fa5', '#7d5ba6', '#2e86ab', '#c25e3a', '#5b8c5a', '#8a6d3b'];
  var RED = '#b3122e', TEAL = '#0e7a6d', NAVY = '#14243d', GOLD = '#c98a1b';

  /* ---------- helpers ---------- */
  function fmt(n, dec) {
    if (n === null || n === undefined || isNaN(n)) return '—';
    return Number(n).toLocaleString('en-US', { minimumFractionDigits: dec || 0, maximumFractionDigits: dec || 0 });
  }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function series(obj) {
    return YEARS.map(function (y) { return { year: y, value: obj[y] === undefined ? null : obj[y] }; });
  }
  function valueAt(obj, y) { return obj[y] === undefined ? null : obj[y]; }
  function delta(cur, prev, dec, suffix) {
    if (cur === null || prev === null) return '';
    var d = cur - prev;
    var sign = d > 0 ? '+' : '';
    var cls = d > 0 ? 'up' : (d < 0 ? 'down' : 'up');
    return '<div class="kpi-delta ' + cls + '">' + sign + fmt(d, dec === undefined ? 2 : dec) + (suffix || ' pts') + ' vs previous year</div>';
  }
  function kpi(label, value, unit, note, deltaHtml, accent) {
    return '<div class="kpi' + (accent ? ' accent' : '') + '">' +
      '<div class="kpi-label">' + esc(label) + '</div>' +
      '<div class="kpi-value">' + value + (unit ? ' <span class="kpi-unit">' + esc(unit) + '</span>' : '') + '</div>' +
      (note ? '<div class="kpi-note">' + note + '</div>' : '') +
      (deltaHtml || '') + '</div>';
  }
  function yearOptions(selected) {
    return YEARS.map(function (y) {
      return '<option value="' + y + '"' + (y === selected ? ' selected' : '') + '>' + y + '</option>';
    }).join('');
  }
  function controlsYear(id) {
    return '<label for="' + id + '">Year</label>' +
      '<select id="' + id + '" data-year-select>' + yearOptions(state.year) + '</select>';
  }
  function segButtons(key, options, current) {
    return '<span class="seg" role="group" aria-label="Chart type">' + options.map(function (o) {
      return '<button type="button" data-seg="' + key + '" data-value="' + o[0] + '" aria-pressed="' + (current === o[0] ? 'true' : 'false') + '">' + o[1] + '</button>';
    }).join('') + '</span>';
  }
  function downloadCSV(filename, headers, rows) {
    var lines = [headers.join(',')];
    rows.forEach(function (r) {
      lines.push(r.map(function (c) {
        var s = String(c === null || c === undefined ? '' : c);
        return s.indexOf(',') !== -1 || s.indexOf('"') !== -1 ? '"' + s.replace(/"/g, '""') + '"' : s;
      }).join(','));
    });
    var blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
  }

  /* ---------- canvas charts ---------- */
  function setupCanvas(canvas) {
    var dpr = window.devicePixelRatio || 1;
    var w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w) { w = 640; h = 300; }
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: w, h: h };
  }
  function niceMax(max) {
    if (max <= 0) return 1;
    // Round up to two significant figures so the axis hugs the data.
    var mag = Math.pow(10, Math.floor(Math.log10(max)) - 1);
    return Math.ceil(max / mag) * mag;
  }
  function drawTimeChart(canvas, datasets, opts) {
    if (!canvas) return;
    var o = opts || {};
    var c = setupCanvas(canvas), ctx = c.ctx, W = c.w, H = c.h;
    var padL = 58, padR = 14, padT = 14, padB = 30;
    var plotW = W - padL - padR, plotH = H - padT - padB;
    var labels = YEARS.map(String);
    var all = [];
    datasets.forEach(function (ds) { ds.values.forEach(function (v) { if (v !== null) all.push(v); }); });
    var min = o.min !== undefined ? o.min : Math.min(0, Math.min.apply(null, all));
    var max = niceMax(Math.max.apply(null, all) * 1.08);
    if (o.max !== undefined) max = o.max;
    var span = max - min;
    function X(i) { return padL + (i / (labels.length - 1)) * plotW; }
    function Y(v) { return padT + plotH - ((v - min) / span) * plotH; }
    ctx.clearRect(0, 0, W, H);
    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.fillStyle = '#5b6675';
    ctx.strokeStyle = '#e3ddd0';
    ctx.lineWidth = 1;
    var steps = 4;
    for (var g = 0; g <= steps; g++) {
      var v = min + (span * g) / steps;
      var y = Y(v);
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.fillText(fmt(v, o.decimals || 0) + (o.suffix || ''), padL - 8, y);
    }
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    labels.forEach(function (lab, i) { ctx.fillText(lab, X(i), H - padB + 8); });
    var type = o.type || 'line';
    datasets.forEach(function (ds, di) {
      var color = ds.color || COLORS[di % COLORS.length];
      if (type === 'bar') {
        var bw = Math.min(34, plotW / labels.length * 0.55 / datasets.length);
        ds.values.forEach(function (v, i) {
          if (v === null) return;
          var x = X(i) - (datasets.length * bw) / 2 + di * bw + bw / 2;
          var y0 = Y(Math.max(min, 0)), y1 = Y(v);
          ctx.fillStyle = color;
          ctx.fillRect(x - bw / 2, Math.min(y0, y1), bw, Math.abs(y0 - y1));
        });
        // value labels on bars (below the bar for negative values; keep edge labels inside the canvas)
        ctx.fillStyle = '#1c2430';
        ds.values.forEach(function (v, i) {
          if (v === null) return;
          var tx = X(i);
          if (i === 0) { ctx.textAlign = 'left'; tx = padL; }
          else if (i === ds.values.length - 1) { ctx.textAlign = 'right'; tx = W - padR; }
          else ctx.textAlign = 'center';
          if (v < 0) { ctx.textBaseline = 'top'; ctx.fillText(fmt(v, o.decimals || 0), tx, Y(v) + 3); }
          else { ctx.textBaseline = 'bottom'; ctx.fillText(fmt(v, o.decimals || 0), tx, Y(v) - 3); }
        });
      } else {
        ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.beginPath();
        var started = false;
        ds.values.forEach(function (v, i) {
          if (v === null) return;
          if (!started) { ctx.moveTo(X(i), Y(v)); started = true; } else ctx.lineTo(X(i), Y(v));
        });
        ctx.stroke();
        ctx.fillStyle = color;
        ds.values.forEach(function (v, i) {
          if (v === null) return;
          ctx.beginPath(); ctx.arc(X(i), Y(v), 3.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(X(i), Y(v), 1.4, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = color;
        });
      }
    });
  }
  function drawHBar(canvas, items, opts) {
    if (!canvas) return;
    var o = opts || {};
    var c = setupCanvas(canvas), ctx = c.ctx, W = c.w, H = c.h;
    var max = Math.max.apply(null, items.map(function (it) { return it.value; })) * 1.12;
    var rowH = (H - 10) / items.length;
    var labelW = o.labelWidth || 168;
    ctx.clearRect(0, 0, W, H);
    ctx.font = '13px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    items.forEach(function (it, i) {
      var y = 5 + i * rowH;
      var barX = labelW + 8, barW = W - barX - 64;
      ctx.fillStyle = '#1c2430'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      var label = it.label.length > 26 ? it.label.slice(0, 25) + '…' : it.label;
      ctx.fillText(label, labelW, y + rowH / 2);
      ctx.fillStyle = it.color || COLORS[i % COLORS.length];
      var w = Math.max(2, (it.value / max) * barW);
      var bh = Math.min(20, rowH * 0.55);
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(barX, y + (rowH - bh) / 2, w, bh, 4); else ctx.rect(barX, y + (rowH - bh) / 2, w, bh);
      ctx.fill();
      ctx.fillStyle = '#1c2430'; ctx.textAlign = 'left';
      ctx.fillText(fmt(it.value, o.decimals === undefined ? 1 : o.decimals) + (o.suffix || '%'), barX + w + 7, y + rowH / 2);
    });
  }
  function donutSVG(items, size) {
    var r = 70, circ = 2 * Math.PI * r, total = 0;
    items.forEach(function (it) { total += it.value; });
    var offset = 0, circles = '';
    items.forEach(function (it, i) {
      var frac = it.value / total;
      var color = it.color || COLORS[i % COLORS.length];
      circles += '<circle cx="100" cy="100" r="' + r + '" fill="none" stroke="' + color +
        '" stroke-width="34" stroke-dasharray="' + (frac * circ).toFixed(2) + ' ' + circ.toFixed(2) +
        '" stroke-dashoffset="' + (-offset * circ).toFixed(2) + '" />\n';
      offset += frac;
    });
    return '<svg viewBox="0 0 200 200" width="' + (size || 200) + '" height="' + (size || 200) + '" role="img" aria-label="Share chart">' +
      '<circle cx="100" cy="100" r="' + r + '" fill="none" stroke="#eee9db" stroke-width="34" />' + circles +
      '<text x="100" y="96" text-anchor="middle" font-size="22" font-weight="800" fill="#14243d">' + fmt(total, 0) + '%</text>' +
      '<text x="100" y="118" text-anchor="middle" font-size="11" fill="#5b6675">of total</text></svg>';
  }

  /* ---------- sortable tables ---------- */
  function tableHtml(id, columns, rows, caption) {
    var sort = state.sort[id];
    var head = columns.map(function (col, ci) {
      var cls = col.num ? ' class="sortable' : ' class="sortable';
      var sorted = '';
      if (sort && sort.col === ci) sorted = sort.dir === 1 ? ' sorted-asc' : ' sorted-desc';
      return '<th data-table="' + id + '" data-col="' + ci + '"' + cls + sorted + '" scope="col">' + esc(col.label) + '</th>';
    }).join('');
    var body = rows.map(function (row) {
      return '<tr>' + columns.map(function (col) {
        var v = row[col.key];
        var cell = col.render ? col.render(v, row) : esc(v === null || v === undefined ? '—' : String(v));
        return '<td' + (col.num ? ' class="num"' : '') + '>' + cell + '</td>';
      }).join('') + '</tr>';
    }).join('');
    return '<div class="table-wrap"><table class="data" id="tbl-' + id + '">' +
      (caption ? '<caption>' + esc(caption) + '</caption>' : '') +
      '<thead><tr>' + head + '</tr></thead><tbody>' + body + '</tbody></table></div>';
  }
  function sortRows(id, columns, rows) {
    var sort = state.sort[id];
    if (!sort) return rows;
    var key = columns[sort.col].key;
    var num = columns[sort.col].num;
    return rows.slice().sort(function (a, b) {
      var av = a[key], bv = b[key];
      if (av === null || av === undefined) return 1;
      if (bv === null || bv === undefined) return -1;
      var cmp = num ? (av - bv) : String(av).localeCompare(String(bv));
      return cmp * sort.dir;
    });
  }
  function yearlyTable(id, seriesMap, columns, caption) {
    // seriesMap: {label -> {year: value}}
    var rows = YEARS.map(function (y) {
      var row = { year: y };
      Object.keys(seriesMap).forEach(function (k) { row[k] = seriesMap[k][y]; });
      return row;
    });
    return tableHtml(id, columns, sortRows(id, columns, rows), caption);
  }
  function bindTableSorting(root, columnsById) {
    root.querySelectorAll('th.sortable').forEach(function (th) {
      th.addEventListener('click', function () {
        var id = th.getAttribute('data-table');
        var col = Number(th.getAttribute('data-col'));
        var cur = state.sort[id];
        if (cur && cur.col === col) cur.dir = -cur.dir;
        else state.sort[id] = { col: col, dir: 1 };
        render();
      });
    });
  }

  /* ---------- shared page bits ---------- */
  function pageHead(crumb, title, lede) {
    return '<div class="page-head"><div class="crumb">' + esc(crumb) + '</div><h1>' + esc(title) + '</h1><p class="lede">' + lede + '</p></div>';
  }
  function sourceNote(text) {
    return '<p class="hint">Source: ' + esc(text) + '</p>';
  }
  function drawAll() {
    document.querySelectorAll('canvas[data-chart]').forEach(function (cv) {
      var fn = CHART_DRAW[cv.getAttribute('data-chart')];
      if (fn) fn(cv);
    });
  }
  var CHART_DRAW = {};

  /* ---------- pages ---------- */
  function pageOverview() {
    var y = state.year;
    var pop = valueAt(D.population.total, y), popPrev = valueAt(D.population.total, y - 1);
    var gdp = valueAt(D.economy.gdpNominal, y), gdpPrev = valueAt(D.economy.gdpNominal, y - 1);
    var growth = valueAt(D.economy.gdpGrowth, y), growthPrev = valueAt(D.economy.gdpGrowth, y - 1);
    var unemp = valueAt(D.labour.unemployment, y), unempPrev = valueAt(D.labour.unemployment, y - 1);
    var infl = valueAt(D.prices.inflationDec, y), inflPrev = valueAt(D.prices.inflationDec, y - 1);
    var pov = valueAt(D.welfare.poverty, y), povPrev = valueAt(D.welfare.poverty, y - 1);
    var type = state.chart.gdpGrowth || 'bar';
    CHART_DRAW.gdpGrowth = function (cv) {
      drawTimeChart(cv, [{ label: 'GDP growth', values: YEARS.map(function (yy) { return D.economy.gdpGrowth[yy]; }), color: TEAL }],
        { type: type, decimals: 2, suffix: '%', min: -3 });
    };
    CHART_DRAW.popLine = function (cv) {
      drawTimeChart(cv, [{ label: 'Population', values: YEARS.map(function (yy) { return D.population.total[yy]; }), color: RED }],
        { type: 'line', decimals: 0, suffix: 'm' });
    };
    var releases = D.releases.map(function (r) {
      return '<li><span class="rel-date">' + esc(r.date) + '</span><span><span class="rel-title">' + esc(r.title) + '</span><br><span class="rel-detail">' + esc(r.detail) + '</span></span></li>';
    }).join('');
    return pageHead('Indonesia · National statistics', 'Indonesia in numbers', 'The country at a glance: 284 million people across 17,000 islands, Southeast Asia’s largest economy, and a young, urbanising population. Pick a year, explore a section, or check the latest releases below.') +
      '<div class="controls">' + controlsYear('yearSel') +
      '<span class="hint">Year in focus: <strong>' + y + '</strong> — KPIs and tables below follow this year.</span></div>' +
      '<div class="kpi-grid">' +
      kpi('Population', fmt(pop, 2), 'million', '4th most populous country in the world', delta(pop, popPrev, 2, 'm'), true) +
      kpi('Nominal GDP', 'Rp ' + fmt(gdp, 0), 'trillion', 'US$' + fmt(gdp / 15.9, 0) + ' billion at the 2024 average rate', delta(gdp, gdpPrev, 0, ' tn IDR')) +
      kpi('Real GDP growth', fmt(growth, 2), '%', 'Year-on-year, constant prices', delta(growth, growthPrev, 2, ' pts')) +
      kpi('Unemployment', fmt(unemp, 2), '%', 'Open unemployment rate, February survey', delta(unemp, unempPrev, 2, ' pts')) +
      kpi('Inflation (Dec, yoy)', fmt(infl, 2), '%', 'Consumer prices, December year on year', delta(infl, inflPrev, 2, ' pts')) +
      kpi('Poverty rate', fmt(pov, 2), '%', fmt(valueAt(D.welfare.poorPeople, y), 2) + ' million people below the poverty line', delta(pov, povPrev, 2, ' pts')) +
      kpi('Life expectancy', fmt(valueAt(D.health.lifeExpectancy, y), 1), 'years', 'At birth, both sexes (World Bank)', delta(valueAt(D.health.lifeExpectancy, y), valueAt(D.health.lifeExpectancy, y - 1), 1, ' yrs')) +
      kpi('Mean years of schooling', fmt(valueAt(D.education.meanSchooling, y), 2), 'years', 'Population aged 25 and over', delta(valueAt(D.education.meanSchooling, y), valueAt(D.education.meanSchooling, y - 1), 2, ' yrs')) +
      '</div>' +
      '<div class="two-col">' +
      '<section class="card"><h2>Real GDP growth, 2020–2025</h2><p class="card-sub">Year-on-year change in real GDP. The 2020 contraction was the pandemic recession; growth has held above 5% since 2022.</p>' +
      '<div class="controls">' + segButtons('gdpGrowth', [['bar', 'Bars'], ['line', 'Line']], type) + '</div>' +
      '<div class="chart-wrap"><canvas class="chart" data-chart="gdpGrowth" aria-label="GDP growth chart"></canvas></div>' +
      '<div class="chart-legend"><span><span class="swatch" style="background:#0e7a6d"></span>Real GDP growth (%)</span></div>' +
      sourceNote('Statistics Indonesia (BPS), national accounts.') + '</section>' +
      '<section class="card"><h2>Population, 2020–2025</h2><p class="card-sub">Mid-year population estimates. Indonesia adds roughly 2.5–3 million people a year; growth is slowly easing as fertility falls toward replacement level.</p>' +
      '<div class="chart-wrap"><canvas class="chart" data-chart="popLine" aria-label="Population chart"></canvas></div>' +
      '<div class="chart-legend"><span><span class="swatch" style="background:#b3122e"></span>Population (millions)</span></div>' +
      sourceNote('Statistics Indonesia (BPS) mid-year estimates; 2020 is the census count.') + '</section>' +
      '</div>' +
      '<section class="card"><h2>Explore by topic</h2><p class="card-sub">Every section has charts, a year selector and a sortable table you can download.</p>' +
      '<div class="section-links">' +
      '<a href="#/population">Population →</a><a href="#/economy">Economy →</a><a href="#/labour">Labour →</a><a href="#/prices">Prices →</a><a href="#/health">Health →</a><a href="#/education">Education →</a><a href="#/regions">Regions →</a>' +
      '</div></section>' +
      '<section class="card"><h2>Latest releases</h2><p class="card-sub">Headline figures as published. Full tables live in each section.</p>' +
      '<ul class="release-list">' + releases + '</ul></section>' +
      '<div class="note"><strong>How to read this site.</strong> Figures are shown for 2020–2025 so trends are visible, not just a single year. Where a figure comes from a survey (labour, poverty) the reference period is named — February for labour, March/September for poverty. Methods and publishers are listed on the <a href="#/about">About &amp; sources</a> page.</div>';
  }

  function pagePopulation() {
    var y = state.year;
    CHART_DRAW.popChart = function (cv) {
      drawTimeChart(cv, [{ label: 'Population', values: YEARS.map(function (yy) { return D.population.total[yy]; }), color: RED }],
        { type: state.chart.pop || 'line', decimals: 0, suffix: 'm' });
    };
    CHART_DRAW.growthChart = function (cv) {
      drawTimeChart(cv, [{ label: 'Growth', values: YEARS.map(function (yy) { return D.population.growth[yy]; }), color: TEAL }],
        { type: 'bar', decimals: 2, suffix: '%' });
    };
    var pop = valueAt(D.population.total, y);
    var provRows = D.population.provinces.map(function (p) {
      return { name: p.name, pop: p.pop, share: p.share, density: p.density, hdi: p.hdi };
    });
    var q = (state.filter.provinces || '').toLowerCase();
    if (q) provRows = provRows.filter(function (r) { return r.name.toLowerCase().indexOf(q) !== -1; });
    var cols = [
      { key: 'name', label: 'Province' },
      { key: 'pop', label: 'Population (m)', num: true, render: function (v, r) { return '<span class="bar-cell" style="width:' + Math.round(v / 50 * 90) + 'px"></span>' + fmt(v, 2); } },
      { key: 'share', label: 'Share (%)', num: true, render: function (v) { return fmt(v, 1); } },
      { key: 'density', label: 'Density /km²', num: true, render: function (v) { return fmt(v, 0); } },
      { key: 'hdi', label: 'HDI', num: true, render: function (v) { return fmt(v, 2); } }
    ];
    var table = provRows.length ? tableHtml('provinces', cols, sortRows('provinces', cols, provRows), 'Largest provinces by population, 2024. Click a column heading to sort.') :
      '<div class="empty-note">No province matches “' + esc(state.filter.provinces || '') + '”. Clear the search to see all provinces.</div>';
    var ageLegend = D.population.ageGroups2024.map(function (g, i) {
      return '<li><span><span class="swatch" style="background:' + COLORS[i % COLORS.length] + '"></span>' + esc(g.label) + '</span><strong>' + fmt(g.value, 1) + '%</strong></li>';
    }).join('');
    return pageHead('Population', 'Population', '281.6 million people in 2024, growing about 1% a year. More than half live on Java, nearly six in ten in towns and cities, and the median age is just over 30 — a young country, but ageing steadily.') +
      '<div class="controls">' + controlsYear('yearSel') + '</div>' +
      '<div class="kpi-grid">' +
      kpi('Population ' + y, fmt(pop, 2), 'million', 'Mid-year estimate', delta(pop, valueAt(D.population.total, y - 1), 2, 'm'), true) +
      kpi('Annual growth', fmt(valueAt(D.population.growth, y), 2), '%', 'Year-on-year change', null) +
      kpi('Urban share', fmt(valueAt(D.population.urbanShare, y), 1), '%', 'Living in urban areas', null) +
      kpi('Median age', fmt(valueAt(D.population.medianAge, y), 1), 'years', 'Fertility ' + fmt(valueAt(D.population.fertility, y), 2) + ' births per woman', null) +
      '</div>' +
      '<div class="two-col">' +
      '<section class="card"><h2>Population growth, 2020–2025</h2><p class="card-sub">Total population (millions), mid-year estimates.</p>' +
      '<div class="controls">' + segButtons('pop', [['line', 'Line'], ['bar', 'Bars']], state.chart.pop || 'line') + '</div>' +
      '<div class="chart-wrap"><canvas class="chart" data-chart="popChart"></canvas></div>' +
      sourceNote('Statistics Indonesia (BPS); 2020 is the population census.') + '</section>' +
      '<section class="card"><h2>Age structure, 2024</h2><p class="card-sub">Working-age people (15–64) are 68% of the population — the demographic dividend. The 65+ share has doubled since 2000.</p>' +
      '<div style="display:flex;gap:18px;flex-wrap:wrap;align-items:center">' + donutSVG(D.population.ageGroups2024, 190) +
      '<ul class="donut-legend" style="flex:1;min-width:200px">' + ageLegend + '</ul></div>' +
      sourceNote('United Nations, World Population Prospects 2024.') + '</section>' +
      '</div>' +
      '<section class="card"><h2>Annual growth rate</h2><p class="card-sub">Population growth is easing slowly, from 1.29% in 2022 toward 1.0% in 2025.</p>' +
      '<div class="chart-wrap"><canvas class="chart" data-chart="growthChart"></canvas></div>' + sourceNote('Statistics Indonesia (BPS).') + '</section>' +
      '<section class="card"><h2>Provinces by population</h2><p class="card-sub">West Java alone holds more people than most countries. Density ranges from 40 people per km² in West Kalimantan to almost 16,000 in Jakarta.</p>' +
      '<div class="controls"><label for="provSearch">Search</label><input type="search" id="provSearch" data-filter="provinces" placeholder="Type a province name…" value="' + esc(state.filter.provinces || '') + '">' +
      '<button class="btn ghost" type="button" data-csv="provinces">Download CSV</button></div>' +
      table + sourceNote('Statistics Indonesia (BPS) 2024 projections; HDI is the 2024 provincial index (0–100).') + '</section>';
  }

  function pageEconomy() {
    var y = state.year;
    var type = state.chart.gdp || 'bar';
    CHART_DRAW.gdpChart = function (cv) {
      drawTimeChart(cv, [{ label: 'Nominal GDP', values: YEARS.map(function (yy) { return D.economy.gdpNominal[yy]; }), color: NAVY }],
        { type: type, decimals: 0, suffix: ' tn' });
    };
    CHART_DRAW.sectorChart = function (cv) {
      drawHBar(cv, D.economy.sectors2024, { decimals: 1, suffix: '%', labelWidth: 190 });
    };
    CHART_DRAW.tradeChart = function (cv) {
      drawTimeChart(cv, [
        { label: 'Exports', values: YEARS.map(function (yy) { return D.economy.exports[yy]; }), color: TEAL },
        { label: 'Imports', values: YEARS.map(function (yy) { return D.economy.imports[yy]; }), color: RED }
      ], { type: 'line', decimals: 0, suffix: ' bn' });
    };
    var cols = [
      { key: 'year', label: 'Year', num: true, render: function (v) { return String(v); } },
      { key: 'gdp', label: 'Nominal GDP (Rp tn)', num: true, render: function (v) { return fmt(v, 0); } },
      { key: 'growth', label: 'Real growth (%)', num: true, render: function (v) { return fmt(v, 2); } },
      { key: 'pc', label: 'GDP / capita (Rp m)', num: true, render: function (v) { return fmt(v, 2); } },
      { key: 'pcusd', label: 'GDP / capita (US$)', num: true, render: function (v) { return fmt(v, 0); } }
    ];
    var table = yearlyTable('economy', {
      gdp: D.economy.gdpNominal, growth: D.economy.gdpGrowth,
      pc: D.economy.gdpPerCapita, pcusd: D.economy.gdpPerCapitaUsd
    }, cols, 'National accounts, 2020–2025. Click a column heading to sort.');
    return pageHead('Economy', 'Economy', 'Southeast Asia’s largest economy: Rp 22,139 trillion of output in 2024, about US$1.40 trillion, growing 5.03% in real terms. Manufacturing is the biggest industry; household consumption drives more than half of demand.') +
      '<div class="controls">' + controlsYear('yearSel') + '</div>' +
      '<div class="kpi-grid">' +
      kpi('Nominal GDP ' + y, 'Rp ' + fmt(valueAt(D.economy.gdpNominal, y), 0), 'trillion', 'Current prices', delta(valueAt(D.economy.gdpNominal, y), valueAt(D.economy.gdpNominal, y - 1), 0, ' tn'), true) +
      kpi('Real growth', fmt(valueAt(D.economy.gdpGrowth, y), 2), '%', 'Year on year', null) +
      kpi('GDP per capita', 'Rp ' + fmt(valueAt(D.economy.gdpPerCapita, y), 2), 'million', 'US$' + fmt(valueAt(D.economy.gdpPerCapitaUsd, y), 0) + ' per person', null) +
      kpi('Trade surplus ' + y, 'US$' + fmt(valueAt(D.economy.exports, y) - valueAt(D.economy.imports, y), 1), 'billion', 'Exports US$' + fmt(valueAt(D.economy.exports, y), 1) + 'bn, imports US$' + fmt(valueAt(D.economy.imports, y), 1) + 'bn', null) +
      '</div>' +
      '<div class="two-col">' +
      '<section class="card"><h2>Nominal GDP, 2020–2025</h2><p class="card-sub">Output at current prices, in IDR trillions. Nominal GDP rose 43% in four years, from Rp 15,438 trillion in 2020.</p>' +
      '<div class="controls">' + segButtons('gdp', [['bar', 'Bars'], ['line', 'Line']], type) + '</div>' +
      '<div class="chart-wrap"><canvas class="chart" data-chart="gdpChart"></canvas></div>' +
      sourceNote('Statistics Indonesia (BPS), national accounts.') + '</section>' +
      '<section class="card"><h2>Exports vs imports</h2><p class="card-sub">Goods trade, balance-of-payments basis, in US$ billions. Indonesia has run a goods surplus every year since 2020.</p>' +
      '<div class="chart-wrap"><canvas class="chart" data-chart="tradeChart"></canvas></div>' +
      '<div class="chart-legend"><span><span class="swatch" style="background:#0e7a6d"></span>Exports</span><span><span class="swatch" style="background:#b3122e"></span>Imports</span></div>' +
      sourceNote('Bank Indonesia, balance of payments.') + '</section>' +
      '</div>' +
      '<section class="card"><h2>What the economy makes — GDP by industry, 2024</h2><p class="card-sub">Share of nominal GDP. Manufacturing leads at 19.0%, ahead of trade (12.9%) and agriculture (12.5%).</p>' +
      '<div class="chart-wrap"><canvas class="chart tall" data-chart="sectorChart"></canvas></div>' +
      sourceNote('Statistics Indonesia (BPS); shares rounded, “other services” groups the remaining industries.') + '</section>' +
      '<section class="card"><h2>National accounts table</h2><p class="card-sub">Six years of headline national accounts in one place.</p>' +
      '<div class="controls"><button class="btn ghost" type="button" data-csv="economy">Download CSV</button></div>' +
      table + sourceNote('Statistics Indonesia (BPS); GDP per capita in US dollars from the World Bank.') + '</section>';
  }

  function pageLabour() {
    var y = state.year;
    CHART_DRAW.unempChart = function (cv) {
      drawTimeChart(cv, [{ label: 'Unemployment', values: YEARS.map(function (yy) { return D.labour.unemployment[yy]; }), color: RED }],
        { type: state.chart.unemp || 'line', decimals: 2, suffix: '%' });
    };
    CHART_DRAW.youthChart = function (cv) {
      drawTimeChart(cv, [{ label: 'Youth unemployment', values: YEARS.map(function (yy) { return D.labour.youthUnemployment[yy]; }), color: GOLD }],
        { type: 'bar', decimals: 1, suffix: '%' });
    };
    var cols = [
      { key: 'year', label: 'Year (Feb)', num: true, render: function (v) { return String(v); } },
      { key: 'lf', label: 'Labour force (m)', num: true, render: function (v) { return fmt(v, 2); } },
      { key: 'emp', label: 'Employed (m)', num: true, render: function (v) { return fmt(v, 2); } },
      { key: 'un', label: 'Unemployed (m)', num: true, render: function (v) { return fmt(v, 2); } },
      { key: 'rate', label: 'Unemployment (%)', num: true, render: function (v) { return fmt(v, 2); } },
      { key: 'youth', label: 'Youth unemp. (%)', num: true, render: function (v) { return fmt(v, 2); } }
    ];
    var table = yearlyTable('labour', {
      lf: D.labour.labourForce, emp: D.labour.employed, un: D.labour.unemployed,
      rate: D.labour.unemployment, youth: D.labour.youthUnemployment
    }, cols, 'National Labour Force Survey (Sakernas), February each year. Click a column heading to sort.');
    var secLegend = D.labour.sectors2025.map(function (g, i) {
      return '<li><span><span class="swatch" style="background:' + COLORS[i % COLORS.length] + '"></span>' + esc(g.label) + '</span><strong>' + fmt(g.value, 1) + '%</strong></li>';
    }).join('');
    return pageHead('Labour', 'Labour', '153.05 million people in the labour force in February 2025, 145.77 million of them in work. Unemployment is 4.76% — the lowest in years — but youth unemployment is over 16% and 56.1% of jobs are informal.') +
      '<div class="controls">' + controlsYear('yearSel') + '</div>' +
      '<div class="kpi-grid">' +
      kpi('Unemployment ' + y, fmt(valueAt(D.labour.unemployment, y), 2), '%', fmt(valueAt(D.labour.unemployed, y), 2) + ' million people', delta(valueAt(D.labour.unemployment, y), valueAt(D.labour.unemployment, y - 1), 2, ' pts'), true) +
      kpi('Employed', fmt(valueAt(D.labour.employed, y), 2), 'million', 'Of a labour force of ' + fmt(valueAt(D.labour.labourForce, y), 2) + 'm', null) +
      kpi('Youth unemployment', fmt(valueAt(D.labour.youthUnemployment, y), 2), '%', 'Ages 15–24, February survey', null) +
      kpi('Informal jobs', fmt(D.labour.informalShare2025, 1), '%', 'Of all employment, February 2025', null) +
      '</div>' +
      '<div class="two-col">' +
      '<section class="card"><h2>Open unemployment rate, 2020–2025</h2><p class="card-sub">February each year. The rate peaked at 7.07% in the pandemic year 2020 and has fallen every year since.</p>' +
      '<div class="controls">' + segButtons('unemp', [['line', 'Line'], ['bar', 'Bars']], state.chart.unemp || 'line') + '</div>' +
      '<div class="chart-wrap"><canvas class="chart" data-chart="unempChart"></canvas></div>' +
      sourceNote('Statistics Indonesia (BPS), National Labour Force Survey (Sakernas).') + '</section>' +
      '<section class="card"><h2>Where people work, February 2025</h2><p class="card-sub">Agriculture still employs the most people (28.5%), ahead of trade and manufacturing — a reminder that the economy is still largely agrarian and service-based.</p>' +
      '<div style="display:flex;gap:18px;flex-wrap:wrap;align-items:center">' + donutSVG(D.labour.sectors2025, 190) +
      '<ul class="donut-legend" style="flex:1;min-width:200px">' + secLegend + '</ul></div>' +
      sourceNote('Statistics Indonesia (BPS), Sakernas February 2025.') + '</section>' +
      '</div>' +
      '<section class="card"><h2>Youth unemployment, 2020–2025</h2><p class="card-sub">Unemployment among 15–24-year-olds runs three to four times the national rate — the labour market’s sharpest problem, and the reason school-to-work transitions matter.</p>' +
      '<div class="chart-wrap"><canvas class="chart" data-chart="youthChart"></canvas></div>' + sourceNote('Statistics Indonesia (BPS), Sakernas.') + '</section>' +
      '<section class="card"><h2>Labour force table</h2><p class="card-sub">Labour force, employment and unemployment, February each year.</p>' +
      '<div class="controls"><button class="btn ghost" type="button" data-csv="labour">Download CSV</button></div>' +
      table + sourceNote('Statistics Indonesia (BPS), Sakernas February 2020–2025.') + '</section>';
  }

  function pagePrices() {
    var y = state.year;
    CHART_DRAW.inflChart = function (cv) {
      drawTimeChart(cv, [
        { label: 'December yoy', values: YEARS.map(function (yy) { return D.prices.inflationDec[yy]; }), color: RED },
        { label: 'Annual average', values: YEARS.map(function (yy) { return D.prices.inflationAvg[yy]; }), color: TEAL }
      ], { type: state.chart.infl || 'line', decimals: 2, suffix: '%' });
    };
    CHART_DRAW.cpiChart = function (cv) {
      drawTimeChart(cv, [{ label: 'CPI', values: YEARS.map(function (yy) { return D.prices.cpiDec[yy]; }), color: NAVY }],
        { type: 'line', decimals: 0 });
    };
    CHART_DRAW.groupChart = function (cv) {
      drawHBar(cv, D.prices.groupsDec2024, { decimals: 2, suffix: '%', labelWidth: 190 });
    };
    var cols = [
      { key: 'year', label: 'Year', num: true, render: function (v) { return String(v); } },
      { key: 'dec', label: 'Inflation Dec yoy (%)', num: true, render: function (v) { return fmt(v, 2); } },
      { key: 'avg', label: 'Inflation avg (%)', num: true, render: function (v) { return fmt(v, 2); } },
      { key: 'cpi', label: 'CPI Dec (2022=100)', num: true, render: function (v) { return fmt(v, 2); } },
      { key: 'rate', label: 'Policy rate (%)', num: true, render: function (v) { return fmt(v, 2); } }
    ];
    var table = yearlyTable('prices', {
      dec: D.prices.inflationDec, avg: D.prices.inflationAvg, cpi: D.prices.cpiDec, rate: D.prices.policyRate
    }, cols, 'Consumer prices and the policy rate, 2020–2025. Click a column heading to sort.');
    return pageHead('Prices', 'Prices', 'Inflation was 1.57% in December 2024 — inside Bank Indonesia’s 1.5–3.5% target band — after the 5.51% spike of December 2022. The consumer price index stood at 109.05 (2022 = 100) at the end of 2024.') +
      '<div class="controls">' + controlsYear('yearSel') + '</div>' +
      '<div class="kpi-grid">' +
      kpi('Inflation, Dec ' + y, fmt(valueAt(D.prices.inflationDec, y), 2), '%', 'Year on year, consumer prices', delta(valueAt(D.prices.inflationDec, y), valueAt(D.prices.inflationDec, y - 1), 2, ' pts'), true) +
      kpi('Inflation, annual avg', fmt(valueAt(D.prices.inflationAvg, y), 2), '%', 'Average over the year', null) +
      kpi('CPI, Dec ' + y, fmt(valueAt(D.prices.cpiDec, y), 2), '', 'Index, 2022 = 100', null) +
      kpi('Policy rate, end ' + y, fmt(valueAt(D.prices.policyRate, y), 2), '%', 'Bank Indonesia benchmark rate', null) +
      '</div>' +
      '<div class="two-col">' +
      '<section class="card"><h2>Inflation, 2020–2025</h2><p class="card-sub">Two ways to read it: the December year-on-year figure (the headline) and the annual average. Both spiked in 2022 on fuel-price and food shocks, then fell back.</p>' +
      '<div class="controls">' + segButtons('infl', [['line', 'Line'], ['bar', 'Bars']], state.chart.infl || 'line') + '</div>' +
      '<div class="chart-wrap"><canvas class="chart" data-chart="inflChart"></canvas></div>' +
      '<div class="chart-legend"><span><span class="swatch" style="background:#b3122e"></span>December, year on year</span><span><span class="swatch" style="background:#0e7a6d"></span>Annual average</span></div>' +
      sourceNote('Statistics Indonesia (BPS); annual average from the World Bank.') + '</section>' +
      '<section class="card"><h2>Consumer price index</h2><p class="card-sub">CPI at December each year (2022 = 100). Prices are about 12% above their 2022 level.</p>' +
      '<div class="chart-wrap"><canvas class="chart" data-chart="cpiChart"></canvas></div>' +
      sourceNote('Statistics Indonesia (BPS).') + '</section>' +
      '</div>' +
      '<section class="card"><h2>What drove inflation — by expenditure group, December 2024</h2><p class="card-sub">Year-on-year change by group. Personal care rose fastest (6.23%), food added the most to the headline, and information &amp; communication prices actually fell.</p>' +
      '<div class="chart-wrap"><canvas class="chart tall" data-chart="groupChart"></canvas></div>' +
      sourceNote('Statistics Indonesia (BPS), December 2024 release.') + '</section>' +
      '<section class="card"><h2>Prices table</h2><p class="card-sub">Inflation, CPI and the policy rate, 2020–2025.</p>' +
      '<div class="controls"><button class="btn ghost" type="button" data-csv="prices">Download CSV</button></div>' +
      table + sourceNote('Statistics Indonesia (BPS); Bank Indonesia; World Bank.') + '</section>';
  }

  function pageHealth() {
    var y = state.year;
    CHART_DRAW.lifeChart = function (cv) {
      drawTimeChart(cv, [{ label: 'Life expectancy', values: YEARS.map(function (yy) { return D.health.lifeExpectancy[yy]; }), color: TEAL }],
        { type: 'line', decimals: 1, suffix: ' yrs', min: 65 });
    };
    CHART_DRAW.mortChart = function (cv) {
      drawTimeChart(cv, [
        { label: 'Infant', values: YEARS.map(function (yy) { return D.health.infantMortality[yy]; }), color: RED },
        { label: 'Under-five', values: YEARS.map(function (yy) { return D.health.underFiveMortality[yy]; }), color: NAVY }
      ], { type: 'line', decimals: 1, suffix: ' /1k' });
    };
    CHART_DRAW.stuntChart = function (cv) {
      drawTimeChart(cv, [{ label: 'Stunting', values: YEARS.map(function (yy) { return D.health.stunting[yy]; }), color: GOLD }],
        { type: 'bar', decimals: 1, suffix: '%' });
    };
    var cols = [
      { key: 'year', label: 'Year', num: true, render: function (v) { return String(v); } },
      { key: 'life', label: 'Life expectancy (yrs)', num: true, render: function (v) { return fmt(v, 1); } },
      { key: 'inf', label: 'Infant mortality /1k', num: true, render: function (v) { return fmt(v, 1); } },
      { key: 'u5', label: 'Under-5 mortality /1k', num: true, render: function (v) { return fmt(v, 1); } },
      { key: 'stunt', label: 'Stunting (%)', num: true, render: function (v) { return fmt(v, 1); } },
      { key: 'hdi', label: 'HDI', num: true, render: function (v) { return fmt(v, 3); } }
    ];
    var table = yearlyTable('health', {
      life: D.health.lifeExpectancy, inf: D.health.infantMortality, u5: D.health.underFiveMortality,
      stunt: D.health.stunting, hdi: D.health.hdi
    }, cols, 'Health indicators, 2020–2025. Click a column heading to sort.');
    return pageHead('Health', 'Health', 'Life expectancy is 71.3 years (2024) — 73.4 for women, 69.2 for men. Infant mortality has fallen to 16.6 per 1,000 births, and stunting in young children is down to 19.8%, but both remain above regional best practice.') +
      '<div class="controls">' + controlsYear('yearSel') + '</div>' +
      '<div class="kpi-grid">' +
      kpi('Life expectancy ' + y, fmt(valueAt(D.health.lifeExpectancy, y), 1), 'years', 'Women ' + fmt(D.health.lifeExpectancyFemale2024, 1) + ' · men ' + fmt(D.health.lifeExpectancyMale2024, 1) + ' (2024)', delta(valueAt(D.health.lifeExpectancy, y), valueAt(D.health.lifeExpectancy, y - 1), 1, ' yrs'), true) +
      kpi('Infant mortality', fmt(valueAt(D.health.infantMortality, y), 1), 'per 1,000', 'Live births', null) +
      kpi('Stunting', fmt(valueAt(D.health.stunting, y), 1), '%', 'Children under five', null) +
      kpi('Human Development Index', fmt(valueAt(D.health.hdi, y), 3), '', 'UNDP, 0–1 scale (high human development)', null) +
      '</div>' +
      '<div class="two-col">' +
      '<section class="card"><h2>Life expectancy at birth, 2020–2025</h2><p class="card-sub">The dip in 2021 reflects pandemic mortality; the trend since is a steady recovery.</p>' +
      '<div class="chart-wrap"><canvas class="chart" data-chart="lifeChart"></canvas></div>' +
      sourceNote('World Bank, World Development Indicators.') + '</section>' +
      '<section class="card"><h2>Child mortality, 2020–2025</h2><p class="card-sub">Deaths per 1,000 live births. Both infant and under-five mortality fall every year in the series.</p>' +
      '<div class="chart-wrap"><canvas class="chart" data-chart="mortChart"></canvas></div>' +
      '<div class="chart-legend"><span><span class="swatch" style="background:#b3122e"></span>Infant (under 1)</span><span><span class="swatch" style="background:#14243d"></span>Under five</span></div>' +
      sourceNote('World Bank / United Nations Inter-agency Group for Child Mortality Estimation.') + '</section>' +
      '</div>' +
      '<section class="card"><h2>Stunting in children under five</h2><p class="card-sub">Share of young children too short for their age — a core nutrition indicator. Down from 27.7% in 2020 to 19.8% in 2024, but still about one child in five.</p>' +
      '<div class="chart-wrap"><canvas class="chart" data-chart="stuntChart"></canvas></div>' +
      sourceNote('Ministry of Health, Indonesian Nutrition Status Survey (SSGI).') + '</section>' +
      '<section class="card"><h2>Health table</h2><p class="card-sub">Life expectancy, child mortality, stunting and HDI, 2020–2025.</p>' +
      '<div class="controls"><button class="btn ghost" type="button" data-csv="health">Download CSV</button></div>' +
      table + sourceNote('World Bank; Ministry of Health; UNDP.') + '</section>';
  }

  function pageEducation() {
    var y = state.year;
    CHART_DRAW.schoolChart = function (cv) {
      drawTimeChart(cv, [
        { label: 'Mean years', values: YEARS.map(function (yy) { return D.education.meanSchooling[yy]; }), color: NAVY },
        { label: 'Expected years', values: YEARS.map(function (yy) { return D.education.expectedSchooling[yy]; }), color: TEAL }
      ], { type: 'line', decimals: 1, suffix: ' yrs', min: 0 });
    };
    CHART_DRAW.enrolChart = function (cv) {
      drawHBar(cv, D.education.enrolment2024, { decimals: 1, suffix: '%', labelWidth: 190 });
    };
    CHART_DRAW.pisaChart = function (cv) {
      drawHBar(cv, D.education.pisa2022, { decimals: 0, suffix: ' pts', labelWidth: 150 });
    };
    var cols = [
      { key: 'year', label: 'Year', num: true, render: function (v) { return String(v); } },
      { key: 'mean', label: 'Mean schooling (yrs)', num: true, render: function (v) { return fmt(v, 2); } },
      { key: 'exp', label: 'Expected schooling (yrs)', num: true, render: function (v) { return fmt(v, 2); } },
      { key: 'lit', label: 'Adult literacy (%)', num: true, render: function (v) { return fmt(v, 1); } },
      { key: 'net', label: 'Internet users (m)', num: true, render: function (v) { return fmt(v, 1); } }
    ];
    var table = yearlyTable('education', {
      mean: D.education.meanSchooling, exp: D.education.expectedSchooling,
      lit: D.education.literacy, net: D.education.internetUsers
    }, cols, 'Education indicators, 2020–2025. Click a column heading to sort.');
    return pageHead('Education', 'Education', 'Adults average 8.88 years of schooling (2024) and children can expect 14.05 years — but enrolment falls sharply after junior secondary, and PISA 2022 scores (maths 366, reading 359, science 383) sit well below the OECD average.') +
      '<div class="controls">' + controlsYear('yearSel') + '</div>' +
      '<div class="kpi-grid">' +
      kpi('Mean schooling ' + y, fmt(valueAt(D.education.meanSchooling, y), 2), 'years', 'Population aged 25+', delta(valueAt(D.education.meanSchooling, y), valueAt(D.education.meanSchooling, y - 1), 2, ' yrs'), true) +
      kpi('Expected schooling', fmt(valueAt(D.education.expectedSchooling, y), 2), 'years', 'For a child starting school today', null) +
      kpi('Adult literacy', fmt(valueAt(D.education.literacy, y), 1), '%', 'Aged 15 and over', null) +
      kpi('Internet users', fmt(valueAt(D.education.internetUsers, y), 1), 'million', 'APJII survey', null) +
      '</div>' +
      '<div class="two-col">' +
      '<section class="card"><h2>Years of schooling, 2020–2025</h2><p class="card-sub">Mean years actually completed by adults, and the years a child entering school today can expect to receive. The gap shows how fast schooling is expanding.</p>' +
      '<div class="chart-wrap"><canvas class="chart" data-chart="schoolChart"></canvas></div>' +
      '<div class="chart-legend"><span><span class="swatch" style="background:#14243d"></span>Mean years (adults 25+)</span><span><span class="swatch" style="background:#0e7a6d"></span>Expected years (new entrants)</span></div>' +
      sourceNote('Statistics Indonesia (BPS).') + '</section>' +
      '<section class="card"><h2>PISA 2022 scores</h2><p class="card-sub">OECD scores for 15-year-olds (OECD average is about 470–480). Science is Indonesia’s strongest subject; reading its weakest.</p>' +
      '<div class="chart-wrap"><canvas class="chart" data-chart="pisaChart"></canvas></div>' +
      sourceNote('OECD, PISA 2022.') + '</section>' +
      '</div>' +
      '<section class="card"><h2>Net enrolment by level, 2024</h2><p class="card-sub">Nearly every child is in primary school (97.9%), but only 64.8% of senior-secondary-age youth and 31.6% of tertiary-age youth are enrolled — the pipeline narrows fast.</p>' +
      '<div class="chart-wrap"><canvas class="chart" data-chart="enrolChart"></canvas></div>' +
      sourceNote('Statistics Indonesia (BPS) / Ministry of Education, Culture, Research and Technology.') + '</section>' +
      '<section class="card"><h2>Education table</h2><p class="card-sub">Schooling, literacy and connectivity, 2020–2025.</p>' +
      '<div class="controls"><button class="btn ghost" type="button" data-csv="education">Download CSV</button></div>' +
      table + sourceNote('Statistics Indonesia (BPS); UNESCO; APJII.') + '</section>';
  }

  function pageRegions() {
    CHART_DRAW.topProvChart = function (cv) {
      var top = D.population.provinces.slice(0, 10).map(function (p) { return { label: p.name, value: p.pop, color: RED }; });
      drawHBar(cv, top, { decimals: 2, suffix: 'm', labelWidth: 150 });
    };
    var q = (state.filter.regions || '').toLowerCase();
    var rows = D.population.provinces.map(function (p) {
      return { name: p.name, pop: p.pop, share: p.share, density: p.density, hdi: p.hdi };
    });
    if (q) rows = rows.filter(function (r) { return r.name.toLowerCase().indexOf(q) !== -1; });
    var cols = [
      { key: 'name', label: 'Province' },
      { key: 'pop', label: 'Population (m)', num: true, render: function (v, r) { return '<span class="bar-cell" style="width:' + Math.round(v / 50 * 90) + 'px"></span>' + fmt(v, 2); } },
      { key: 'share', label: 'Share (%)', num: true, render: function (v) { return fmt(v, 1); } },
      { key: 'density', label: 'Density /km²', num: true, render: function (v) { return fmt(v, 0); } },
      { key: 'hdi', label: 'HDI', num: true, render: function (v) { return fmt(v, 2); } }
    ];
    var table = rows.length ? tableHtml('regions', cols, sortRows('regions', cols, rows), 'Provinces by population, 2024. Click a column heading to sort.') :
      '<div class="empty-note">No province matches “' + esc(state.filter.regions || '') + '”. Clear the search to see all provinces.</div>';
    return pageHead('Regions', 'Regions', 'Indonesia is 38 provinces across three time zones, but the people are not spread evenly: Java holds 55.7% of the population on 7% of the land, while Papua’s provinces are the largest and least dense. Development follows the same pattern — Jakarta’s HDI is 82.46, the highest in the country.') +
      '<div class="kpi-grid">' +
      kpi('Provinces', '38', '', 'Including the four newest Papuan provinces', null, true) +
      kpi('Java’s share', '55.7', '%', 'Of the national population', null) +
      kpi('Largest province', '49.94', 'million', 'West Java', null) +
      kpi('Highest HDI', '82.46', '', 'Jakarta (0–100 scale)', null) +
      '</div>' +
      '<section class="card"><h2>Ten largest provinces, 2024</h2><p class="card-sub">Population in millions. The top three — all on Java — hold nearly half the country.</p>' +
      '<div class="chart-wrap"><canvas class="chart tall" data-chart="topProvChart"></canvas></div>' +
      sourceNote('Statistics Indonesia (BPS) 2024 projections.') + '</section>' +
      '<section class="card"><h2>All provinces in the table</h2><p class="card-sub">Search, sort, or download the data. HDI is the provincial Human Development Index for 2024.</p>' +
      '<div class="controls"><label for="regSearch">Search</label><input type="search" id="regSearch" data-filter="regions" placeholder="Type a province name…" value="' + esc(state.filter.regions || '') + '">' +
      '<button class="btn ghost" type="button" data-csv="regions">Download CSV</button></div>' +
      table + sourceNote('Statistics Indonesia (BPS) 2024 projections and provincial HDI.') + '</section>' +
      '<div class="note"><strong>About the numbers.</strong> Province populations are 2024 projections from the 2020 census base. The four newest provinces (South Papua, Central Papua, Highland Papua, Southwest Papua) are not in this table because their 2024 series are published separately; the 12 provinces shown cover 82% of the population.</div>';
  }

  function pageAbout() {
    var src = D.sources.map(function (s) {
      return '<li><strong>' + esc(s.publisher) + '</strong> — ' + esc(s.what) + '.</li>';
    }).join('');
    return pageHead('About & sources', 'About StatNusa', 'StatNusa is an independent, original statistics site about Indonesia. It is not affiliated with Statistics Indonesia (BPS) or any government body. Every figure on this site comes from a published official or international source listed below.') +
      '<section class="card"><h2>Sources</h2><p class="card-sub">Publishers behind the figures on this site. Figures are reproduced as published; rounding is the site’s own.</p>' +
      '<ul class="source-list">' + src + '</ul></section>' +
      '<section class="card"><h2>Method &amp; notes</h2><dl class="method">' +
      '<dt>Reference periods</dt><dd>Labour figures are for February each year (Sakernas survey). Poverty is measured in March and September; the September figure is shown where available. Inflation headlines are December year-on-year; the annual average is shown alongside.</dd>' +
      '<dt>Population</dt><dd>Mid-year estimates from Statistics Indonesia (BPS), built on the 2020 census. The 2020 value is the census count itself (270.20 million).</dd>' +
      '<dt>Money</dt><dd>GDP is shown in current rupiah and in US dollars at the year’s average rate. GDP per capita in rupiah is nominal GDP divided by the mid-year population.</dd>' +
      '<dt>Health</dt><dd>Life expectancy and mortality are World Bank series, which use UN estimation methods; BPS’s own life-expectancy series (used in the HDI) runs a little higher because it is computed from census and survey data directly.</dd>' +
      '<dt>What this site does not do</dt><dd>It makes no forecasts and offers no policy advice. Figures stop at the latest published year; 2025 values are shown only where a publisher has released them.</dd>' +
      '</dl></section>' +
      '<section class="card"><h2>Download the data</h2><p class="card-sub">Every table on this site has its own CSV download button. The full headline dataset is also available here as one file.</p>' +
      '<div class="controls"><button class="btn" type="button" data-csv="all">Download all headline data (CSV)</button></div>' +
      '<p class="hint">CSV files are generated in your browser from the data on this page — no server, no account, no tracking.</p></section>' +
      '<section class="card"><h2>Contact &amp; corrections</h2><p class="card-sub">Spotted a figure that looks wrong? Check the source listed under the chart first — publishers revise their series. If the site itself misstates a published figure, the correction belongs on the Sources list above.</p>' +
      '<p class="big-stat"><strong>Coverage:</strong> 2020–2025 · <strong>Updated:</strong> 26 November 2026 · <strong>Country:</strong> Indonesia · <strong>Language:</strong> English</p></section>';
  }

  var PAGES = {
    overview: pageOverview, population: pagePopulation, economy: pageEconomy,
    labour: pageLabour, prices: pagePrices, health: pageHealth,
    education: pageEducation, regions: pageRegions, about: pageAbout
  };

  /* ---------- CSV exports ---------- */
  function csvFor(kind) {
    if (kind === 'provinces' || kind === 'regions') {
      return { file: 'statnusa-provinces-2024.csv', head: ['Province', 'Population (millions)', 'Share (%)', 'Density per km2', 'HDI'],
        rows: D.population.provinces.map(function (p) { return [p.name, p.pop, p.share, p.density, p.hdi]; }) };
    }
    var map = {
      economy: { file: 'statnusa-economy.csv', head: ['Year', 'Nominal GDP (IDR trillion)', 'Real growth (%)', 'GDP per capita (IDR million)', 'GDP per capita (USD)'],
        rows: YEARS.map(function (y) { return [y, D.economy.gdpNominal[y], D.economy.gdpGrowth[y], D.economy.gdpPerCapita[y], D.economy.gdpPerCapitaUsd[y]]; }) },
      labour: { file: 'statnusa-labour.csv', head: ['Year', 'Labour force (m)', 'Employed (m)', 'Unemployed (m)', 'Unemployment (%)', 'Youth unemployment (%)'],
        rows: YEARS.map(function (y) { return [y, D.labour.labourForce[y], D.labour.employed[y], D.labour.unemployed[y], D.labour.unemployment[y], D.labour.youthUnemployment[y]]; }) },
      prices: { file: 'statnusa-prices.csv', head: ['Year', 'Inflation Dec yoy (%)', 'Inflation avg (%)', 'CPI Dec (2022=100)', 'Policy rate (%)'],
        rows: YEARS.map(function (y) { return [y, D.prices.inflationDec[y], D.prices.inflationAvg[y], D.prices.cpiDec[y], D.prices.policyRate[y]]; }) },
      health: { file: 'statnusa-health.csv', head: ['Year', 'Life expectancy (yrs)', 'Infant mortality per 1000', 'Under-5 mortality per 1000', 'Stunting (%)', 'HDI'],
        rows: YEARS.map(function (y) { return [y, D.health.lifeExpectancy[y], D.health.infantMortality[y], D.health.underFiveMortality[y], D.health.stunting[y], D.health.hdi[y]]; }) },
      education: { file: 'statnusa-education.csv', head: ['Year', 'Mean schooling (yrs)', 'Expected schooling (yrs)', 'Adult literacy (%)', 'Internet users (m)'],
        rows: YEARS.map(function (y) { return [y, D.education.meanSchooling[y], D.education.expectedSchooling[y], D.education.literacy[y], D.education.internetUsers[y]]; }) }
    };
    if (kind === 'all') {
      var rows = YEARS.map(function (y) {
        return [y, D.population.total[y], D.economy.gdpNominal[y], D.economy.gdpGrowth[y], D.economy.gdpPerCapita[y],
          D.labour.unemployment[y], D.prices.inflationDec[y], D.prices.cpiDec[y], D.health.lifeExpectancy[y],
          D.education.meanSchooling[y], D.welfare.poverty[y], D.welfare.gini[y]];
      });
      return { file: 'statnusa-headlines-2020-2025.csv',
        head: ['Year', 'Population (m)', 'Nominal GDP (IDR tn)', 'Real GDP growth (%)', 'GDP per capita (IDR m)', 'Unemployment (%)', 'Inflation Dec yoy (%)', 'CPI Dec', 'Life expectancy (yrs)', 'Mean schooling (yrs)', 'Poverty (%)', 'Gini'],
        rows: rows };
    }
    return map[kind];
  }

  /* ---------- render & events ---------- */
  function currentRoute() {
    var h = window.location.hash.replace(/^#\/?/, '').split('?')[0].split('/')[0];
    return PAGES[h] ? h : 'overview';
  }
  function render() {
    state.route = currentRoute();
    var fn = PAGES[state.route];
    app.innerHTML = fn();
    document.querySelectorAll('#mainNav a').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-route') === state.route);
    });
    document.getElementById('menuBtn').setAttribute('aria-expanded', 'false');
    document.getElementById('mainNav').classList.remove('open');
    bindTableSorting(app);
    drawAll();
    window.scrollTo(0, 0);
  }
  document.getElementById('menuBtn').addEventListener('click', function () {
    var nav = document.getElementById('mainNav');
    var open = nav.classList.toggle('open');
    this.setAttribute('aria-expanded', String(open));
  });
  app.addEventListener('click', function (e) {
    var seg = e.target.closest('[data-seg]');
    if (seg) {
      state.chart[seg.getAttribute('data-seg')] = seg.getAttribute('data-value');
      render();
      return;
    }
    var csv = e.target.closest('[data-csv]');
    if (csv) {
      var spec = csvFor(csv.getAttribute('data-csv'));
      if (spec) downloadCSV(spec.file, spec.head, spec.rows);
    }
  });
  app.addEventListener('change', function (e) {
    if (e.target.matches('[data-year-select]')) {
      state.year = Number(e.target.value);
      render();
    }
  });
  app.addEventListener('input', function (e) {
    if (e.target.matches('[data-filter]')) {
      state.filter[e.target.getAttribute('data-filter')] = e.target.value;
      var key = e.target.getAttribute('data-filter');
      // Re-render only the table area would lose focus; re-render fully but restore focus.
      var val = e.target.value, pos = e.target.selectionStart;
      render();
      var input = app.querySelector('[data-filter="' + key + '"]');
      if (input) { input.focus(); input.setSelectionRange(pos, pos); }
    }
  });
  var resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(drawAll, 150);
  });
  window.addEventListener('hashchange', render);
  render();
})();
