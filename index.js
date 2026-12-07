// 💌 스테이터스 레터 — 채팅 입력창 바로 위에 한 줄짜리 상태 바를 띄우는 SillyTavern 확장
import { pickKaomoji } from './kaomoji.js';
const MODULE = 'statusline';
const NAME = '💌 스테이터스 레터';
const PROMPT_KEY = 'statusline_rules';

const DEFAULT_RULES = `[상태 기록 규칙]
응답 본문이 끝나면 맨 끝에 아래 형식의 상태 블록을 반드시 붙인다.
- 항목 이름과 순서를 바꾸지 않는다. 코드블록·굵게 같은 마크다운을 쓰지 않는다.
- 모든 항목은 짧게 쓴다. 숫자 항목을 뺀 나머지는 각각 15자 안팎.
- {{user}}를 '당신', '너'라고 부르지 않고 이름({{user}})으로 쓴다.
- 장면에 등장한 인물마다 <char> 블록을 하나씩(중요한 순서로 최대 6명) 쓴다. {{user}}는 쓰지 않는다.
- 그룹 채팅에서도 자기 캐릭터만이 아니라 장면에 있는 모든 인물을 적는다. 장면을 떠난 인물은 뺀다.
- 감정: 지금 감정을 낱말 1~2개로 (예: 설렘, 당황, 경계, 졸림).
- 속마음: 그 인물이 말하지 않는 진짜 생각, 1인칭 한 문장.
- 호감도(그 인물이 {{user}}에게 느끼는 호감)·HP는 0~100. 직전 상태에서 이어서 1~5씩 움직인다.
- 업보·선행은 {{user}}의 수치(0~100). 악행이면 업보, 선행이면 선행이 무게에 따라 1~15 오른다.
- 업보가 100에 닿으면 악행이 되돌아오는 큰 사건을, 선행이 100에 닿으면 보답받는 큰 사건을 그 응답에서 일으키고 해당 수치를 0으로 되돌린다.
- 요약: 지금까지의 흐름을 1문장으로.

<status>
시간: 
장소: 
날씨: 
<char>
이름: 
감정: 
외형: 
복장: 
자세: 
호감도: 
속마음: 
HP: 
능력치: 
소지품: 
</char>
업보: 
선행: 
요약: 
</status>`;

const defaults = { enabled: true, injectRules: true, rules: DEFAULT_RULES, place: 'input', open: false, faces: false };

const ctx = () => SillyTavern.getContext();
const S = () => ctx().extensionSettings[MODULE];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (n) => Math.max(0, Math.min(100, Number.isFinite(n) ? n : 0));

function field(src, key) {
    const m = src.match(new RegExp(`^[ \\t]*${key}[ \\t]*[:：][ \\t]*(.*)$`, 'm'));
    return m ? m[1].trim() : '';
}
const num = (src, key) => { const v = parseInt(field(src, key), 10); return Number.isNaN(v) ? null : clamp(v); };

function parse(text) {
    const m = String(text || '').match(/<status>([\s\S]*?)<\/status>/i);
    if (!m) return null;
    const body = m[1];
    const chars = [...body.matchAll(/<char>([\s\S]*?)<\/char>/gi)].map(([, c]) => ({
        name: field(c, '이름'), face: field(c, '표정'), mood: field(c, '감정'), look: field(c, '외형'), outfit: field(c, '복장'),
        pose: field(c, '자세'), love: num(c, '호감도'), thought: field(c, '속마음'), hp: num(c, 'HP'),
        stats: field(c, '능력치'), items: field(c, '소지품'),
    })).filter((c) => c.name);
    const rest = body.replace(/<char>[\s\S]*?<\/char>/gi, '');
    return {
        time: field(rest, '시간'), place: field(rest, '장소'), weather: field(rest, '날씨'),
        karma: num(rest, '업보'), virtue: num(rest, '선행'), summary: field(rest, '요약'), chars,
    };
}

