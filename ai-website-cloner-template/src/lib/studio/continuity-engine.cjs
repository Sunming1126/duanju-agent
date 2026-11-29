/* 剧本道具连续性检查：场序以正文出现顺序为准，绝不按场号排序。 */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module && module.exports) {
    module.exports = api;
  } else {
    root.checkContinuity = api.checkContinuity;
    root.ContinuityCheck = api;
  }
})(
  typeof globalThis !== 'undefined'
    ? globalThis
    : typeof window !== 'undefined'
      ? window
      : typeof self !== 'undefined'
        ? self
        : this,
  function () {
    'use strict';

    // 版本随规则集递增：1.1.0 = step1 USE 宾语归一化 + step2 否定/疑问子句守卫。
    var VERSION = '1.2.0';
    var RULESET = 'prop-actions-1.2';

    var NUM = '[0-9０-９〇零一二两三四五六七八九十百千万]+';
    // 角色名用惰性量词：优先最短匹配，否则“乙要用钥匙”会被当成“乙要”。
    var NAME = '[\\u4e00-\\u9fa5A-Za-z0-9·_]{1,10}?';
    var NAME_ANY = '[\\u4e00-\\u9fa5A-Za-z0-9·_]{0,10}?';
    var PHRASE = '[\\u4e00-\\u9fa5A-Za-z0-9·_\\s]{1,16}';

    var HEADING_RULES = [
      { re: new RegExp('^第\\s*(' + NUM + ')\\s*(场|場|幕|景|折|回|章|集)'), num: 1 },
      { re: new RegExp('^(场次|場次|场景|場景|幕次)\\s*[:：#\\-—]?\\s*(' + NUM + ')'), num: 2 },
      { re: new RegExp('^(场|場|幕|景)\\s*[:：#\\-—]?\\s*(' + NUM + ')'), num: 2 },
      { re: /^(?:scene|sc|ep(?:isode)?|cut)\s*[:：#\u2014-]?\s*(\d+)/i, num: 1 }
    ];

    var GIVE = '交给|遞给|递给|送给|還给|还给|塞给|传给|扔给|丢给|递到|交到|塞到';
    var GET = '接过|接了|接到|拿到|拿了|取过|取了|取走|收到|得到|获得|抢走|夺走|偷走|拿走|顺走|藏走';
    var HOLD = '手里拿着|手上拿着|手里有|手中拿着|紧握着|握着|攥着|抓着|揣着|提着|夹着|捏着|拿着';
    var USE =
      '用来|使用|掏出|拿出|取出|拿起|举起|握住|点燃|点着|拧开|拧动|启动|打开|挥动|擦拭|插进|插入|插|投进|塞进|拿|握|用';
    var MODAL =
      '(?:请|别|不要|不用|没有|没|不能|不可|无法|没能|未能|记得|忘了|准备|打算|想要|想|建议|要求|命令|必须|应该|该|可以|能|不会|即将|试着|尝试|拒绝|避免|发现|看见|看到|听说|已经|正在|过|要|会|先|再|又|便|就|才|也|还|都|只)*';
    var TAIL = '(?:了|过来|过去|走|掉|好|完)?';

    var BA_RE = new RegExp('^(' + NAME_ANY + ')(?:把|将)(' + PHRASE + ')(' + GIVE + ')(' + NAME + ')' + TAIL + '$');
    var DOUBLE_RE = new RegExp('^(' + NAME + ')(' + GIVE + ')(' + NAME + ')(?:了|过来|过去)?(' + PHRASE + ')$');
    var FROM_RE = new RegExp(
      '^(' + NAME + ')从(' + NAME + ')(?:的)?(?:手里|手中|手上|口袋|包|身上)?(?:里|中)?(' + GET + ')' + MODAL + TAIL + '(' + PHRASE + ')$'
    );
    var OF_RE = new RegExp('^(' + NAME + ')(' + GET + ')' + MODAL + '(?:了)?(' + NAME + ')的(' + PHRASE + ')$');
    var GET_RE = new RegExp('^(' + NAME + ')(' + GET + ')' + MODAL + '(?:了|过)?(' + PHRASE + ')$');
    var HOLD_RE = new RegExp('^(' + NAME + ')(' + HOLD + ')' + MODAL + '(?:了)?(' + PHRASE + ')$');
    var AT_RE = new RegExp('^(' + PHRASE + ')(?:此时|这时|现在)?在(' + NAME + ')(?:的)?(?:手里|手中|手上|身上|口袋|包)$');
    var USE_RE = new RegExp('^(' + NAME + ')' + MODAL + '(' + USE + ')' + MODAL + '(?:了|着)?(' + PHRASE + ')$');

    // 句级预过滤：只有否定词实际管到“交接/拿取/持有/使用/在手”时才跳过该子句。
    var NEG_MARK = '没有|没能|未能|不曾|从未|并未|从没|无法|不能|不会|不要|不用|不再|不在|不是|别|没|未|不';
    var NEG_FILLER =
      '(?:再|也|都|还|又|就|才|已经|正|在|立刻|马上|立即|先|曾|曾经|想|要|能|会|肯|敢|愿意|打算|准备|来得及|一直|始终|根本|并|从来)*';
    var NEG_ACTION_RE = new RegExp(
      '(?:' + NEG_MARK + ')' + NEG_FILLER +
        '(?:(?:把|将)[^，,。；;！？!?]{0,10}?|[^，,。；;！？!?]{0,4}?)?(?:' +
        GIVE + '|' + GET + '|' + HOLD + '|' + USE + '|在(?:' + NAME + ')?(?:的)?(?:手里|手中|手上|身上|口袋|包))'
    );
    var NEG_IDIOM_RE =
      /(?:不得不|不禁|不由得|不由自主|不假思索|毫不犹豫|不慌不忙|不情愿|不好意思|不小心|不知不觉|不一会儿|差不多|差点|不仅|不但|不过|不久|不同|不少|不住|不料|不免|未来|没关系|没错|没事)/g;

    var PATTERNS = [
      { re: BA_RE, names: [1, 4] },
      { re: DOUBLE_RE, names: [1, 3] },
      { re: FROM_RE, names: [1, 2] },
      { re: OF_RE, names: [1, 3] },
      { re: GET_RE, names: [1] },
      { re: HOLD_RE, names: [1] },
      { re: AT_RE, names: [2] },
      { re: USE_RE, names: [1] }
    ];

    var FILLER =
      '当时|当天|当晚|夜里|清晨|早上|上午|中午|下午|傍晚|白天|此刻|此时|这里|那里|屋里|门外|门内|窗边|桌边|客厅|卧室|走廊|院子|车里|楼下|楼上|门口|窗台|巷口|街头|路边|一旁|一边|对面|身后|面前|背后|远处|近处|外面|里面|家中|家里|公司|现场|台上|台下|仓库|码头|车站|树下|墙边|桌前|床前';
    var FILLER_RE = new RegExp('^(?:' + FILLER + ')');
    var ADVERB_RE =
      /^(?:于是|然后|接着|随后|忽然|突然|这时|此时|最终|终于|慢慢|缓缓|轻轻|悄悄|连忙|赶忙|赶紧|立刻|马上|立即|径直|直接|亲自|主动|勉强|故意|顺手|顺势|不由|不禁|又|再|便|就|才|也|还|都|只|竟|居然|只好|只能|必须|需要|可以|能够|打算|准备|想要|想|试着|尝试|正在|已经|曾经|后来|分别|一起|独自|同样|而|但|并|所以|因为|当|在|向|对|跟|和|与|被|让|叫|把|将|不|没)/;
    var PARTICLE_RE = /(?:了|过|着|吧|呢|啊|呀|吗|嘛|哦|哈)$/;
    var MODAL_HEAD_RE =
      /^(?:请|别|不要|不用|没有|没|不能|不可|无法|没能|未能|记得|忘了|准备|打算|想要|想|建议|要求|命令|必须|应该|该|可以|能|不会|即将|试着|尝试|拒绝|避免|发现|看见|看到|听说|已经|正在|要|会|先|过)/;
    var QUANT_HEAD_RE =
      /^(?:[一两二三四五六七八九十百千万几](?:[把只支枚件套台部册卷顶副颗粒块片张本条根双对组类尊间座]|份|袋|瓶|盒|包)|一些|一点|几下|若干|[零一二三四五六七八九十百千万几](?:[把只支枚件套台部册卷顶副颗粒块片张本条根双对组类尊间座]|份|袋|瓶|盒|包))/;
    var OWNER_HEAD_RE = /^(?:他的|她的|它的|我的|你的|您的|咱们的?|他们的|她们的|他们的|咱们的)/;
    var DEMO_HEAD_RE = /^(?:那些|这些|那个|这个|那种|这种|那|这|某|该|本|每|各)/;
    var ITEM_TAIL_RE = /(?:之中|里面|里头|手中|手里|身上|下来|起来|过去|过来|走掉|掉|好|完|紧|牢|走|开|上|下|里|中|内|外|边|面|前|后)$/;
    // USE 宾语后常跟目的动作（“钥匙开门”“手电筒照明”），只在动作动词处切分。
    var USE_TAIL_RE = /^(?:开|关|打|点|照|刮|划|刷|洗|擦|扫|拖|撬|砸|敲|射|刺|砍|切|插|投|塞|拧|转|挥|按|摁|推|拉|锁|亮|灭|响|启|发|试|锯|剪|挖|绑|贴|撕|扇|吹|喝|吃|剁|戳|捅|顶|撑|挡)/;
    var PRONOUN_SELF = /^(?:我|自己|本人|咱|俺)$/;
    var PRONOUN_SECOND = /^(?:你|您|对方)$/;
    var PRONOUN_THIRD = /^(?:他|她|它|他们|她们|它们)$/;

    function toHalfWidth(text) {
      return String(text).replace(/[０-９]/g, function (d) {
        return String.fromCharCode(d.charCodeAt(0) - 65248);
      });
    }

    function cnToNumber(raw) {
      var s = toHalfWidth(raw);
      if (/^\d+$/.test(s)) return parseInt(s, 10);
      var digits = { 〇: 0, 零: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
      var units = { 十: 10, 百: 100, 千: 1000, 万: 10000 };
      var total = 0;
      var current = 0;
      var seen = false;
      for (var i = 0; i < s.length; i++) {
        var ch = s.charAt(i);
        if (Object.prototype.hasOwnProperty.call(digits, ch)) {
          current = digits[ch];
          seen = true;
        } else if (Object.prototype.hasOwnProperty.call(units, ch)) {
          total += (current === 0 ? 1 : current) * units[ch];
          current = 0;
          seen = true;
        } else {
          return null;
        }
      }
      return seen ? total + current : null;
    }

    function matchHeading(line) {
      var raw = String(line).trim();
      if (!raw || raw.length > 60) return null;
      var probe = raw.replace(/^[【\[（(]+/, '').replace(/[】\]）)]+$/, '').trim();
      for (var i = 0; i < HEADING_RULES.length; i++) {
        var m = HEADING_RULES[i].re.exec(probe);
        if (!m) continue;
        var tail = probe.slice(m[0].length);
        if (tail && !/^[\s:：#、,，.。—\-/[|（(【]/.test(tail)) continue;
        if (tail.length > 40 || /[。！？!?]/.test(tail)) continue;
        return { raw: raw, number: cnToNumber(m[HEADING_RULES[i].num]) };
      }
      return null;
    }

    function splitSentences(text) {
      var out = [];
      var re = /[^。！？!?；;]+[。！？!?；;]?/g;
      var m;
      while ((m = re.exec(text)) !== null) {
        var s = m[0].trim();
        if (s) out.push(s);
      }
      if (!out.length && text.trim()) out.push(text.trim());
      return out;
    }

    function isNegatedText(text) {
      return NEG_ACTION_RE.test(String(text).replace(NEG_IDIOM_RE, ''));
    }

    function splitClauses(sentence) {
      var question = /[？?]\s*$/.test(sentence);
      var parts = sentence.split(/[，,、]/);
      var out = [];
      for (var i = 0; i < parts.length; i++) {
        var c = parts[i].replace(/^[：:\s—·]+/, '').replace(/[\s·：:。！？!?；;.]+$/, '');
        if (c) out.push({ text: c, at: out.length, question: question, negated: isNegatedText(c) || /准备|打算|想要|计划|假如|如果|要是|可能|也许|希望|应该|必须|即将|尝试|试着|想用|想把/.test(c) });
      }
      if (!out.length) out.push({ text: sentence, at: 0, question: question, negated: isNegatedText(sentence) });
      return out;
    }

    function stripEdges(text) {
      return String(text).replace(/^["“”‘’'\s]+/, '').replace(/["“”‘’'\s]+$/, '').trim();
    }

    function normalizeName(raw) {
      if (raw == null) return null;
      var s = stripEdges(toHalfWidth(raw));
      for (var guard = 0; guard < 12 && s; guard++) {
        var before = s;
        s = s.replace(FILLER_RE, '').replace(ADVERB_RE, '').replace(/^[的了地得、，。：:；;\s]+/, '');
        if (s === before) break;
      }
      if (s.indexOf('的') > 0) {
        var head = s.split('的').pop();
        if (head && /^[一-龥A-Za-z0-9·_]+$/.test(head) && head.length <= 10) s = head;
      }
      s = stripEdges(s.replace(PARTICLE_RE, ''));
      if (!s || s.length > 10 || !/^[一-龥A-Za-z0-9·_]+$/.test(s)) return null;
      if (/^(?:某位|某某|某人|人物|角色|谁|何人|大家|众人|什么|怎么|为什么)$/.test(s)) return null;
      return s;
    }

    function normalizeItem(raw) {
      if (raw == null) return null;
      var s = stripEdges(toHalfWidth(raw));
      for (var guard = 0; guard < 8 && s; guard++) {
        var before = s;
        s = s
          .replace(FILLER_RE, '')
          .replace(ADVERB_RE, '')
          .replace(MODAL_HEAD_RE, '')
          .replace(DEMO_HEAD_RE, '')
          .replace(OWNER_HEAD_RE, '')
          .replace(QUANT_HEAD_RE, '')
          .replace(/^[的了地得、，。：:；;\s]+/, '');
        if (s === before) break;
      }
      for (guard = 0; guard < 6 && s.length > 1; guard++) {
        before = s;
        s = s.replace(ITEM_TAIL_RE, '').replace(/[的了\s]+$/, '');
        if (s === before) break;
      }
      s = stripEdges(s);
      if (!s || s.length > 12 || !/^[一-龥A-Za-z0-9·_]+$/.test(s)) return null;
      if (/^(?:什么|谁|这|那|哪里|东西|一切|所有|话|事|秘密|消息|注意|小心|时候|时间|办法|样子|感觉)$/.test(s)) return null;
      return s;
    }

    function isPronoun(name) {
      return PRONOUN_SELF.test(name) || PRONOUN_SECOND.test(name) || PRONOUN_THIRD.test(name);
    }

    function parseScript(text) {
      var lines = String(text == null ? '' : text).split(/\r\n|\r|\n/);
      var scenes = [];
      var scene = null;
      for (var i = 0; i < lines.length; i++) {
        var trimmed = lines[i].trim();
        if (!trimmed) continue;
        var heading = matchHeading(trimmed);
        if (heading) {
          scene = { index: scenes.length, heading: heading.raw, number: heading.number, startLine: i + 1, sentences: [] };
          scenes.push(scene);
        } else if (!scene) {
          scene = { index: scenes.length, heading: null, number: null, startLine: i + 1, sentences: [] };
          scenes.push(scene);
        }
        var actionText = trimmed.replace(/^[△▲◇◆●•※*\s]+/, '');
        var said = /^([^：:，。！？;]{1,12})[：:](.+)$/.exec(actionText);
        var speaker = said ? normalizeName(said[1]) : null;
        if (speaker && isPronoun(speaker)) speaker = null;
        var parts = splitSentences(trimmed);
        for (var s = 0; s < parts.length; s++) {
          scene.sentences.push({
            text: parts[s],
            line: i + 1,
            sceneIndex: scene.index,
            order: scene.sentences.length,
            speaker: speaker,
            clauses: splitClauses(parts[s].replace(/^[△▲◇◆●•※*\s]+/, '').replace(speaker ? /^[^：:，。！？;]{1,12}[：:]\s*/ : /$^/, ''))
          });
        }
      }
      return scenes;
    }

    function clauseTexts(scenes) {
      var out = [];
      for (var i = 0; i < scenes.length; i++) {
        var list = scenes[i].sentences;
        for (var j = 0; j < list.length; j++) {
          for (var k = 0; k < list[j].clauses.length; k++) out.push({ sceneIndex: i, sentence: list[j], clause: list[j].clauses[k] });
        }
      }
      return out;
    }

    function buildContext(scenes) {
      var all = Object.create(null);
      var perScene = Object.create(null);
      var clauses = clauseTexts(scenes);
      function note(sceneIndex, raw) {
        var name = normalizeName(raw);
        if (!name || isPronoun(name)) return;
        all[name] = true;
        if (!perScene[sceneIndex]) perScene[sceneIndex] = [];
        if (perScene[sceneIndex].indexOf(name) < 0) perScene[sceneIndex].push(name);
      }
      for (var i = 0; i < scenes.length; i++) {
        var list = scenes[i].sentences;
        for (var s = 0; s < list.length; s++) if (list[s].speaker) note(i, list[s].speaker);
      }
      for (var c = 0; c < clauses.length; c++) {
        if (clauses[c].clause.question || clauses[c].clause.negated) continue;
        var text = clauses[c].clause.text.trim();
        for (var p = 0; p < PATTERNS.length; p++) {
          var m = PATTERNS[p].re.exec(text);
          if (!m) continue;
          var idx = PATTERNS[p].names;
          for (var g = 0; g < idx.length; g++) note(clauses[c].sceneIndex, m[idx[g]]);
        }
      }
      return {
        names: all,
        resolve: function (raw, sentence) {
          var name = normalizeName(raw);
          if (!name) return null;
          var peers = (perScene[sentence.sceneIndex] || []).filter(function (n) {
            return n !== name && n !== sentence.speaker;
          });
          if (PRONOUN_SELF.test(name)) return sentence.speaker || null;
          if (PRONOUN_SECOND.test(name)) return peers.length === 1 ? peers[0] : null;
          if (PRONOUN_THIRD.test(name)) return peers.length === 1 ? peers[0] : null;
          return name;
        }
      };
    }

    function extractOwnership(clause, sentence, sceneIndex, ctx) {
      if (clause.question || clause.negated) return [];
      var text = clause.text.trim();
      var out = [];
      var m;

      m = BA_RE.exec(text);
      if (m) {
        var item = normalizeItem(m[2]);
        var to = ctx.resolve(m[4], sentence);
        if (item && to) out.push({ kind: 'handoff', item: item, from: m[1] ? ctx.resolve(m[1], sentence) : null, to: to });
      }
      m = DOUBLE_RE.exec(text);
      if (m) {
        var item2 = normalizeItem(m[4]);
        var to2 = ctx.resolve(m[3], sentence);
        if (item2 && to2) out.push({ kind: 'handoff', item: item2, from: ctx.resolve(m[1], sentence), to: to2 });
      }
      m = FROM_RE.exec(text);
      if (m) {
        var item3 = normalizeItem(m[4]);
        var to3 = ctx.resolve(m[1], sentence);
        if (item3 && to3) out.push({ kind: 'handoff', item: item3, from: ctx.resolve(m[2], sentence), to: to3 });
      }
      m = OF_RE.exec(text);
      if (m) {
        var item4 = normalizeItem(m[4]);
        var to4 = ctx.resolve(m[1], sentence);
        if (item4 && to4) out.push({ kind: 'handoff', item: item4, from: ctx.resolve(m[3], sentence), to: to4 });
      }
      if (!out.length) {
        m = AT_RE.exec(text);
        if (m) {
          var item5 = normalizeItem(m[1]);
          var holder = ctx.resolve(m[2], sentence);
          if (item5 && holder) out.push({ kind: 'possession', item: item5, holder: holder, from: null });
        }
        m = HOLD_RE.exec(text);
        if (!out.length && m) {
          var item6 = normalizeItem(m[3]);
          var holder2 = ctx.resolve(m[1], sentence);
          if (item6 && holder2) out.push({ kind: 'possession', item: item6, holder: holder2, from: null });
        }
        m = GET_RE.exec(text);
        if (!out.length && m) {
          var item7 = normalizeItem(m[3]);
          var holder3 = ctx.resolve(m[1], sentence);
          if (item7 && holder3) out.push({ kind: 'acquire', item: item7, holder: holder3, from: null });
        }
      }
      for (var i = 0; i < out.length; i++) {
        out[i].at = clause.at;
        out[i].sceneIndex = sceneIndex;
        out[i].sentence = sentence;
      }
      return out;
    }

    function matchItem(candidate, vocab) {
      for (var i = 0; i < vocab.length; i++) if (candidate === vocab[i]) return vocab[i];
      return null;
    }

    // 把“钥匙开门”归一化为词表里的“钥匙”：只允许“词表道具 + 动作补语”的切分。
    function resolveUseObject(raw, vocab) {
      var s = normalizeItem(raw);
      if (!s) return null;
      for (var i = 0; i < vocab.length; i++) if (s === vocab[i]) return vocab[i];
      var best = null;
      for (var j = 0; j < vocab.length; j++) {
        var name = vocab[j];
        if (name.length < 2 || s.indexOf(name) !== 0) continue;
        var tail = s.slice(name.length).replace(/^\s+/, '');
        if (!tail || !USE_TAIL_RE.test(tail)) continue;
        if (!best || name.length > best.length) best = name;
      }
      if (best) return best;
      return matchItem(s, vocab); // 第 3 步收紧后此处只剩全等语义
    }

    function extractUse(clause, sentence, sceneIndex, ctx, vocab) {
      if (clause.question || clause.negated) return null;
      var m = USE_RE.exec(clause.text.trim());
      if (!m) return null;
      var user = ctx.resolve(m[1], sentence);
      if (!user) return null;
      var item = resolveUseObject(m[3], vocab);
      if (!item) return null;
      return {
        kind: 'use',
        item: item,
        user: user,
        verb: m[2],
        at: clause.at,
        sceneIndex: sceneIndex,
        sentence: sentence
      };
    }

    function collect(scenes, ctx) {
      var clauses = clauseTexts(scenes);
      var ownership = [];
      var vocab = [];
      for (var i = 0; i < clauses.length; i++) {
        var found = extractOwnership(clauses[i].clause, clauses[i].sentence, clauses[i].sceneIndex, ctx);
        for (var f = 0; f < found.length; f++) {
          ownership.push(found[f]);
          if (vocab.indexOf(found[f].item) < 0) vocab.push(found[f].item);
        }
      }
      var uses = [];
      for (var c = 0; c < clauses.length; c++) {
        var sentence = clauses[c].sentence;
        var clause = clauses[c].clause;
        var use = extractUse(clause, sentence, clauses[c].sceneIndex, ctx, vocab);
        if (!use) continue;
        var covered = ownership.some(function (e) {
          return e.kind === 'handoff' && e.sentence === sentence && e.at === clause.at && e.to === use.user;
        });
        if (!covered) uses.push(use);
      }
      var rank = { handoff: 0, acquire: 1, possession: 2, use: 3 };
      var events = ownership.concat(uses).sort(function (a, b) {
        if (a.sceneIndex !== b.sceneIndex) return a.sceneIndex - b.sceneIndex;
        if (a.sentence.order !== b.sentence.order) return a.sentence.order - b.sentence.order;
        if (a.at !== b.at) return a.at - b.at;
        return rank[a.kind] - rank[b.kind];
      });
      return events;
    }

    function sceneLabel(scenes, index) {
      var scene = scenes[index];
      if (!scene) return '（无场次）';
      if (scene.heading) return scene.heading;
      return '未标注场号（正文第' + (index + 1) + '段，第' + scene.startLine + '行起）';
    }

    function checkContinuity(text) {
      var scenes = parseScript(text);
      if (!scenes.length) return [];
      var ctx = buildContext(scenes);
      var events = collect(scenes, ctx);
      var state = Object.create(null);
      var findings = [];
      var seen = Object.create(null);

      function bucketOf(item) {
        if (!state[item]) state[item] = { holders: [], inferred: null };
        return state[item];
      }
      // 沿正文顺序向后找“使用者拿到该道具”的事件，用于区分场序颠倒与所有权冲突。
      function receiptAfter(index, item, user) {
        for (var i = index + 1; i < events.length; i++) {
          var e = events[i];
          if (e.item !== item) continue;
          if (e.kind === 'handoff' && e.to === user) return e;
          if ((e.kind === 'acquire' || e.kind === 'possession') && e.holder === user) return e;
        }
        return null;
      }
      function report(event, bucket) {
        var key = [event.kind, event.item, event.user, event.sceneIndex, event.sentence.order, event.at].join(':');
        if (seen[key]) return;
        seen[key] = true;
        var receipt = receiptAfter(events.indexOf(event), event.item, event.user);
        var heading = sceneLabel(scenes, event.sceneIndex);
        var holder = bucket.holders.length
          ? bucket.holders.join('、')
          : receipt && receipt.kind === 'handoff'
            ? receipt.from
            : bucket.inferred;
        var finding = {
          type: receipt ? 'premature-use' : 'possession-conflict',
          item: event.item,
          user: event.user,
          holder: holder || null,
          sceneHeading: heading,
          sceneIndex: event.sceneIndex,
          sceneNumber: scenes[event.sceneIndex].number,
          line: event.sentence.line,
          sentence: event.sentence.text,
          reason: receipt
            ? event.user + '尚未收到' + event.item
            : event.item + '此时在' + (holder || '他人') + '手中，' + event.user + '无法使用',
          requiredSceneHeading: receipt ? sceneLabel(scenes, receipt.sceneIndex) : null,
          requiredSceneIndex: receipt ? receipt.sceneIndex : null,
          requiredLine: receipt ? receipt.sentence.line : null,
          requiredSentence: receipt ? receipt.sentence.text : null
        };
        finding.message = receipt
          ? heading + '「' + event.sentence.text + '」：' + event.user + '尚未收到' + event.item + '，' + event.item +
            '直到' + finding.requiredSceneHeading + '「' + finding.requiredSentence + '」才到' + event.user + '手中，场序颠倒'
          : heading + '「' + event.sentence.text + '」：' + event.item + '此时在' + holder + '手中，' + event.user +
            '尚未取得' + event.item;
        findings.push(finding);
      }

      for (var i = 0; i < events.length; i++) {
        var event = events[i];
        var bucket = bucketOf(event.item);
        if (event.kind === 'handoff') {
          if (!bucket.holders.length && event.from) {
            bucket.holders = [event.from];
            bucket.inferred = event.from;
          }
          bucket.holders = [event.to];
          continue;
        }
        if (event.kind === 'acquire' || event.kind === 'possession') {
          bucket.holders = [event.holder];
          continue;
        }
        if (bucket.holders.indexOf(event.user) >= 0) continue;
        if (!bucket.holders.length && !receiptAfter(i, event.item, event.user)) continue;
        report(event, bucket);
      }
      return findings;
    }

    function analyzeContinuity(text) {
      if (typeof text !== 'string' || text.length > 60000) throw new Error('REVIEW_INPUT_LIMIT');
      var scenes = parseScript(text);
      var events = collect(scenes, buildContext(scenes));
      return { findings: checkContinuity(text), sceneCount: scenes.length, eventCount: events.length,
        itemCount: new Set(events.map(function (event) { return event.item; })).size };
    }
    return { analyzeContinuity: analyzeContinuity, checkContinuity: checkContinuity, default: checkContinuity, version: VERSION, ruleset: RULESET };
  }
);
