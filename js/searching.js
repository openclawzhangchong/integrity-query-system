/**
 * 检索过程页：并行接入线索渠道、公开数据源，执行穿透式关联与 AI 智能研判
 * 日志中的提示词用于展示多源碰撞与研判链路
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
  var resultUrl = DemoData.withShare('result.html?name=' + encodeURIComponent(name));

  /* 读取本地名单：命中则中止检索并弹出系统提示 */
  var watchlist = [];
  try {
    watchlist = JSON.parse(localStorage.getItem('integrity_watchlist') || '[]');
    if (!Array.isArray(watchlist)) watchlist = [];
  } catch (e) {
    watchlist = [];
  }
  var blocked = watchlist.indexOf(name) >= 0;
  var triggered = false;

  document.getElementById('targetName').textContent = name;
  document.getElementById('reportNo').textContent = report.reportNo;

  var srcList = document.getElementById('srcList');
  var logLines = document.getElementById('logLines');
  var ringFg = document.getElementById('ringFg');
  var pctText = document.getElementById('pctText');
  var progressStatus = document.getElementById('progressStatus');
  var progressSub = document.getElementById('progressSub');
  var doneCount = document.getElementById('doneCount');

  var CIRCUMFERENCE = 326.7;

  /* 穿透式研判提示词：命中后逐条输出 */
  var INSIGHTS = {
    credit: function (c) { return '穿透执行信息 → 得到关联案件 ' + c + ' 起，执行标的已完成交叉核验'; },
    judicial: function (c) { return '穿透裁判文书 → 得到当事人关联 ' + (c + 1) + ' 名，文书要素提取完成'; },
    integrity: function (c) { return '穿透廉政公示 → 得到变更记录 ' + c + ' 条，时间轴已归并'; },
    petition: function (c) { return '穿透信访线索 → 得到重复反映事项 ' + c + ' 项，已归并入同一线索链'; },
    inspection: function (c) { return '穿透巡察线索 → 得到未销号事项 ' + Math.max(1, c - 1) + ' 项，整改状态已核验'; },
    audit: function (c) { return '穿透审计线索 → 得到关联账户 ' + (c * 2) + ' 个，资金链路已还原'; },
    opinion: function (c) { return '穿透舆情线索 → 得到传播节点 ' + (c * 3) + ' 个，情绪倾向已识别'; },
    relation: function (c) { return '穿透关联企业 → 得到实际控制人 2 名，股权路径已还原'; },
    business: function (c) { return '穿透工商信息 → 得到自然人股东 ' + (c + 1) + ' 名，层级关系已定位'; },
    finance: function (c) { return '穿透资金流水 → 得到异常往来 ' + c + ' 笔，涉及金额已提取'; },
    video: function (c) { return '检索到视频号留言关联 ' + c + ' 条，语义倾向识别完成，需关注内容 ' + c + ' 条'; },
    tieba: function (c) { return '穿透贴吧讨论 → 得到核心发帖账号 ' + c + ' 个，讨论链路已还原'; },
    weibo: function (c) { return '穿透微博互动 → 得到高频互动账号 ' + (c + 1) + ' 个，社交网络已梳理'; },
    web: function (c) { return '穿透网页快照 → 得到关键字段 ' + (c * 4) + ' 项，来源已核验'; }
  };

  var sources = [
    {
      name: '基础身份核验', extra: true,
      icon: '<path d="M2 12h4l3-8 5 16 3-8h5"/>'
    }
  ].concat(report.modules.map(function (m) {
    return { name: m.name, key: m.key, count: m.count, icon: m.icon };
  })).concat([
    {
      name: 'AI 智能研判引擎', ai: true,
      icon: '<path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/>'
    }
  ]);

  sources.forEach(function (s, i) {
    var item = document.createElement('div');
    item.className = 'src-item';
    item.innerHTML =
      '<div class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + s.icon + '</svg></div>' +
      '<div class="meta"><div class="n">' + s.name + '</div>' +
      '<div class="s">数据源 ' + String(i + 1).padStart(2, '0') + '</div></div>' +
      '<div class="status">等待中</div>';
    srcList.appendChild(item);
  });

  function sleep(ms) {
    return new Promise(function (resolve, reject) {
      setTimeout(function () {
        if (triggered) reject(new Error('blocked'));
        else resolve();
      }, ms);
    });
  }

  function clock() {
    var d = new Date();
    return String(d.getHours()).padStart(2, '0') + ':' +
      String(d.getMinutes()).padStart(2, '0') + ':' +
      String(d.getSeconds()).padStart(2, '0');
  }

  function addLog(text, cls) {
    var line = document.createElement('div');
    if (text.indexOf('↳') >= 0) cls = 'insight';
    line.className = 'log-line enter' + (cls ? ' ' + cls : '');
    line.innerHTML = '<span class="t">[' + clock() + ']</span> ' + text;
    logLines.appendChild(line);
    while (logLines.children.length > 8) {
      logLines.removeChild(logLines.firstChild);
    }
  }

  function setProgress(pct) {
    var value = Math.max(0, Math.min(100, pct));
    ringFg.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - value / 100));
    pctText.textContent = Math.round(value) + '%';
    if (blocked && !triggered && value >= 40) {
      triggered = true;
      document.getElementById('blockModal').style.display = 'flex';
      progressStatus.textContent = '检索已中止';
      progressSub.textContent = '请查询其他人员';
    }
  }

  function statusOf(index, text) {
    srcList.children[index].querySelector('.status').textContent = text;
  }

  function finishItem(i, cls, text) {
    var item = srcList.children[i];
    item.classList.remove('connecting');
    item.classList.add(cls);
    statusOf(i, text);
    doneCount.textContent = (i + 1) + ' / ' + sources.length;
    setProgress(((i + 1) / sources.length) * 100);
  }

  async function run() {
    addLog('多源数据碰撞引擎已就绪，开始全维度穿透检索');
    addLog('目标对象：' + name);
    await sleep(960);

    for (var i = 0; i < sources.length; i++) {
      var s = sources[i];
      var item = srcList.children[i];

      item.classList.add('connecting');
      statusOf(i, s.ai ? '分析中…' : '连接中…');
      setProgress((i / sources.length) * 100 + 1);
      progressStatus.textContent = '正在接入：' + s.name;
      progressSub.textContent = '数据源 ' + (i + 1) + ' / ' + sources.length;
      addLog('建立安全连接 → ' + s.name);
      await sleep(400 + Math.random() * 320);

      if (s.ai) {
        addLog('启动 AI 智能研判引擎…');
        await sleep(440);
        addLog('→ 疑点筛查模型运行中…');
        await sleep(440);
        addLog('  ↳ 疑点规则库匹配完成，识别需关注疑点 ' + report.ai.suspicion.points.length + ' 项', 'ok');
        addLog('→ 关联图谱梳理中…');
        await sleep(440);
        addLog('  ↳ 关系路径穿透完成，得到关联实体 ' + report.ai.relation.entities + ' 个', 'ok');
        addLog('→ 案卷要素解析中…');
        await sleep(440);
        addLog('  ↳ 案卷要素提取完成，关键时间节点已标注', 'ok');
        addLog('→ 辅助研判结论生成中…');
        await sleep(440);
        addLog('  ↳ 综合研判结论已生成，风险提示 ' + report.ai.suspicion.points.length + ' 项', 'ok');
        finishItem(i, 'done', '研判完成');
        progressStatus.textContent = 'AI 智能研判完成';
        continue;
      }

      addLog('正在检索 ' + s.name + ' 数据…');
      await sleep(400 + Math.random() * 320);

      if (s.extra) {
        finishItem(i, 'done', '核验完成');
        addLog('✓ ' + s.name + ' 连接完成', 'ok');
        progressStatus.textContent = s.name + ' 完成';
      } else if (s.count > 0) {
        finishItem(i, 'done', '命中 ' + s.count + ' 条');
        addLog('✓ ' + s.name + ' 命中 ' + s.count + ' 条信息', 'ok');
        var fn = INSIGHTS[s.key];
        if (fn) addLog('  ↳ ' + fn(s.count), 'ok');
        progressStatus.textContent = '已获取 ' + s.count + ' 条信息';
      } else {
        finishItem(i, 'empty', '无记录');
        addLog('— ' + s.name + ' 未查询到相关记录', 'warn');
        progressStatus.textContent = '该数据源无相关记录';
      }
    }

    progressStatus.textContent = '正在汇总并生成综合研判报告…';
    progressSub.textContent = '数据清洗 · 去重 · 聚合 · 研判';
    addLog('多源数据碰撞完成，研判链路已生成');
    await sleep(1100);
    addLog('综合研判报告生成完毕，共 ' + report.total + ' 条信息', 'ok');
    await sleep(1100);
    progressStatus.textContent = '综合研判报告已生成，正在跳转…';
    window.location.href = resultUrl;
  }

  document.getElementById('skipBtn').addEventListener('click', function () {
    window.location.href = resultUrl;
  });

  document.getElementById('modalOkBtn').addEventListener('click', function () {
    window.location.href = DemoData.withShare('index.html');
  });

  run().catch(function () {});
})();