// 최근 상태 2개(지금, 바로 전)와, 지금 상태가 가장 최근 답에서 온 것인지
function recentStates() {
    const chat = ctx().chat || [];
    const found = [];
    let lastAi = -1;
    for (let i = chat.length - 1; i >= 0 && found.length < 2; i--) {
        if (chat[i].is_user || chat[i].is_system) continue;
        if (lastAi < 0) lastAi = i;
        const st = parse(chat[i].mes);
        if (st) found.push(Object.assign(st, { idx: i, seed: `${i}:${chat[i].swipe_id ?? 0}` }));
    }
    const [cur, prev] = found;
    if (cur) cur.stale = cur.idx !== lastAi;
    return { cur, prev };
}

// ---------- 화면 ----------
// 바로 전 상태보다 오르거나 내린 만큼 작게 표시
function delta(now, before, invert = false) {
    if (now == null || before == null || now === before) return '';
    const d = now - before;
    const good = invert ? d < 0 : d > 0;
    return `<span class="stl-d ${good ? 'stl-up' : 'stl-down'}">${d > 0 ? '▲' : '▼'}${Math.abs(d)}</span>`;
}
// 카오모지는 얼굴 버튼을 켰을 때만 보임
const faceOf = (c, st) => (S().faces ? `<span class="stl-face">${esc(c.face || pickKaomoji(c.mood, `${c.name}|${st.seed}`))}</span>` : '');
const faceToggle = () => `<span class="stl-face-toggle${S().faces ? ' on' : ''}" role="button" tabindex="0" aria-pressed="${!!S().faces}" title="카오모지 ${S().faces ? '숨기기' : '보기'}">(・ω・)</span>`;
const prevChar = (prev, name) => prev?.chars.find((c) => c.name === name);

// 업보·선행이 90을 넘으면 저울 옆에 얼굴이 떠서 곧 사건이 터진다는 걸 알려줌
function fateFace(k, v) {
    if (!S().faces) return '';
    if (k >= 90 && v >= 90) return '<span class="stl-fate-face" title="둘 다 곧 터져요">(⊙_⊙;)</span>';
    if (k >= 90) return '<span class="stl-fate-face stl-k" title="업보가 곧 차요">(((;°Д°)))</span>';
    if (v >= 90) return '<span class="stl-fate-face stl-v" title="선행이 곧 차요">✧(≖ ◡ ≖✿)</span>';
    return '';
}

function scale(st, prev) {
    const k = st.karma ?? 0, v = st.virtue ?? 0;
    const hot = k >= 90 || v >= 90 ? ' stl-hot' : '';
    return `<span class="stl-scale${hot}" title="업보 ${k} / 선행 ${v} — 100이 되면 사건이 일어나요 (｀・ω・´)">
        <span class="stl-k"><span class="stl-lbl">업보 </span>${k}${delta(k, prev?.karma, true)}</span>
        <span class="stl-beam"><i class="stl-beam-k" style="width:${k / 2}%"></i><i class="stl-beam-v" style="width:${v / 2}%"></i></span>
        <span class="stl-v">${delta(v, prev?.virtue)}${v}<span class="stl-lbl"> 선행</span></span>${fateFace(k, v)}</span>`;
}

function barHTML(st, prev) {
    const scene = [[st.time, ''], [st.place, 'stl-wide'], [st.weather, 'stl-wide']].filter(([t]) => t)
        .map(([t, cls], i) => `${i ? `<span class="stl-sep ${cls}"></span>` : ''}<span class="${cls}">${esc(t)}</span>`).join('');
    const shown = st.chars.slice(0, 3), more = st.chars.length - shown.length;
    const people = shown.map((c) => `<span class="stl-who" data-name="${esc(c.name)}"><b>${esc(c.name)}</b>${faceOf(c, st)}${c.love != null ? `<span class="stl-love">♥${c.love}</span>${delta(c.love, prevChar(prev, c.name)?.love)}` : ''}</span>`).join('')
        + (more > 0 ? `<span class="stl-more" title="눌러서 모두 보기">+${more}</span>` : '');
    return `<span class="stl-scene">${scene}</span>${people ? `<span class="stl-people">${people}</span>` : ''}${scale(st, prev)}${faceToggle()}
        <span class="stl-caret" aria-hidden="true">▴</span>`;
}

