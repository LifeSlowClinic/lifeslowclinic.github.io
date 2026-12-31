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

  function init() {
    setSize(idx);
    var bar = document.querySelector('.bar');
    var tools = document.createElement('div');
    tools.className = 'tools';
    tools.innerHTML =
      '<button type="button" class="tbtn" data-act="search" aria-expanded="false" aria-label="搜尋文章">搜尋</button>' +
      '<button type="button" class="tbtn" data-act="small" aria-label="字體變小">A-</button>' +
      '<button type="button" class="tbtn" data-act="big" aria-label="字體變大">A+</button>';
    var panel = document.createElement('div');
    panel.className = 'spanel';
    panel.hidden = true;
    panel.innerHTML = '<div class="sbox"><input type="search" placeholder="輸入關鍵字，例如：尿管、失智、1966" aria-label="搜尋文章"><ul class="sres"></ul></div>';
    if (bar) {
      bar.querySelector('.wrap').appendChild(tools);
      bar.parentNode.insertBefore(panel, bar.nextSibling);
    } else {
      var box = document.createElement('div');
      box.className = 'home-tools';
      panel.classList.add('float');
      box.appendChild(tools);
      box.appendChild(panel);
      document.body.insertBefore(box, document.body.firstChild);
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
