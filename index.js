(function () {
    const EXT_KEY = '💌 스테이터스 레터';
    const PROMPT_KEY = 'minimal_status_bar_prompt';
    const BAR_ID = 'st-minimal-status-bar';

    const DEFAULT_PROMPT = `[상태 기록 규칙]
응답 본문이 끝나면 빈 줄을 두 번 띄운 뒤, 맨 끝에 아래 형식의 상태 블록을 반드시 붙인다.
- 항목 이름과 순서를 바꾸지 않는다. 코드블록·굵게 같은 마크다운을 쓰지 않는다.
- 모든 항목은 짧게 쓴다. 숫자 항목을 뺀 나머지는 각각 15자 안팎.
- {{user}}를 '당신', '너'라고 부르지 않고 이름({{user}})으로 쓴다.
- 장면에 등장한 인물마다 <char> 블록을 하나씩(중요한 순서로 최대 6명) 쓴다. {{user}}는 쓰지 않는다.
- 그룹 채팅에서도 자기 캐릭터만이 아니라 장면에 있는 모든 인물을 적는다. 장면을 떠난 인물은 뺀다.
- 감정: 지금 감정을 낱말 1~2개로 (예: 설렘, 당황, 경계, 졸림).
- 속마음: 그 인물이 말하지 않는 진짜 생각, 1인칭 한 문장.
- 호감도(그 인물이 {{user}}에게 느끼는 호감)·HP는 0~100. 직전 상태에서 이어서 1~5씩 움직인다.
- 업보·선행은 {{user}}의 수치(0~100)이며 아래 기준표로 판정한다.
  · 무변동(0): 일상 대화, 거래, 피해 없는 사익, 단순 예의, 대가 있는 업무
  · 경미(1~3): 업보(거짓말·무례·험담·작은 이기심) / 선행(친절·양보·위로·소소한 호의)
  · 보통(4~7): 업보(협박·사기·절도·방관·경상) / 선행(대가 없는 도움·비밀 보호·위험 방지)
  · 중대(8~12): 업보(배신·중상·누명·파멸 유도) / 선행(손해 감수 구출·희생·용서)
  · 극단(13~15): 업보(살해·고문·대규모 피해) / 선행(목숨 건 구원·다수 구출)
  · 수단과 결과가 엇갈리는 회색지대 행동은 해당하는 쪽을 둘 다 반영한다.
- 업보·선행 출력 형식: 변동이 없으면 숫자만 적는다(예: 42). 변동이 있으면 '누적점수 (+증감, 짧은 사유)' 형식으로 적는다(예: 42 (+8, 비공개 회의록 압박)).
- 업보가 100에 닿으면 악행이 되돌아오는 큰 사건을, 선행이 100에 닿으면 보답받는 큰 사건을 그 응답에서 일으키고 해당 수치를 0으로 되돌리며 '0 (보복 발동, 사유)' 또는 '0 (보답 발동, 사유)'로 적는다.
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

    const DEFAULT_SETTINGS = {
        injectPrompt: true,
        hideInChat: true,
        promptPosition: 1, // 1 = IN_CHAT, 0 = IN_PROMPT
        promptDepth: 1,
        customPrompt: DEFAULT_PROMPT,
        barMode: 'summary', // 'summary' | 'thought'
    };

    // 65개 감정·상황 카테고리 카오모지 사전
    const KAOMOJI_DB = [
        { k: ['설렘', '두근', '심쿵', '호감', '사랑', '애정', '좋아', '반함'], v: ['(♡˙︶˙♡)', '(⁄ ⁄•⁄ω⁄•⁄ ⁄)', '(｡♥‿♥｡)', '(˶˃ ᵕ ˂˶)', '(♡ˊ͈ ꒳ ˋ͈)', '(///∇///)', '( ˶ˆ꒳ˆ˵ )', '(*ﾉωﾉ)', '( ˘ ³˘)♥', '(♡˙³˙)'] },
        { k: ['기쁨', '행복', '즐거', '신남', '환희', '미소', '웃음', '유쾌'], v: ['(≧▽≦)', '( ˙꒳​˙ )', '(*^▽^*)', '(๑˃̵ᴗ˂̵)و', '(✿◠‿◠)', '(´▽`ʃ♡ƪ)', '(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧', '٩(ˊᗜˋ*)و', '(❁´◡`❁)', '(•̀ᴗ•́)و'] },
        { k: ['온화', '평온', '안도', '편안', '차분', '느긋', '여유', '다정'], v: ['( ˘ ᵕ ˘ )', '(´ー｀)', '( ᴗ ̫ ᴗ )', '( ⁎ᵕᴗᵕ⁎ )', '(˘︶˘).｡.:*♡', '(´-ω-`)', '( ˘ω˘ )', '(ˊᵕˋ)', '( ᵕ́ૢ‧̮ᵕ̀ૢ)‧̊·*', '(´◡`)'] },
        { k: ['경계', '의심', '불신', '견제', '예민', '긴장', '조심', '살핌'], v: ['(¬_¬ )', '(눈_눈)', '(・_・;)', '( ⚆ _ ⚆ )', '(ー_ー;)', '(-_-メ)', '(・へ・)', '(ಠ_ಠ)', '( ･ั﹏･ั)', '( ･᷄ὢ･᷅ )'] },
        { k: ['당황', '곤란', '난처', '허둥', '어쩔', '당혹', '쩔쩔'], v: ['(°ロ°;)', '(;° ロ°)', '(・・;)', '(ﾟДﾟ;)', '(;´д｀)', '(⊙_⊙;)', '(°□°;)', '(;・∀・)', '(;;;*_*)', '(°▽°;)'] },
        { k: ['놀람', '충격', '경악', '깜짝', '헉', '멘붕'], v: ['(⊙_⊙)', '(ﾟoﾟ;;', '(°Д°)', 'Σ(°△°|||)', '(ΩДΩ)', 'Σ(ﾟДﾟ)', '(ﾟдﾟ)！', '((((；ﾟДﾟ))))', '(O_O;)', '( ﾟДﾟ)'] },
        { k: ['분노', '화남', '격노', '열받', '짜증', '성남', '울컥', '분개'], v: ['(╬ಠ益ಠ)', '( ` ω ´ )', '(ಠ_ಠ)', '(ง •̀_•́)ง', '(╯°□°)╯︵ ┻━┻', '(メ｀ロ´)', '(-"-;)', '(｀Д´*)', '(ノಠ益ಠ)ノ', '(╬ Ò﹏Ó)'] },
        { k: ['냉정', '무표정', '무심', '냉담', '차가', '건조', '담담', '침착'], v: ['(・_・)', '(ー_ー)', '( -_- )', '(￣ー￣)', '(・-・)', '( ˙-˙ )', '(￣_￣)', '(._. )', '(ㅡ_ㅡ)', '( ﾟ_ﾟ )'] },
        { k: ['슬픔', '우울', '눈물', '비통', '서러', '울음', '상심', '절망'], v: ['(っ˘̩╭╮˘̩)っ', '(;_;)', '(´；ω；`)', '(T_T)', '(ಥ﹏ಥ)', '(｡•́︿•̀｡)', '(ノД`)・゜・。', '(つ﹏<)･ﾟ｡', '( ; ω ; )', '(இ﹏இ`｡)'] },
        { k: ['불안', '초조', '걱정', '두려', '공포', '겁', '떨림', '위축'], v: ['(；´д｀)ゞ', '(´･_･`)', '( ;´ - `;)', '((+_+))', '(´·ω·`)', '(;°;ω;°;)', '(⊙﹏⊙)', '(´Д｀;)', '((´д｀))', '(°﹏°;)'] },
        { k: ['능글', '계략', '음흉', '여유만만', '장난', '놀림', '짖궂', '도발'], v: ['(¬‿¬ )', '(￣ー￣)ﾆﾔﾘ', '( ͡° ͜ʖ ͡°)', '( ‾́ ◡ ‾́ )', '(¯﹃¯)', '(✧ω✧)', '( ･ิω･ิ)', '(￣ω￣;)', '( ՞ਊ ՞)', '(¬_¬)ﾉ'] },
        { k: ['결의', '비장', '집중', '진지', '각오', '단호', '의지', '투지'], v: ['(ง •̀_•́)ง', '( •̀ ω •́ )✧', '(•̀_•́)', '(๑•̀ㅂ•́)و✧', '( ｰ`дｰ´)ｷﾘｯ', '(｀・ω・´)', '( •̀_•́ )', '(ง •̀_•́)ง✧', '(҂` ﾛ ´)凸', '(•̀o•́)ง'] },
        { k: ['부끄', '수줍', '민망', '얼굴붉', '쑥스', '창피', '머쓱'], v: ['(*/ω＼*)', '(〃ﾉωﾉ)', '(⁄ ⁄•⁄-⁄•⁄ ⁄)', '(｡ﾉω＼｡)', '(//∇//)', '(〃▽〃)', '(´///ω///`)', '( ⸝⸝•ᴗ•⸝⸝ )', '(*ﾉ∀`*)', '(〃ﾟ3ﾟ〃)'] },
        { k: ['피곤', '졸림', '지침', '나른', '무기력', '탈진', '허탈', '체념'], v: ['(－_－) zzZ', '(´〜｀*) zzz', '(=_=)', '(´-ωก`)', '( ˘o˘ )', '(:3[▓▓]', '(¦3[▓▓]', '(´Д⊂ヽ', '(-_-;)', '( × _ × )'] },
        { k: ['호기심', '궁금', '흥미', '관심', '의아', '갸웃', '의문'], v: ['(・_・?)', '(・・?)', '(?_?)', '( ˙꒳​˙ )?', '(・ω・?)', '( ﾟдﾟ)?', '(⊙_☉)?', '(・∀・?)', '(´･ω･`)?', '( ˘•ω•˘ )?'] },
        { k: ['거만', '비웃', '경멸', '조소', '한심', '오만', '우월'], v: ['(￣^￣)', '( ￣っ￣)', '(￢_￢)', '(￣へ￣)', '( ˘ ³˘)ﾉ', '(¬_¬")', '(￣ー￣)ゞ', '( ‾ʖ̫‾)', '( ´_ゝ`)', '(눈_눈)'] },
        { k: ['삐짐', '툴툴', '심통', '토라', '투정', '불만', '시무룩'], v: ['(˘･з･˘)', '( `ε´ )', '(・3・)', '(´ε｀ )', '( ｰ̀εｰ́ )', '( ˘•~•˘ )', '(´・ω・`)', '(｡•́ - •̀｡)', '( ･ั₃･ั)', '(=`ｪ´=)'] },
        { k: ['집착', '얀데레', '광기', '섬뜩', '소름', '서늘', '위험', '살기'], v: ['(◉‿◉)', '(◎_◎;)', '( ◜‿◝ )', '(⊙ᗜ⊙)', '(눈‿눈)', '(✿◡‿◡)', '( ﾟ∀ﾟ)', '(●´ω｀●)', '(◉_◉)', '(✧∀✧)'] },
        { k: ['아련', '그리움', '애틋', '회상', '쓸쓸', '외로', '허전', '공허'], v: ['(´･_･`)', '( ˘_˘ )', '(´-`).｡oO', '( ._.)', '(´・ω・`)', '( ｡･-･｡ )', '(´；д；`)', '( ᵕ_ᵕ̩̩ )', '( ･-･ )', '(´ー` )'] },
        { k: ['애교', '어리광', '귀여', '앙탈', '응석', '매달'], v: ['(｡•ㅅ•｡)♡', '(๑>ᴗ<๑)', '(つ≧▽≦)つ', '(っ´ω`c)', '( ˘ ³˘)♥', '(๑•́ ₃ •̀๑)', '(*/ω＼*)', '(≧◡≦)', '(・ω<)', '(✿╹◡╹)'] },
        { k: ['질투', '시기', '견제', '심술', '째려'], v: ['(눈_눈)', '(￢_￢;)', '( `皿´ )', '( ･᷅ὢ･᷅ )', '(ー_ーメ)', '( •̀_•́ )', '(╬ Ò﹏Ó)', '(￣^￣)ゞ', '(¬_¬ )', '( ` ω ´ )'] },
        { k: ['죄책', '미안', '사과', '후회', '반성', '자책', '송구'], v: ['m(_ _)m', '(´；ω；`)', '(｡•́︿•̀｡)', '(;´Д｀)', '(._.` )', '(｡ŏ﹏ŏ)', '(´･_･`)', '(人 •͈ᴗ•͈)', '(´；д；`)', '( ˃̣̣̥ω˂̣̣̥ )'] },
        { k: ['감사', '고마', '감동', '뭉클', '기특', '뿌듯', '자랑'], v: ['(人 •͈ᴗ•͈)', '(´▽`ʃ♡ƪ)', '(๑˃̵ᴗ˂̵)و', '(❁´◡`❁)', '(ﾉ´ヮ`)ﾉ*: ･ﾟ', '(´；ω；`)♡', '(*˘︶˘*).｡.:*♡', '( ⁎ᵕᴗᵕ⁎ )', '(♡´▽`♡)', 'ヽ(>∀<☆)ノ'] },
        { k: ['고민', '생각', '사색', '숙고', '계산', '갈등', '망설'], v: ['( ˘•ω•˘ )', '(´-ω-`)', '(ー_ー;)', '(・へ・)', '(´・_・`)', '( ˙-˙ )', '(￣~￣;)', '(;´･ω･)', '( ˘-˘ )', '(´･_･`)'] },
        { k: ['어이', '황당', '허무', '헛웃', '기막', '실소', '멍'], v: ['(・_・;)', '(￣▽￣;)', '( ˙-˙ )', '¯\\_(ツ)_/¯', '(ﾟ∀ﾟ;)', '(;´∀｀)', '(￣∀￣;)', '( ﾟ,_ゝﾟ)', '(・∀・;)', '(´-∀-`；)'] },
        { k: ['고통', '아픔', '부상', '괴로', '신음', '기절', '위독'], v: ['(>﹏<)', '(×_×;)', '(ノ_<。)', '(;´д｀)', '(つД`)', '(X_X)', '(+_+)', '(｡•́︿•̀｡)', '(´Д｀;)', '(＠_＠;)'] },
        { k: ['취함', '알딸', '몽롱', '어지', '헤롱', '혼란'], v: ['(@_@)', '(＠_＠;)', '(~_~;)', '(〃´o｀)=3', '( ˘▽˘)っ♨', '(´∀｀*)', '( ˊ̱˂˃ˋ̱ )', '(๑¯ω¯๑)', '(´-ω-｀)', '(°∀° )'] },
        { k: ['자신', '당당', '승리', '기세', '통쾌', '만족'], v: ['( •̀ ω •́ )✧', '(￣^￣)ゞ', '(๑•̀ㅂ•́)و✧', '( ｰ`дｰ´)', 'ヽ(•̀ω•́ )ゝ', '(✧ω✧)', '( • ̀ω•́ )✧', '(•̀ᴗ•́)و', '(￣▽￣)V', '(≧∇≦)b'] },
        { k: ['배고', '식욕', '먹방', '맛있', '군침'], v: ['(๑´ڡ`๑)', '(´～｀)', '(¯﹃¯)', '( ˘▽˘)っ', '(っ˘ڡ˘ς)', '(๑´ㅂ`๑)', '(๑˃̵ᴗ˂̵)', 'ψ(｀∇´)ψ', '( ´∀`)', '(๑•̀ㅂ•́)و'] },
        { k: ['숨김', '훔쳐', '몰래', '은밀', '조용', '비밀'], v: ['|ω・)', '|дﾟ)', '壁|ω･`)', '(・ω|', '|･ω･`)', '( ˙꒳​˙ )', '(/ω＼)', '(¬_¬ )', '( ･×･ )', '( ˘ ³˘)'] },
        { k: ['도망', '회피', '급함', '바쁨', '분주'], v: ['ε=ε=┏( >_<)┛', '三( o･ω･)o', '(((┏(;￣▽￣)┛', 'ε=ε=(っ*´□`)っ', '┗(｀ー´)┓', 'ヽ(￣д￣;)ノ', 'ε=(/*~▽)/', '(((((;°Д°)'] },
        { k: ['고양이', '냥', '동물', '순함', '폭신'], v: ['(=^･ω･^=)', '(=´ω`=)', '(=①ω①=)', '(=｀ω´=)', '(^・ω・^ )', '(=^･^=)', '(=^･ｪ･^=)', 'ฅ^•ﻌ•^ฅ', '(ﾐⓛᆽⓛﾐ)', '(=ＴェＴ=)'] },
    ];
    const DEFAULT_KAOMOJIS = ['(・_・)', '( ˙-˙ )', '(´ー｀)', '( ˘ ᵕ ˘ )', '(・_・;)'];

    const state = {
        isOpen: false,
        activeTab: 'user', // 'user' | 'char:0' ... | 'log'
        editMode: false,
        searchQuery: '',
        kaomojiIndexMap: {}, // charName -> index
        expandedArchive: {}, // charName -> boolean
        lastRenderHash: '',
    };

    function getCtx() {
        return window.SillyTavern?.getContext?.() || null;
    }

    function getSettings() {
        const ctx = getCtx();
        if (!ctx) return { ...DEFAULT_SETTINGS };
        if (!ctx.extensionSettings) ctx.extensionSettings = {};
        if (!ctx.extensionSettings[EXT_KEY]) {
            ctx.extensionSettings[EXT_KEY] = { ...DEFAULT_SETTINGS };
        }
        const s = ctx.extensionSettings[EXT_KEY];
        for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) {
            if (s[k] === undefined) s[k] = v;
        }
        return s;
    }

    function saveSettings() {
        const ctx = getCtx();
        if (ctx?.saveSettingsDebounced) ctx.saveSettingsDebounced();
    }

    function syncExtensionPrompt() {
        const ctx = getCtx();
        if (!ctx || typeof ctx.setExtensionPrompt !== 'function') return;
        const s = getSettings();
        const pos = Number(s.promptPosition) === 0 ? 0 : 1;
        const depth = Math.max(0, Number(s.promptDepth) || 1);
        const text = s.injectPrompt ? (s.customPrompt || DEFAULT_PROMPT) : '';
        try {
            ctx.setExtensionPrompt(PROMPT_KEY, text, pos, depth, false, 0);
        } catch (err) {
            console.warn('[MinimalStatusBar] setExtensionPrompt error:', err);
        }
    }

    function escapeHtml(str) {
        if (str === null || str === undefined) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function extractField(block, key) {
        const regex = new RegExp(`^\\s*${key}\\s*[:：]\\s*(.*)$`, 'm');
        const m = block.match(regex);
        return m ? m[1].trim() : '';
    }

    function parseNumber(val, fallback = 0) {
        const m = String(val ?? '').match(/-?\d+/);
        return m ? Number(m[0]) : fallback;
    }

    function parseMoralField(raw) {
        const text = String(raw || '').trim();
        if (!text) return { value: 0, delta: null, reason: '', triggered: false, raw: '' };
        const numMatch = text.match(/^\s*(\d+)/);
        const value = numMatch ? Math.max(0, Math.min(100, Number(numMatch[1]))) : 0;
        let delta = null;
        let reason = '';
        let triggered = false;

        const parenMatch = text.match(/\(([^)]+)\)/);
        if (parenMatch) {
            const inner = parenMatch[1].trim();
            if (/발동/.test(inner)) {
                triggered = true;
                const parts = inner.split(/[,·]/).map((p) => p.trim()).filter(Boolean);
                reason = parts.slice(1).join(', ') || parts[0] || '';
            } else {
                const dMatch = inner.match(/^([+-]?\d+)\s*(?:[,·]\s*(.*))?$/);
                if (dMatch) {
                    delta = Number(dMatch[1]);
                    reason = (dMatch[2] || '').trim();
                } else {
                    reason = inner;
                }
            }
        }
        return { value, delta, reason, triggered, raw: text };
    }

    function parseStatusBlock(rawText) {
        if (!rawText) return null;
        const match = rawText.match(/<status>([\s\S]*?)<\/status>/i);
        if (!match) return null;
        const body = match[1];

        const chars = [];
        const charRegex = /<char>([\s\S]*?)<\/char>/gi;
        let cm;
        while ((cm = charRegex.exec(body)) !== null) {
            const cBody = cm[1];
            const name = extractField(cBody, '이름');
            if (!name) continue;
            chars.push({
                name,
                emotion: extractField(cBody, '감정'),
                appearance: extractField(cBody, '외형'),
                outfit: extractField(cBody, '복장'),
                pose: extractField(cBody, '자세'),
                affinity: Math.max(0, Math.min(100, parseNumber(extractField(cBody, '호감도'), 0))),
                thought: extractField(cBody, '속마음'),
                hp: Math.max(0, Math.min(100, parseNumber(extractField(cBody, 'HP'), 100))),
                stats: extractField(cBody, '능력치'),
                items: extractField(cBody, '소지품'),
            });
        }

        const outside = body.replace(/<char>[\s\S]*?<\/char>/gi, '');
        return {
            time: extractField(outside, '시간'),
            location: extractField(outside, '장소'),
            weather: extractField(outside, '날씨'),
            chars,
            karma: parseMoralField(extractField(outside, '업보')),
            virtue: parseMoralField(extractField(outside, '선행')),
            summary: extractField(outside, '요약'),
            rawBlock: match[0],
        };
    }

    function buildStatusXml(data) {
        const formatMoral = (m, triggerWord) => {
            if (m.triggered) return `0 (${triggerWord} 발동${m.reason ? `, ${m.reason}` : ''})`;
            if (m.delta && m.delta !== 0) {
                const sign = m.delta > 0 ? `+${m.delta}` : `${m.delta}`;
                return `${m.value} (${sign}${m.reason ? `, ${m.reason}` : ''})`;
            }
            return `${m.value}`;
        };

        const charBlocks = data.chars
            .map((c) => [
                '<char>',
                `이름: ${c.name}`,
                `감정: ${c.emotion}`,
                `외형: ${c.appearance}`,
                `복장: ${c.outfit}`,
                `자세: ${c.pose}`,
                `호감도: ${c.affinity}`,
                `속마음: ${c.thought}`,
                `HP: ${c.hp}`,
                `능력치: ${c.stats}`,
                `소지품: ${c.items}`,
                '</char>',
            ].join('\n'))
            .join('\n');

        return [
            '<status>',
            `시간: ${data.time}`,
            `장소: ${data.location}`,
            `날씨: ${data.weather}`,
            charBlocks,
            `업보: ${formatMoral(data.karma, '보복')}`,
            `선행: ${formatMoral(data.virtue, '보답')}`,
            `요약: ${data.summary}`,
            '</status>',
        ].filter(Boolean).join('\n');
    }

    function collectHistory() {
        const ctx = getCtx();
        if (!ctx || !Array.isArray(ctx.chat)) {
            return { entries: [], latest: null, prev: null, missingLatest: false, lastAiIdx: -1 };
        }

        const entries = [];
        let lastAiIdx = -1;

        for (let i = 0; i < ctx.chat.length; i++) {
            const msg = ctx.chat[i];
            if (!msg || msg.is_system) continue;
            if (!msg.is_user) lastAiIdx = i;
            const parsed = parseStatusBlock(msg.mes || '');
            if (parsed) {
                const prevEntry = entries.length ? entries[entries.length - 1] : null;
                // 직전 턴 대비 증감 및 발동 자동 보정
                if (prevEntry) {
                    if (parsed.karma.delta === null && !parsed.karma.triggered) {
                        const diff = parsed.karma.value - prevEntry.karma.value;
                        if (prevEntry.karma.value >= 85 && parsed.karma.value === 0) {
                            parsed.karma.triggered = true;
                        } else if (diff !== 0) {
                            parsed.karma.delta = diff;
                        }
                    }
                    if (parsed.virtue.delta === null && !parsed.virtue.triggered) {
                        const diff = parsed.virtue.value - prevEntry.virtue.value;
                        if (prevEntry.virtue.value >= 85 && parsed.virtue.value === 0) {
                            parsed.virtue.triggered = true;
                        } else if (diff !== 0) {
                            parsed.virtue.delta = diff;
                        }
                    }
                }
                entries.push({ ...parsed, msgIdx: i });
            }
        }

        const latest = entries.length ? entries[entries.length - 1] : null;
        const prev = entries.length >= 2 ? entries[entries.length - 2] : null;
        const missingLatest = Boolean(latest && lastAiIdx > latest.msgIdx);

        // 퇴장 인물 아카이브 수집
        const currentNames = new Set((latest?.chars || []).map((c) => c.name));
        const archiveMap = new Map();
        for (let i = entries.length - 1; i >= 0; i--) {
            for (const c of entries[i].chars) {
                if (!currentNames.has(c.name) && !archiveMap.has(c.name)) {
                    archiveMap.set(c.name, {
                        ...c,
                        lastLocation: entries[i].location,
                        lastTime: entries[i].time,
                    });
                }
            }
        }

        // 최근 업보/선행 누적 사유 수집
        const karmaLogs = [];
        const virtueLogs = [];
        for (let i = entries.length - 1; i >= 0; i--) {
            const e = entries[i];
            if (e.karma.triggered || (e.karma.delta && e.karma.delta > 0)) {
                karmaLogs.push({
                    delta: e.karma.delta,
                    triggered: e.karma.triggered,
                    reason: e.karma.reason || e.summary,
                    location: e.location,
                });
            }
            if (e.virtue.triggered || (e.virtue.delta && e.virtue.delta > 0)) {
                virtueLogs.push({
                    delta: e.virtue.delta,
                    triggered: e.virtue.triggered,
                    reason: e.virtue.reason || e.summary,
                    location: e.location,
                });
            }
        }

        return {
            entries,
            latest,
            prev,
            missingLatest,
            lastAiIdx,
            archivedChars: Array.from(archiveMap.values()),
            karmaLogs: karmaLogs.slice(0, 3),
            virtueLogs: virtueLogs.slice(0, 3),
        };
    }

    function getKaomojiPool(emotionText) {
        const text = String(emotionText || '').trim();
        if (!text) return DEFAULT_KAOMOJIS;
        const tokens = text.split(/[,/·\s]+/).map((t) => t.trim()).filter(Boolean);
        const pool = [];
        const seen = new Set();

        for (const token of tokens) {
            for (const entry of KAOMOJI_DB) {
                if (entry.k.some((kw) => token.includes(kw) || kw.includes(token))) {
                    for (const emo of entry.v) {
                        if (!seen.has(emo)) {
                            seen.add(emo);
                            pool.push(emo);
                        }
                    }
                }
            }
        }
        return pool.length ? pool : DEFAULT_KAOMOJIS;
    }

    function getKaomoji(charName, emotionText) {
        const pool = getKaomojiPool(emotionText);
        let idx = state.kaomojiIndexMap[charName];
        if (idx === undefined) {
            let hash = 0;
            const seed = `${charName}:${emotionText}`;
            for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
            idx = hash % pool.length;
        }
        return pool[idx % pool.length];
    }

    function cycleKaomoji(charName, emotionText) {
        const pool = getKaomojiPool(emotionText);
        const curr = state.kaomojiIndexMap[charName] ?? 0;
        state.kaomojiIndexMap[charName] = (curr + 1) % pool.length;
    }

    function getRelationStage(aff) {
        if (aff < 20) return { label: '적대', cls: 'rel-hostile' };
        if (aff < 40) return { label: '경계', cls: 'rel-wary' };
        if (aff < 60) return { label: '무심', cls: 'rel-neutral' };
        if (aff < 75) return { label: '호의', cls: 'rel-warm' };
        if (aff < 90) return { label: '신뢰', cls: 'rel-trust' };
        return { label: '각별', cls: 'rel-bond' };
    }

    function getKarmaStage(val, triggered) {
        if (triggered) return { label: '보복 발동', cls: 'is-alert' };
        if (val >= 85) return { label: '보복 임박', cls: 'is-alert' };
        if (val >= 70) return { label: '경고', cls: 'is-warn' };
        if (val >= 30) return { label: '누적', cls: '' };
        return { label: '평온', cls: '' };
    }

    function getVirtueStage(val, triggered) {
        if (triggered) return { label: '보답 발동', cls: 'is-alert' };
        if (val >= 85) return { label: '보답 임박', cls: 'is-alert' };
        if (val >= 70) return { label: '충만', cls: 'is-warn' };
        if (val >= 30) return { label: '축적', cls: '' };
        return { label: '미미', cls: '' };
    }

    // 바뀐 문장/구절만 색칠 (라벨 없음)
    function renderDiffText(curr, prev) {
        const cStr = String(curr || '').trim();
        const pStr = String(prev || '').trim();
        if (!cStr) return '-';
        if (!pStr || cStr === pStr) return escapeHtml(cStr);

        const hasDelim = /[,·/]/.test(cStr);
        if (hasDelim) {
            const pSet = new Set(pStr.split(/\s*[,·/]\s*/).map((s) => s.trim()).filter(Boolean));
            const parts = cStr.split(/(\s*[,·/]\s*)/);
            return parts
                .map((part) => {
                    if (/^\s*[,·/]\s*$/.test(part)) return escapeHtml(part);
                    const trimmed = part.trim();
                    if (!trimmed) return '';
                    return pSet.has(trimmed)
                        ? escapeHtml(part)
                        : `<span class="msb-diff">${escapeHtml(part)}</span>`;
                })
                .join('');
        }

        // 문장 단위 비교
        const pSents = new Set(pStr.split(/(?<=[.!?…])\s+/).map((s) => s.trim()).filter(Boolean));
        const cSents = cStr.split(/(?<=[.!?…])\s+/);
        if (cSents.length > 1) {
            return cSents
                .map((s) => (pSents.has(s.trim()) ? escapeHtml(s) : `<span class="msb-diff">${escapeHtml(s)}</span>`))
                .join(' ');
        }

        return `<span class="msb-diff">${escapeHtml(cStr)}</span>`;
    }

    // 능력치 숫자 꾸밈
    function renderStats(statsText) {
        if (!statsText) return '<span class="msb-muted">-</span>';
        const items = statsText.split(/\s*[,·/]\s*/).map((s) => s.trim()).filter(Boolean);
        return `<div class="msb-stats-wrap">${items
            .map((item) => {
                const m = item.match(/^(.+?)\s*[:：]?\s*(\d+)(.*)$/);
                if (!m) return `<span class="msb-stat-chip">${escapeHtml(item)}</span>`;
                const label = m[1].trim();
                const num = Number(m[2]);
                const suffix = m[3] || '';
                const pct = Math.max(0, Math.min(100, num));
                const tier = num >= 90 ? 'tier-s' : num >= 75 ? 'tier-a' : num >= 55 ? 'tier-b' : 'tier-c';
                return `
                    <span class="msb-stat-chip ${tier}">
                        <span class="msb-stat-label">${escapeHtml(label)}</span>
                        <span class="msb-stat-num">${escapeHtml(String(num) + suffix)}</span>
                        <span class="msb-stat-bar"><i style="width:${pct}%"></i></span>
                    </span>
                `;
            })
            .join('')}</div>`;
    }

    // =========================================================================
    // 본문(.mes_text)에서 <status> 자동 숨김 (정규식 설정 불필요)
    // =========================================================================
    function hideStatusInMessageElement(mesEl) {
        const s = getSettings();
        if (!s.hideInChat || !mesEl) return;

        const mesIdAttr = mesEl.getAttribute('mesid');
        if (mesIdAttr === null) return;
        const mesId = Number(mesIdAttr);
        const ctx = getCtx();
        const raw = ctx?.chat?.[mesId]?.mes || '';
        if (!/<status\b/i.test(raw)) return;

        const mesText = mesEl.querySelector('.mes_text');
        if (!mesText) return;

        // 1) 실제 <status> DOM 태그가 살아있는 경우
        mesText.querySelectorAll('status').forEach((node) => {
            node.classList.add('msb-hidden-status');
        });

        // 2) 이스케이프된 &lt;status... 텍스트가 남아있는 경우
        let html = mesText.innerHTML;
        if (/&lt;status\b/i.test(html)) {
            const cleaned = html
                .replace(/(?:<p[^>]*>\s*)?&lt;status\b[\s\S]*?(?:&lt;\/status&gt;|$)(?:\s*<\/p>)?/gi, '')
                .replace(/(?:<br\s*\/?>|\s|<p>\s*<\/p>)+$/gi, '');
            if (cleaned !== html) {
                mesText.innerHTML = cleaned;
                return;
            }
        }

        // 3) DOMPurify가 <status>/<char> 태그를 벗겨내고 내부 텍스트만 남긴 경우
        const statusInnerMatch = raw.match(/<status\b[^>]*>([\s\S]*?)(?:<\/status>|$)/i);
        if (!statusInnerMatch) return;

        const textContent = mesText.textContent || '';
        const looksLikeStatus = /시간\s*[:：]/.test(textContent) && (
            /장소\s*[:：]/.test(textContent) ||
            /날씨\s*[:：]/.test(textContent) ||
            /요약\s*[:：]/.test(textContent) ||
            /호감도\s*[:：]/.test(textContent) ||
            !/<\/status>/i.test(raw)
        );
        if (!looksLikeStatus) return;

        // 마지막 문단들 중 상태 블록만 독립된 블록이면 display:none 처리
        const children = Array.from(mesText.children);
        for (let i = children.length - 1; i >= 0; i--) {
            const child = children[i];
            if (child.classList.contains('msb-hidden-status')) continue;
            const t = (child.textContent || '').trim();
            if (/^시간\s*[:：]/.test(t)) {
                for (let j = i; j < children.length; j++) {
                    children[j].classList.add('msb-hidden-status');
                }
                return;
            }
        }

        // 본문 마지막 문단 안에 <br>로 이어 붙은 경우만 안전하게 절단
        const idxRegex = /(?:<br\s*\/?>|\n|<p[^>]*>)\s*시간\s*[:：][\s\S]*$/i;
        if (idxRegex.test(html)) {
            const cleaned = html
                .replace(idxRegex, '')
                .replace(/(?:<br\s*\/?>|\s)+$/gi, '');
            if (cleaned !== html) {
                mesText.innerHTML = cleaned;
            }
        }
    }

    let hideRaf = null;
    function scheduleHideAllStatuses() {
        if (hideRaf) return;
        hideRaf = requestAnimationFrame(() => {
            hideRaf = null;
            if (!getSettings().hideInChat) return;
            document.querySelectorAll('#chat .mes').forEach(hideStatusInMessageElement);
        });
    }

    // =========================================================================
    // 입력창 바로 위 1줄 상태바 생성 및 렌더링
    // =========================================================================
    function ensureBarElement() {
        const sendForm = document.getElementById('send_form');
        if (!sendForm || !sendForm.parentElement) return null;

        sendForm.parentElement.classList.add('msb-parent-allow-overflow');

        let bar = document.getElementById(BAR_ID);
        if (!bar) {
            bar = document.createElement('div');
            bar.id = BAR_ID;
            bindBarEvents(bar);
        }

        // 항상 #send_form 바로 직전에 배치 (위의 QR바/다른 확장 바와 겹치지 않음)
        if (bar.nextElementSibling !== sendForm) {
            sendForm.parentElement.insertBefore(bar, sendForm);
        }
        return bar;
    }

    function renderBar() {
        const bar = ensureBarElement();
        if (!bar) return;

        const s = getSettings();
        const history = collectHistory();
        const { latest, prev, missingLatest, archivedChars, karmaLogs, virtueLogs, entries } = history;

        if (!latest) {
            bar.style.display = 'none';
            return;
        }
        bar.style.display = 'block';
        bar.classList.toggle('is-open', state.isOpen);

        // 유효한 탭 보정
        if (state.activeTab.startsWith('char:')) {
            const cIdx = Number(state.activeTab.split(':')[1]);
            if (!latest.chars[cIdx]) state.activeTab = 'user';
        }

        const envText = [latest.time, latest.location, latest.weather].filter(Boolean).join(' · ');
        const mainChar = latest.chars[0] || null;
        const barMode = s.barMode === 'thought' && mainChar ? 'thought' : 'summary';

        let centerHtml = '';
        if (barMode === 'thought' && mainChar) {
            const k = getKaomoji(mainChar.name, mainChar.emotion);
            centerHtml = `
                <button type="button" class="msb-mode-btn" data-action="toggle-mode" title="요약 / 속마음 전환">속마음</button>
                <span class="msb-center-text">
                    <strong>${escapeHtml(mainChar.name)}</strong>
                    <span class="msb-inline-kao">${escapeHtml(k)}</span>
                    <span class="msb-quote">“${escapeHtml(mainChar.thought || '...')}”</span>
                </span>
            `;
        } else {
            centerHtml = `
                <button type="button" class="msb-mode-btn" data-action="toggle-mode" title="요약 / 속마음 전환">요약</button>
                <span class="msb-center-text">${escapeHtml(latest.summary || '상태 기록됨')}</span>
            `;
        }

        // 업보(보라색) / 선행(금색) 칩 (변동/임박/발동 시에만 표시)
        const moralChips = [];
        const kData = latest.karma;
        const vData = latest.virtue;

        if (kData.triggered) {
            moralChips.push(`<button type="button" class="msb-chip msb-karma is-alert" data-action="open-user">업보 발동${kData.reason ? ` · ${escapeHtml(kData.reason)}` : ''}</button>`);
        } else if (kData.value >= 85) {
            moralChips.push(`<button type="button" class="msb-chip msb-karma is-alert" data-action="open-user">업보 임박 ${kData.value}</button>`);
        } else if (kData.delta && kData.delta > 0) {
            moralChips.push(`<button type="button" class="msb-chip msb-karma" data-action="open-user">업보 +${kData.delta}${kData.reason ? ` · ${escapeHtml(kData.reason)}` : ''}</button>`);
        }

        if (vData.triggered) {
            moralChips.push(`<button type="button" class="msb-chip msb-virtue is-alert" data-action="open-user">선행 발동${vData.reason ? ` · ${escapeHtml(vData.reason)}` : ''}</button>`);
        } else if (vData.value >= 85) {
            moralChips.push(`<button type="button" class="msb-chip msb-virtue is-alert" data-action="open-user">선행 임박 ${vData.value}</button>`);
        } else if (vData.delta && vData.delta > 0) {
            moralChips.push(`<button type="button" class="msb-chip msb-virtue" data-action="open-user">선행 +${vData.delta}${vData.reason ? ` · ${escapeHtml(vData.reason)}` : ''}</button>`);
        }

        const missingChip = missingLatest
            ? `<button type="button" class="msb-chip msb-missing" data-action="recover-status" title="최근 응답에 상태 블록이 누락되었습니다. 클릭하여 직전 상태를 복구합니다.">상태 누락 · 복구</button>`
            : '';

        // 드로어 탭 (카오모지 없음)
        const tabsHtml = [
            `<button type="button" class="msb-tab ${state.activeTab === 'user' ? 'is-active' : ''}" data-action="tab" data-tab="user">유저</button>`,
            ...latest.chars.map((c, idx) =>
                `<button type="button" class="msb-tab ${state.activeTab === `char:${idx}` ? 'is-active' : ''}" data-action="tab" data-tab="char:${idx}">${escapeHtml(c.name)}</button>`
            ),
            `<button type="button" class="msb-tab ${state.activeTab === 'log' ? 'is-active' : ''}" data-action="tab" data-tab="log">기록</button>`,
        ].join('');

        let drawerBodyHtml = '';
        if (state.isOpen) {
            if (state.activeTab === 'user') {
                drawerBodyHtml = renderUserTab(latest, archivedChars, karmaLogs, virtueLogs);
            } else if (state.activeTab === 'log') {
                drawerBodyHtml = renderLogTab(entries);
            } else if (state.activeTab.startsWith('char:')) {
                const idx = Number(state.activeTab.split(':')[1]);
                const c = latest.chars[idx];
                const prevChar = prev?.chars?.find((pc) => pc.name === c?.name) || null;
                drawerBodyHtml = c ? renderCharTab(c, prevChar, idx) : '';
            }
        }

        bar.innerHTML = `
            <div class="msb-drawer">
                <div class="msb-drawer-head">
                    <div class="msb-tabs">${tabsHtml}</div>
                    <button type="button" class="msb-close-btn" data-action="close" title="닫기 (Alt+S)">✕</button>
                </div>
                <div class="msb-drawer-body">${drawerBodyHtml}</div>
            </div>
            <div class="msb-line" data-action="toggle-drawer">
                ${envText ? `<span class="msb-env" title="${escapeHtml(envText)}">${escapeHtml(envText)}</span><span class="msb-sep">|</span>` : ''}
                <div class="msb-center">${centerHtml}</div>
                <div class="msb-right">
                    ${missingChip}
                    ${moralChips.join('')}
                    <span class="msb-count">${latest.chars.length}명</span>
                    <span class="msb-caret">${state.isOpen ? '▾' : '▴'}</span>
                </div>
            </div>
        `;
    }

    function renderUserTab(latest, archivedChars, karmaLogs, virtueLogs) {
        const k = latest.karma;
        const v = latest.virtue;
        const kStage = getKarmaStage(k.value, k.triggered);
        const vStage = getVirtueStage(v.value, v.triggered);

        const renderLogList = (logs, cls) => {
            if (!logs.length) return '<div class="msb-empty-sub">누적 기록 없음</div>';
            return `<ul class="msb-moral-history">${logs
                .map((l) => `<li><span class="${cls}">${l.triggered ? '발동' : `+${l.delta}`}</span> ${escapeHtml(l.reason || '-')}</li>`)
                .join('')}</ul>`;
        };

        const activeCharsHtml = latest.chars.length
            ? latest.chars
                .map((c, idx) => {
                    const rel = getRelationStage(c.affinity);
                    const kao = getKaomoji(c.name, c.emotion);
                    return `
                        <button type="button" class="msb-char-row" data-action="tab" data-tab="char:${idx}">
                            <div class="msb-char-row-left">
                                <strong>${escapeHtml(c.name)}</strong>
                                <span class="msb-row-emo">${escapeHtml(c.emotion)}</span>
                                <span class="msb-row-kao">${escapeHtml(kao)}</span>
                            </div>
                            <div class="msb-char-row-right">
                                <span class="msb-rel ${rel.cls}">${rel.label}</span>
                                <span class="msb-mini-heart">♥ ${c.affinity}</span>
                                <span class="msb-mini-hp">✚ ${c.hp}</span>
                            </div>
                        </button>
                    `;
                })
                .join('')
            : '<div class="msb-empty-sub">현재 장면에 등장한 인물이 없습니다.</div>';

        const archiveHtml = archivedChars.length
            ? `
                <div class="msb-section">
                    <div class="msb-section-title">장면 밖 인물 (${archivedChars.length})</div>
                    <div class="msb-archive-list">
                        ${archivedChars
                            .map((c) => {
                                const open = !!state.expandedArchive[c.name];
                                const rel = getRelationStage(c.affinity);
                                return `
                                    <div class="msb-archive-item ${open ? 'is-expanded' : ''}">
                                        <button type="button" class="msb-archive-head" data-action="toggle-archive" data-name="${escapeHtml(c.name)}">
                                            <span><strong>${escapeHtml(c.name)}</strong> <span class="msb-muted">${escapeHtml(c.lastLocation || '')}</span></span>
                                            <span><span class="msb-rel ${rel.cls}">${rel.label}</span> ♥ ${c.affinity} · ✚ ${c.hp}</span>
                                        </button>
                                        ${open ? `
                                            <div class="msb-archive-body">
                                                ${c.thought ? `<div class="msb-archive-thought">“${escapeHtml(c.thought)}”</div>` : ''}
                                                <div class="msb-archive-meta">감정: ${escapeHtml(c.emotion || '-')} · 복장: ${escapeHtml(c.outfit || '-')}</div>
                                            </div>
                                        ` : ''}
                                    </div>
                                `;
                            })
                            .join('')}
                    </div>
                </div>
            `
            : '';

        return `
            <div class="msb-moral-grid">
                <div class="msb-moral-card is-karma ${kStage.cls}">
                    <div class="msb-moral-top">
                        <span class="msb-moral-title">업보</span>
                        <span class="msb-moral-stage">${kStage.label}</span>
                        <span class="msb-moral-val">${k.value}<small>/100</small></span>
                    </div>
                    <div class="msb-gauge"><i style="width:${k.value}%"></i></div>
                    ${k.triggered ? `<div class="msb-trigger-note">보복 사건 발동${k.reason ? ` — ${escapeHtml(k.reason)}` : ''}</div>` : ''}
                    ${k.delta && k.delta > 0 ? `<div class="msb-latest-reason">+${k.delta} · ${escapeHtml(k.reason || '변동')}</div>` : ''}
                    ${renderLogList(karmaLogs, 'msb-karma-tag')}
                </div>
                <div class="msb-moral-card is-virtue ${vStage.cls}">
                    <div class="msb-moral-top">
                        <span class="msb-moral-title">선행</span>
                        <span class="msb-moral-stage">${vStage.label}</span>
                        <span class="msb-moral-val">${v.value}<small>/100</small></span>
                    </div>
                    <div class="msb-gauge"><i style="width:${v.value}%"></i></div>
                    ${v.triggered ? `<div class="msb-trigger-note">보답 사건 발동${v.reason ? ` — ${escapeHtml(v.reason)}` : ''}</div>` : ''}
                    ${v.delta && v.delta > 0 ? `<div class="msb-latest-reason">+${v.delta} · ${escapeHtml(v.reason || '변동')}</div>` : ''}
                    ${renderLogList(virtueLogs, 'msb-virtue-tag')}
                </div>
            </div>

            <div class="msb-section">
                <div class="msb-section-title">현재 장면 인물 (${latest.chars.length})</div>
                <div class="msb-char-list">${activeCharsHtml}</div>
            </div>

            ${archiveHtml}
        `;
    }

    function renderCharTab(c, prevChar, idx) {
        const rel = getRelationStage(c.affinity);
        const kao = getKaomoji(c.name, c.emotion);

        if (state.editMode) {
            return `
                <form class="msb-edit-form" data-action="save-edit" data-char-idx="${idx}">
                    <div class="msb-edit-head">
                        <strong>${escapeHtml(c.name)} 상태 보정</strong>
                        <div class="msb-edit-actions">
                            <button type="submit" class="msb-btn-primary">저장</button>
                            <button type="button" class="msb-btn-ghost" data-action="cancel-edit">취소</button>
                        </div>
                    </div>
                    <div class="msb-edit-grid">
                        <label>감정<input name="emotion" value="${escapeHtml(c.emotion)}" /></label>
                        <label>호감도 (0~100)<input name="affinity" type="number" min="0" max="100" value="${c.affinity}" /></label>
                        <label>HP (0~100)<input name="hp" type="number" min="0" max="100" value="${c.hp}" /></label>
                        <label>속마음<input name="thought" value="${escapeHtml(c.thought)}" /></label>
                        <label>외형<input name="appearance" value="${escapeHtml(c.appearance)}" /></label>
                        <label>복장<input name="outfit" value="${escapeHtml(c.outfit)}" /></label>
                        <label>자세<input name="pose" value="${escapeHtml(c.pose)}" /></label>
                        <label>능력치<input name="stats" value="${escapeHtml(c.stats)}" /></label>
                        <label class="msb-span-2">소지품<input name="items" value="${escapeHtml(c.items)}" /></label>
                    </div>
                </form>
            `;
        }

        return `
            <div class="msb-char-header">
                <div class="msb-char-title-group">
                    <strong class="msb-char-name">${escapeHtml(c.name)}</strong>
                    <span class="msb-char-emo">${renderDiffText(c.emotion, prevChar?.emotion)}</span>
                    <button type="button" class="msb-kao-btn" data-action="cycle-kao" data-name="${escapeHtml(c.name)}" data-emo="${escapeHtml(c.emotion)}" title="클릭하여 다른 표정 보기">${escapeHtml(kao)}</button>
                </div>
                <div class="msb-char-head-right">
                    <span class="msb-rel ${rel.cls}">${rel.label}</span>
                    <button type="button" class="msb-btn-ghost" data-action="start-edit">보정</button>
                </div>
            </div>

            <div class="msb-bars-row">
                <div class="msb-bar-item">
                    <div class="msb-bar-label"><span>호감도</span><strong class="msb-mini-heart">♥ ${c.affinity}</strong></div>
                    <div class="msb-gauge is-heart"><i style="width:${c.affinity}%"></i></div>
                </div>
                <div class="msb-bar-item">
                    <div class="msb-bar-label"><span>HP</span><strong class="msb-mini-hp">✚ ${c.hp}</strong></div>
                    <div class="msb-gauge is-hp"><i style="width:${c.hp}%"></i></div>
                </div>
            </div>

            ${c.thought ? `<div class="msb-thought-box">“${renderDiffText(c.thought, prevChar?.thought)}”</div>` : ''}

            <div class="msb-detail-list">
                <div class="msb-detail-row"><span class="msb-dk">외형</span><span class="msb-dv">${renderDiffText(c.appearance, prevChar?.appearance)}</span></div>
                <div class="msb-detail-row"><span class="msb-dk">복장</span><span class="msb-dv">${renderDiffText(c.outfit, prevChar?.outfit)}</span></div>
                <div class="msb-detail-row"><span class="msb-dk">자세</span><span class="msb-dv">${renderDiffText(c.pose, prevChar?.pose)}</span></div>
                <div class="msb-detail-row"><span class="msb-dk">능력치</span><span class="msb-dv">${renderStats(c.stats)}</span></div>
                <div class="msb-detail-row"><span class="msb-dk">소지품</span><span class="msb-dv">${renderDiffText(c.items, prevChar?.items)}</span></div>
            </div>
        `;
    }

    function renderLogTab(entries) {
        const q = state.searchQuery.trim().toLowerCase();
        const filtered = entries.slice().reverse().filter((e) => {
            if (!q) return true;
            const hay = `${e.time} ${e.location} ${e.weather} ${e.summary} ${e.karma.reason} ${e.virtue.reason}`.toLowerCase();
            return hay.includes(q);
        });

        let lastSceneKey = '';
        const listHtml = filtered.length
            ? filtered
                .map((e) => {
                    const sceneKey = `${e.location || ''}`;
                    let divider = '';
                    if (sceneKey && sceneKey !== lastSceneKey) {
                        lastSceneKey = sceneKey;
                        const label = [e.location, e.weather].filter(Boolean).join(' · ');
                        divider = `<div class="msb-scene-div"><span>${escapeHtml(label)}</span></div>`;
                    }

                    const chips = [];
                    if (e.karma.triggered) {
                        chips.push(`<span class="msb-log-chip is-karma">업보 발동${e.karma.reason ? ` · ${escapeHtml(e.karma.reason)}` : ''}</span>`);
                    } else if (e.karma.delta && e.karma.delta > 0) {
                        chips.push(`<span class="msb-log-chip is-karma">업보 +${e.karma.delta}${e.karma.reason ? ` · ${escapeHtml(e.karma.reason)}` : ''}</span>`);
                    }
                    if (e.virtue.triggered) {
                        chips.push(`<span class="msb-log-chip is-virtue">선행 발동${e.virtue.reason ? ` · ${escapeHtml(e.virtue.reason)}` : ''}</span>`);
                    } else if (e.virtue.delta && e.virtue.delta > 0) {
                        chips.push(`<span class="msb-log-chip is-virtue">선행 +${e.virtue.delta}${e.virtue.reason ? ` · ${escapeHtml(e.virtue.reason)}` : ''}</span>`);
                    }

                    return `
                        ${divider}
                        <div class="msb-log-item">
                            <div class="msb-log-meta">
                                <span>${escapeHtml([e.time, e.location].filter(Boolean).join(' · '))}</span>
                                ${chips.length ? `<span class="msb-log-chips">${chips.join('')}</span>` : ''}
                            </div>
                            <div class="msb-log-summary">${escapeHtml(e.summary || '-')}</div>
                        </div>
                    `;
                })
                .join('')
            : '<div class="msb-empty-sub">표시할 기록이 없습니다.</div>';

        return `
            <div class="msb-log-search-wrap">
                <input type="text" class="msb-log-search" data-action="search-log" placeholder="요약, 장소, 업보·선행 사유 검색..." value="${escapeHtml(state.searchQuery)}" />
            </div>
            <div class="msb-log-list">${listHtml}</div>
        `;
    }

    async function saveCharacterEdit(form) {
        const ctx = getCtx();
        const history = collectHistory();
        if (!ctx || !history.latest) return;

        const charIdx = Number(form.dataset.charIdx);
        const updated = JSON.parse(JSON.stringify(history.latest));
        const target = updated.chars[charIdx];
        if (!target) return;

        const fd = new FormData(form);
        target.emotion = String(fd.get('emotion') || '').trim();
        target.affinity = Math.max(0, Math.min(100, Number(fd.get('affinity')) || 0));
        target.hp = Math.max(0, Math.min(100, Number(fd.get('hp')) || 0));
        target.thought = String(fd.get('thought') || '').trim();
        target.appearance = String(fd.get('appearance') || '').trim();
        target.outfit = String(fd.get('outfit') || '').trim();
        target.pose = String(fd.get('pose') || '').trim();
        target.stats = String(fd.get('stats') || '').trim();
        target.items = String(fd.get('items') || '').trim();

        const newXml = buildStatusXml(updated);
        const msg = ctx.chat[history.latest.msgIdx];
        if (msg && typeof msg.mes === 'string') {
            msg.mes = msg.mes.replace(/<status>[\s\S]*?<\/status>/i, newXml);
            if (typeof ctx.saveChat === 'function') await ctx.saveChat();
        }
        state.editMode = false;
        renderBar();
        scheduleHideAllStatuses();
    }

    async function recoverMissingStatus() {
        const ctx = getCtx();
        const history = collectHistory();
        if (!ctx || !history.latest || history.lastAiIdx < 0) return;

        const msg = ctx.chat[history.lastAiIdx];
        if (!msg || /<status>/i.test(msg.mes || '')) return;

        msg.mes = `${(msg.mes || '').trimEnd()}\n\n${history.latest.rawBlock}`;
        if (typeof ctx.saveChat === 'function') await ctx.saveChat();
        renderBar();
        scheduleHideAllStatuses();
    }

    function bindBarEvents(bar) {
        bar.addEventListener('click', async (e) => {
            const actionEl = e.target.closest('[data-action]');
            if (!actionEl) return;
            const action = actionEl.dataset.action;

            if (action === 'toggle-drawer') {
                state.isOpen = !state.isOpen;
                state.editMode = false;
                renderBar();
                return;
            }

            e.stopPropagation();

            if (action === 'close') {
                state.isOpen = false;
                state.editMode = false;
                renderBar();
            } else if (action === 'toggle-mode') {
                const s = getSettings();
                s.barMode = s.barMode === 'thought' ? 'summary' : 'thought';
                saveSettings();
                renderBar();
            } else if (action === 'open-user') {
                state.isOpen = true;
                state.activeTab = 'user';
                state.editMode = false;
                renderBar();
            } else if (action === 'tab') {
                state.activeTab = actionEl.dataset.tab;
                state.editMode = false;
                renderBar();
            } else if (action === 'cycle-kao') {
                cycleKaomoji(actionEl.dataset.name, actionEl.dataset.emo);
                renderBar();
            } else if (action === 'toggle-archive') {
                const name = actionEl.dataset.name;
                state.expandedArchive[name] = !state.expandedArchive[name];
                renderBar();
            } else if (action === 'start-edit') {
                state.editMode = true;
                renderBar();
            } else if (action === 'cancel-edit') {
                state.editMode = false;
                renderBar();
            } else if (action === 'recover-status') {
                await recoverMissingStatus();
            }
        });

        bar.addEventListener('input', (e) => {
            if (e.target.matches('[data-action="search-log"]')) {
                state.searchQuery = e.target.value;
                const pos = e.target.selectionStart;
                renderBar();
                const nextInput = bar.querySelector('[data-action="search-log"]');
                if (nextInput) {
                    nextInput.focus();
                    nextInput.setSelectionRange(pos, pos);
                }
            }
        });

        bar.addEventListener('submit', async (e) => {
            const form = e.target.closest('[data-action="save-edit"]');
            if (!form) return;
            e.preventDefault();
            e.stopPropagation();
            await saveCharacterEdit(form);
        });
    }

    // =========================================================================
    // 실리태번 확장 설정 패널 (내장 ON / 분리 OFF 전환)
    // =========================================================================
    function mountSettingsPanel() {
        const container = document.getElementById('extensions_settings2') || document.getElementById('extensions_settings');
        if (!container || document.getElementById('msb-settings-root')) return;

        const s = getSettings();
        const root = document.createElement('div');
        root.id = 'msb-settings-root';
        root.className = 'inline-drawer';
        root.innerHTML = `
            <div class="inline-drawer-toggle inline-drawer-header">
                <b>Minimal Status Bar</b>
                <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
            </div>
            <div class="inline-drawer-content msb-settings-body">
                <label class="checkbox_label">
                    <input id="msb-opt-inject" type="checkbox" ${s.injectPrompt ? 'checked' : ''} />
                    <span>프롬프트 자동 주입 (ON: 내장 버전 / OFF: 프리셋 분리 사용)</span>
                </label>
                <label class="checkbox_label">
                    <input id="msb-opt-hide" type="checkbox" ${s.hideInChat ? 'checked' : ''} />
                    <span>채팅 본문에서 &lt;status&gt; 자동 숨김</span>
                </label>
                <div class="msb-settings-row">
                    <label>
                        <span>주입 위치</span>
                        <select id="msb-opt-pos" class="text_pole">
                            <option value="1" ${Number(s.promptPosition) === 1 ? 'selected' : ''}>채팅 내부 (Depth 지정)</option>
                            <option value="0" ${Number(s.promptPosition) === 0 ? 'selected' : ''}>메인 프롬프트 뒤</option>
                        </select>
                    </label>
                    <label>
                        <span>Depth</span>
                        <input id="msb-opt-depth" type="number" min="0" max="20" class="text_pole" value="${Number(s.promptDepth) || 1}" />
                    </label>
                </div>
                <label class="msb-prompt-label">
                    <span>내장 상태 기록 규칙 프롬프트</span>
                    <textarea id="msb-opt-prompt" class="text_pole" rows="8">${escapeHtml(s.customPrompt)}</textarea>
                </label>
                <button type="button" id="msb-opt-reset" class="menu_button">프롬프트 기본값 복원</button>
            </div>
        `;

        container.appendChild(root);

        root.querySelector('#msb-opt-inject').addEventListener('change', (e) => {
            getSettings().injectPrompt = e.target.checked;
            saveSettings();
            syncExtensionPrompt();
        });

        root.querySelector('#msb-opt-hide').addEventListener('change', (e) => {
            getSettings().hideInChat = e.target.checked;
            saveSettings();
            if (e.target.checked) {
                scheduleHideAllStatuses();
            } else {
                document.querySelectorAll('.msb-hidden-status').forEach((el) => el.classList.remove('msb-hidden-status'));
            }
        });

        root.querySelector('#msb-opt-pos').addEventListener('change', (e) => {
            getSettings().promptPosition = Number(e.target.value);
            saveSettings();
            syncExtensionPrompt();
        });

        root.querySelector('#msb-opt-depth').addEventListener('input', (e) => {
            getSettings().promptDepth = Math.max(0, Number(e.target.value) || 0);
            saveSettings();
            syncExtensionPrompt();
        });

        root.querySelector('#msb-opt-prompt').addEventListener('input', (e) => {
            getSettings().customPrompt = e.target.value;
            saveSettings();
            syncExtensionPrompt();
        });

        root.querySelector('#msb-opt-reset').addEventListener('click', () => {
            const st = getSettings();
            st.customPrompt = DEFAULT_PROMPT;
            root.querySelector('#msb-opt-prompt').value = DEFAULT_PROMPT;
            saveSettings();
            syncExtensionPrompt();
        });
    }

    // =========================================================================
    // 초기화 및 이벤트 바인딩
    // =========================================================================
    function init() {
        const ctx = getCtx();
        if (!ctx) return;

        mountSettingsPanel();
        syncExtensionPrompt();
        renderBar();
        scheduleHideAllStatuses();

        const { eventSource, event_types } = ctx;
        const onUpdate = () => {
            renderBar();
            scheduleHideAllStatuses();
        };

        [
            event_types?.CHARACTER_MESSAGE_RENDERED,
            event_types?.USER_MESSAGE_RENDERED,
            event_types?.CHAT_CHANGED,
            event_types?.MESSAGE_EDITED,
            event_types?.MESSAGE_DELETED,
            event_types?.MESSAGE_SWIPED,
            event_types?.MESSAGE_UPDATED,
            event_types?.GENERATION_ENDED,
        ]
            .filter(Boolean)
            .forEach((ev) => eventSource.on(ev, onUpdate));

        if (event_types?.STREAM_TOKEN_RECEIVED) {
            eventSource.on(event_types.STREAM_TOKEN_RECEIVED, scheduleHideAllStatuses);
        }

        // #chat DOM 변화 감시 (스트리밍·재렌더링 시 깜빡임 방지)
        const chatEl = document.getElementById('chat');
        if (chatEl) {
            const obs = new MutationObserver(() => scheduleHideAllStatuses());
            obs.observe(chatEl, { childList: true, subtree: true });
        }

        // Alt + S 단축키
        document.addEventListener('keydown', (e) => {
            if (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 's') {
                e.preventDefault();
                state.isOpen = !state.isOpen;
                state.editMode = false;
                renderBar();
            }
        });
    }

    if (window.jQuery) {
        window.jQuery(() => setTimeout(init, 200));
    } else {
        window.addEventListener('DOMContentLoaded', () => setTimeout(init, 200));
    }
})();
