/**
 * 首页交互：渲染数据源网格，提交检索并跳转到检索过程页
 */
(function () {
  'use strict';

  var nameInput = document.getElementById('nameInput');
  var startBtn = document.getElementById('startBtn');
  var grid = document.getElementById('sourceGrid');

  var extraSources = [
    {
      name: '基础身份核验', color: '#1f70b4',
      icon: '<path d="M2 12h4l3-8 5 16 3-8h5"/>'
    },
    {
      name: 'AI 智能研判引擎', color: '#1f70b4',
      icon: '<path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/>'
    }
  ];

  var sources = DemoData.MODULES.concat(extraSources);

  sources.forEach(function (s) {
    var cell = document.createElement('div');
    cell.className = 'source-cell';
    cell.innerHTML =
      '<div class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + s.icon + '</svg></div>' +
      '<div class="txt">' + s.name + '</div>';
    grid.appendChild(cell);
  });

  function startQuery() {
    var name = (nameInput.value || '').trim();
    if (!name) {
      nameInput.style.borderColor = '#b23b3b';
      nameInput.style.boxShadow = '0 0 0 3px rgba(178,59,59,0.12)';
      nameInput.placeholder = '请先输入姓名';
      nameInput.focus();
      setTimeout(function () {
        nameInput.style.borderColor = '';
        nameInput.style.boxShadow = '';
      }, 1600);
      return;
    }
    startBtn.disabled = true;
    startBtn.textContent = '正在启动检索…';
    window.location.href = DemoData.withShare('searching.html?name=' + encodeURIComponent(name));
  }

  startBtn.addEventListener('click', startQuery);
  nameInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      startQuery();
    }
  });

  var params = new URLSearchParams(window.location.search);
  var prefill = params.get('name');
  if (prefill) nameInput.value = prefill;

  var wlLink = document.getElementById('watchlistLink');
  if (wlLink) wlLink.href = DemoData.withShare('watchlist.html');
})();