function panelHTML(st, prev) {
    const card = (c) => {
        const p = prevChar(prev, c.name);
        return `<div class="stl-char" data-name="${esc(c.name)}">
        <div class="stl-char-head"><b>${esc(c.name)}</b><span class="stl-mood">${esc(c.mood)}</span>
            ${c.love != null ? `<span class="stl-love">♥${c.love}</span>${delta(c.love, p?.love)}` : ''}
            ${c.hp != null ? `<span class="stl-hp" title="HP ${c.hp}"><i style="width:${c.hp}%"></i></span><span class="stl-hp-n">${c.hp <= 25 ? '(×_×) ' : ''}${c.hp}${delta(c.hp, p?.hp)}</span>` : ''}</div>
        <div class="stl-look">${[c.look, c.outfit, c.pose].filter(Boolean).map(esc).join(', ')}</div>
        ${c.thought ? `<div class="stl-thought">${esc(c.thought)}</div>` : ''}
        <div class="stl-meta">${c.stats ? `<span>능력 ${esc(c.stats)}</span>` : ''}${c.items ? `<span>소지품 ${esc(c.items)}</span>` : ''}</div>
    </div>`;
    };
    const stale = st.stale ? '<div class="stl-note">(・_・;) 최근 답에 상태 기록이 없어서 그 전 상태를 보여주고 있어요. 답을 다시 생성하면 새로 기록돼요.</div>' : '';
    const scene = [st.time, st.place, st.weather].filter(Boolean).map(esc).join(', ');
    return `${stale}${scene ? `<div class="stl-scene-full">${scene}</div>` : ''}<div class="stl-chars">${st.chars.map(card).join('')}</div>
        ${st.summary ? `<div class="stl-summary">${esc(st.summary)}</div>` : ''}`;
}

function toggle(open, focusName) {
    S().open = open;
    ctx().saveSettingsDebounced();
    render();
    if (open && focusName) {
        const el = [...document.querySelectorAll('#stl-panel .stl-char')].find((n) => n.dataset.name === focusName);
        if (el) { el.scrollIntoView({ block: 'nearest' }); el.classList.add('stl-focus'); setTimeout(() => el.classList.remove('stl-focus'), 900); }
    }
}

function mount() {
    let root = document.getElementById('stl-root');
    if (!root) {
        root = document.createElement('div');
        root.id = 'stl-root';
        root.innerHTML = '<div id="stl-panel" role="region" aria-label="상태 자세히"></div><button id="stl-bar" type="button" aria-expanded="false"></button>';
        // 바의 인물 이름을 누르면 그 인물 카드로 바로 펼침
        root.querySelector('#stl-bar').addEventListener('click', (e) => {
            if (e.target.closest('.stl-empty')) return;
            if (e.target.closest('.stl-face-toggle')) { S().faces = !S().faces; ctx().saveSettingsDebounced(); render(); return; }
            const who = e.target.closest('.stl-who');
            if (who && S().open) { toggle(true, who.dataset.name); return; }
            toggle(!S().open, who?.dataset.name);
        });
        root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && S().open) { e.stopPropagation(); toggle(false); root.querySelector('#stl-bar').focus(); } });
    }
    const sheld = document.getElementById('form_sheld');
    const form = document.getElementById('send_form');
    if (!sheld || !form) return root;
    // 흐름 안에 끼워 넣어서 다른 요소를 덮지 않음. 'input' = 입력창 바로 위, 'top' = 입력 영역의 다른 확장들보다 위
    if (S().place === 'top') { if (sheld.firstElementChild !== root) sheld.prepend(root); }
    else if (root.nextElementSibling !== form) sheld.insertBefore(root, form);
    return root;
}

