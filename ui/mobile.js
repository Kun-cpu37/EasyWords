/* ================= 易背单词 · 手机版补丁 ================= */
(function () {
  var doc = document;

  /* ---- 顶部词书胶囊：点一下就是「切换词书」 ---- */
  var bar = doc.querySelector('.topbar');
  if (bar) {
    var pill = doc.createElement('button');
    pill.id = 'mbBook';
    pill.className = 'mb-book';
    pill.type = 'button';
    pill.innerHTML = '<span id="mbBookTxt">词书</span>' +
      '<svg viewBox="0 0 24 24" width="12" height="12" fill="none"><path d="M6 9.5l6 6 6-6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    bar.appendChild(pill);
    pill.addEventListener('click', function () {
      var s = doc.getElementById('btnSwap');
      if (s) s.click();
    });
    var syncBook = function () {
      var t = doc.getElementById('mbBookTxt');
      if (!t) return;
      var nm = doc.getElementById('sbName');
      var gr = doc.getElementById('sbGrade');
      var txt = nm && nm.textContent ? String(nm.textContent).split(/[·・]/)[0].trim() : '';
      if (!txt && gr && gr.textContent) txt = String(gr.textContent).trim();
      if (txt && txt !== t.textContent) t.textContent = txt;
    };
    syncBook();
    setInterval(syncBook, 900);
    /* 词书换完如果正文还在滚动顶部位置，滚回去 */
    pill.addEventListener('click', function () {
      var m = doc.getElementById('main');
      if (m) m.scrollTop = 0;
    });
  }

  /* ---- 学习卡：去掉电脑键盘的说法 ---- */
  var kbd = doc.querySelector('.study .kbd');
  if (kbd) kbd.style.display = 'none';
  var fixHint = function () {
    var h = doc.getElementById('sHint');
    if (h && /空格|回车|Esc/.test(h.textContent)) h.innerHTML = '轻点卡片显示释义';
  };
  fixHint();
  setInterval(fixHint, 900);

  /* ---- 输入框：手机键盘 ---- */
  var inp = doc.getElementById('sInput');
  if (inp) {
    inp.setAttribute('autocorrect', 'off');
    inp.setAttribute('enterkeyhint', 'done');
  }
  var fixPh = function () {
    var i2 = doc.getElementById('sInput');
    if (!i2) return;
    var t = i2.placeholder || '';
    var s = t.replace(/，回车确认/g, '').replace(/，回车/g, '');
    if (s !== t) i2.placeholder = s;
  };
  fixPh();
  setInterval(fixPh, 900);

  /* ---- 「我的」里把电脑版字样换成手机版 ---- */
  doc.querySelectorAll('#view-me .line').forEach(function (el) {
    if (/电脑版/.test(el.textContent)) el.textContent = el.textContent.replace('电脑版', '手机版');
  });

  /* ---- 详情卡「扩展更多」按钮在手机上加大 ---- */
  var ext = doc.getElementById('shExtBtn');
  if (ext) ext.style.minHeight = '46px';

  /* ---- 调试：?dbg=1 时把关键尺寸打在屏幕上 ---- */
  if (location.search.indexOf('dbg') >= 0) {
    setTimeout(function () {
      var m = doc.getElementById('main');
      var v = doc.querySelector('.view.on');
      var d = doc.createElement('div');
      d.style.cssText = 'position:fixed;left:0;top:70px;z-index:9999;background:#e00;color:#fff;' +
        'font:11px/1.5 monospace;white-space:pre;padding:6px;max-width:100%;overflow:hidden';
      d.textContent =
        'innerW=' + innerWidth + ' htmlSW=' + doc.documentElement.scrollWidth +
        '\nmain w=' + Math.round(m.getBoundingClientRect().width) + ' sw=' + m.scrollWidth +
        '\nview=' + (v ? v.id + ' w=' + Math.round(v.getBoundingClientRect().width) : '-') +
        '\nhome w=' + Math.round((doc.querySelector('.home') || { getBoundingClientRect: function () { return { width: 0 }; } }).getBoundingClientRect().width) +
        '\nbook w=' + Math.round((doc.querySelector('.bookcard') || { getBoundingClientRect: function () { return { width: 0 }; } }).getBoundingClientRect().width) +
        '\nplan w=' + Math.round((doc.querySelector('.plan') || { getBoundingClientRect: function () { return { width: 0 }; } }).getBoundingClientRect().width) +
        '\nscrollbar=' + (window.innerWidth - doc.documentElement.clientWidth);
      doc.body.appendChild(d);
    }, 1500);
  }

  /* ---- 顶部工具按钮：手机屏上把长标签压短，省出横向空间 ---- */
  var shortenTools = function () {
    doc.querySelectorAll('.topbar .tools > *').forEach(function (b) {
      var t = b.textContent || '';
      if (t.length < 8) return;
      var s = t
        .replace(/一键关闭英文\+中文（含音标）/g, '关英文+中文')
        .replace(/一键关闭英文\+中文/g, '关英文+中文')
        .replace(/一键关闭中文/g, '关中文')
        .replace(/一键关闭英文（只看句子）/g, '关英文')
        .replace(/一键关闭英文/g, '关英文')
        .replace(/一键显示/g, '显示')
        .replace(/[（(]含音标[)）]/g, '');
      if (s !== t) b.textContent = s;
    });
  };
  shortenTools();
  setInterval(shortenTools, 900);

  /* ---- 调试/演示用：地址带 #words 这类锚点直接落到对应页 ---- */
  if (location.hash && location.hash.length > 1) {
    setTimeout(function () {
      var b = doc.querySelector('#nav button[data-nav="' + location.hash.slice(1) + '"]');
      if (b) b.click();
    }, 500);
  }
  /* ---- 调试用：直接跳到学习卡 / 详情卡 / 课文阅读器 ---- */
  function devClick(sel, delay) {
    setTimeout(function () { var el = doc.querySelector(sel); if (el) el.click(); }, delay);
  }
  if (location.hash === '#study') { devClick('#btnLearn', 900); }
  if (location.hash === '#study2') {
    devClick('#btnLearn', 700);
    setTimeout(function () { var o = doc.querySelector('#modal .list button'); if (o) o.click(); }, 1500);
  }
  if (location.hash === '#sheet') { setTimeout(function () { var b = doc.querySelector('#nav button[data-nav="words"]'); if (b) b.click(); devClick('.wcard', 500); }, 500); }
  if (location.hash === '#kread') { setTimeout(function () { var b = doc.querySelector('#nav button[data-nav="kewen"]'); if (b) b.click(); setTimeout(function () { var c = doc.querySelector('#kwGrid .kwcard, #kwGrid button, #kwGrid [data-kw]'); if (c) c.click(); }, 700); }, 400); }
})();
