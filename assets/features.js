(function () {
  var LEVELS = [0.9, 1, 1.15, 1.3];
  var KEY = 'lscTextSize';
  var idx = 1;
  try {
    var saved = parseInt(localStorage.getItem(KEY), 10);
    if (saved >= 0 && saved < LEVELS.length) idx = saved;
  } catch (e) {}

  function setSize(i) {
    idx = Math.max(0, Math.min(LEVELS.length - 1, i));
    document.body.style.zoom = LEVELS[idx];
    try { localStorage.setItem(KEY, String(idx)); } catch (e) {}
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var index = null, loading = null;
  function loadIndex() {
    if (!loading) {
      loading = fetch('assets/search-index.json')
        .then(function (r) { return r.json(); })
        .then(function (j) { index = j; return j; });
    }
    return loading;
  }

  function render(box, q) {
    var terms = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) { box.innerHTML = ''; return; }
    var hits = index.filter(function (it) {
      var hay = (it.t + ' ' + it.s + ' ' + (it.k || '')).toLowerCase();
      return terms.every(function (w) { return hay.indexOf(w) !== -1; });
    }).slice(0, 40);
    if (!hits.length) {
      box.innerHTML = '<li class="none">找不到相關文章，可以換個關鍵字再試。</li>';
      return;
    }
    box.innerHTML = hits.map(function (it) {
      var ext = /^https?:/.test(it.u);
      return '<li><a href="' + esc(it.u) + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + esc(it.t) + '</a>' +
             '<p>' + esc(it.s) + '</p><p class="sr-meta">' + esc(it.l) + ' · ' + esc(it.d) + '</p></li>';
    }).join('');
  }

  function initCareSheets() {
    var root = document.querySelector('.care-sheets');
    if (!root) return;
    var langs = root.querySelectorAll('.cs-lang');
    function show(l) {
      langs.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === l)); });
      root.querySelectorAll('.cs-panel').forEach(function (p) { p.hidden = p.getAttribute('data-lang') !== l; });
    }
    langs.forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-lang')); }); });
    show('zh');
    var copy = root.querySelector('[data-copy]');
    if (copy) {
      copy.addEventListener('click', function () {
        var txt = root.querySelector('.cs-blank').textContent;
        function done() { copy.textContent = '已複製'; setTimeout(function () { copy.textContent = '複製空白版'; }, 2000); }
        function fallback() {
          var ta = document.createElement('textarea');
          ta.value = txt; document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); } catch (e) {}
          ta.remove(); done();
        }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fallback);
        else fallback();
      });
    }
    var tg = root.querySelector('[data-toggle]');
    if (tg) {
      tg.addEventListener('click', function () {
        var ex = root.querySelector('.cs-example');
        var open = ex.hidden;
        ex.hidden = !open;
        tg.setAttribute('aria-expanded', String(open));
        tg.textContent = open ? '收起範本' : '看範本';
      });
    }
  }

  function init() {
    setSize(idx);
    initCareSheets();
    var bar = document.querySelector('.bar');
    var tools = document.createElement('div');
    tools.className = 'tools';
    tools.innerHTML =
      '<button type="button" class="tbtn tsearch" data-act="search" aria-expanded="false" aria-label="搜尋文章">' +
        '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
        '<span>搜尋</span></button>' +
      '<span class="tlabel">字體</span>' +
      '<button type="button" class="tbtn tfont" data-act="small" aria-label="字體變小">A-</button>' +
      '<button type="button" class="tbtn tfont" data-act="big" aria-label="字體變大">A+</button>';
    var panel = document.createElement('div');
    panel.className = 'spanel';
    panel.hidden = true;
    panel.innerHTML = '<div class="sbox"><input type="search" placeholder="輸入關鍵字，例如：尿管、失智、1966" aria-label="搜尋文章"><ul class="sres"></ul></div>';
    if (bar) {
      bar.querySelector('.wrap').appendChild(tools);
      bar.parentNode.insertBefore(panel, bar.nextSibling);
    } else {
      var row = document.createElement('div');
      row.className = 'home-tools';
      var inner = document.createElement('div');
      inner.className = 'wrap home-tools-in';
      inner.appendChild(tools);
      row.appendChild(inner);
      row.appendChild(panel);
      document.body.insertBefore(row, document.body.firstChild);
    }
    var btn = tools.querySelector('[data-act="search"]');
    var input = panel.querySelector('input');
    var list = panel.querySelector('.sres');

    btn.addEventListener('click', function () {
      var open = panel.hidden;
      panel.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      if (open) {
        loadIndex().catch(function () {});
        input.focus();
      }
    });
    input.addEventListener('input', function () {
      loadIndex()
        .then(function () { render(list, input.value); })
        .catch(function () { list.innerHTML = '<li class="none">搜尋資料載入失敗，請稍後再試。</li>'; });
    });
    tools.querySelector('[data-act="small"]').addEventListener('click', function () { setSize(idx - 1); });
    tools.querySelector('[data-act="big"]').addEventListener('click', function () { setSize(idx + 1); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
