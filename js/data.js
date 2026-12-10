/**
 * 多源线索聚合研判系统 —— 数据生成模块
 * 本文件用于前端原型的数据构造，所有条目均为本地生成的示例内容，
 * 不发起任何网络请求。
 */
(function (global) {
  'use strict';

  /* 确定性随机：同一姓名得到一致结果 */
  function hashString(str) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function int(rand, min, max) {
    return Math.floor(rand() * (max - min + 1)) + min;
  }

  function pick(rand, arr) {
    return arr[Math.floor(rand() * arr.length)];
  }

  function shuffle(rand, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function makeDate(rand) {
    var y = 2019 + int(rand, 0, 7);
    var m = 1 + int(rand, 0, 11);
    var d = 1 + int(rand, 0, 27);
    return y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
  }

  function caseNo(rand) {
    return '（' + (2019 + int(rand, 0, 7)) + '）示执' + int(rand, 100, 999) + '号';
  }

  function amount(rand) {
    return int(rand, 3, 480) + '.' + int(rand, 0, 99) + '万元';
  }

  /* 语料池 */
  var CITIES = ['云州市', '海州市', '江城市', '明州市', '安平市', '临江市', '清州市', '示例市'];
  var COURTS = ['云州市示例人民法院', '海州市示例人民法院', '江城市示例中级人民法院', '明州市示例人民法院'];
  var ORGANS = ['云州市示例监察委员会', '海州市示例纪律检查委员会', '示例市行政审批局', '江城市示例审计局', '安平市示例人民检察院'];
  var COMPANIES = ['**科技有限公司', '**置业有限责任公司', '**贸易有限公司', '**文化传媒有限公司', '**咨询服务有限公司'];
  var MEDIA = ['示例日报', '云州晚报', '海州城市网', '示例观察', '江城资讯'];
  var PLATFORMS = ['示例短视频平台', '示例视频社区', '公开视频留言板'];
  var TAGS = ['已公开', '历史记录', '已结案', '办理中', '已归档', '公示中', '已反馈', '已销号', '持续监测'];

  /* 模块元信息 */
  var MODULES = [
    {
      key: 'credit', name: '失信 / 执行记录', short: '失信执行', color: '#b23b3b',
      desc: '失信被执行人、限制高消费及执行立案信息',
      icon: '<path d="M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>'
    },
    {
      key: 'judicial', name: '行政与司法记录', short: '行政司法', color: '#1f5f99',
      desc: '行政处罚、裁判文书、立案与开庭公告信息',
      icon: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8m8 4H8"/>'
    },
    {
      key: 'integrity', name: '廉政公示与处分', short: '廉政公示', color: '#1a6b5a',
      desc: '党纪政务处分、廉政档案公示与任免信息',
      icon: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>'
    },
    {
      key: 'petition', name: '信访线索', short: '信访线索', color: '#a8563b',
      desc: '信访事项受理、转办与反馈线索',
      icon: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 6 10-6"/>'
    },
    {
      key: 'inspection', name: '巡察线索', short: '巡察线索', color: '#5a4b9c',
      desc: '巡察反馈问题、整改督办与销号线索',
      icon: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>'
    },
    {
      key: 'audit', name: '审计线索', short: '审计线索', color: '#1f6b6b',
      desc: '经济责任审计与专项审计发现问题线索',
      icon: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>'
    },
    {
      key: 'opinion', name: '舆情线索', short: '舆情线索', color: '#8a5a1f',
      desc: '网络舆情热点、媒体报道与讨论趋势线索',
      icon: '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>'
    },
    {
      key: 'relation', name: '舆情与关联企业', short: '舆情关联', color: '#a06a1f',
      desc: '新闻报道、企业任职与股权关联信息',
      icon: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.59 13.51l6.83 3.98M15.41 6.51 8.59 10.49"/>'
    },
    {
      key: 'business', name: '工商登记信息', short: '工商登记', color: '#2b6b8a',
      desc: '企业注册、任职与股权结构公开数据',
      icon: '<path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6"/><path d="M9 10h.01M15 10h.01"/>'
    },
    {
      key: 'finance', name: '资金与资产信息', short: '资金资产', color: '#2e7d5a',
      desc: '资金往来、资产登记公开数据信息',
      icon: '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 12h.01M18 12h.01"/>'
    },
    {
      key: 'video', name: '视频留言记录', short: '视频留言', color: '#6b3f8a',
      desc: '公开视频、访谈片段与视频留言信息',
      icon: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m10 8 6 4-6 4z"/>'
    },
    {
      key: 'tieba', name: '贴吧记录', short: '贴吧', color: '#2b6b8a',
      desc: '贴吧帖子、讨论楼与回复内容',
      icon: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'
    },
    {
      key: 'weibo', name: '微博记录', short: '微博', color: '#a8563b',
      desc: '微博博文、转发与评论信息',
      icon: '<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/>'
    },
    {
      key: 'web', name: '网页记录', short: '网页快照', color: '#3f6b4a',
      desc: '网页快照、公示页面与论坛留存记录',
      icon: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z"/>'
    }
  ];

  function makeItems(rand, count, factory) {
    var arr = [];
    for (var i = 0; i < count; i++) arr.push(factory(rand, i));
    return arr;
  }

  var GENERATORS = {
    credit: function (rand, name) {
      return makeItems(rand, int(rand, 0, 3), function (r) {
        return {
          title: name + ' ' + pick(r, ['被执行人立案信息', '限制消费令公告', '失信名单公示', '执行裁定公告']),
          source: pick(r, COURTS) + ' · 公开执行信息',
          date: makeDate(r),
          desc: '因一起合同纠纷执行案件被列为被执行人，执行标的 ' + amount(r) + '。',
          tag: pick(r, TAGS),
          ref: caseNo(r)
        };
      });
    },
    judicial: function (rand, name) {
      return makeItems(rand, int(rand, 1, 4), function (r) {
        return {
          title: '关于 ' + name + ' 的' + pick(r, ['行政处罚决定书', '民事裁判文书', '立案信息', '开庭公告', '行政复议决定']),
          source: pick(r, ORGANS) + ' · 公开文书库',
          date: makeDate(r),
          desc: '涉及一起行政管理事项，文书编号 ' + caseNo(r) + '。',
          tag: pick(r, TAGS),
          ref: caseNo(r)
        };
      });
    },
    integrity: function (rand, name) {
      return makeItems(rand, int(rand, 0, 3), function (r) {
        return {
          title: name + ' · ' + pick(r, ['廉政档案公示', '党纪政务处分公示', '任免公示信息', '诫勉谈话记录', '年度廉政承诺书']),
          source: pick(r, ORGANS) + ' · 公示信息栏',
          date: makeDate(r),
          desc: '公示类信息，已归入个人廉政档案索引。',
          tag: pick(r, TAGS),
          ref: '示公字〔' + (2019 + int(r, 0, 7)) + '〕第' + int(r, 10, 99) + '号'
        };
      });
    },
    petition: function (rand, name) {
      return makeItems(rand, int(rand, 0, 4), function (r) {
        return {
          title: '关于 ' + name + ' 的信访事项办理记录',
          source: pick(r, ['信访事项受理平台', '群众诉求办理系统', '信访线索汇聚平台']),
          date: makeDate(r),
          desc: '涉及' + pick(r, ['项目征地', '待遇保障', '职务行为', '服务态度', '邻里纠纷']) + '等诉求，已按流程转办并反馈。',
          tag: pick(r, ['已受理', '办理中', '已办结', '已反馈', '已归档']),
          ref: 'XF' + (2019 + int(r, 0, 7)) + int(r, 10000, 99999)
        };
      });
    },
    inspection: function (rand, name) {
      return makeItems(rand, int(rand, 0, 3), function (r) {
        return {
          title: name + ' 相关巡察反馈事项',
          source: pick(r, ['巡察工作信息平台', '巡察整改督办系统']),
          date: makeDate(r),
          desc: '巡察反馈涉及' + pick(r, ['制度执行', '项目管理', '作风纪律', '财务规范']) + '等方面，已列入整改台账。',
          tag: pick(r, ['反馈问题', '整改中', '已销号', '已归档']),
          ref: '巡字〔' + (2019 + int(r, 0, 7)) + '〕第' + int(r, 10, 99) + '号'
        };
      });
    },
    audit: function (rand, name) {
      return makeItems(rand, int(rand, 0, 4), function (r) {
        return {
          title: '经济责任审计事项：' + name,
          source: pick(r, ['审计项目管理系统', '专项审计线索库']),
          date: makeDate(r),
          desc: '涉及' + pick(r, ['专项资金使用', '工程结算', '采购流程', '资产管理']) + '事项，涉及金额 ' + amount(r) + '。',
          tag: pick(r, ['审计发现', '整改中', '已销号', '已归档']),
          ref: '审字〔' + (2019 + int(r, 0, 7)) + '〕第' + int(r, 100, 999) + '号'
        };
      });
    },
    opinion: function (rand, name) {
      return makeItems(rand, int(rand, 1, 4), function (r) {
        return {
          title: '舆情线索：关于 ' + name + ' 的网络讨论',
          source: pick(r, ['舆情监测平台', '网络线索汇聚系统', '媒体舆情索引']),
          date: makeDate(r),
          desc: '监测到相关信息 ' + int(r, 3, 80) + ' 条，主要集中在' + pick(r, ['公共服务', '项目实施', '个人作风', '职务行为']) + '话题。',
          tag: pick(r, ['一般关注', '持续监测', '已研判', '已归档']),
          ref: 'YQ' + (2019 + int(r, 0, 7)) + int(r, 1000, 9999)
        };
      });
    },
    relation: function (rand, name) {
      return makeItems(rand, int(rand, 1, 4), function (r) {
        var kind = int(r, 0, 2);
        var company = pick(r, COMPANIES);
        if (kind === 0) {
          return {
            title: '新闻报道：' + name + ' 出席' + pick(r, CITIES) + '行业交流活动',
            source: pick(r, MEDIA) + ' · 媒体报道',
            date: makeDate(r),
            desc: '报道提及该人员参加了一场公开行业活动。',
            tag: '媒体报道', ref: 'N' + int(r, 1000, 9999)
          };
        }
        if (kind === 1) {
          return {
            title: name + ' 在' + company + ' 的任职信息',
            source: '企业登记公开数据',
            date: makeDate(r),
            desc: '显示其在该企业担任' + pick(r, ['监事', '董事', '股东', '法定代表人']) + '，持股比例 ' + int(r, 1, 35) + '%。',
            tag: '工商信息', ref: '91' + int(r, 10000000, 99999999)
          };
        }
        return {
          title: '关联图谱：' + name + ' 与 ' + company,
          source: '关系图谱分析引擎',
          date: makeDate(r),
          desc: '系统识别出一条潜在关联路径，置信度 ' + int(r, 60, 95) + '%。',
          tag: '关联分析', ref: 'R' + int(r, 100, 999)
        };
      });
    },
    business: function (rand, name) {
      return makeItems(rand, int(rand, 1, 4), function (r) {
        var company = pick(r, COMPANIES);
        return {
          title: name + ' 工商登记关联信息',
          source: '企业登记公开数据',
          date: makeDate(r),
          desc: '关联 ' + company + '，担任' + pick(r, ['监事', '董事', '股东', '法定代表人']) + '，登记状态为' + pick(r, ['存续', '在业', '注销']) + '。',
          tag: '公开登记信息',
          ref: '91' + int(r, 10000000, 99999999)
        };
      });
    },
    finance: function (rand, name) {
      return makeItems(rand, int(rand, 0, 4), function (r) {
        return {
          title: name + ' 资金与资产公开信息',
          source: pick(r, ['资产登记公开数据', '资金往来公开索引', '不动产登记公开信息']),
          date: makeDate(r),
          desc: '检索到一条' + pick(r, ['不动产登记', '车辆登记', '股权登记', '资金往来']) + '记录，涉及金额 ' + amount(r) + '。',
          tag: '公开登记信息',
          ref: 'ZC' + (2019 + int(r, 0, 7)) + int(r, 10000, 99999)
        };
      });
    },
    video: function (rand, name) {
      return makeItems(rand, int(rand, 0, 3), function (r) {
        return {
          title: name + ' · ' + pick(r, ['公开活动视频片段', '访谈节目片段', '视频留言', '发言实录视频']),
          source: pick(r, PLATFORMS) + ' · 公开索引',
          date: makeDate(r),
          desc: '视频时长约 ' + int(r, 1, 18) + ' 分钟，系统已提取封面与关键帧。',
          tag: '视频快照', ref: 'V' + int(r, 10000, 99999)
        };
      });
    },
    tieba: function (rand, name) {
      return makeItems(rand, int(rand, 0, 4), function (r) {
        var bar = pick(r, ['云州民生吧', '示例城市发展吧', '海州资讯吧', '公开讨论吧']);
        return {
          title: '【' + bar + '】关于 ' + name + ' 的讨论帖',
          source: '公开贴吧索引 · ' + bar,
          date: makeDate(r),
          desc: '该帖包含 ' + int(r, 2, 86) + ' 条回复，系统仅展示标题与摘要。',
          tag: '社区讨论', ref: '#' + int(r, 1, 99)
        };
      });
    },
    weibo: function (rand, name) {
      return makeItems(rand, int(rand, 0, 4), function (r) {
        return {
          title: name + ' 相关微博内容',
          source: pick(r, ['微博公开索引', '社交平台公开存档', '社交媒体样本库']),
          date: makeDate(r),
          desc: '检索到一条相关博文摘要，包含 ' + int(r, 1, 40) + ' 次转发。',
          tag: '社交动态', ref: 'W' + int(r, 100000, 999999)
        };
      });
    },
    web: function (rand, name) {
      return makeItems(rand, int(rand, 1, 5), function (r) {
        var domain = pick(r, ['info.example.cn', 'data.sample.net', 'site.mock.org', 'archives.sample.cn']);
        return {
          title: '网页快照：' + name + ' 相关的公开页面',
          source: domain + ' · 网页存档',
          date: makeDate(r),
          desc: '页面标题、摘要与发布时间已由系统提取归档。',
          tag: '网页快照', ref: 'SN' + int(r, 100000, 999999)
        };
      });
    }
  };

  /* AI 研判数据 */
  var POINT_POOL = [
    { t: '资金往来频次异常', d: '短期内出现多笔关联账户资金往来，建议核验交易背景。', l: '高' },
    { t: '关联企业集中度偏高', d: '多家关联企业存在交叉任职与共同投资情形。', l: '中' },
    { t: '时间线存在矛盾', d: '部分事项发生时间与公开记录时间存在不一致。', l: '中' },
    { t: '信访线索重复出现', d: '同一诉求在不同渠道被多次反映，需关注办理闭环。', l: '低' },
    { t: '审计整改尚未销号', d: '部分审计反馈事项仍处于整改中状态。', l: '中' },
    { t: '舆情讨论热度上升', d: '近期相关话题讨论量出现明显上升。', l: '低' },
    { t: '资产登记信息集中', d: '短期内出现多项资产登记记录，建议交叉核验。', l: '中' },
    { t: '巡察反馈事项未闭环', d: '巡察反馈的部分事项尚未查询到销号记录。', l: '低' }
  ];

  function generateAI(rand, name, hitModules) {
    var score = int(rand, 58, 95);
    var level = score >= 85 ? '高' : (score >= 70 ? '中' : '低');
    var points = shuffle(rand, POINT_POOL).slice(0, 3);

    var entities = int(rand, 6, 22);
    var edges = int(rand, 9, 38);
    var cores = shuffle(rand, COMPANIES).slice(0, 3);

    var timeline = [];
    for (var i = 0; i < 3; i++) {
      timeline.push({
        date: makeDate(rand),
        event: pick(rand, ['完成案卷卷宗目录识别', '提取关键文书要素', '标注涉案金额与时间节点', '生成文书关联索引', '识别当事人与关联主体'])
      });
    }

    return {
      suspicion: {
        score: score,
        level: level,
        points: points,
        summary: '共识别 ' + points.length + ' 项需关注疑点，建议结合原始材料进一步核验。'
      },
      relation: {
        entities: entities,
        edges: edges,
        cores: cores,
        summary: '以查询对象为中心，识别出 ' + entities + ' 个关联实体与 ' + edges + ' 条关系路径，关联集中在企业任职与资金往来维度。'
      },
      case: {
        files: int(rand, 3, 12),
        completeness: int(rand, 78, 98),
        timeline: timeline,
        summary: '案卷要素提取完成，关键时间节点已标注。'
      },
      judgment: {
        conclusion: '综合多源线索与公开数据，当前在 ' + hitModules + ' 个维度发现可关注记录，建议结合原始文书进一步核实。',
        suggestions: [
          '优先核验资金往来异常对应的交易凭证。',
          '对交叉任职企业开展股权穿透核查。',
          '跟踪未销号审计与巡察事项的整改进展。'
        ]
      }
    };
  }

  function pad(n, len) {
    return String(n).padStart(len || 2, '0');
  }

  function formatDateTime(d) {
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) +
      ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
  }

  function generateReport(name) {
    var safeName = (name && String(name).trim()) || '查询对象';
    var seed = hashString(safeName);
    var rand = mulberry32(seed);
    var now = new Date();

    var modules = MODULES.map(function (mod) {
      var items = GENERATORS[mod.key](rand, safeName);
      return {
        key: mod.key, name: mod.name, short: mod.short, desc: mod.desc,
        color: mod.color, icon: mod.icon, items: items, count: items.length
      };
    });

    var total = modules.reduce(function (s, m) { return s + m.count; }, 0);
    var hitModules = modules.filter(function (m) { return m.count > 0; }).length;

    return {
      name: safeName,
      reportNo: 'LZ' + now.getFullYear() + pad(now.getMonth() + 1) + pad(now.getDate()) + '-' + String(seed % 100000).padStart(5, '0'),
      generatedAt: formatDateTime(now),
      modules: modules,
      total: total,
      hitModules: hitModules,
      sourceCount: 16,
      assessment: total >= 18 ? '需重点关注' : (total >= 10 ? '一般关注' : '未见明显异常'),
      assessmentLevel: total >= 18 ? 'high' : (total >= 10 ? 'mid' : 'low'),
      ai: generateAI(rand, safeName, hitModules)
    };
  }

  global.DemoData = {
    MODULES: MODULES,
    generateReport: generateReport,
    hashString: hashString,
    notice: '系统聚合信访、巡察、审计、舆情等线索渠道，自动检索工商与资金公开数据，并提供 AI 疑点筛查、关联梳理、案卷解析与辅助研判能力。',
    withShare: function (url) {
      var sc = new URLSearchParams(window.location.search).get('sharecode');
      if (!sc) return url;
      return url + (url.indexOf('?') >= 0 ? '&' : '?') + 'sharecode=' + encodeURIComponent(sc);
    }
  };
})(window);