// 업보·선행이 가득 차서 0으로 돌아가면 한 번 알려줌
let lastEventKey = '';
function announce(st, prev) {
    if (!prev || st.stale) return;
    const key = `${st.idx}:${st.karma}:${st.virtue}`;
    if (key === lastEventKey) return;
    lastEventKey = key;
    const fired = (now, before) => before != null && now != null && before >= 70 && now <= before - 50;
    if (fired(st.karma, prev.karma)) globalThis.toastr?.warning('(((;°Д°))) 업보가 가득 차서 사건이 일어났어요. 업보가 0으로 돌아갔어요.', NAME);
    if (fired(st.virtue, prev.virtue)) globalThis.toastr?.success('✧(≖ ◡ ≖✿) 선행이 가득 차서 사건이 일어났어요. 선행이 0으로 돌아갔어요.', NAME);
}

function render() {
    const root = mount();
    const c = ctx();
    const inChat = c.characterId !== undefined || !!c.groupId;
    const { cur: st, prev } = S().enabled && inChat ? recentStates() : {};
    root.hidden = !S().enabled || !inChat;
    updatePrompt(S().enabled && inChat ? (st ?? null) : null);
    const bar = root.querySelector('#stl-bar'), panel = root.querySelector('#stl-panel');
    if (!st) {
        // 아직 기록이 없을 때: 켜져 있다는 걸 알 수 있게 안내만
        bar.innerHTML = `<span class="stl-empty">${NAME} · 다음 답부터 상태가 기록돼요</span>`;
        bar.classList.remove('stl-stale');
        bar.title = 'AI가 답 끝에 상태를 기록하면 여기에 나타나요';
        bar.setAttribute('aria-expanded', 'false');
        root.classList.remove('stl-open');
        panel.innerHTML = '';
        return;
    }
    announce(st, prev);
    bar.innerHTML = barHTML(st, prev);
    bar.classList.toggle('stl-stale', !!st.stale);
    bar.title = st.stale ? '(・_・;) 최근 답에 상태 기록이 없어서 그 전 상태를 보여주고 있어요' : '눌러서 자세히 보기 (｀・ω・´)';
    bar.setAttribute('aria-expanded', String(!!S().open));
    root.classList.toggle('stl-open', !!S().open);
    panel.innerHTML = S().open ? panelHTML(st, prev) : '';
}

// ---------- 프롬프트 ----------
function updatePrompt(st) {
    const c = ctx();
    if (!S().enabled || !S().injectRules) { c.setExtensionPrompt(PROMPT_KEY, '', 1, 0, false, 0); return; }
    // 규칙을 직접 고쳐 쓴 사람에게도 항상 적용되도록 규칙 뒤에 따로 붙임
    let text = (S().rules || DEFAULT_RULES) + `\n\n[언어] 상태 블록 안의 모든 값은 본문 언어와 상관없이 반드시 한국어로만 쓴다. 영어·일본어 등 외국어 단어를 쓰지 않는다. 외국 이름도 한글로 옮겨 쓴다 (예: Seraphina → 세라피나). 항목 이름도 바꾸지 않는다.`;
    if (st) {
        const who = st.chars.map((x) => `${x.name}(호감도 ${x.love ?? '?'}, HP ${x.hp ?? '?'}${x.items ? `, 소지품 ${x.items}` : ''})`).join(' / ');
        text += `\n\n[직전 상태] 업보 ${st.karma ?? 0}, 선행 ${st.virtue ?? 0}${who ? ` / ${who}` : ''}\n이 수치에서 이어서 쓴다.`;
    }
    c.setExtensionPrompt(PROMPT_KEY, text, 1, 0, false, 0);
}

