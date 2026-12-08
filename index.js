(function () {
    const EXT_KEY = 'status_letter_ext';
    const PROMPT_KEY = 'status_letter_prompt';
    const BAR_ID = 'st-minimal-status-bar';

    const DEFAULT_PROMPT = `[필수 시스템 규칙: 스테이터스 레터]
다른 형식(<state>, <choices> 등)과 완전히 별개로, 모든 응답 출력(</choices> 포함)이 끝난 진짜 맨 마지막 줄에 반드시 아래 <status> 블록을 추가한다.
- <state> 블록은 <status>를 대신할 수 없으며, 직전 턴에 <status>가 누락되었더라도 이번 응답에서는 무조건 출력한다.
- 본문이 외국어로 작성되더라도 <status> 블록 안의 항목명과 내용은 반드시 한국어로 적는다.
- 항목 이름과 순서를 바꾸지 않는다. 코드블록·굵게·글머리 기호(-) 같은 마크다운을 절대 쓰지 않는다.
- 모든 항목은 짧게 쓴다. 숫자 항목을 뺀 나머지는 각각 15자 안팎.
- {{user}}를 '당신', '너'라고 부르지 않고 이름({{user}})으로 쓴다.
- <user> 블록에는 {{user}}의 현재 상태를 적는다.
  · 감정: 본문에 드러난 {{user}}의 겉분위기·태도 낱말 1~2개 (예: 여유, 경계, 집중).
  · HP는 0~100, 컨디션은 신체·피로 상태(예: 양호, 가벼운 피로, 왼팔 찰과상).
- 현재 장면에 있거나 방금 대화·설전한 인물마다 <char> 블록을 하나씩(중요한 순서로 최대 6명) 반드시 쓴다. {{user}}는 <char>에 쓰지 않는다. 장면을 완전히 떠난 인물은 뺀다.
- 감정: 지금 감정을 한국어 낱말 1~2개로 (예: 설렘, 당황, 경계, 혐오, 우려).
- 속마음: 그 인물이 말하지 않는 진짜 생각, 1인칭 한국어 한 문장.
- 호감도(그 인물이 {{user}}에게 느끼는 호감)·HP는 0~100. 직전 상태에서 이어서 1~5씩 움직인다.
- 업보·선행은 오직 {{user}} 본인이 이번 턴에 직접 행한 명확한 선악 행동만 판정한다(0~100).
  · NPC의 행동·압박·감정이나, 단순 설전·기싸움·협상·도발·오만한 태도·재치 있는 응수는 악행이나 선행이 아니므로 반드시 0(무변동)으로 둔다.
  · 무변동(0): 일상 대화, 설전·기싸움·도발·허세, 거래·협상, 피해 없는 사익, 단순 예의, 대가 있는 업무
  · 경미(1~3): 업보(거짓말·비방·작은 이기심으로 타인에게 피해) / 선행(친절·양보·위로·소소한 호의)
  · 보통(4~7): 업보(협박·사기·절도·방관·경상) / 선행(대가 없는 도움·비밀 보호·위험 방지)
  · 중대(8~12): 업보(배신·중상·누명·파멸 유도) / 선행(손해 감수 구출·희생·용서)
  · 극단(13~15): 업보(살해·고문·대규모 피해) / 선행(목숨 건 구원·다수 구출)
  · 수단과 결과가 엇갈리는 회색지대 행동은 해당하는 쪽을 둘 다 반영한다.
- 업보·선행 출력 형식: 변동이 없으면 직전 숫자만 적는다(예: 42). 변동이 있을 때만 '누적점수 (+증감, {{user}}의 행동 사유)' 형식으로 적는다(예: 42 (+5, 거짓 밀서로 함정 유도)). 턴 요약 문장을 사유에 복사하지 않는다.
- 업보가 100에 닿으면 악행이 되돌아오는 큰 사건을, 선행이 100에 닿으면 보답받는 큰 사건을 그 응답에서 일으키고 해당 수치를 0으로 되돌리며 '0 (보복 발동, 사유)' 또는 '0 (보답 발동, 사유)'로 적는다.
- 요약: 지금까지의 흐름을 한국어 1문장으로.

<status>
시간: 
장소: 
날씨: 
<user>
신분: 
감정: 
HP: 
컨디션: 
복장: 
능력치: 
소지품: 
</user>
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
        enabled: true,
        injectPrompt: true,
        hideInChat: true,
        showRecoverBtn: false,
        theme: 'samgukji',     // 'letter' | 'samgukji'
        barLayout: 'compact',  // 'compact' (시간·장소만) | 'summary' (요약 포함)
        detailMode: 'slim',    // 'slim' (외형·복장·자세 제외) | 'outfit' (복장만) | 'full' (전체)
        promptPosition: 1,
        promptDepth: 0,
        customPrompt: DEFAULT_PROMPT,
        barMode: 'summary',
    };

    const KAOMOJI_DB = [
        { k: ['설렘', '두근', '심쿵', '호감', '사랑', '애정', '좋아', '반함', '연심'], v: ['(♡˙︶˙♡)', '(⁄ ⁄•⁄ω⁄•⁄ ⁄)', '(｡♥‿♥｡)', '(˶˃ ᵕ ˂˶)', '(♡ˊ͈ ꒳ ˋ͈)', '(///∇///)', '( ˶ˆ꒳ˆ˵ )', '(*ﾉωﾉ)', '( ˘ ³˘)♥', '(♡˙³˙)'] },
        { k: ['기쁨', '행복', '즐거', '신남', '환희', '미소', '웃음', '유쾌', '기분좋'], v: ['(≧▽≦)', '( ˙꒳​˙ )', '(*^▽^*)', '(๑˃̵ᴗ˂̵)و', '(✿◠‿◠)', '(´▽`ʃ♡ƪ)', '(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧', '٩(ˊᗜˋ*)و', '(❁´◡`❁)', '(•̀ᴗ•́)و'] },
        { k: ['온화', '평온', '안도', '편안', '차분', '느긋', '여유', '다정', '부드러'], v: ['( ˘ ᵕ ˘ )', '(´ー｀)', '( ᴗ ̫ ᴗ )', '( ⁎ᵕᴗᵕ⁎ )', '(˘︶˘).｡.:*♡', '(´-ω-`)', '( ˘ω˘ )', '(ˊᵕˋ)', '( ᵕ́ૢ‧̮ᵕ̀ૢ)‧̊·*', '(´◡`)'] },
        { k: ['경계', '의심', '불신', '견제', '예민', '긴장', '조심', '살핌', '경직'], v: ['(¬_¬ )', '(눈_눈)', '(・_・;)', '( ⚆ _ ⚆ )', '(ー_ー;)', '(-_-メ)', '(・へ・)', '(ಠ_ಠ)', '( ･ั﹏･ั)', '( ･᷄ὢ･᷅ )'] },
        { k: ['당황', '곤란', '난처', '허둥', '어쩔', '당혹', '쩔쩔', '당황스'], v: ['(°ロ°;)', '(;° ロ°)', '(・・;)', '(ﾟДﾟ;)', '(;´д｀)', '(⊙_⊙;)', '(°□°;)', '(;・∀・)', '(;;;*_*)', '(°▽°;)'] },
        { k: ['놀람', '충격', '경악', '깜짝', '헉', '멘붕', '경이'], v: ['(⊙_⊙)', '(ﾟoﾟ;;', '(°Д°)', 'Σ(°△°|||)', '(ΩДΩ)', 'Σ(ﾟДﾟ)', '(ﾟдﾟ)！', '((((；ﾟДﾟ))))', '(O_O;)', '( ﾟДﾟ)'] },
        { k: ['분노', '화남', '격노', '열받', '짜증', '성남', '울컥', '분개', '적의'], v: ['(╬ಠ益ಠ)', '( ` ω ´ )', '(ಠ_ಠ)', '(ง •̀_•́)ง', '(╯°□°)╯︵ ┻━┻', '(メ｀ロ´)', '(-"-;)', '(｀Д´*)', '(ノಠ益ಠ)ノ', '(╬ Ò﹏Ó)'] },
        { k: ['냉정', '무표정', '무심', '냉담', '차가', '건조', '담담', '침착', '냉철'], v: ['(・_・)', '(ー_ー)', '( -_- )', '(￣ー￣)', '(・-・)', '( ˙-˙ )', '(￣_￣)', '(._. )', '(ㅡ_ㅡ)', '( ﾟ_ﾟ )'] },
        { k: ['슬픔', '우울', '눈물', '비통', '서러', '울음', '상심', '절망', '침울'], v: ['(っ˘̩╭╮˘̩)っ', '(;_;)', '(´；ω；`)', '(T_T)', '(ಥ﹏ಥ)', '(｡•́︿•̀｡)', '(ノД`)・゜・。', '(つ﹏<)･ﾟ｡', '( ; ω ; )', '(இ﹏இ`｡)'] },
        { k: ['불안', '초조', '걱정', '두려', '공포', '겁', '떨림', '위축', '긴박', '우려'], v: ['(；´д｀)ゞ', '(´･_･`)', '( ;´ - `;)', '((+_+))', '(´·ω·`)', '(;°;ω;°;)', '(⊙﹏⊙)', '(´Д｀;)', '((´д｀))', '(°﹏°;)'] },
        { k: ['능글', '계략', '음흉', '여유만만', '장난', '놀림', '짖궂', '도발', '기싸움', '흥미진진'], v: ['(¬‿¬ )', '(￣ー￣)ﾆﾔﾘ', '( ͡° ͜ʖ ͡°)', '( ‾́ ◡ ‾́ )', '(¯﹃¯)', '(✧ω✧)', '( ･ิω･ิ)', '(￣ω￣;)', '( ՞ਊ ՞)', '(¬_¬)ﾉ'] },
        { k: ['결의', '비장', '집중', '진지', '각오', '단호', '의지', '투지', '몰입'], v: ['(ง •̀_•́)ง', '( •̀ ω •́ )✧', '(•̀_•́)', '(๑•̀ㅂ•́)و✧', '( ｰ`дｰ´)ｷﾘｯ', '(｀・ω・´)', '( •̀_•́ )', '(ง •̀_•́)ง✧', '(•̀o•́)ง', '( •̀ᴗ•́ )و'] },
        { k: ['부끄', '수줍', '민망', '얼굴붉', '쑥스', '창피', '머쓱', '어색'], v: ['(*/ω＼*)', '(〃ﾉωﾉ)', '(⁄ ⁄•⁄-⁄•⁄ ⁄)', '(｡ﾉω＼｡)', '(//∇//)', '(〃▽〃)', '(´///ω///`)', '( ⸝⸝•ᴗ•⸝⸝ )', '(*ﾉ∀`*)', '(〃ﾟ3ﾟ〃)'] },
        { k: ['피곤', '졸림', '지침', '나른', '무기력', '탈진', '허탈', '체념', '피로'], v: ['(－_－) zzZ', '(´〜｀*) zzz', '(=_=)', '(´-ωก`)', '( ˘o˘ )', '(:3[▓▓]', '(¦3[▓▓]', '(´Д⊂ヽ', '(-_-;)', '( × _ × )'] },
        { k: ['호기심', '궁금', '흥미', '관심', '의아', '갸웃', '의문', '탐구', '주시'], v: ['(・_・?)', '(・・?)', '(?_?)', '( ˙꒳​˙ )?', '(・ω・?)', '( ﾟдﾟ)?', '(⊙_☉)?', '(・∀・?)', '(´･ω･`)?', '( ˘•ω•˘ )?'] },
        { k: ['거만', '비웃', '경멸', '조소', '한심', '오만', '우월', '냉소'], v: ['(￣^￣)', '( ￣っ￣)', '(￢_￢)', '(￣へ￣)', '( ˘ ³˘)ﾉ', '(¬_¬")', '(￣ー￣)ゞ', '( ‾ʖ̫‾)', '( ´_ゝ`)', '(눈_눈)'] },
        { k: ['삐짐', '툴툴', '심통', '토라', '투정', '불만', '시무룩', '뾰루퉁'], v: ['(˘･з･˘)', '( `ε´ )', '(・3・)', '(´ε｀ )', '( ｰ̀εｰ́ )', '( ˘•~•˘ )', '(´・ω・`)', '(｡•́ - •̀｡)', '( ･ั₃･ั)', '(=`ｪ´=)'] },
        { k: ['집착', '얀데레', '광기', '섬뜩', '소름', '서늘', '위험', '살기', '압박'], v: ['(◉‿◉)', '(◎_◎;)', '( ◜‿◝ )', '(⊙ᗜ⊙)', '(눈‿눈)', '(✿◡‿◡)', '( ﾟ∀ﾟ)', '(●´ω｀●)', '(◉_◉)', '(✧∀✧)'] },
        { k: ['아련', '그리움', '애틋', '회상', '쓸쓸', '외로', '허전', '공허', '고독'], v: ['(´･_･`)', '( ˘_˘ )', '(´-`).｡oO', '( ._.)', '(´・ω・`)', '( ｡･-･｡ )', '(´；д；`)', '( ᵕ_ᵕ̩̩ )', '( ･-･ )', '(´ー` )'] },
        { k: ['애교', '어리광', '귀여', '앙탈', '응석', '매달', '살갑'], v: ['(｡•ㅅ•｡)♡', '(๑>ᴗ<๑)', '(つ≧▽≦)つ', '(っ´ω`c)', '( ˘ ³˘)♥', '(๑•́ ₃ •̀๑)', '(*/ω＼*)', '(≧◡≦)', '(・ω<)', '(✿╹◡╹)'] },
        { k: ['질투', '시기', '심술', '째려', '독점'], v: ['(눈_눈)', '(￢_￢;)', '( `皿´ )', '( ･᷅ὢ･᷅ )', '(ー_ーメ)', '( •̀_•́ )', '(╬ Ò﹏Ó)', '(￣^￣)ゞ', '(¬_¬ )', '( ` ω ´ )'] },
        { k: ['죄책', '미안', '사과', '후회', '반성', '자책', '송구', '안타'], v: ['m(_ _)m', '(´；ω；`)', '(｡•́︿•̀｡)', '(;´Д｀)', '(._.` )', '(｡ŏ﹏ŏ)', '(´･_･`)', '(人 •͈ᴗ•͈)', '(´；д；`)', '( ˃̣̣̥ω˂̣̣̥ )'] },
        { k: ['감사', '고마', '감동', '뭉클', '기특', '뿌듯', '자랑', '존경'], v: ['(人 •͈ᴗ•͈)', '(´▽`ʃ♡ƪ)', '(๑˃̵ᴗ˂̵)و', '(❁´◡`❁)', '(ﾉ´ヮ`)ﾉ*: ･ﾟ', '(´；ω；`)♡', '(*˘︶˘*).｡.:*♡', '( ⁎ᵕᴗᵕ⁎ )', '(♡´▽`♡)', 'ヽ(>∀<☆)ノ'] },
        { k: ['고민', '생각', '사색', '숙고', '계산', '갈등', '망설', '관찰', '분석'], v: ['( ˘•ω•˘ )', '(´-ω-`)', '(ー_ー;)', '(・へ・)', '(´・_・`)', '( ˙-˙ )', '(￣~￣;)', '(;´･ω･)', '( ˘-˘ )', '(´･_･`)'] },
        { k: ['어이', '황당', '허무', '헛웃', '기막', '실소', '멍'], v: ['(・_・;)', '(￣▽￣;)', '( ˙-˙ )', '¯\\_(ツ)_/¯', '(ﾟ∀ﾟ;)', '(;´∀｀)', '(￣∀￣;)', '( ﾟ,_ゝﾟ)', '(・∀・;)', '(´-∀-`；)'] },
        { k: ['고통', '아픔', '부상', '괴로', '신음', '기절', '위독', '고뇌'], v: ['(>﹏<)', '(×_×;)', '(ノ_<。)', '(;´д｀)', '(つД`)', '(X_X)', '(+_+)', '(｡•́︿•̀｡)', '(´Д｀;)', '(＠_＠;)'] },
        { k: ['취함', '알딸', '몽롱', '어지', '헤롱', '혼란', '어리둥절'], v: ['(@_@)', '(＠_＠;)', '(~_~;)', '(〃´o｀)=3', '( ˘▽˘)っ♨', '(´∀｀*)', '( ˊ̱˂˃ˋ̱ )', '(๑¯ω¯๑)', '(´-ω-｀)', '(°∀° )'] },
        { k: ['자신', '당당', '승리', '기세', '통쾌', '만족', '확신'], v: ['( •̀ ω •́ )✧', '(￣^￣)ゞ', '(๑•̀ㅂ•́)و✧', '( ｰ`дｰ´)', 'ヽ(•̀ω•́ )ゝ', '(✧ω✧)', '( • ̀ω•́ )✧', '(•̀ᴗ•́)و', '(￣▽￣)V', '(≧∇≦)b'] },
        { k: ['배고', '식욕', '먹방', '맛있', '군침'], v: ['(๑´ڡ`๑)', '(´～｀)', '(¯﹃¯)', '( ˘▽˘)っ', '(っ˘ڡ˘ς)', '(๑´ㅂ`๑)', '(๑˃̵ᴗ˂̵)', 'ψ(｀∇´)ψ', '( ´∀`)', '(๑•̀ㅂ•́)و'] },
        { k: ['숨김', '훔쳐', '몰래', '은밀', '조용', '비밀', '눈치'], v: ['|ω・)', '|дﾟ)', '壁|ω･`)', '(・ω|', '|･ω･`)', '( ˙꒳​˙ )', '(/ω＼)', '(¬_¬ )', '( ･×･ )', '( ˘ ³˘)'] },
        { k: ['도망', '회피', '급함', '바쁨', '분주'], v: ['ε=ε=┏( >_<)┛', '三( o･ω･)o', '(((┏(;￣▽￣)┛', 'ε=ε=(っ*´□`)っ', '┗(｀ー´)┓', 'ヽ(￣д￣;)ノ', 'ε=(/*~▽)/', '(((((;°Д°)'] },
        { k: ['고양이', '냥', '동물', '순함', '폭신'], v: ['(=^･ω･^=)', '(=´ω`=)', '(=①ω①=)', '(=｀ω´=)', '(^・ω・^ )', '(=^･^=)', '(=^･ｪ･^=)', 'ฅ^•ﻌ•^ฅ', '(ﾐⓛᆽⓛﾐ)', '(=ＴェＴ=)'] },
    ];
    const DEFAULT_KAOMOJIS = ['(・_・)', '( ˙-˙ )', '(´ー｀)', '( ˘ ᵕ ˘ )', '(・_・;)'];
    const EMPTY_PLACEHOLDERS = new Set(['', '-', '—', '–', '없음', '미정', 'n/a', 'none', 'null', '불명', '모름']);

    const state = {
        isOpen: false,
        activeTab: 'user',       // 'user' | 'char:0' | 'archive:이름' | 'log'
        archiveTrayOpen: false,  // 장면 밖 접이식 트레이
        karmaOpen: false,        // 업보 이력 (기본 접힘)
        virtueOpen: false,       // 선행 이력 (기본 접힘)
        editMode: false,
        userEditMode: false,
        searchQuery: '',
        kaomojiIndexMap: {},
        lastRenderedTab: 'user',
        initialized: false,
    };

    function getCtx() {
        return window.SillyTavern?.getContext?.() || null;
    }

    function getPersonaName() {
        const ctx = getCtx();
        const candidates = [
            ctx?.name1,
            typeof ctx?.substituteParams === 'function' ? ctx.substituteParams('{{user}}') : '',
            window.name1,
        ];
        for (const c of candidates) {
            const name = String(c || '').trim();
            if (name && name !== '{{user}}') return name;
        }
        return '유저';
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

    function applyBodyFlags() {
        const s = getSettings();
        const hideActive = Boolean(s.enabled && s.hideInChat);
        document.body?.classList.toggle('msb-hide-active', hideActive);
        if (!hideActive) {
            document.querySelectorAll('.msb-hidden-status').forEach((el) => {
                el.classList.remove('msb-hidden-status');
            });
        }
    }

    function syncExtensionPrompt() {
        const ctx = getCtx();
        if (!ctx || typeof ctx.setExtensionPrompt !== 'function') return;
        const s = getSettings();
        const inPrompt = ctx.extension_prompt_types?.IN_PROMPT ?? 0;
        const inChat = ctx.extension_prompt_types?.IN_CHAT ?? 1;
        const sysRole = ctx.extension_prompt_roles?.SYSTEM ?? 0;
        const pos = Number(s.promptPosition) === 0 ? inPrompt : inChat;
        const depth = Math.max(0, Number(s.promptDepth) || 0);
        const text = (s.enabled && s.injectPrompt) ? (s.customPrompt || DEFAULT_PROMPT) : '';
        try {
            ctx.setExtensionPrompt(PROMPT_KEY, text, pos, depth, false, sysRole);
        } catch (err) {
            console.warn('[스테이터스 레터] setExtensionPrompt error:', err);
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

    function detectLightTheme() {
        try {
            const m = String(getComputedStyle(document.body).color || '').match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
            if (m) {
                const textLum = 0.299 * Number(m[1]) + 0.587 * Number(m[2]) + 0.114 * Number(m[3]);
                return textLum < 135;
            }
        } catch (_) {}
        return false;
    }

    function isPlaceholder(val) {
        return EMPTY_PLACEHOLDERS.has(String(val || '').trim().toLowerCase());
    }

    function normalizeStatusLines(text) {
        return String(text || '')
            .split(/\r?\n/)
            .map((line) =>
                line
                    .replace(/^\s*(?:[-*•·>]+|\d+[.)])\s+/, '')
                    .replace(/\*\*/g, '')
                    .replace(/__/g, '')
                    .replace(/`/g, '')
                    .trimEnd()
            )
            .join('\n');
    }

    function extractFieldAny(block, keys) {
        const keyList = Array.isArray(keys) ? keys : [keys];
        const regex = new RegExp(`^[ \\t]*(?:${keyList.join('|')})[ \\t]*[:：][ \\t]*(.*)$`, 'mi');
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

    function parseUserChunk(rawChunk) {
        const chunk = normalizeStatusLines(rawChunk);
        const role = extractFieldAny(chunk, ['신분', '칭호', '직위', '역할', '소속']);
        const emotion = extractFieldAny(chunk, ['감정', '분위기', '기분', '태도']);
        const hpRaw = extractFieldAny(chunk, ['HP', '체력', '생명력']);
        const condition = extractFieldAny(chunk, ['컨디션', '상태', '부상', '몸상태']);
        const outfit = extractFieldAny(chunk, ['복장', '의상', '옷차림', '착장']);
        const stats = extractFieldAny(chunk, ['능력치', '스탯', '특성']);
        const items = extractFieldAny(chunk, ['소지품', '아이템', '물건']);

        const hasAny = [role, emotion, hpRaw, condition, outfit, stats, items].some((v) => !isPlaceholder(v));
        if (!hasAny) return null;

        return {
            role: isPlaceholder(role) ? '' : role,
            emotion: isPlaceholder(emotion) ? '' : emotion,
            hp: hpRaw ? Math.max(0, Math.min(100, parseNumber(hpRaw, 100))) : 100,
            condition: isPlaceholder(condition) ? '' : condition,
            outfit: isPlaceholder(outfit) ? '' : outfit,
            stats: isPlaceholder(stats) ? '' : stats,
            items: isPlaceholder(items) ? '' : items,
        };
    }

    function parseCharChunk(rawChunk) {
        const chunk = normalizeStatusLines(rawChunk);
        const name = extractFieldAny(chunk, ['이름', '인물', '캐릭터', 'Name']);
        if (!name || isPlaceholder(name)) return null;
        return {
            name,
            emotion: extractFieldAny(chunk, ['감정', '기분', '심리']),
            appearance: extractFieldAny(chunk, ['외형', '외모', '인상']),
            outfit: extractFieldAny(chunk, ['복장', '의상', '옷차림', '착장']),
            pose: extractFieldAny(chunk, ['자세', '행동', '동작', '태도']),
            affinity: Math.max(0, Math.min(100, parseNumber(extractFieldAny(chunk, ['호감도', '호감', '친밀도']), 0))),
            thought: extractFieldAny(chunk, ['속마음', '내면', '생각', '속생각']),
            hp: Math.max(0, Math.min(100, parseNumber(extractFieldAny(chunk, ['HP', '체력', '생명력']), 100))),
            stats: extractFieldAny(chunk, ['능력치', '스탯', '특성']),
            items: extractFieldAny(chunk, ['소지품', '아이템', '물건']),
        };
    }

    function parseStatusBlock(rawText) {
        if (!rawText) return null;
        const match = rawText.match(/<(?:status|status_block)\b[^>]*>([\s\S]*?)(?:<\/(?:status|status_block)>|$)/i);
        if (!match) return null;

        const body = match[1];

        // 1) <user> 블록 분리 파싱
        let user = null;
        const userTagRegex = /<(?:user|persona)\b[^>]*>([\s\S]*?)(?:<\/(?:user|persona)>|(?=<(?:char|character|npc)\b)|(?=\n\s*(?:업보|선행|요약)\s*[:：])|$)/gi;
        const userMatch = userTagRegex.exec(body);
        if (userMatch) {
            user = parseUserChunk(userMatch[1]);
        }
        const bodyWithoutUser = body.replace(userTagRegex, '');

        // 2) <char> 블록 파싱
        const chars = [];
        const charTagRegex = /<(?:char|character|npc)\b[^>]*>([\s\S]*?)(?:<\/(?:char|character|npc)>|(?=<(?:char|character|npc)\b)|(?=\n\s*(?:업보|선행|요약)\s*[:：])|$)/gi;
        let cm;
        while ((cm = charTagRegex.exec(bodyWithoutUser)) !== null) {
            const parsedChar = parseCharChunk(cm[1]);
            if (parsedChar) chars.push(parsedChar);
        }

        let outside = bodyWithoutUser.replace(charTagRegex, '');
        if (chars.length === 0) {
            const normBody = normalizeStatusLines(bodyWithoutUser);
            const firstCharMatch = normBody.match(/^[ \t]*(?:이름|인물|캐릭터|Name)[ \t]*[:：]/mi);
            if (firstCharMatch) {
                const startIdx = firstCharMatch.index;
                const afterStart = normBody.slice(startIdx);
                const endMatch = afterStart.match(/^[ \t]*(?:업보|선행|요약)[ \t]*[:：]/mi);
                const charsRegion = endMatch ? afterStart.slice(0, endMatch.index) : afterStart;
                const tailRegion = endMatch ? afterStart.slice(endMatch.index) : '';
                outside = normBody.slice(0, startIdx) + '\n' + tailRegion;

                const chunks = charsRegion.split(/(?=^[ \t]*(?:이름|인물|캐릭터|Name)[ \t]*[:：])/gmi);
                for (const chunk of chunks) {
                    const parsedChar = parseCharChunk(chunk);
                    if (parsedChar) chars.push(parsedChar);
                }
            }
        }

        const normOutside = normalizeStatusLines(outside);
        const time = extractFieldAny(normOutside, ['시간', '시각', '날짜']);
        const location = extractFieldAny(normOutside, ['장소', '위치', '공간']);
        const weather = extractFieldAny(normOutside, ['날씨', '기후', '분위기']);
        const summary = extractFieldAny(normOutside, ['요약', '흐름', '정리']);

        return {
            time: isPlaceholder(time) ? '' : time,
            location: isPlaceholder(location) ? '' : location,
            weather: isPlaceholder(weather) ? '' : weather,
            user,
            chars,
            karma: parseMoralField(extractFieldAny(normOutside, ['업보', '악행'])),
            virtue: parseMoralField(extractFieldAny(normOutside, ['선행', '덕행'])),
            summary: isPlaceholder(summary) ? '' : summary,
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

        const userBlock = data.user
            ? [
                '<user>',
                `신분: ${data.user.role || ''}`,
                `감정: ${data.user.emotion || ''}`,
                `HP: ${data.user.hp ?? 100}`,
                `컨디션: ${data.user.condition || ''}`,
                `복장: ${data.user.outfit || ''}`,
                `능력치: ${data.user.stats || ''}`,
                `소지품: ${data.user.items || ''}`,
                '</user>',
            ].join('\n')
            : '';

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
            userBlock,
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
            return { entries: [], latest: null, prev: null, missingLatest: false, lastAiIdx: -1, archivedChars: [], karmaLogs: [], virtueLogs: [] };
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
                if (prevEntry) {
                    const isAdjacent = (i - prevEntry.msgIdx) <= 3;
                    if (parsed.karma.delta === null && !parsed.karma.triggered && isAdjacent) {
                        const diff = parsed.karma.value - prevEntry.karma.value;
                        if (prevEntry.karma.value >= 85 && parsed.karma.value === 0) {
                            parsed.karma.triggered = true;
                        } else if (diff !== 0) {
                            parsed.karma.delta = diff;
                        }
                    }
                    if (parsed.virtue.delta === null && !parsed.virtue.triggered && isAdjacent) {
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

        const karmaLogs = [];
        const virtueLogs = [];
        for (let i = entries.length - 1; i >= 0; i--) {
            const e = entries[i];
            if (e.karma.triggered || (e.karma.delta && e.karma.delta > 0 && e.karma.reason)) {
                karmaLogs.push({
                    delta: e.karma.delta,
                    triggered: e.karma.triggered,
                    reason: e.karma.reason || '보복 사건 발동',
                    location: e.location,
                });
            }
            if (e.virtue.triggered || (e.virtue.delta && e.virtue.delta > 0 && e.virtue.reason)) {
                virtueLogs.push({
                    delta: e.virtue.delta,
                    triggered: e.virtue.triggered,
                    reason: e.virtue.reason || '보답 사건 발동',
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
            karmaLogs: karmaLogs.slice(0, 30),
            virtueLogs: virtueLogs.slice(0, 30),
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
        if (triggered) return { label: '보복 발동', cls: 'msb-alert' };
        if (val >= 85) return { label: '보복 임박', cls: 'msb-alert' };
        if (val >= 70) return { label: '경고', cls: 'msb-warn' };
        if (val >= 30) return { label: '누적', cls: '' };
        return { label: '평온', cls: '' };
    }

    function getVirtueStage(val, triggered) {
        if (triggered) return { label: '보답 발동', cls: 'msb-alert' };
        if (val >= 85) return { label: '보답 임박', cls: 'msb-alert' };
        if (val >= 70) return { label: '충만', cls: 'msb-warn' };
        if (val >= 30) return { label: '축적', cls: '' };
        return { label: '미미', cls: '' };
    }

    function getConditionTone(cond) {
        const t = String(cond || '');
        if (/중상|위독|출혈|골절|기절|빈사/.test(t)) return 'cond-danger';
        if (/피로|부상|찰과상|타박|감기|냉기|허기|긴장/.test(t)) return 'cond-warn';
        return 'cond-good';
    }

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

        const pSents = new Set(pStr.split(/(?<=[.!?…])\s+/).map((s) => s.trim()).filter(Boolean));
        const cSents = cStr.split(/(?<=[.!?…])\s+/);
        if (cSents.length > 1) {
            return cSents
                .map((s) => (pSents.has(s.trim()) ? escapeHtml(s) : `<span class="msb-diff">${escapeHtml(s)}</span>`))
                .join(' ');
        }

        return `<span class="msb-diff">${escapeHtml(cStr)}</span>`;
    }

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

    function hideStatusInMessageElement(mesEl) {
        const s = getSettings();
        if (!s.enabled || !s.hideInChat || !mesEl) return;

        const mesIdAttr = mesEl.getAttribute('mesid');
        if (mesIdAttr === null) return;
        const mesId = Number(mesIdAttr);
        const ctx = getCtx();
        const raw = ctx?.chat?.[mesId]?.mes || '';
        if (!/<(?:status|status_block)\b/i.test(raw)) return;

        const mesText = mesEl.querySelector('.mes_text');
        if (!mesText) return;

        mesText.querySelectorAll('status, custom-status, status_block, custom-status_block').forEach((node) => {
            node.classList.add('msb-hidden-status');
        });

        mesText.querySelectorAll('pre').forEach((pre) => {
            if (/<status\b/i.test(pre.textContent || '')) {
                pre.classList.add('msb-hidden-status');
            }
        });

        let html = mesText.innerHTML;
        if (/&lt;(?:status|status_block)\b/i.test(html)) {
            const cleaned = html
                .replace(/(?:<p[^>]*>\s*)?&lt;(?:status|status_block)\b[\s\S]*?(?:&lt;\/(?:status|status_block)&gt;|$)(?:\s*<\/p>)?/gi, '')
                .replace(/(?:<br\s*\/?>|\s|<p>\s*<\/p>)+$/gi, '');
            if (cleaned !== html) {
                mesText.innerHTML = cleaned;
                return;
            }
        }

        const textContent = mesText.textContent || '';
        const looksLikeStatus = /시간\s*[:：]/.test(textContent) && (
            /장소\s*[:：]/.test(textContent) ||
            /날씨\s*[:：]/.test(textContent) ||
            /요약\s*[:：]/.test(textContent) ||
            /호감도\s*[:：]/.test(textContent) ||
            !/<\/status>/i.test(raw)
        );
        if (!looksLikeStatus) return;

        const children = Array.from(mesText.children);
        for (let i = children.length - 1; i >= 0; i--) {
            const child = children[i];
            if (child.classList.contains('msb-hidden-status')) continue;
            const t = (child.textContent || '').trim();
            if (/^(?:[-*•·>]\s*)?시간\s*[:：]/.test(t)) {
                for (let j = i; j < children.length; j++) {
                    children[j].classList.add('msb-hidden-status');
                }
                return;
