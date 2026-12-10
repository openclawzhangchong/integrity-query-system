/**
 * 人员名单管理：使用 localStorage 长期保存，支持 JSON 导入导出
 */
(function () {
  'use strict';

  var KEY = 'integrity_watchlist';
  var nameInput = document.getElementById('nameInput');
  var addBtn = document.getElementById('addBtn');
  var listWrap = document.getElementById('listWrap');
  var countText = document.getElementById('countText');
  var fileInput = document.getElementById('fileInput');

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function save(arr) {
    try {
      localStorage.setItem(KEY, JSON.stringify(arr));
      return true;
    } catch (e) {
      alert('本地存储写入失败，请检查浏览器设置');
      return false;
    }
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function render() {
    var list = load();
    countText.textContent = list.length + ' 人';
    if (list.length === 0) {
      listWrap.innerHTML = '<div class="wl-empty">名单为空，请先添加人员</div>';
      return;
    }
    listWrap.innerHTML = list.map(function (n, i) {
      return '<div class="wl-item"><span class="wl-name">' + esc(n) + '</span>' +
        '<button class="wl-del" data-i="' + i + '">删除</button></div>';
    }).join('');

    listWrap.querySelectorAll('.wl-del').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = parseInt(btn.getAttribute('data-i'), 10);
        var arr = load();
        arr.splice(idx, 1);
        save(arr);
        render();
      });
    });
  }

  addBtn.addEventListener('click', function () {
    var n = (nameInput.value || '').trim();
    if (!n) {
      nameInput.focus();
      return;
    }
    var arr = load();
    if (arr.indexOf(n) >= 0) {
      nameInput.select();
      return;
    }
    arr.push(n);
    if (save(arr)) {
      nameInput.value = '';
      render();
    }
  });

  nameInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      addBtn.click();
    }
  });

  document.getElementById('exportBtn').addEventListener('click', function () {
    var blob = new Blob([JSON.stringify(load(), null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'watchlist.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });

  document.getElementById('importBtn').addEventListener('click', function () {
    fileInput.click();
  });

  fileInput.addEventListener('change', function (e) {
    var f = e.target.files[0];
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function (ev) {
      try {
        var incoming = JSON.parse(ev.target.result);
        if (!Array.isArray(incoming)) throw new Error('bad format');
        var cur = load();
        incoming.forEach(function (n) {
          var v = typeof n === 'string' ? n.trim() : '';
          if (v && cur.indexOf(v) < 0) cur.push(v);
        });
        save(cur);
        render();
      } catch (err) {
        alert('JSON 格式不正确，导入失败');
      }
    };
    reader.readAsText(f);
    e.target.value = '';
  });

  document.getElementById('clearBtn').addEventListener('click', function () {
    if (confirm('确定要清空名单吗？')) {
      save([]);
      render();
    }
  });

  document.getElementById('homeBtn').addEventListener('click', function () {
    var url = (window.DemoData && DemoData.withShare) ? DemoData.withShare('index.html') : 'index.html';
    window.location.href = url;
  });

  render();
})();
