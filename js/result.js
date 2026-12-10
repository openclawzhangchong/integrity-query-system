/**
 * 结果页：渲染综合研判报告、AI 研判区块、模块折叠交互与数字动效
 */
(function () {
  'use strict';

  var params = new URLSearchParams(window.location.search);
  var name = params.get('name');

  if (!name) {
    window.location.replace(DemoData.withShare('index.html'));
    return;
  }

  var report = DemoData.generateReport(name);

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function levelClass(l) {
    return l === '高' ? 'high' : (l === '中' ? 'mid' : 'low');
  }

  function svgIcon(path) {
    return '<span class="ai-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + path + '</svg></span>';
  }

  /* ---------- 概览 ---------- */
  document.getElementById('avatar').textContent = name.charAt(0);
  document.getElementById('summaryName').textContent = name;
  document.getElementById('summaryNo').textContent = '报告编号 ' + report.reportNo;
  document.getElementById('genTime').textContent = '生成时间 ' + report.generatedAt;

  var assessment = document.getElementById('assessment');
  assessment.className = 'assessment ' + report.assessmentLevel;
  document.getElementById('assessmentText').textContent = report.assessment;

  function countUp(el, target, duration) {
    var start = performance.now();
    function step(now) {
      var p = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  countUp(document.getElementById('numModules'), report.hitModules, 850);
  countUp(document.getElementById('numRecords'), report.total, 950);
  countUp(document.getElementById('numSources'), report.sourceCount, 750);

  /* ---------- AI 智能研判 ---------- */
  var ai = report.ai;
  var s = ai.suspicion, r = ai.relation, c = ai.case, j = ai.judgment;

  var aiHtml =
    '<section class="card ai-section">' +
      '<h2 class="card-title"><span class="bar"></span>AI 智能研判<span class="card-sub">4 项能力</span></h2>' +
      '<div class="ai-grid">' +

        '<div class="ai-card">' +
          '<div class="ai-card-h">' + svgIcon('<path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/>') +
            '疑点筛查<span class="ai-level ' + levelClass(s.level) + '">' + s.level + '关注</span></div>' +
          '<div class="ai-score"><b>' + s.score + '</b><span>疑点指数</span></div>' +
          '<div class="ai-bar"><i style="width:' + s.score + '%"></i></div>' +
          '<ul class="ai-points">' +
            s.points.map(function (p) {
              return '<li><span class="lv ' + levelClass(p.l) + '">' + p.l + '</span>' + esc(p.t) + '</li>';
            }).join('') +
          '</ul>' +
          '<p class="ai-summary">' + esc(s.summary) + '</p>' +
        '</div>' +

        '<div class="ai-card">' +
          '<div class="ai-card-h">' + svgIcon('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.59 13.51l6.83 3.98M15.41 6.51 8.59 10.49"/>') +
            '关联梳理</div>' +
          '<div class="ai-stat-row">' +
            '<div><b>' + r.entities + '</b><span>关联实体</span></div>' +
            '<div><b>' + r.edges + '</b><span>关系路径</span></div>' +
          '</div>' +
          '<div class="ai-core"><span>核心关联</span>' +
            r.cores.map(function (x) { return '<em>' + esc(x) + '</em>'; }).join('') +
          '</div>' +
          '<p class="ai-summary">' + esc(r.summary) + '</p>' +
        '</div>' +

        '<div class="ai-card">' +
          '<div class="ai-card-h">' + svgIcon('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8m-8 4h5"/>') +
            '案卷解析</div>' +
          '<div class="ai-stat-row">' +
            '<div><b>' + c.files + '</b><span>解析案卷</span></div>' +
            '<div><b>' + c.completeness + '%</b><span>要素完整度</span></div>' +
          '</div>' +
          '<ul class="ai-timeline">' +
            c.timeline.map(function (t) {
              return '<li><span>' + t.date + '</span>' + esc(t.event) + '</li>';
            }).join('') +
          '</ul>' +
        '</div>' +

        '<div class="ai-card wide">' +
          '<div class="ai-card-h">' + svgIcon('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>') +
            '辅助研判</div>' +
          '<p class="ai-summary">' + esc(j.conclusion) + '</p>' +
          '<ol class="ai-suggestions">' +
            j.suggestions.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') +
          '</ol>' +
        '</div>' +

      '</div>' +
    '</section>';

  document.getElementById('aiWrap').innerHTML = aiHtml;

  /* ---------- 信息模块 ---------- */
  var wrap = document.getElementById('modulesWrap');

  report.modules.forEach(function (m, idx) {
    var card = document.createElement('section');
    card.className = 'module-card' + (idx < 3 ? ' open' : '');
    card.style.animationDelay = (idx * 0.045) + 's';

    var pillClass = m.count > 0 ? 'count-pill' : 'count-pill zero';
    var head =
      '<div class="module-head">' +
        '<div class="module-ic" style="color:' + m.color + ';background:' + m.color + '18">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
          'stroke-linecap="round" stroke-linejoin="round">' + m.icon + '</svg>' +
        '</div>' +
        '<div class="module-hd-txt">' +
          '<div class="t">' + esc(m.name) + ' <span class="' + pillClass + '">' + m.count + ' 条</span></div>' +
          '<div class="d">' + esc(m.desc) + '</div>' +
        '</div>' +
        '<svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
        'stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>' +
      '</div>';

    var body = '<div class="module-body">';
    if (m.count === 0) {
      body +=
        '<div class="empty-state">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" ' +
          'stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/>' +
          '<path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>' +
          '<div>未查询到相关记录</div>' +
        '</div>';
    } else {
      m.items.forEach(function (item) {
        body +=
          '<div class="record">' +
            '<div class="rt">' + esc(item.title) + '</div>' +
            '<div class="rmeta">' +
              '<span>来源：' + esc(item.source) + '</span>' +
              '<span>日期：' + esc(item.date) + '</span>' +
            '</div>' +
            '<div class="desc">' + esc(item.desc) + '</div>' +
            '<div class="tags">' +
              '<span class="tag">' + esc(item.tag) + '</span>' +
              '<span class="tag ref">' + esc(item.ref) + '</span>' +
              '<span class="tag mock">已核验</span>' +
            '</div>' +
          '</div>';
      });
    }
    body += '</div>';

    card.innerHTML = head + body;
    card.querySelector('.module-head').addEventListener('click', function () {
      card.classList.toggle('open');
    });
    wrap.appendChild(card);
  });

  /* ---------- 底部按钮 ---------- */
  document.getElementById('againBtn').addEventListener('click', function () {
    window.location.href = DemoData.withShare('index.html?name=' + encodeURIComponent(name));
  });
  document.getElementById('homeBtn').addEventListener('click', function () {
    window.location.href = DemoData.withShare('index.html');
  });
})();
