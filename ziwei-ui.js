/* Goldy AI Destiny — Zi Wei Dou Shu Chart & Knowledge UI (ziwei-ui.js)
 * Version: 20261223-1039
 * Integrates iztro chart data with window.GoldyZiweiKnowledge.
 */
(() => {
  'use strict';

  const BRANCH_GRID = {
    '巳': [1, 1], '午': [1, 2], '未': [1, 3], '申': [1, 4],
    '辰': [2, 1], '酉': [2, 4],
    '卯': [3, 1], '戌': [3, 4],
    '寅': [4, 1], '丑': [4, 2], '子': [4, 3], '亥': [4, 4]
  };
  const MUT_ORDER = ['禄', '权', '科', '忌'];

  const state = {
    zTab: 'sanhe',        // sanhe | feixing | sihua | classics
    kbCat: 'major',       // major | minor | palace | mutagen | bright | cs12
    showPalaceList: false,
    activeDaIdx: null
  };

  function esc(v) {
    return String(v ?? '—').replace(/[&<>"']/g, x => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[x]));
  }

  function kb() {
    return window.GoldyZiweiKnowledge || {
      majorStars: {}, minorStars: {}, palaces: {}, palaceOrder: [],
      mutagens: {}, stemMutagens: {}, brightness: {}, changsheng12: {}, modes: {},
      normalizePalaceName: n => String(n || '').replace(/宫$/, ''),
      getPalaceInfo: () => ({ short: '宫', sanfang: [], opp: '', core: '', focus: [], bodyNote: '' })
    };
  }

  function findStarPalaceIndex(palaces, starName) {
    for (let i = 0; i < palaces.length; i++) {
      const p = palaces[i];
      const all = [...(p.majorStars || []), ...(p.minorStars || [])];
      if (all.some(s => s.name === starName)) return i;
    }
    return -1;
  }

  function computeFlying(palaces) {
    const K = kb();
    return palaces.map((p, idx) => {
      const list = K.stemMutagens[p.heavenlyStem] || [];
      const flights = [];
      const selfMuts = [];
      list.forEach((starName, mi) => {
        const mut = MUT_ORDER[mi];
        const targetIdx = findStarPalaceIndex(palaces, starName);
        if (targetIdx === idx) selfMuts.push({ mut, starName });
        if (targetIdx >= 0) flights.push({ mut, starName, targetIdx, targetName: palaces[targetIdx].name });
      });
      return { flights, selfMuts };
    });
  }

  function sanfangIndices(palaces, selectedIdx) {
    if (selectedIdx < 0 || selectedIdx >= palaces.length) return [];
    const K = kb();
    const selNorm = K.normalizePalaceName(palaces[selectedIdx].name);
    const info = K.getPalaceInfo(selNorm);
    const names = [selNorm, ...(info.sanfang || [])];
    const result = [];
    palaces.forEach((p, i) => {
      if (names.includes(K.normalizePalaceName(p.name))) result.push(i);
    });
    return result;
  }

  function buildSanfangSvg(palaces, selectedIdx) {
    if (selectedIdx < 0 || !palaces[selectedIdx]) return '';
    const cellCenter = p => {
      const rc = BRANCH_GRID[p.earthlyBranch];
      if (!rc) return null;
      const [r, c] = rc;
      return [(c - 0.5) * 25, (r - 0.5) * 25];
    };
    const origin = cellCenter(palaces[selectedIdx]);
    if (!origin) return '';
    const idxs = sanfangIndices(palaces, selectedIdx).filter(i => i !== selectedIdx);
    const lines = idxs.map(i => {
      const pt = cellCenter(palaces[i]);
      if (!pt) return '';
      return `<line x1="${origin[0]}" y1="${origin[1]}" x2="${pt[0]}" y2="${pt[1]}" stroke="#dc2626" stroke-width="0.6" stroke-opacity="0.72" />`;
    }).join('');
    return `<svg class="zw-lines-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>`;
  }

  function renderPalaceStars(arr, cls) {
    return (arr || []).map(s => {
      const br = s.brightness ? `<i class="zw-bright">${esc(s.brightness)}</i>` : '';
      const mu = s.mutagen ? `<i class="zw-mut zw-mut-${esc(s.mutagen)}">${esc(s.mutagen)}</i>` : '';
      return `<span class="${cls}">${esc(s.name)}${br}${mu}</span>`;
    }).join('');
  }

  function renderKnowledgeDetail(palace, flyingInfo, allPalaces) {
    const K = kb();
    const norm = K.normalizePalaceName(palace.name);
    const pInfo = K.getPalaceInfo(norm);
    const majors = palace.majorStars || [];
    const minors = palace.minorStars || [];

    const majorHtml = majors.length
      ? majors.map(s => {
          const info = K.majorStars[s.name];
          const pNote = info?.palaces?.[norm] || '';
          const bNote = s.brightness && K.brightness[s.brightness] ? `（${s.brightness}：${K.brightness[s.brightness]}）` : '';
          const mNote = s.mutagen && K.mutagens[s.mutagen] ? `<br><strong style="color:${K.mutagens[s.mutagen].color}">生年化${s.mutagen}</strong>：${esc(K.mutagens[s.mutagen].core)}` : '';
          return `<div class="zw-kb-item">
            <strong>${esc(s.name)}</strong>${s.brightness ? ` · ${esc(s.brightness)}` : ''}${s.mutagen ? ` · 化${esc(s.mutagen)}` : ''}
            ${info ? `<span class="zw-tag" style="margin-left:4px">${esc(info.element)} · ${esc(info.group)}</span>` : ''}
            <p>${esc(info ? info.summary : '暂无主星词条')}${esc(bNote)}</p>
            ${pNote ? `<p><strong>入${esc(norm)}倾向：</strong>${esc(pNote)}</p>` : ''}
            ${mNote ? `<p>${mNote}</p>` : ''}
          </div>`;
        }).join('')
      : `<div class="zw-kb-item"><p><strong>空宫（无十四主星）</strong>：传统上借对宫（${esc(pInfo.opp || '对宫')}）主星同参，自身受辅星、四化及三方四正影响更明显。</p></div>`;

    const minorHtml = minors.length
      ? minors.map(s => {
          const info = K.minorStars[s.name];
          return `<div class="zw-kb-item"><strong>${esc(s.name)}</strong>${info ? ` <span class="zw-tag">${esc(info.type)}</span><p>${esc(info.summary)}</p>` : ''}</div>`;
        }).join('')
      : '';

    const flyHtml = flyingInfo?.flights?.length
      ? `<div class="zw-kb-item"><strong>宫干飞化（${esc(palace.heavenlyStem)}干）</strong><div class="zw-tags">${flyingInfo.flights.map(f => `<span class="zw-tag" style="background:${K.mutagens[f.mut]?.bg || '#f3f0fc'};color:${K.mutagens[f.mut]?.color || '#5b21b6'}">${esc(f.starName)}化${esc(f.mut)} → ${esc(f.targetName)}${f.targetName === palace.name ? '（自化）' : ''}</span>`).join('')}</div></div>`
      : '';

    const csNote = palace.changsheng12 && K.changsheng12[palace.changsheng12]
      ? `<p><strong>长生十二神（${esc(palace.changsheng12)}）：</strong>${esc(K.changsheng12[palace.changsheng12])}</p>` : '';

    return `<div class="zw-card">
      <h3>${esc(palace.name)} · ${esc(palace.heavenlyStem)}${esc(palace.earthlyBranch)}${palace.isBodyPalace ? '（身宫）' : ''}</h3>
      <p>${esc(pInfo.core)}</p>
      <div class="zw-tags">${(pInfo.focus || []).map(x => `<span class="zw-tag">${esc(x)}</span>`).join('')}${pInfo.sanfang?.length ? `<span class="zw-tag">三方四正：${esc(pInfo.sanfang.join(' / '))}</span>` : ''}</div>
      ${palace.isBodyPalace && pInfo.bodyNote ? `<p><strong>身宫提示：</strong>${esc(pInfo.bodyNote)}</p>` : ''}
      ${csNote}
      ${majorHtml}
      ${minorHtml}
      ${flyHtml}
      <p class="zw-note">说明：以上为紫微斗数传统象义与结构参考，供文化学习研究，不构成确定性吉凶预测。</p>
    </div>`;
  }

  function renderPalaceListView(palaces, flying, selectedIdx) {
    const K = kb();
    const ordered = K.palaceOrder.map(target => {
      const idx = palaces.findIndex(p => K.normalizePalaceName(p.name) === target);
      return idx >= 0 ? { idx, p: palaces[idx] } : null;
    }).filter(Boolean);

    const rows = ordered.map(({ idx, p }) => {
      const norm = K.normalizePalaceName(p.name);
      const info = K.getPalaceInfo(norm);
      const majors = (p.majorStars || []).map(s => s.name + (s.mutagen ? `化${s.mutagen}` : '')).join(' · ') || '空宫';
      return `<button type="button" class="zw-palace-row ${String(idx) === String(selectedIdx) ? 'is-active' : ''}" data-act="palace:${idx}">
        <span class="zw-palace-icon">${esc(info.short)}</span>
        <span class="zw-palace-info">
          <strong>先天${esc(p.name)}（${esc(p.heavenlyStem)}${esc(p.earthlyBranch)}）</strong>
          <span>${esc(majors)}</span>
        </span>
      </button>`;
    }).join('');

    const selPalace = selectedIdx !== '' && palaces[Number(selectedIdx)] ? palaces[Number(selectedIdx)] : palaces[ordered[0]?.idx || 0];
    const selFly = selectedIdx !== '' ? flying[Number(selectedIdx)] : flying[ordered[0]?.idx || 0];
    return `<div class="zw-palace-list">${rows}</div>${selPalace ? renderKnowledgeDetail(selPalace, selFly, palaces) : ''}`;
  }

  function renderSihuaView(a, palaces, flying, selectedIdx) {
    const K = kb();
    const yearStem = String(a.chineseDate || '').trim()[0] || '';
    const natalList = K.stemMutagens[yearStem] || [];
    const natalCards = natalList.map((starName, mi) => {
      const mut = MUT_ORDER[mi];
      const info = K.mutagens[mut];
      const idx = findStarPalaceIndex(palaces, starName);
      const pName = idx >= 0 ? palaces[idx].name : '—';
      return `<div class="zw-kb-item">
        <span class="zw-mut zw-mut-${mut}" style="font-size:11px;padding:1px 6px">化${mut}</span>
        <strong style="margin-left:6px">${esc(starName)}</strong> → 落 <strong>${esc(pName)}</strong>
        <p>${esc(info?.core || '')}</p>
        <p class="zw-note">${esc(info?.caution || '')}</p>
      </div>`;
    }).join('');

    const tableRows = Object.entries(K.stemMutagens).map(([st, arr]) =>
      `<tr${st === yearStem ? ' style="background:#f5f0ff;font-weight:700"' : ''}><th>${st}${st === yearStem ? '（生年）' : ''}</th><td>${arr[0]}</td><td>${arr[1]}</td><td>${arr[2]}</td><td>${arr[3]}</td></tr>`
    ).join('');

    const selIdx = selectedIdx !== '' ? Number(selectedIdx) : 0;
    const selP = palaces[selIdx];
    const selFly = flying[selIdx];
    return `<div class="zw-card">
      <h3>生年四化总览（${esc(yearStem || '年干')}干）</h3>
      ${natalCards || '<p class="zw-note">未能识别生年天干，请检查排盘结果。</p>'}
    </div>
    ${selP && selFly ? `<div class="zw-card">
      <h3>当前宫位飞化：${esc(selP.name)}（${esc(selP.heavenlyStem)}${esc(selP.earthlyBranch)}）</h3>
      <div class="zw-tags">${selFly.flights.map(f => `<span class="zw-tag" style="background:${K.mutagens[f.mut].bg};color:${K.mutagens[f.mut].color}">${esc(f.starName)}化${esc(f.mut)} → ${esc(f.targetName)}${f.targetName === selP.name ? '（自化）' : ''}</span>`).join('')}</div>
      <p class="zw-note">点击三合盘或飞星盘中的任意宫位，可切换查看该宫宫干飞化路径。</p>
    </div>` : ''}
    <div class="zw-card">
      <h3>十天干四化对照表</h3>
      <div class="scroll"><table class="zw-table"><thead><tr><th>天干</th><th>化禄</th><th>化权</th><th>化科</th><th>化忌</th></tr></thead><tbody>${tableRows}</tbody></table></div>
    </div>`;
  }

  function renderClassicsView() {
    const K = kb();
    const cats = [
      ['major', '十四主星'],
      ['minor', '辅佐煞星'],
      ['palace', '十二宫'],
      ['mutagen', '四化释义'],
      ['bright', '庙旺利陷'],
      ['cs12', '长生十二神']
    ];
    const catTabs = `<div class="zw-subtabs">${cats.map(([id, label]) => `<button type="button" data-act="z-kb:${id}" aria-selected="${state.kbCat === id}">${label}</button>`).join('')}</div>`;
    let body = '';
    if (state.kbCat === 'major') {
      body = Object.entries(K.majorStars).map(([name, info]) =>
        `<div class="zw-kb-item"><strong>${esc(name)}</strong> <span class="zw-tag">${esc(info.element)} · ${esc(info.group)}</span> <span class="zw-note">${esc(info.role)}</span><p>${esc(info.summary)}</p><div class="zw-tags">${info.keywords.map(k => `<span class="zw-tag">${esc(k)}</span>`).join('')}</div><p class="zw-note">${esc(info.brightNote)}</p></div>`
      ).join('');
    } else if (state.kbCat === 'minor') {
      body = Object.entries(K.minorStars).map(([name, info]) =>
        `<div class="zw-kb-item"><strong>${esc(name)}</strong> <span class="zw-tag">${esc(info.type)} · ${esc(info.element)}</span><p>${esc(info.summary)}</p></div>`
      ).join('');
    } else if (state.kbCat === 'palace') {
      body = K.palaceOrder.map(name => {
        const info = K.palaces[name];
        return `<div class="zw-kb-item"><strong>${esc(name)}宫</strong> <span class="zw-tag">三方四正：${esc(info.sanfang.join(' / '))}</span><p>${esc(info.core)}</p><p class="zw-note">${esc(info.bodyNote)}</p></div>`;
      }).join('');
    } else if (state.kbCat === 'mutagen') {
      body = Object.entries(K.mutagens).map(([k, info]) =>
        `<div class="zw-kb-item"><span class="zw-mut zw-mut-${k}" style="font-size:11px;padding:1px 6px">${esc(info.title)}</span><p>${esc(info.core)}</p><p class="zw-note">留意：${esc(info.caution)}</p></div>`
      ).join('') + `<div class="zw-kb-item"><strong>来因宫与自化</strong><p>生年天干相同的宫位称为「来因宫」，传统飞星派用以观察生年四化的起因与侧重；若某宫宫干飞出的四化落回本宫，称为「自化」，象征该宫能量的自我释放或变化。</p></div>`;
    } else if (state.kbCat === 'bright') {
      body = Object.entries(K.brightness).map(([k, v]) => `<div class="zw-kb-item"><strong>${esc(k)}</strong>：${esc(v)}</div>`).join('');
    } else {
      body = Object.entries(K.changsheng12).map(([k, v]) => `<div class="zw-kb-item"><strong>${esc(k)}</strong>：${esc(v)}</div>`).join('');
    }
    return `${catTabs}<div class="zw-card"><h3>紫微斗数知识库</h3>${body}</div>`;
  }

  function renderChartGrid(a, p, palaces, scope, flying, selectedIdx, mode, decadalIndex) {
    const yearStem = String(a.chineseDate || '').trim()[0] || '';
    const selIdxNum = selectedIdx !== '' ? Number(selectedIdx) : -1;
    const sfSet = new Set(mode === 'sanhe' ? sanfangIndices(palaces, selIdxNum) : []);
    const baziParts = String(a.chineseDate || '').trim().split(/\s+/);

    const cells = palaces.map((v, i) => {
      const rc = BRANCH_GRID[v.earthlyBranch];
      if (!rc) return '';
      const [r, col] = rc;
      const isLaiyin = Boolean(yearStem && v.heavenlyStem === yearStem);
      const selfMuts = flying[i]?.selfMuts || [];
      const selfTags = mode === 'feixing'
        ? selfMuts.map(sm => `<span class="zw-flag zw-flag-self">自化${esc(sm.mut)}</span>`).join('')
        : '';
      const laiyinTag = (mode === 'feixing' && isLaiyin) ? '<span class="zw-flag zw-flag-laiyin">来因</span>' : '';
      const pTitle = scope?.palaceNames?.[i] || v.name;
      const rangeStr = v.decadal?.range ? v.decadal.range.join('–') : '';
      const meta = mode === 'feixing'
        ? `${esc(rangeStr)}`
        : `${esc(v.changsheng12 || '')} ${esc(v.boshi12 || '')}`;
      return `<button type="button" class="zw-palace ${v.isBodyPalace ? 'is-body' : ''} ${sfSet.has(i) ? 'is-sanfang' : ''} ${selIdxNum === i ? 'is-selected' : ''}" style="grid-row:${r};grid-column:${col}" data-act="palace:${i}">
        <div>
          <div class="zw-stars">${renderPalaceStars(v.majorStars, 'zw-star-major')}${mode === 'feixing' ? '' : renderPalaceStars(v.minorStars, 'zw-star-minor')}${mode === 'feixing' ? '' : renderPalaceStars(v.adjectiveStars, 'zw-star-adj')}${renderPalaceStars(scope?.stars?.[i], 'zw-star-minor')}</div>
          ${(laiyinTag || selfTags) ? `<div class="zw-flags">${laiyinTag}${selfTags}</div>` : ''}
        </div>
        <div>
          <div class="zw-p-meta">${meta}</div>
          <div class="zw-p-foot">
            <span class="zw-p-name ${v.isBodyPalace ? 'is-body-tag' : ''}">${esc(pTitle)}${v.isBodyPalace ? '·身' : ''}</span>
            <span class="zw-p-gz">${esc(v.heavenlyStem)}${esc(v.earthlyBranch)}</span>
          </div>
        </div>
      </button>`;
    }).join('');

    const center = `<div class="zw-center">
      <strong>${esc(p.name)}</strong>
      <div>${esc(a.gender)} · ${esc(a.fiveElementsClass)}</div>
      <div>${esc(a.solarDate)}</div>
      <div>${esc(a.lunarDate)}</div>
      <div>命主:${esc(a.soul)} 身主:${esc(a.body)}</div>
      ${baziParts.length === 4 ? `<div class="zw-bazi-mini">${baziParts.map(gz => `<span>${esc(gz)}</span>`).join('')}</div>` : ''}
      ${scope ? `<div style="margin-top:3px;color:#6d28d9;font-weight:700">${esc(scope.heavenlyStem)}${esc(scope.earthlyBranch)} · ${esc((scope.mutagen || []).join(' '))}</div>` : ''}
    </div>`;

    const svg = mode === 'sanhe' ? buildSanfangSvg(palaces, selIdxNum) : '';
    const daxianBar = mode === 'feixing'
      ? `<div class="zw-daxian-bar">${palaces.map((v, i) => v.decadal?.range ? `<button type="button" data-act="z-da:${i}" aria-selected="${decadalIndex === i}">${esc(v.decadal.range.join('–'))}<br>${esc(v.heavenlyStem)}${esc(v.earthlyBranch)}</button>` : '').join('')}</div>`
      : '';
    const legend = mode === 'feixing'
      ? `<div class="zw-legend"><span><i style="background:#15803d"></i>禄</span><span><i style="background:#7e22ce"></i>权</span><span><i style="background:#1d4ed8"></i>科</span><span><i style="background:#b91c1c"></i>忌</span><span><span class="zw-flag zw-flag-laiyin">来因</span>生年干同宫</span></div>`
      : `<div class="zw-legend"><span><i style="background:#db2777"></i>身宫</span><span><i style="background:#0d9488"></i>先天</span><span><i style="background:#dc2626"></i>三方四正</span></div>`;

    return `<div class="zw-chart-shell"><div class="zw-grid">${cells}${center}${svg}</div></div>${legend}${daxianBar}`;
  }

  function decadalDate(c,p,index,transitHour){
    const a=c.e.astro.bySolar(c.solar.toYmd(),Math.floor((c.hour+1)/2),p.gender,true,'zh-CN');
    const range=a.palaces[Number(index)]?.decadal?.range;if(!range)return null;
    const birth=c.solar.getYear();
    for(let year=birth+range[0]-2;year<=birth+range[1]+1;year++){if(year<birth)continue;const date=String(year)+'-07-01';try{if(a.horoscope(date,Math.floor((Number(transitHour)+1)/2)).decadal.index===Number(index))return date;}catch{}}
    return null;
  }

  function handleAction(k, v) {
    if (k === 'z-tab') { state.zTab = v; state.showPalaceList = false; return true; }
    if (k === 'z-kb') { state.kbCat = v; return true; }
    if (k === 'z-plist') { state.showPalaceList = v === '1'; return true; }
    if (k === 'z-da') { state.activeDaIdx = Number(v); return true; }
    return false;
  }

  function render(c, p, ctx) {
    const { zMode, selectedPalace, transit, transitHour, lang } = ctx;
    const a = c.e.astro.bySolar(c.solar.toYmd(), Math.floor((c.hour + 1) / 2), p.gender, true, lang === 'zh' ? 'zh-CN' : 'en-US');
    const palaces = a.palaces || [];
    const flying = computeFlying(palaces);
    const mingIdx = palaces.findIndex(v => kb().normalizePalaceName(v.name) === '命宫');
    const selIdx = selectedPalace !== '' && palaces[Number(selectedPalace)] ? Number(selectedPalace) : (mingIdx >= 0 ? mingIdx : 0);

    const topTabs = `<div class="zw-mode-tabs">
      ${[['sanhe', '三合'], ['feixing', '飞星'], ['sihua', '四化'], ['classics', '典籍']].map(([id, label]) =>
        `<button type="button" data-act="z-tab:${id}" aria-selected="${state.zTab === id}">${label}</button>`
      ).join('')}
    </div>`;

    if (state.zTab === 'classics') {
      return `<div class="panel zw-wrap">${topTabs}${renderClassicsView()}</div>`;
    }

    if (state.zTab === 'sihua') {
      return `<div class="panel zw-wrap">${topTabs}${renderSihuaView(a, palaces, flying, selIdx)}</div>`;
    }

    const scopes = [
      ['natal', '天', '先天命盘', `${p.name} · ${a.fiveElementsClass}`],
      ['decadal', '运', '大运命盘', '点击查看当前大限宫位分布'],
      ['yearly', '年', '流年命盘', `推运日期 ${transit}`],
      ['monthly', '月', '流月命盘', '按当前推运日期切换'],
      ['daily', '日', '流日命盘', '按当前推运日期切换'],
      ['hourly', '时', '流时命盘', `${String(transitHour).padStart(2, '0')}:00 时盘`]
    ];

    if (zMode === 'menu') {
      const cards = scopes.map(([k, badge, title, sub]) =>
        `<button type="button" class="zw-scope-card" data-act="z:${k}">
          <span class="zw-scope-badge">${badge}</span>
          <span class="zw-scope-body">
            <div class="zw-scope-title">${esc(title)}</div>
            <div class="zw-scope-sub">${esc(sub)}</div>
          </span>
          <span class="zw-scope-arrow">›</span>
        </button>`
      ).join('');
      return `<div class="panel zw-wrap">${topTabs}<div class="zw-scope-list">${cards}</div><p class="zw-note">传统命理不具备科学预测能力。</p></div>`;
    }

    const h = a.horoscope(transit, Math.floor((Number(transitHour) + 1) / 2));
    const scope = zMode === 'natal' ? null : h[zMode];
    const scopeName = scopes.find(s => s[0] === zMode)?.[2] || '先天命盘';

    const header = `<div class="actions" style="justify-content:space-between;flex-wrap:wrap;gap:6px">
      <div style="display:flex;align-items:center;gap:8px">
        <button type="button" data-act="z:menu">‹ 命盘目录</button>
        <strong>${esc(scopeName)}</strong>
      </div>
      <div style="display:flex;gap:4px">
        <button type="button" data-act="z-plist:0" aria-selected="${!state.showPalaceList}">命盘图</button>
        <button type="button" data-act="z-plist:1" aria-selected="${state.showPalaceList}">十二宫详解</button>
      </div>
    </div>`;

    const transitPicker = zMode !== 'natal'
      ? `<div class="formgrid"><label>推运日期<input id="transit" type="date" value="${esc(transit)}"></label><label>推运时刻<select id="transit-hour">${Array.from({ length: 24 }, (_, i) => `<option value="${i}" ${Number(transitHour) === i ? 'selected' : ''}>${String(i).padStart(2, '0')}:00</option>`).join('')}</select></label></div>`
      : '';

    const mainContent = state.showPalaceList
      ? renderPalaceListView(palaces, flying, selIdx)
      : `${renderChartGrid(a, p, palaces, scope, flying, selIdx, state.zTab,h.decadal?.index)}${palaces[selIdx] ? renderKnowledgeDetail(palaces[selIdx], flying[selIdx], palaces) : ''}`;

    return `<div class="panel zw-wrap">${topTabs}${header}${transitPicker}${mainContent}</div>`;
  }

  window.GoldyZiweiUI = {
    version: '20261223-1039',
    handleAction,
    decadalDate,
    reset(){state.zTab='sanhe';state.kbCat='major';state.showPalaceList=false;state.activeDaIdx=null;},
    render
  };
})();