// ---------- 설정 ----------
function settingsUI() {
    const html = `<div class="inline-drawer stl-settings">
      <div class="inline-drawer-toggle inline-drawer-header"><b>${NAME}</b><div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div></div>
      <div class="inline-drawer-content"><div class="stl-settings-body">
        <label class="checkbox_label" for="stl-enabled"><input type="checkbox" id="stl-enabled"><span>입력창 위에 상태 보여주기</span></label>
        <label class="checkbox_label" for="stl-inject"><input type="checkbox" id="stl-inject"><span>상태 기록 규칙을 프롬프트에 자동으로 넣기</span></label>
        <label for="stl-place">위치</label>
        <select id="stl-place" class="text_pole">
          <option value="input">입력창 바로 위</option>
          <option value="top">입력 영역 맨 위 (다른 확장 바보다 위)</option>
        </select>
        <label for="stl-rules">상태 기록 규칙 <small>(비우면 기본값)</small></label>
        <textarea id="stl-rules" class="text_pole textarea_compact" rows="8"></textarea>
        <div class="stl-settings-actions"><div class="menu_button" id="stl-reset" role="button" tabindex="0">규칙 기본값으로 되돌리기</div></div>
      </div></div></div>`;
    document.getElementById('extensions_settings2').insertAdjacentHTML('beforeend', html);
    const $ = (id) => document.getElementById(id);
    const save = () => { ctx().saveSettingsDebounced(); render(); };
    $('stl-enabled').checked = S().enabled;
    $('stl-inject').checked = S().injectRules;
    $('stl-place').value = S().place;
    $('stl-rules').value = S().rules;
    $('stl-enabled').onchange = (e) => { S().enabled = e.target.checked; save(); };
    $('stl-inject').onchange = (e) => { S().injectRules = e.target.checked; save(); };
    $('stl-place').onchange = (e) => { S().place = e.target.value; save(); };
    $('stl-rules').oninput = (e) => { S().rules = e.target.value.trim() ? e.target.value : DEFAULT_RULES; save(); };
    $('stl-reset').onclick = () => { S().rules = DEFAULT_RULES; $('stl-rules').value = DEFAULT_RULES; save(); };
}

// ---------- 상태 기록 숨김 ----------
// AI가 쓴 <status> 블록을 화면과 프롬프트에서 숨기는 정규식을 실리태번 Regex에 자동으로 등록
const HIDE_ID = 'statusline-hide-status-block';
function ensureHideRegex() {
    const c = ctx();
    const list = (c.extensionSettings.regex ??= []);
    const found = list.find((r) => r.id === HIDE_ID);
    if (found) { found.scriptName = `${NAME} - 메시지 속 상태 기록 숨기기`; return; }
    list.push({
        id: HIDE_ID, scriptName: `${NAME} - 메시지 속 상태 기록 숨기기`,
        findRegex: '/<status>[\\s\\S]*?(?:<\\/status>|$)/gi', replaceString: '', trimStrings: [],
        placement: [2], disabled: false, markdownOnly: true, promptOnly: true, runOnEdit: true,
        substituteRegex: 0, minDepth: null, maxDepth: null,
    });
    c.saveSettingsDebounced();
}

// ---------- 시작 ----------
(function init() {
    const c = ctx();
    c.extensionSettings[MODULE] = Object.assign({}, defaults, c.extensionSettings[MODULE]);
    ensureHideRegex();
    settingsUI();
    let t;
    const later = () => { clearTimeout(t); t = setTimeout(render, 60); };
    const ev = c.event_types;
    [ev.CHAT_CHANGED, ev.MESSAGE_RECEIVED, ev.CHARACTER_MESSAGE_RENDERED, ev.MESSAGE_EDITED, ev.MESSAGE_UPDATED,
        ev.MESSAGE_SWIPED, ev.MESSAGE_DELETED, ev.GENERATION_ENDED, ev.APP_READY].filter(Boolean)
        .forEach((e) => c.eventSource.on(e, later));
    render();
})();
