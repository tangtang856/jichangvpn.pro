/* jichangvpn.pro - 极简原生 JS（无框架、兼容 file:// 双击预览与线上部署） */
(function () {
  // 1. 移动端菜单展开/收起
  var toggleBtn = document.getElementById('mobile-menu-toggle');
  var drawer = document.getElementById('mobile-drawer');
  if (toggleBtn && drawer) {
    toggleBtn.addEventListener('click', function () {
      var open = drawer.classList.toggle('is-open');
      toggleBtn.setAttribute('aria-expanded', String(open));
      toggleBtn.setAttribute('aria-label', open ? '收起导航菜单' : '展开导航菜单');
    });
  }

  // 2. 机场排行表：状态筛选与排序
  var rankingBody = document.querySelector('#ranking-table tbody');
  var statusFilter = document.getElementById('status-filter');
  var sortSelect = document.getElementById('sort-select');
  var countEl = document.getElementById('ranking-count');

  if (rankingBody && statusFilter && sortSelect) {
    var rows = Array.prototype.slice.call(rankingBody.querySelectorAll('tr'));
    function applyRanking() {
      var status = statusFilter.value;
      var sortBy = sortSelect.value;
      var sorted = rows.slice().sort(function (a, b) {
        if (sortBy === 'price') return Number(a.dataset.price) - Number(b.dataset.price);
        if (sortBy === 'overall') return Number(b.dataset.overall) - Number(a.dataset.overall);
        if (sortBy === 'stability') return Number(b.dataset.stability) - Number(a.dataset.stability);
        return Number(a.dataset.rank) - Number(b.dataset.rank);
      });
      var visible = 0;
      sorted.forEach(function (row) {
        var match = status === 'all' || row.dataset.status === status;
        row.style.display = match ? '' : 'none';
        if (match) visible++;
        rankingBody.appendChild(row);
      });
      if (countEl) {
        countEl.textContent = '当前显示 ' + visible + ' 条记录';
      }
    }
    statusFilter.addEventListener('change', applyRanking);
    sortSelect.addEventListener('change', applyRanking);
  }

  // 3. 站内搜索（直接读取 window.SITE_SEARCH_INDEX，file:// 下零跨域报错）
  var searchForm = document.getElementById('search-page-form');
  var searchInput = document.getElementById('search-page-input');
  var searchStatus = document.getElementById('search-status');
  var searchResults = document.getElementById('search-results');

  if (searchForm && searchInput && searchStatus && searchResults) {
    var prefix = document.documentElement.getAttribute('data-root') || '';
    var indexData = Array.isArray(window.SITE_SEARCH_INDEX) ? window.SITE_SEARCH_INDEX : [];

    function escapeHtml(text) {
      return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function runSearch(rawQuery) {
      var query = String(rawQuery || '').trim();
      if (!query) {
        searchStatus.textContent = '请输入关键词开始搜索，或直接浏览下方栏目。';
        searchResults.innerHTML = '';
        return;
      }

      var terms = query.toLowerCase().split(/\s+/).filter(Boolean);
      var matches = indexData
        .map(function (item) {
          var haystack = [
            item.title,
            item.excerpt,
            item.sectionLabel,
            item.category,
            (item.tags || []).join(' ')
          ].join(' ').toLowerCase();

          var score = 0;
          for (var i = 0; i < terms.length; i++) {
            var term = terms[i];
            if (haystack.indexOf(term) === -1) return { item: item, score: 0 };
            if (item.title.toLowerCase().indexOf(term) !== -1) score += 5;
            if ((item.tags || []).some(function (t) { return t.toLowerCase().indexOf(term) !== -1; })) score += 3;
            if (item.category.toLowerCase().indexOf(term) !== -1) score += 2;
            score += 1;
          }
          return { item: item, score: score };
        })
        .filter(function (entry) { return entry.score > 0; })
        .sort(function (a, b) { return b.score - a.score; })
        .map(function (entry) { return entry.item; });

      searchStatus.textContent = '关键词「' + query + '」共找到 ' + matches.length + ' 条结果';

      if (matches.length === 0) {
        searchResults.innerHTML =
          '<div class="empty-state">未找到匹配内容。可以尝试更短的关键词，例如「专线」「倍率」「Windows」或「FAQ」。</div>';
        return;
      }

      searchResults.innerHTML = matches.map(function (item) {
        var href = prefix + item.url;
        var secHref = prefix + item.sectionPath;
        return (
          '<article class="card" style="padding: 1.15rem 1.25rem;">' +
            '<div class="card-meta">' +
              '<a class="badge badge-brand" href="' + escapeHtml(secHref) + '">' + escapeHtml(item.sectionLabel) + '</a>' +
              '<span class="badge badge-muted">' + escapeHtml(item.category) + '</span>' +
              '<span>更新于 ' + escapeHtml(item.updatedDate) + '</span>' +
            '</div>' +
            '<h2 class="card-title" style="font-size: 1.08rem;">' +
              '<a href="' + escapeHtml(href) + '">' + escapeHtml(item.title) + '</a>' +
            '</h2>' +
            '<p class="card-excerpt" style="margin-bottom: 0.5rem;">' + escapeHtml(item.excerpt) + '</p>' +
            '<div><a href="' + escapeHtml(href) + '">查看详情 →</a></div>' +
          '</article>'
        );
      }).join('');
    }

    var params = new URLSearchParams(window.location.search);
    var initialQ = params.get('q') || '';
    if (initialQ) {
      searchInput.value = initialQ;
      runSearch(initialQ);
    }

    searchForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = searchInput.value.trim();
      try {
        var nextUrl = q ? 'search.html?q=' + encodeURIComponent(q) : 'search.html';
        window.history.replaceState({}, '', nextUrl);
      } catch (err) {
        // file:// 下忽略 history.replaceState 限制
      }
      runSearch(q);
    });
  }

  // 4. 轻量「返回顶部」按钮（自动挂载，无需改所有 HTML）
  var topBtn = document.createElement('button');
  topBtn.type = 'button';
  topBtn.className = 'back-to-top';
  topBtn.setAttribute('aria-label', '返回页面顶部');
  topBtn.textContent = '↑';
  document.body.appendChild(topBtn);

  function updateTopBtn() {
    if (window.scrollY > 360) topBtn.classList.add('is-visible');
    else topBtn.classList.remove('is-visible');
  }
  window.addEventListener('scroll', updateTopBtn, { passive: true });
  updateTopBtn();
  topBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // 5. 「联络我们」弹窗（含 Gmail 与 Telegram 官方直达 + 一键复制）
  var contactTriggers = document.querySelectorAll('[data-open-contact]');
  if (contactTriggers.length > 0) {
    var rootPrefix = document.documentElement.getAttribute('data-root') || '';
    var backdrop = document.createElement('div');
    backdrop.className = 'contact-modal-backdrop';
    backdrop.id = 'contact-modal';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'contact-modal-title');
    backdrop.innerHTML =
      '<div class="contact-modal">' +
        '<div class="contact-modal-head">' +
          '<div>' +
            '<h2 id="contact-modal-title">联络我们 · 官方沟通渠道</h2>' +
            '<p>欢迎就内容勘误、品牌参数更新、商务合作与站点建议与我们取得联系。</p>' +
          '</div>' +
          '<button type="button" class="contact-modal-close" aria-label="关闭联络窗口">×</button>' +
        '</div>' +
        '<div class="contact-modal-body">' +
          '<div class="contact-channel-card">' +
            '<div class="contact-channel-head">' +
              '<span class="contact-channel-icon contact-icon-gmail" aria-hidden="true">' +
                '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"></rect><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path></svg>' +
              '</span>' +
              '<div class="contact-channel-info">' +
                '<strong>Gmail 电子邮箱</strong>' +
                '<span>xintangtang888@gmail.com</span>' +
              '</div>' +
            '</div>' +
            '<div class="contact-channel-actions">' +
              '<a class="btn btn-gmail" href="mailto:xintangtang888@gmail.com?subject=%5Bjichangvpn.pro%5D%20%E5%92%A8%E8%AF%A2%E4%B8%8E%E5%8F%8D%E9%A6%88">发送邮件</a>' +
              '<button type="button" class="btn btn-secondary" data-copy="xintangtang888@gmail.com">复制邮箱</button>' +
            '</div>' +
          '</div>' +
          '<div class="contact-channel-card">' +
            '<div class="contact-channel-head">' +
              '<span class="contact-channel-icon contact-icon-tg" aria-hidden="true">' +
                '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"></path><path d="M22 2 11 13"></path></svg>' +
              '</span>' +
              '<div class="contact-channel-info">' +
                '<strong>Telegram 即时联系</strong>' +
                '<span>@xintangtang</span>' +
              '</div>' +
            '</div>' +
            '<div class="contact-channel-actions">' +
              '<a class="btn btn-telegram" href="https://t.me/xintangtang" target="_blank" rel="noopener noreferrer">打开 Telegram</a>' +
              '<button type="button" class="btn btn-secondary" data-copy="@xintangtang">复制账号</button>' +
            '</div>' +
          '</div>' +
          '<p class="contact-modal-note"><strong>沟通提示：</strong>商务合作、收录资料更新或勘误反馈请注明对应页面链接与简要说明；为保障个人隐私，请勿发送包含账户密码或完整订阅令牌的截图。</p>' +
          '<div class="contact-modal-foot">' +
            '<span>通常会在 24 小时内回复（工作日）</span>' +
            '<a href="' + rootPrefix + 'contact.html">查看完整联系说明 →</a>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(backdrop);

    var closeBtn = backdrop.querySelector('.contact-modal-close');
    function openModal() {
      backdrop.classList.add('is-open');
      if (closeBtn) closeBtn.focus();
    }
    function closeModal() {
      backdrop.classList.remove('is-open');
    }

    Array.prototype.forEach.call(contactTriggers, function (btn) {
      btn.addEventListener('click', openModal);
    });
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) closeModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && backdrop.classList.contains('is-open')) closeModal();
    });

    // 复制按钮（兼容 file:// 环境 fallback）
    var copyButtons = backdrop.querySelectorAll('[data-copy]');
    Array.prototype.forEach.call(copyButtons, function (cBtn) {
      cBtn.addEventListener('click', function () {
        var val = cBtn.getAttribute('data-copy') || '';
        var origText = cBtn.textContent;
        function done() {
          cBtn.textContent = '已复制 ✓';
          setTimeout(function () { cBtn.textContent = origText; }, 1600);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(val).then(done).catch(function () {
            fallbackCopy(val);
            done();
          });
        } else {
          fallbackCopy(val);
          done();
        }
      });
    });

    function fallbackCopy(text) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (err) {}
      document.body.removeChild(ta);
    }
  }
})();
