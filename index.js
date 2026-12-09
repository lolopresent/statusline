(function () {
    const VERSION = '1.5.1'; // manifest.json 과 같이 올린다
    const EXT_KEY = 'status_letter_ext';
    const PROMPT_KEY = 'status_letter_prompt';
    const BAR_ID = 'st-minimal-status-bar';

    // 확장 내장 프롬프트 (업데이트 시 모든 사용자에게 자동 반영)
    // 주의: SillyTavern은 프롬프트 속 <user>, <char>를 이름으로 치환한다. 반드시 <persona>, <npc>를 쓸 것.
    const buildPrompt = (limit, notes = '', withRepute = false) => `[필수 시스템 규칙: 스테이터스 레터]
다른 형식(<state>, <choices> 등)과 완전히 별개로, 모든 응답 출력(</choices> 포함)이 끝난 진짜 맨 마지막 줄에 반드시 아래 <status> 블록을 추가한다.
- <state> 블록은 <status>를 대신할 수 없으며, 직전 턴에 <status>가 누락되었더라도 이번 응답에서는 무조건 출력한다.
- 이전 턴의 <status>가 다른 태그를 썼거나 항목이 빠져 있었더라도, 이번 턴부터는 반드시 아래 최신 양식(<persona>·<npc> 블록과 세력 항목 포함)을 빠짐없이 출력한다.
- 본문이나 <state>가 중국어·한자·영어로 작성되더라도 <status> 블록 안의 모든 항목명과 내용(시간·장소·날씨·인물명·신분·소지품·요약 포함)은 한자·중국어·외국어 없이 반드시 순한글과 아라비아 숫자로만 적는다. <state>의 한자 표기를 절대 그대로 복사하지 않는다. (예: 建安二年春 清晨 → 건안 2년 봄 이른 아침 / 豫州 許縣 曹軍大營 → 예주 허현 조조군 대영)
- 항목 이름과 순서를 바꾸지 않는다. 코드블록·굵게·글머리 기호(-) 같은 마크다운을 절대 쓰지 않는다.
- 모든 항목은 짧게 쓴다. 숫자 항목을 뺀 나머지는 각각 15자 안팎.
- {{user}}를 '당신', '너'라고 부르지 않고 이름({{user}})으로 쓴다.
${withRepute ? `- 세력: {{user}}와 각 인물의 소속 나라·진영을 반드시 한글로 적는다. 삼국지 배경이면 '위·촉·오·한·군웅·재야' 중 하나를 적으며, 정식 소속 나라가 없으면 비우지 말고 반드시 '재야'로 적는다.` : '- 세력: {{user}}와 각 인물이 속한 나라·조직·단체를 한글로 짧게 적는다. 소속이 없거나 알 수 없으면 비워 둔다.'}
- <persona> 블록에는 {{user}}의 현재 상태를 반드시 적는다.
  · 감정: 본문에 드러난 {{user}}의 겉분위기·태도 낱말 1~2개 (예: 여유, 경계, 집중).
  · HP는 0~100, 컨디션은 신체·피로 상태(예: 양호, 가벼운 피로, 왼팔 찰과상).
- 현재 장면에 있거나 방금 대화·설전한 인물마다 <npc> 블록을 하나씩(중요한 순서로 최대 6명) 반드시 쓴다. {{user}}는 <npc>에 쓰지 않는다. 장면을 완전히 떠난 인물은 뺀다.
- 능력치: '항목 숫자'를 쉼표로 구분해 적는다 (예: 통솔 70, 무력 85, 지력 60).
- 감정: 지금 감정을 한국어 낱말 1~2개로 (예: 설렘, 당황, 경계, 혐오, 우려).
- 속마음: 그 인물이 말하지 않는 진짜 생각, 1인칭 한국어 한 문장. 앞뒤 맥락 없이 읽어도 뜻이 통하도록 누구를·무엇을 두고 하는 생각인지 이름이나 대상을 넣어 쓴다 (예: '데려가도 될까' 대신 '저 책사를 내 막사로 데려가도 될까').
- 호감도(그 인물이 {{user}}에게 느끼는 호감)·HP는 0~100. 직전 상태에서 이어서 1~5씩 움직인다.
- 업보·선행은 오직 {{user}} 본인이 이번 턴에 직접 행한 명확한 선악 행동만 판정한다(0~${limit}).
  · NPC의 행동·압박·감정이나, 단순 설전·기싸움·협상·도발·오만한 태도·재치 있는 응수는 악행이나 선행이 아니므로 반드시 0(무변동)으로 둔다.
  · 무변동(0): 일상 대화, 설전·기싸움·도발·허세, 거래·협상, 피해 없는 사익, 단순 예의, 대가 있는 업무
  · 경미(1~3): 업보(거짓말·비방·작은 이기심으로 타인에게 피해) / 선행(친절·양보·위로·소소한 호의)
  · 보통(4~7): 업보(협박·사기·절도·방관·경상) / 선행(대가 없는 도움·비밀 보호·위험 방지)
  · 중대(8~12): 업보(배신·중상·누명·파멸 유도) / 선행(손해 감수 구출·희생·용서)
  · 극단(13~15): 업보(살해·고문·대규모 피해) / 선행(목숨 건 구원·다수 구출)
  · 수단과 결과가 엇갈리는 회색지대 행동은 해당하는 쪽을 둘 다 반영한다.
- 업보·선행 출력 형식: 변동이 없으면 직전 숫자만 적는다(예: 42). 변동이 있을 때만 '누적점수 (+증감, {{user}}의 행동 사유)' 형식으로 적는다(예: 42 (+5, 거짓 밀서로 함정 유도)). 사유는 15자 이내 명사구로 통일하며 턴 요약 문장을 복사하지 않는다.
- 업보가 ${limit}에 닿으면 악행이 되돌아오는 큰 사건을, 선행이 ${limit}에 닿으면 보답받는 큰 사건을 그 응답에서 일으키고 해당 수치를 0으로 되돌리며 '0 (보복 발동, 사유)' 또는 '0 (보답 발동, 사유)'로 적는다.
- 요약: 지금까지의 흐름을 한국어 1문장으로 적되, 반드시 '~한다.' 또는 '~했다.' 형태의 평서체(해라체)로 말투를 통일하고 마침표(.)로 끝낸다. '~함', '~임', '~하는 자리' 같은 개조식·명사형 종결은 절대 쓰지 않는다.${withRepute ? `\n- 평판: 위·촉·오 세 나라가 {{user}}를 보는 시선(각 0~100, 처음은 50). 이번 턴에 그 나라에 소문이 닿을 만한 행동을 했을 때만 직전 숫자에서 1~8 움직이고, 아니면 그대로 둔다. 한 나라를 도우면 적대하는 나라의 평판은 떨어질 수 있다. 반드시 '평판: 위 50, 촉 50, 오 50' 형식으로 한 줄에 적는다.` : ''}${notes ? `\n${notes}` : ''}

<status>
시간: 
장소: 
날씨: 
<persona>
세력: 
신분: 
감정: 
HP: 
컨디션: 
복장: 
능력치: 
소지품: 
</persona>
<npc>
이름: 
세력: 
감정: 
외형: 
복장: 
자세: 
호감도: 
속마음: 
HP: 
능력치: 
소지품: 
</npc>
업보: 
선행: 
${withRepute ? '평판: 위 , 촉 , 오 \n' : ''}요약: 
</status>`;

    const DEFAULT_SETTINGS = {
        enabled: true,
        injectPrompt: true,
        hideInChat: true,
        showRecoverBtn: false,
        eventEffect: true,      // 삼국지 테마의 격문·교지 연출
        trimHistory: true,      // 지난 상태 기록은 최근 것만 AI에게 보냄
        moralLimit: 100,        // 업보·선행 발동 기준: 50 | 70 | 100
        perChatPrefs: true,
        chatPrefs: {},
        theme: 'letter',        // 'letter' | 'samgukji'
        factionScript: 'hanja', // 'hanja' | 'hangul'
        barLayout: 'compact',   // 'compact' | 'summary'
        detailMode: 'slim',     // 'slim' | 'outfit' | 'full'
        promptPosition: 1,
        promptDepth: 0,
        barMode: 'summary',
    };

    const KEEP_STATUS_COUNT = 2;
    const MORAL_LIMITS = [50, 70, 100];

    const REPUTE_KEYS = [['wei', '위'], ['shu', '촉'], ['wu', '오']];

    // 칭호: 위에서부터 먼저 맞는 것을 얻는다. k·v는 악명·덕망이 발동 기준의 몇 %인지, r은 세력 평판.
    const TITLES = [
        { name: '하늘이 돕는 자', how: '덕망 보답이 발동', test: (c) => c.vFired },
        { name: '업화를 넘은 자', how: '악명 응보가 발동', test: (c) => c.kFired },
        { name: '천하의 영웅', how: '악명과 덕망 모두 70% 이상', test: (c) => c.k >= 70 && c.v >= 70 },
        { name: '천하의 역적', how: '악명 90% 이상', test: (c) => c.k >= 90 },
        { name: '만인의 은인', how: '덕망 90% 이상', test: (c) => c.v >= 90 },
        { name: '난세의 간웅', how: '악명 70% 이상', test: (c) => c.k >= 70 && c.k >= c.v },
        { name: '인덕의 군자', how: '덕망 70% 이상', test: (c) => c.v >= 70 },
        { name: '천하의 공적', how: '세 나라 평판이 모두 20 이하', test: (c) => c.r && Math.max(...c.r) <= 20 },
        { name: '천하의 명사', how: '세 나라 평판이 모두 70 이상', test: (c) => c.r && Math.min(...c.r) >= 70 },
        { name: '의리의 맹주', how: '세 명 이상과 도원결의', test: (c) => c.bond >= 3 },
        { name: '도원의 삼형제', how: '두 명과 도원결의', test: (c) => c.bond === 2 },
        { name: '도원의 의형제', how: '한 명과 도원결의 (신임 90 이상)', test: (c) => c.bond === 1 },
        { name: '사선을 넘은 자', how: '기력이 10 이하로 떨어졌다가 버팀', test: (c) => c.hp != null && c.hp > 0 && c.hp <= 10 },
        { name: '위의 상빈', how: '위나라 평판 80 이상', test: (c) => c.r && c.r[0] >= 80 && c.r[0] === Math.max(...c.r) },
        { name: '촉의 지기', how: '촉나라 평판 80 이상', test: (c) => c.r && c.r[1] >= 80 && c.r[1] === Math.max(...c.r) },
        { name: '오의 귀빈', how: '오나라 평판 80 이상', test: (c) => c.r && c.r[2] >= 80 && c.r[2] === Math.max(...c.r) },
        { name: '양국의 빈객', how: '두 나라 평판이 70 이상', test: (c) => c.r && c.r.filter((x) => x >= 70).length >= 2 },
        { name: '조조의 눈엣가시', how: '위나라 평판 10 이하', test: (c) => c.r && c.r[0] <= 10 && c.r[0] === Math.min(...c.r) },
        { name: '한실의 역도', how: '촉나라 평판 10 이하', test: (c) => c.r && c.r[1] <= 10 && c.r[1] === Math.min(...c.r) },
        { name: '강동의 불청객', how: '오나라 평판 10 이하', test: (c) => c.r && c.r[2] <= 10 && c.r[2] === Math.min(...c.r) },
        { name: '인재를 모으는 자', how: '심복 이상 인물이 3명 이상', test: (c) => c.loyal >= 3 },
        { name: '원한을 산 자', how: '원수(신임 20 미만) 인물이 2명 이상', test: (c) => c.foes >= 2 },
        { name: '두 얼굴의 책략가', how: '악명과 덕망 모두 50% 이상', test: (c) => c.k >= 50 && c.v >= 50 },
        { name: '야심의 효웅', how: '악명 50% 이상', test: (c) => c.k >= 50 && c.k >= c.v },
        { name: '어진 선비', how: '덕망 50% 이상', test: (c) => c.v >= 50 },
        { name: '속 모를 나그네', how: '악명과 덕망 모두 30% 이상', test: (c) => c.k >= 30 && c.v >= 30 },
        { name: '저잣거리 모사꾼', how: '악명 30% 이상', test: (c) => c.k >= 30 },
        { name: '의로운 협객', how: '덕망 30% 이상', test: (c) => c.v >= 30 },
        { name: '이름 없는 나그네', how: '처음 시작할 때', test: () => false },
    ];
    const FIRST_TITLE = TITLES[TITLES.length - 1].name;

    // 한 번 얻은 칭호는 다음 칭호를 얻을 때까지 유지된다. 채팅 기록만으로 계산하므로 따로 저장하지 않는다.
    function computeTitles(entries) {
        const limit = getMoralLimit();
        const earned = new Set([FIRST_TITLE]);
        let current = FIRST_TITLE;
        for (const e of entries) {
            const c = {
                k: (e.karma.value / limit) * 100,
                v: (e.virtue.value / limit) * 100,
                kFired: e.karma.triggered,
                vFired: e.virtue.triggered,
                r: e.repute ? REPUTE_KEYS.map(([key]) => e.repute[key]) : null,
                bond: (e.chars || []).filter((x) => x.affinity >= 90).length,
                loyal: (e.chars || []).filter((x) => x.affinity >= 75).length,
                foes: (e.chars || []).filter((x) => x.affinity != null && x.affinity < 20).length,
                hp: e.user?.hp ?? null,
            };
            const hit = TITLES.find((t) => t.test(c));
            if (!hit) continue;
            current = hit.name;
            earned.add(hit.name);
        }
        return { current, earned };
    }

    function getReputeStage(n) {
        if (n < 20) return '적대';
        if (n < 40) return '경계';
        if (n < 60) return '관망';
        if (n < 80) return '환대';
        return '신망';
    }

    const FACTION_META = {
        wei: { hanja: '魏', hangul: '위', title: '조위 (魏)', desc: '조조가 이끄는 북방의 패권 진영' },
        shu: { hanja: '蜀', hangul: '촉', title: '촉한 (蜀)', desc: '유비가 한실 부흥을 내걸고 세운 진영' },
        wu:  { hanja: '吳', hangul: '오', title: '동오 (吳)', desc: '손씨 가문이 다스리는 강동 진영' },
        han: { hanja: '漢', hangul: '한', title: '한실 (漢)', desc: '헌제와 후한 황실, 조정 직속 신하' },
        qun: { hanja: '群', hangul: '군', title: '군웅 (群)', desc: '원소·여포·동탁 등 위·촉·오 외의 지방 군벌 세력' },
        ya:  { hanja: '野', hangul: '야', title: '재야 (野)', desc: '어느 진영에도 속하지 않은 무소속·야인·민간 인물' },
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
    const EMPTY_FACTION_ONLY = new Set(['', '-', '—', '–', '미정', 'n/a', 'none', 'null', '불명', '모름']);

    const state = {
        isOpen: false,
        activeTab: 'user',
        archiveTrayOpen: false,
        karmaOpen: false,
        virtueOpen: false,
        titlesOpen: false,
        settingsTab: 'look',
        relOpen: false,
        editMode: false,
        userEditMode: false,
        searchQuery: '',
        kaomojiIndexMap: {},
        lastRenderedTab: 'user',
        lastChatKey: '',
        lastPersonaName: '',
        notified: new Set(),
        initialized: false,
    };

    function getLabels(isSamgukji) {
        if (isSamgukji) {
            return {
                karma: '악명',
                virtue: '덕망',
                karmaEvent: '응보 사건 발동',
                karmaFired: '응보 발동',
                virtueEvent: '보답 사건 발동',
                affinity: '신임',
                hp: '기력',
                thought: '속내',
                summary: '전황',
                appearance: '풍채',
                outfit: '의복',
                pose: '거동',
                stats: '능력',
                items: '행장',
                role: '관직·신분',
                condition: '상태',
                faction: '세력',
                archiveTab: '외지',
                archiveBanner: '외지에 머무는 인물',
                archiveTray: '장면을 떠난 인물 · 누르면 마지막 모습을 볼 수 있어요',
                log: '연대기',
                logSearch: '전황, 장소, 악명·덕망 사유 검색...',
            };
        }
        return {
            karma: '업보',
            virtue: '선행',
            karmaEvent: '보복 사건 발동',
            karmaFired: '보복 발동',
            virtueEvent: '보답 사건 발동',
            affinity: '호감도',
            hp: 'HP',
            thought: '속마음',
            summary: '요약',
            appearance: '외형',
            outfit: '복장',
            pose: '자세',
            stats: '능력치',
            items: '소지품',
            role: '신분·칭호',
            condition: '컨디션',
            faction: '세력·소속',
            archiveTab: '장면 밖',
            archiveBanner: '지금 장면에 없는 인물',
            archiveTray: '장면을 떠난 인물 · 누르면 마지막 모습을 볼 수 있어요',
            log: '기록',
            logSearch: '요약, 장소, 업보·선행 사유 검색...',
        };
    }

    function formatSummaryDisplay(text) {
        const s = String(text || '').trim();
        if (!s) return '';
        if (/다$/.test(s)) return `${s}.`;
        return s;
    }

    const FACTION_EXACT = {
        wei: ['위', '위국', '위나라', '조위', '조조군', '魏'],
        shu: ['촉', '촉국', '촉한', '촉나라', '유비군', '蜀'],
        wu: ['오', '오국', '오나라', '동오', '손오', '손권군', '吳', '吴'],
        han: ['한', '한실', '후한', '한나라', '漢', '汉'],
        qun: ['군웅', '群'],
        ya: ['재야', '野'],
    };

    function detectFactionKey(raw, isSamgukji) {
        for (const [key, words] of Object.entries(FACTION_EXACT)) {
            if (words.includes(raw)) return key;
        }
        // 현대물 등 다른 배경의 소속(예: 한국대학교)을 삼국지 세력으로 오인하지 않도록 정확히 일치할 때만 인정
        if (!isSamgukji) return 'other';

        const t = raw.toLowerCase();
        const token = (words) => new RegExp(`(?:^|[\\s(·,/])(?:${words})(?:$|[\\s)·,/]|군|나라)`).test(t);
        if (/^(?:재야|무소속|미소속|없음|중립|방랑|야인|민간|유랑)/.test(t)) return 'ya';
        if (token('위|魏|wei') || /조조|조위|위나라/.test(t)) return 'wei';
        if (token('촉|蜀|shu') || /유비|촉한|촉나라/.test(t)) return 'shu';
        if (token('오|吳|吴|wu') || /동오|손오|오나라|손권|손책|손견/.test(t)) return 'wu';
        if (token('한|漢|汉|han') || /한실|후한|동한|한나라|황실|조정|헌제|유협/.test(t)) return 'han';
        if (/군웅|군벌|원소|원술|여포|유표|유장|마등|마초|공손찬|동탁|장로|황건|맹획|남만|도겸|장수|한수|유언|群/.test(t)) return 'qun';
        if (/재야|무소속|미소속|중립|방랑|야인|객사|민간|유랑|野/.test(t)) return 'ya';
        return 'other';
    }

    function resolveFaction(factionText, isSamgukji) {
        const raw = String(factionText || '').trim();
        if (!raw || EMPTY_FACTION_ONLY.has(raw.toLowerCase())) return null;
        if (!isSamgukji && /^(?:없음|무소속|재야|野)$/.test(raw)) return null;

        const key = detectFactionKey(raw, isSamgukji);
        const meta = FACTION_META[key];
        if (meta) return { key, raw, ...meta };

        const chars = Array.from(raw);
        const shortLabel = isSamgukji ? chars[0] : (chars.length > 8 ? `${chars.slice(0, 7).join('')}…` : raw);
        return { key: 'other', raw, hanja: shortLabel, hangul: shortLabel, title: raw, desc: `${raw} 소속` };
    }

    function renderFactionSeal(factionText, isSamgukji, { fallbackYa = false, interactive = false } = {}) {
        let f = resolveFaction(factionText, isSamgukji);
        if (!f && fallbackYa && isSamgukji) {
            f = { key: 'ya', raw: '미기재', ...FACTION_META.ya };
        }
        if (!f) return '';
        const script = getSettings().factionScript === 'hangul' ? 'hangul' : 'hanja';
        const displayChar = script === 'hangul' ? f.hangul : f.hanja;

        const attrs = interactive
            ? `role="button" tabindex="0" data-action="faction-seal" data-fac-key="${escapeHtml(f.key)}" data-fac-raw="${escapeHtml(f.raw)}" aria-label="세력 설명: ${escapeHtml(f.title)}"`
            : '';
        return `<span class="msb-faction-seal fac-${f.key} ${interactive ? 'msb-seal-btn' : ''}" title="${escapeHtml(f.title)}" ${attrs}>${escapeHtml(displayChar)}</span>`;
    }

    function hideFactionTooltip() {
        const tip = document.getElementById('msb-faction-tip');
        if (tip) tip.style.display = 'none';
    }

    function showFactionTooltip(sealEl) {
        const tip = document.getElementById('msb-faction-tip');
        if (!tip || !sealEl) return;

        const key = sealEl.dataset.facKey || 'other';
        const raw = sealEl.dataset.facRaw || '';
        const meta = FACTION_META[key];
        const isHangul = getSettings().factionScript === 'hangul';

        const badgeChar = meta ? (isHangul ? meta.hangul : meta.hanja) : (sealEl.textContent || '').trim();
        const desc = meta ? meta.desc : `${raw} 소속`;
        const showRawSub = Boolean(meta && raw && !['위', '촉', '오', '한', '군', '야', '조위', '촉한', '동오', '한실', '군웅', '재야', '없음', '미기재', meta.hanja].includes(raw));

        // 낙관을 누르면 '野 · 재야'처럼 한자와 이름을 한 줄로, 그 아래 짧은 설명
        const name = meta ? meta.title.replace(/\s*\(.*\)\s*$/, '') : (raw || badgeChar);
        tip.innerHTML = `
            <div class="msb-ftip-head">
                ${meta ? `<span class="msb-ftip-hanja">${escapeHtml(meta.hanja)}</span><span class="msb-ftip-dot">·</span>` : ''}
                <strong class="msb-ftip-title">${escapeHtml(name)}</strong>
                ${showRawSub ? `<span class="msb-ftip-raw">${escapeHtml(raw)}</span>` : ''}
            </div>
            <div class="msb-ftip-desc">${escapeHtml(desc)}</div>
            ${raw === '미기재' ? '<div class="msb-ftip-hint">세력이 아직 안 적혔어요. 수정 버튼으로 정할 수 있어요.</div>' : ''}
        `;

        tip.style.visibility = 'hidden';
        tip.style.display = 'block';

        const rect = sealEl.getBoundingClientRect();
        const tipW = tip.offsetWidth;
        const tipH = tip.offsetHeight;
        const margin = 10;

        let left = rect.left;
        left = Math.max(margin, Math.min(window.innerWidth - tipW - margin, left));

        // 기본적으로 낙관 아래쪽으로 열어 상단 탭과 전황 줄을 가리지 않도록 배치
        let top = rect.bottom + 6;
        if (top + tipH > window.innerHeight - margin) {
            top = Math.max(margin, rect.top - tipH - 6);
        }

        tip.style.left = `${Math.round(left)}px`;
        tip.style.top = `${Math.round(top)}px`;
        tip.style.visibility = 'visible';

    }

    function getCtx() {
        return window.SillyTavern?.getContext?.() || null;
    }

    function getChatId(ctx) {
        return String((typeof ctx?.getCurrentChatId === 'function' ? ctx.getCurrentChatId() : ctx?.chatId) || '');
    }

    // 캐릭터 순번(characterId)은 캐릭터를 추가·삭제하면 바뀌므로 파일명(avatar)으로 구분한다.
    function getChatKey() {
        const ctx = getCtx();
        const chatId = getChatId(ctx);
        if (!chatId) return '';
        if (ctx.groupId) return `g:${ctx.groupId}|${chatId}`;
        const avatar = ctx.characters?.[ctx.characterId]?.avatar;
        return `a:${avatar || ctx.characterId || ''}|${chatId}`;
    }

    function getChatPrefs() {
        const s = getSettings();
        const key = getChatKey();
        if (!s.perChatPrefs || !key) return null;
        if (!s.chatPrefs[key] && key.startsWith('a:')) {
            // 예전 버전이 순번으로 저장해 둔 설정을 한 번만 옮겨 온다.
            const suffix = key.slice(key.indexOf('|'));
            const legacy = Object.keys(s.chatPrefs).filter((k) => /^c:\d*\|/.test(k) && k.slice(k.indexOf('|')) === suffix);
            if (legacy.length === 1) {
                s.chatPrefs[key] = s.chatPrefs[legacy[0]];
                delete s.chatPrefs[legacy[0]];
                saveSettings();
            }
        }
        return s.chatPrefs[key] || null;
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
            ctx.extensionSettings[EXT_KEY] = { ...DEFAULT_SETTINGS, chatPrefs: {} };
        }
        const s = ctx.extensionSettings[EXT_KEY];
        for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) {
            if (s[k] === undefined) s[k] = k === 'chatPrefs' ? {} : v;
        }
        if (!s.chatPrefs || typeof s.chatPrefs !== 'object') s.chatPrefs = {};
        return s;
    }

    function getEffectiveEnabled() {
        const pref = getChatPrefs();
        return typeof pref?.enabled === 'boolean' ? pref.enabled : Boolean(getSettings().enabled);
    }

    function getEffectiveTheme() {
        return getChatPrefs()?.theme || getSettings().theme || 'letter';
    }

    function setChatOrGlobalPref(field, value) {
        const s = getSettings();
        const key = getChatKey();
        if (s.perChatPrefs && key) {
            if (!s.chatPrefs[key]) s.chatPrefs[key] = {};
            s.chatPrefs[key][field] = value;
        } else {
            s[field] = value;
        }
        saveSettings();
    }

    function saveSettings() {
        const ctx = getCtx();
        if (ctx?.saveSettingsDebounced) ctx.saveSettingsDebounced();
    }

    function resetTransientState() {
        state.isOpen = false;
        state.activeTab = 'user';
        state.archiveTrayOpen = false;
        state.karmaOpen = false;
        state.virtueOpen = false;
        state.titlesOpen = false;
        state.relOpen = false;
        hideProclaim();
        state.editMode = false;
        state.userEditMode = false;
        state.searchQuery = '';
        state.kaomojiIndexMap = {};
        hideFactionTooltip();
    }

    function applyBodyFlags() {
        const s = getSettings();
        const hideActive = Boolean(getEffectiveEnabled() && s.hideInChat);
        document.body?.classList.toggle('msb-hide-active', hideActive);
    }

    function getMoralLimit() {
        const n = Number(getSettings().moralLimit);
        return MORAL_LIMITS.includes(n) ? n : 100;
    }

    // 상황에 따라 프롬프트에 덧붙이는 줄: 밀린 사건, 장면 밖 인물의 마지막 수치
    function buildPromptNotes(chat) {
        const s = getSettings();
        const { latest, archivedChars } = collectHistory(chat);
        if (!latest) return '';
        const limit = getMoralLimit();
        const lines = [];
        if (s.injectPrompt) {
            for (const [key, name, word, what] of [['karma', '업보', '보복', '악행이 되돌아오는'], ['virtue', '선행', '보답', '선행이 보답받는']]) {
                if (latest[key].triggered || latest[key].value < limit) continue;
                lines.push(`- [이번 응답 필수] ${name}가 이미 ${latest[key].value}로 기준(${limit})에 닿았으나 사건이 아직 일어나지 않았다. 이번 응답 본문에서 ${what} 큰 사건을 반드시 일으키고 ${name}를 '0 (${word} 발동, 사유)'로 적는다.`.replaceAll('선행가', '선행이').replaceAll('선행를', '선행을'));
            }
        }
        if (s.trimHistory && archivedChars.length) {
            const list = archivedChars.slice(0, 15).map((c) => `${c.name.replace(/[<>{}]/g, '')} 호감도 ${c.affinity}·HP ${c.hp}`).join(', ');
            lines.push(`- 장면을 떠난 인물의 마지막 수치(다시 등장하면 여기서 이어 간다): ${list}`);
        }
        return lines.join('\n');
    }

    // SillyTavern이 AI에게 보낼 대화를 만들 때 부른다. 넘겨받은 사본만 바꾸고 저장된 채팅은 건드리지 않는다.
    globalThis.statusLetterInterceptor = async function (chat, _contextSize, _abort, type) {
        if (!getEffectiveEnabled()) return;
        const saved = getCtx()?.chat || [];
        // 스와이프는 마지막 답변을 다시 쓰는 것이므로 그 답변의 상태는 빼고 판단한다.
        syncExtensionPrompt(type === 'swipe' ? saved.slice(0, -1) : saved);
        if (!getSettings().trimHistory) return;

        let kept = 0;
        for (let i = chat.length - 1; i >= 0; i--) {
            const mes = chat[i]?.mes;
            if (typeof mes !== 'string' || !locateStatusBlock(mes)) continue;
            if (kept < KEEP_STATUS_COUNT) {
                kept++;
                continue;
            }
            let text = mes;
            for (let block = locateStatusBlock(text); block; block = locateStatusBlock(text)) {
                text = text.slice(0, block.start).trimEnd() + text.slice(block.end);
            }
            if (text.trim()) chat[i] = { ...chat[i], mes: text };
        }
    };

    function syncExtensionPrompt(chat) {
        const ctx = getCtx();
        if (!ctx || typeof ctx.setExtensionPrompt !== 'function') return;
        const s = getSettings();
        const inPrompt = ctx.extension_prompt_types?.IN_PROMPT ?? 0;
        const inChat = ctx.extension_prompt_types?.IN_CHAT ?? 1;
        const sysRole = ctx.extension_prompt_roles?.SYSTEM ?? 0;
        const pos = Number(s.promptPosition) === 0 ? inPrompt : inChat;
        const depth = Math.max(0, Number(s.promptDepth) || 0);
        let text = '';
        if (getEffectiveEnabled()) {
            const notes = buildPromptNotes(chat);
            if (s.injectPrompt) text = buildPrompt(getMoralLimit(), notes, getEffectiveTheme() === 'samgukji');
            else if (notes) text = `[스테이터스 레터 참고]\n${notes}`;
        }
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

    function clamp100(n) {
        return Math.max(0, Math.min(100, n));
    }

    // 항목이 없거나 숫자가 없으면 null → collectHistory에서 직전 값으로 채운다.
    function parseScore(raw) {
        const n = parseNumber(raw, null);
        return n === null ? null : clamp100(n);
    }

    function parseMoralField(raw) {
        const text = String(raw || '').trim();
        const numMatch = text.match(/^\s*(\d+)/);
        const result = { value: numMatch ? clamp100(Number(numMatch[1])) : null, delta: null, reason: '', triggered: false };

        const inner = text.match(/\((.+)\)/)?.[1].trim();
        if (!inner) return result;

        const dMatch = inner.match(/^([+-]?\d+)\s*(?:[,·]\s*(.*))?$/);
        if (dMatch) {
            result.delta = Number(dMatch[1]);
            result.reason = (dMatch[2] || '').trim();
        } else if (/^[^,·]*발동/.test(inner)) {
            result.triggered = true;
            if (result.value === null) result.value = 0;
            result.reason = inner.split(/[,·]/).slice(1).map((p) => p.trim()).filter(Boolean).join(', ');
        } else {
            result.reason = inner;
        }
        return result;
    }

    function parseRepute(raw) {
        const text = String(raw || '');
        const out = {};
        for (const [key, name] of REPUTE_KEYS) {
            const m = text.match(new RegExp(`${name}(?:나라)?\\s*[:：]?\\s*(\\d+)`));
            out[key] = m ? clamp100(Number(m[1])) : null;
        }
        return Object.values(out).some((v) => v !== null) ? out : null;
    }

    function parseUserChunk(rawChunk) {
        const chunk = normalizeStatusLines(rawChunk);
        const faction = extractFieldAny(chunk, ['세력', '나라', '국가', '소속국', '진영', '소속', 'Faction']);
        const role = extractFieldAny(chunk, ['신분', '칭호', '관직', '직위', '역할']);
        const emotion = extractFieldAny(chunk, ['감정', '분위기', '기분', '태도']);
        const hpRaw = extractFieldAny(chunk, ['HP', '체력', '기력', '생명력']);
        const condition = extractFieldAny(chunk, ['컨디션', '상태', '부상', '몸상태']);
        const outfit = extractFieldAny(chunk, ['복장', '의상', '의복', '옷차림', '착장']);
        const stats = extractFieldAny(chunk, ['능력치', '능력', '스탯', '특성']);
        const items = extractFieldAny(chunk, ['소지품', '행장', '아이템', '물건']);

        const cleanFaction = EMPTY_FACTION_ONLY.has(faction.trim().toLowerCase()) ? '' : faction;
        const hasAny = Boolean(cleanFaction) || [role, emotion, hpRaw, condition, outfit, stats, items].some((v) => !isPlaceholder(v));
        if (!hasAny) return null;

        return {
            faction: cleanFaction,
            role: isPlaceholder(role) ? '' : role,
            emotion: isPlaceholder(emotion) ? '' : emotion,
            hp: parseScore(hpRaw),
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
        const faction = extractFieldAny(chunk, ['세력', '나라', '국가', '소속국', '진영', '소속', 'Faction']);
        return {
            name,
            faction: EMPTY_FACTION_ONLY.has(faction.trim().toLowerCase()) ? '' : faction,
            emotion: extractFieldAny(chunk, ['감정', '기분', '심리']),
            appearance: extractFieldAny(chunk, ['외형', '풍채', '외모', '인상']),
            outfit: extractFieldAny(chunk, ['복장', '의상', '의복', '옷차림', '착장']),
            pose: extractFieldAny(chunk, ['자세', '거동', '행동', '동작', '태도']),
            affinity: parseScore(extractFieldAny(chunk, ['호감도', '신임', '호감', '친밀도'])),
            thought: extractFieldAny(chunk, ['속마음', '속내', '내면', '생각', '속생각']),
            hp: parseScore(extractFieldAny(chunk, ['HP', '체력', '기력', '생명력'])),
            stats: extractFieldAny(chunk, ['능력치', '능력', '스탯', '특성']),
            items: extractFieldAny(chunk, ['소지품', '행장', '아이템', '물건']),
        };
    }

    // 화면에 쓰는 블록과 수정하는 블록이 항상 같도록, 생각(think) 밖의 마지막 <status> 위치를 한 곳에서 찾는다.
    function locateStatusBlock(rawText) {
        const text = String(rawText || '');
        if (!text) return null;
        const masked = text.replace(/<(think|thinking)\b[^>]*>[\s\S]*?<\/\1>/gi, (m) => ' '.repeat(m.length));
        const match = Array.from(masked.matchAll(/<(?:status|status_block)(?=[\s>])[^>]*>([\s\S]*?)(?:<\/(?:status|status_block)>|$)/gi)).pop();
        if (!match) return null;
        return { start: match.index, end: match.index + match[0].length, body: match[1] };
    }

    function parseStatusBlock(rawText) {
        const block = locateStatusBlock(rawText);
        if (!block) return null;
        const body = block.body;

        let user = null;
        const userTagRegex = /<(?:user|persona)\b[^>]*>([\s\S]*?)(?:<\/(?:user|persona)>|(?=<(?:char|character|npc)\b)|(?=\n\s*(?:업보|악명|선행|덕망|요약|전황)\s*[:：])|$)/gi;
        const userMatch = userTagRegex.exec(body);
        if (userMatch) {
            user = parseUserChunk(userMatch[1]);
        }
        const bodyWithoutUser = body.replace(userTagRegex, '');

        const chars = [];
        const charTagRegex = /<(?:char|character|npc)\b[^>]*>([\s\S]*?)(?:<\/(?:char|character|npc)>|(?=<(?:char|character|npc)\b)|(?=\n\s*(?:업보|악명|선행|덕망|요약|전황)\s*[:：])|$)/gi;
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
                const endMatch = afterStart.match(/^[ \t]*(?:업보|악명|선행|덕망|요약|전황)[ \t]*[:：]/mi);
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
        const summary = extractFieldAny(normOutside, ['요약', '전황', '흐름', '정리']);

        return {
            time: isPlaceholder(time) ? '' : time,
            location: isPlaceholder(location) ? '' : location,
            weather: isPlaceholder(weather) ? '' : weather,
            user,
            chars,
            karma: parseMoralField(extractFieldAny(normOutside, ['업보', '악명', '악행'])),
            virtue: parseMoralField(extractFieldAny(normOutside, ['선행', '덕망', '덕행'])),
            repute: parseRepute(extractFieldAny(normOutside, ['평판'])),
            summary: isPlaceholder(summary) ? '' : summary,
        };
    }

    function parseMessageStatus(msg) {
        if (!msg) return null;
        const disp = msg.extra?.display_text;
        const dispParsed = disp ? parseStatusBlock(disp) : null;
        const mesParsed = parseStatusBlock(msg.mes || '');

        if (dispParsed && mesParsed) {
            const dispSample = `${dispParsed.time}${dispParsed.location}${dispParsed.summary}`;
            const mesSample = `${mesParsed.time}${mesParsed.location}${mesParsed.summary}`;
            const dispHasHangul = /[가-힣]/.test(dispSample);
            const mesHasHanja = /[\u4E00-\u9FFF]/.test(mesSample);
            if (dispHasHangul && (mesHasHanja || !/[가-힣]/.test(mesSample))) {
                return dispParsed;
            }
        }
        return mesParsed || dispParsed;
    }

    function replaceStatusInText(text, newXml) {
        const block = locateStatusBlock(text);
        return block ? text.slice(0, block.start) + newXml + text.slice(block.end) : text;
    }

    // 스와이프를 넘겼다 돌아와도 수정한 내용이 남도록 현재 스와이프에도 반영한다.
    function syncCurrentSwipe(msg) {
        const id = msg.swipe_id;
        if (!Array.isArray(msg.swipes) || typeof msg.swipes[id] !== 'string') return;
        msg.swipes[id] = msg.mes;
        if (msg.swipe_info?.[id]) msg.swipe_info[id].extra = JSON.parse(JSON.stringify(msg.extra || {}));
    }

    async function saveStatusToMessage(msg, newXml) {
        if (typeof msg.mes === 'string') msg.mes = replaceStatusInText(msg.mes, newXml);
        if (typeof msg.extra?.display_text === 'string') {
            msg.extra.display_text = replaceStatusInText(msg.extra.display_text, newXml);
        }
        syncCurrentSwipe(msg);
        await getCtx()?.saveChat?.();
    }

    function buildStatusXml(data) {
        const formatMoral = (m, triggerWord) => {
            if (m.triggered) return `0 (${triggerWord} 발동${m.reason ? `, ${m.reason}` : ''})`;
            if (m.delta && m.delta !== 0) {
                const sign = m.delta > 0 ? `+${m.delta}` : `${m.delta}`;
                return `${m.value} (${sign}${m.reason ? `, ${m.reason}` : ''})`;
            }
            return m.reason ? `${m.value} (${m.reason})` : `${m.value}`;
        };

        const userBlock = data.user
            ? [
                '<persona>',
                `세력: ${data.user.faction || ''}`,
                `신분: ${data.user.role || ''}`,
                `감정: ${data.user.emotion || ''}`,
                `HP: ${data.user.hp ?? 100}`,
                `컨디션: ${data.user.condition || ''}`,
                `복장: ${data.user.outfit || ''}`,
                `능력치: ${data.user.stats || ''}`,
                `소지품: ${data.user.items || ''}`,
                '</persona>',
            ].join('\n')
            : '';

        const charBlocks = data.chars
            .map((c) => [
                '<npc>',
                `이름: ${c.name}`,
                `세력: ${c.faction || ''}`,
                `감정: ${c.emotion}`,
                `외형: ${c.appearance}`,
                `복장: ${c.outfit}`,
                `자세: ${c.pose}`,
                `호감도: ${c.affinity}`,
                `속마음: ${c.thought}`,
                `HP: ${c.hp}`,
                `능력치: ${c.stats}`,
                `소지품: ${c.items}`,
                '</npc>',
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
            data.repute ? `평판: ${REPUTE_KEYS.map(([key, name]) => `${name} ${data.repute[key]}`).join(', ')}` : '',
            `요약: ${data.summary}`,
            '</status>',
        ].filter(Boolean).join('\n');
    }

    function collectHistory(chat = getCtx()?.chat) {
        const nearLimit = getMoralLimit() * 0.85;
        if (!Array.isArray(chat)) {
            return { entries: [], latest: null, prev: null, missingLatest: false, lastAiIdx: -1, archivedChars: [], karmaLogs: [], virtueLogs: [] };
        }

        const entries = [];
        const lastByName = new Map();
        let lastUserHp = 100;
        let lastAiIdx = -1;

        for (let i = 0; i < chat.length; i++) {
            const msg = chat[i];
            if (!msg) continue;
            // 토큰을 아끼려고 숨긴(/hide) 메시지도 기록에는 남긴다.
            if (!msg.is_user && !msg.is_system) lastAiIdx = i;
            const parsed = parseMessageStatus(msg);
            if (parsed) {
                const prevEntry = entries.length ? entries[entries.length - 1] : null;
                parsed.karma.value ??= prevEntry?.karma.value ?? 0;
                parsed.virtue.value ??= prevEntry?.virtue.value ?? 0;
                // 적히지 않은 나라는 직전 값을 잇고, 한 번도 없었으면 50에서 시작한다.
                if (parsed.repute || prevEntry?.repute) {
                    parsed.repute ??= {};
                    for (const [key] of REPUTE_KEYS) parsed.repute[key] ??= prevEntry?.repute?.[key] ?? 50;
                }
                if (parsed.user) lastUserHp = parsed.user.hp ??= lastUserHp;
                for (const c of parsed.chars) {
                    const before = lastByName.get(c.name);
                    c.affinity ??= before?.affinity ?? 50;
                    c.hp ??= before?.hp ?? 100;
                    lastByName.set(c.name, c);
                }
                parsed.karmaDiff = prevEntry ? (parsed.karma.value - prevEntry.karma.value) : parsed.karma.value;
                parsed.virtueDiff = prevEntry ? (parsed.virtue.value - prevEntry.virtue.value) : parsed.virtue.value;

                if (prevEntry) {
                    const isAdjacent = (i - prevEntry.msgIdx) <= 3;
                    if (parsed.karma.delta === null && !parsed.karma.triggered && isAdjacent) {
                        if (prevEntry.karma.value >= nearLimit && parsed.karma.value === 0) {
                            parsed.karma.triggered = true;
                        } else if (parsed.karmaDiff !== 0) {
                            parsed.karma.delta = parsed.karmaDiff;
                        }
                    }
                    if (parsed.virtue.delta === null && !parsed.virtue.triggered && isAdjacent) {
                        if (prevEntry.virtue.value >= nearLimit && parsed.virtue.value === 0) {
                            parsed.virtue.triggered = true;
                        } else if (parsed.virtueDiff !== 0) {
                            parsed.virtue.delta = parsed.virtueDiff;
                        }
                    }
                }
                entries.push({ ...parsed, msgIdx: i, hidden: Boolean(msg.is_system) });
            }
        }

        // 맨 끝 메시지만 숨긴 경우에는 보이는 마지막 상태를 현재 상태로 쓴다.
        if (entries.some((e) => !e.hidden)) {
            while (entries[entries.length - 1].hidden) entries.pop();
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
            const isFirst = (i === 0);

            if (e.karma.triggered) {
                karmaLogs.push({
                    delta: null,
                    triggered: true,
                    reason: e.karma.reason || '사건 발동',
                    location: e.location,
                    muted: !e.karma.reason,
                });
            } else if (e.karma.delta && e.karma.delta > 0) {
                karmaLogs.push({
                    delta: e.karma.delta,
                    triggered: false,
                    reason: e.karma.reason || '사유 미기재',
                    location: e.location,
                    muted: !e.karma.reason,
                });
            } else if (e.karmaDiff > 0) {
                karmaLogs.push({
                    delta: e.karmaDiff,
                    triggered: false,
                    reason: e.karma.reason || (isFirst ? '초기 기록' : '사유 미기재'),
                    location: e.location,
                    muted: !e.karma.reason,
                });
            }

            if (e.virtue.triggered) {
                virtueLogs.push({
                    delta: null,
                    triggered: true,
                    reason: e.virtue.reason || '사건 발동',
                    location: e.location,
                    muted: !e.virtue.reason,
                });
            } else if (e.virtue.delta && e.virtue.delta > 0) {
                virtueLogs.push({
                    delta: e.virtue.delta,
                    triggered: false,
                    reason: e.virtue.reason || '사유 미기재',
                    location: e.location,
                    muted: !e.virtue.reason,
                });
            } else if (e.virtueDiff > 0) {
                virtueLogs.push({
                    delta: e.virtueDiff,
                    triggered: false,
                    reason: e.virtue.reason || (isFirst ? '초기 기록' : '사유 미기재'),
                    location: e.location,
                    muted: !e.virtue.reason,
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

    function getKaomojiIndex(charName, emotionText, pool) {
        const saved = state.kaomojiIndexMap[charName];
        if (saved !== undefined) return saved % pool.length;
        let hash = 0;
        for (const ch of `${charName}:${emotionText}`) hash = (hash * 31 + ch.codePointAt(0)) >>> 0;
        return hash % pool.length;
    }

    function getKaomoji(charName, emotionText) {
        const pool = getKaomojiPool(emotionText);
        return pool[getKaomojiIndex(charName, emotionText, pool)];
    }

    function cycleKaomoji(charName, emotionText) {
        const pool = getKaomojiPool(emotionText);
        state.kaomojiIndexMap[charName] = (getKaomojiIndex(charName, emotionText, pool) + 1) % pool.length;
    }

    function renderDelta(curr, prev) {
        if (typeof prev !== 'number' || curr === prev) return '';
        const up = curr > prev;
        const n = Math.abs(curr - prev);
        return `<span class="msb-delta ${up ? 'is-up' : 'is-down'}" aria-label="${n} ${up ? '상승' : '하락'}">${up ? '▲' : '▼'}${n}</span>`;
    }

    const RELATIONS = [
        { min: 0, label: '적대', sam: '원수', cls: 'rel-hostile' },
        { min: 20, label: '경계', sam: '경계', cls: 'rel-wary' },
        { min: 40, label: '무심', sam: '객', cls: 'rel-neutral' },
        { min: 60, label: '호의', sam: '지우', cls: 'rel-warm' },
        { min: 75, label: '신뢰', sam: '심복', cls: 'rel-trust' },
        { min: 90, label: '각별', sam: '도원결의', cls: 'rel-bond' },
    ];

    function getRelationStage(aff, isSamgukji) {
        const stage = RELATIONS.filter((x) => aff >= x.min).pop() || RELATIONS[0];
        return { label: isSamgukji ? stage.sam : stage.label, cls: stage.cls };
    }

    // 낮은 점수는 막대만으로 충분하므로 배지는 70%부터 붙인다.
    function getMoralStage(type, data, L) {
        const ratio = data.value / getMoralLimit();
        const fired = type === 'karma' ? L.karmaFired : '보답 발동';
        if (data.triggered) return { label: fired, cls: 'msb-fired' };
        if (ratio >= 1) return { label: `${fired} 대기`, cls: 'msb-alert' };
        if (ratio >= 0.85) return { label: fired.replace('발동', '임박'), cls: 'msb-alert' };
        if (ratio >= 0.7) return { label: type === 'karma' ? '경고' : '충만', cls: '' };
        return { label: '', cls: '' };
    }

    function getConditionTone(cond) {
        const t = String(cond || '');
        if (/중상|위독|출혈|골절|기절|빈사/.test(t)) return 'cond-danger';
        if (/피로|부상|찰과상|타박|감기|냉기|허기|긴장/.test(t)) return 'cond-warn';
        return 'cond-good';
    }

    function renderEmotionTags(curr, prev) {
        const cStr = String(curr || '').trim();
        if (!cStr || isPlaceholder(cStr)) return '';
        const pStr = String(prev || '').trim();
        const prevSet = pStr
            ? new Set(pStr.split(/\s*[,·/]\s*/).map((s) => s.trim()).filter(Boolean))
            : null;

        const tokens = cStr.split(/\s*[,·/]\s*/).map((s) => s.trim()).filter(Boolean);
        if (!tokens.length) return '';

        return `<span class="msb-emo-wrap">${tokens
            .map((tok) => {
                const isNew = prevSet && !prevSet.has(tok);
                return `<span class="msb-emo-tag ${isNew ? 'msb-emo-new' : ''}">${escapeHtml(tok)}</span>`;
            })
            .join('')}</span>`;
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

    function getStatColorClass(label, num, isSamgukji) {
        if (isSamgukji) {
            if (/통솔|지휘|병법/.test(label)) return 'stat-lead';
            if (/무력|무예|검술|창술|궁술|무공|격투/.test(label)) return 'stat-war';
            if (/지력|지략|모략|계략|지모|전략/.test(label)) return 'stat-int';
            if (/정치|내정|행정|치세|경세/.test(label)) return 'stat-pol';
            if (/매력|인망|언변|처세|덕망|카리스마/.test(label)) return 'stat-cha';
        }
        return num >= 90 ? 'tier-s' : num >= 75 ? 'tier-a' : num >= 55 ? 'tier-b' : 'tier-c';
    }

    // "통솔 38 무력 45"처럼 쉼표 없이 적어도, "무력: 85, 검술 달인"처럼 섞여 있어도 항목별로 나눈다.
    function splitStats(text) {
        const out = [];
        for (const part of String(text).split(/\s*[,·/|]\s*/).map((x) => x.trim()).filter(Boolean)) {
            const pairs = Array.from(part.matchAll(/([^\d:：()]+?)\s*[:：]?\s*(\d+)\s*([%점]?)(?=\s|$)/g));
            if (!pairs.length) {
                out.push({ label: part });
                continue;
            }
            for (const m of pairs) out.push({ label: m[1].trim(), num: Number(m[2]), suffix: m[3] || '' });
        }
        return out;
    }

    function renderStats(statsText, isSamgukji) {
        if (!statsText) return '<span class="msb-muted">-</span>';
        return `<div class="msb-stats-wrap">${splitStats(statsText).map(({ label, num, suffix }) => {
            if (num === undefined) return `<span class="msb-stat-chip">${escapeHtml(label)}</span>`;
            const pct = Math.max(0, Math.min(100, num));
            return `
                <span class="msb-stat-chip ${getStatColorClass(label, num, isSamgukji)}">
                    <span class="msb-stat-label">${escapeHtml(label)}</span>
                    <span class="msb-stat-num">${escapeHtml(String(num) + suffix)}</span>
                    <span class="msb-stat-bar"><i style="width:${pct}%"></i></span>
                </span>
            `;
        }).join('')}</div>`;
    }

    // 화면 글자를 한 줄로 이어 붙이면서 각 글자가 어느 텍스트 노드에서 왔는지 기억한다.
    function flattenText(root) {
        const nodes = [];
        let text = '';
        const walk = (node) => {
            if (node.nodeType === Node.TEXT_NODE) {
                nodes.push({ node, start: text.length });
                text += node.data;
            } else if (node.nodeName === 'BR') {
                text += '\n';
            } else {
                const isBlock = /^(?:P|DIV|PRE|LI|UL|OL|BLOCKQUOTE|H[1-6]|HR|TABLE|TR|DETAILS|SUMMARY)$/.test(node.nodeName);
                if (isBlock && node !== root) text += '\n';
                node.childNodes.forEach(walk);
                if (isBlock && node !== root) text += '\n';
            }
        };
        walk(root);
        return { text, nodes };
    }

    function findStatusSpan(text, hasTextAfter) {
        const literal = Array.from(text.matchAll(/<(?:status|status_block)(?=[\s>])/gi)).pop();
        if (literal) {
            const close = text.slice(literal.index).match(/<\/(?:status|status_block)>/i);
            return { start: literal.index, end: close ? literal.index + close.index + close[0].length : text.length };
        }
        // 태그는 지워지고 내용만 보이는 경우: 마지막 상태 기록의 첫 줄을 찾는다.
        for (const label of ['시간', '장소', '날씨']) {
            const m = Array.from(text.matchAll(new RegExp(`(^|\\n)[ \\t]*(?:[-*•·>][ \\t]*)?${label}[ \\t]*[:：]`, 'g'))).pop();
            if (!m) continue;
            const start = m.index + m[1].length;
            let end = text.length;
            if (hasTextAfter) {
                const tail = text.slice(start).match(/(?:^|\n)[ \t]*(?:요약|전황)[ \t]*[:：][^\n]*/);
                if (tail) end = start + tail.index + tail[0].length;
            }
            return { start, end };
        }
        return null;
    }

    function isBlankRange(range) {
        const frag = range.cloneContents();
        return !frag.textContent.trim() && !frag.querySelector('img, video, audio, iframe, svg, canvas, button, input');
    }

    function hideStatusInMessageElement(mesEl) {
        const mesText = mesEl?.querySelector('.mes_text');
        if (!mesText || mesText.querySelector('textarea')) return;

        const msg = getCtx()?.chat?.[Number(mesEl.getAttribute('mesid'))];
        const source = [msg?.extra?.display_text, msg?.mes].find((t) => locateStatusBlock(t));
        if (!source) return;
        if (mesText.querySelector('status, custom-status, status_block, custom-status_block')) return; // CSS가 숨김

        const block = locateStatusBlock(source);
        const { text, nodes } = flattenText(mesText);
        const span = findStatusSpan(text, Boolean(source.slice(block.end).trim()));
        if (!span) return;

        const locate = (pos) => {
            let found = nodes[0];
            for (const n of nodes) {
                if (n.start > pos) break;
                found = n;
            }
            return found;
        };
        const first = nodes.find((n) => n.start + n.node.length > span.start);
        const last = locate(Math.max(span.start, span.end - 1));
        if (!first || !last) return;

        // 이미 이 구간을 감싸 두었으면 그대로 둔다.
        const wrapped = first.node.parentElement?.closest('.msb-hidden-status');
        if (wrapped && wrapped.contains(last.node)) return;
        if (mesText.querySelector('.msb-hidden-status')) {
            mesText.querySelectorAll('.msb-hidden-status').forEach((el) => el.replaceWith(...el.childNodes));
            mesText.normalize();
            hideStatusInMessageElement(mesEl);
            return;
        }

        const range = document.createRange();
        range.setStart(first.node, Math.max(0, span.start - first.start));
        range.setEnd(last.node, Math.min(last.node.length, span.end - last.start));

        // 문단 전체가 상태 기록이면 빈 문단이 남지 않게 문단째 감싼다.
        const probe = document.createRange();
        for (let el = first.node.parentElement; el && el !== mesText; el = el.parentElement) {
            probe.setStart(el, 0);
            probe.setEnd(range.startContainer, range.startOffset);
            if (!isBlankRange(probe)) break;
            range.setStartBefore(el);
        }
        for (let el = last.node.parentElement; el && el !== mesText; el = el.parentElement) {
            probe.setStart(range.endContainer, range.endOffset);
            probe.setEnd(el, el.childNodes.length);
            if (!isBlankRange(probe)) break;
            range.setEndAfter(el);
        }

        const wrapper = document.createElement('span');
        wrapper.className = 'msb-hidden-status';
        wrapper.append(range.extractContents());
        range.insertNode(wrapper);
        // 바로 앞에 남은 줄바꿈도 함께 가려 빈 줄을 없앤다.
        while (wrapper.previousSibling && (wrapper.previousSibling.nodeName === 'BR'
            || (wrapper.previousSibling.nodeType === Node.TEXT_NODE && !wrapper.previousSibling.data.trim()))) {
            wrapper.prepend(wrapper.previousSibling);
        }
    }

    let hideRaf = null;
    function scheduleHideAllStatuses() {
        if (hideRaf) return;
        hideRaf = requestAnimationFrame(() => {
            hideRaf = null;
            const s = getSettings();
            if (!getEffectiveEnabled() || !s.hideInChat) return;
            document.querySelectorAll('#chat .mes').forEach(hideStatusInMessageElement);
        });
    }

    function ensureBarElement() {
        const sendForm = document.getElementById('send_form');
        if (!sendForm || !sendForm.parentElement) return null;

        sendForm.parentElement.classList.add('msb-parent-allow-overflow');
        sendForm.parentElement.classList.toggle('msb-parent-open', state.isOpen);

        let bar = document.getElementById(BAR_ID);
        if (!bar) {
            bar = document.createElement('div');
            bar.id = BAR_ID;
            bindBarEvents(bar);
        }

        if (bar.nextElementSibling !== sendForm) {
            sendForm.parentElement.insertBefore(bar, sendForm);
        }
        return bar;
    }

    function isEditing() {
        return state.editMode || state.userEditMode;
    }

    function closeDrawer() {
        state.isOpen = false;
        state.archiveTrayOpen = false;
        stopEditing();
    }

    function stopEditing() {
        state.editMode = false;
        state.userEditMode = false;
    }

    function notify(type, text) {
        if (typeof window.toastr?.[type] === 'function') window.toastr[type](text, '스테이터스 레터');
    }

    // 새 메시지 도착 같은 자동 갱신. 사용자가 입력하는 중이면 입력창을 다시 그리지 않는다.
    function refreshBar() {
        const bar = document.getElementById(BAR_ID);
        if (getEffectiveEnabled() && state.isOpen && bar) {
            if (isEditing() && bar.querySelector('.msb-edit-form')) return;
            if (document.activeElement?.matches?.(`#${BAR_ID} .msb-log-search`)) {
                updateLogList(bar);
                return;
            }
        }
        renderBar();
    }

    function updateLogList(bar) {
        const list = bar.querySelector('.msb-log-list');
        if (list) list.innerHTML = renderLogItems(collectHistory().entries, getLabels(getEffectiveTheme() === 'samgukji'));
    }

    const FOCUS_KEYS = ['action', 'tab', 'name', 'moral'];
    function getFocusKey(el) {
        return el?.dataset?.action ? FOCUS_KEYS.map((k) => el.dataset[k] || '').join('|') : '';
    }

    function renderBar() {
        const s = getSettings();
        if (!getEffectiveEnabled()) {
            closeDrawer();
            hideFactionTooltip();
            const existing = document.getElementById(BAR_ID);
            if (existing) existing.style.display = 'none';
            sendFormParentClosed();
            return;
        }

        const bar = ensureBarElement();
        if (!bar) return;

        const prevBody = bar.querySelector('.msb-drawer-body');
        const prevScrollTop = prevBody ? prevBody.scrollTop : 0;

        const isLight = detectLightTheme();
        const isSamgukji = getEffectiveTheme() === 'samgukji';
        const L = getLabels(isSamgukji);

        bar.classList.toggle('msb-light', isLight);
        bar.classList.toggle('msb-dark', !isLight);
        bar.classList.toggle('msb-theme-samgukji', isSamgukji);
        bar.classList.toggle('msb-theme-letter', !isSamgukji);

        const personaName = getPersonaName();
        state.lastPersonaName = personaName;

        const history = collectHistory();
        const { latest, prev, missingLatest, archivedChars, karmaLogs, virtueLogs, entries } = history;

        const focusKey = bar.contains(document.activeElement) ? getFocusKey(document.activeElement) : '';

        if (!latest) {
            closeDrawer();
            sendFormParentClosed();
            bar.classList.remove('msb-open');
            bar.style.display = getChatKey() ? 'block' : 'none';
            bar.innerHTML = `
                <div class="msb-line msb-line-empty">
                    ${isSamgukji ? '<span class="msb-stamp">印</span>' : '<span class="msb-emblem">💌</span>'}
                    <span class="msb-env-only">다음 답변부터 상태가 여기에 표시돼요</span>
                </div>
            `;
            return;
        }
        bar.style.display = 'block';
        bar.classList.toggle('msb-open', state.isOpen);
        bar.classList.toggle('msb-viewing-archive', state.isOpen && state.activeTab.startsWith('archive:'));

        let activeArchivedChar = null;
        if (state.activeTab.startsWith('char:')) {
            const cIdx = Number(state.activeTab.split(':')[1]);
            if (!latest.chars[cIdx]) state.activeTab = 'user';
        } else if (state.activeTab.startsWith('archive:')) {
            const archName = state.activeTab.slice('archive:'.length);
            activeArchivedChar = archivedChars.find((c) => c.name === archName) || null;
            if (!activeArchivedChar) state.activeTab = 'user';
        }

        if (!archivedChars.length) state.archiveTrayOpen = false;
        state.archiveNames = archivedChars.map((c) => c.name);

        const envShort = [latest.time, latest.location].filter(Boolean).join(' · ');
        const envFull = [latest.time, latest.location, latest.weather].filter(Boolean).join(' · ');
        const mainChar = latest.chars[0] || null;
        const summaryFormatted = formatSummaryDisplay(latest.summary);
        const emblemHtml = isSamgukji
            ? `<span class="msb-stamp">印</span>`
            : `<span class="msb-emblem">💌</span>`;

        const moralChips = [];
        const kData = latest.karma;
        const vData = latest.virtue;

        if (kData.triggered) {
            moralChips.push(`<div role="button" tabindex="0" class="msb-chip msb-karma msb-fired" data-action="open-user">${L.karmaFired}</div>`);
        } else if (kData.value >= getMoralLimit()) {
            moralChips.push(`<div role="button" tabindex="0" class="msb-chip msb-karma msb-alert" data-action="open-user">${L.karma} 발동 대기</div>`);
        } else if (kData.value >= getMoralLimit() * 0.85) {
            moralChips.push(`<div role="button" tabindex="0" class="msb-chip msb-karma msb-alert" data-action="open-user">${L.karma} 임박 ${kData.value}</div>`);
        } else if (kData.delta && kData.delta > 0 && s.barLayout !== 'compact') {
            moralChips.push(`<div role="button" tabindex="0" class="msb-chip msb-karma" data-action="open-user">${L.karma} +${kData.delta}</div>`);
        }

        if (vData.triggered) {
            moralChips.push(`<div role="button" tabindex="0" class="msb-chip msb-virtue msb-fired" data-action="open-user">보답 발동</div>`);
        } else if (vData.value >= getMoralLimit()) {
            moralChips.push(`<div role="button" tabindex="0" class="msb-chip msb-virtue msb-alert" data-action="open-user">${L.virtue} 발동 대기</div>`);
        } else if (vData.value >= getMoralLimit() * 0.85) {
            moralChips.push(`<div role="button" tabindex="0" class="msb-chip msb-virtue msb-alert" data-action="open-user">${L.virtue} 임박 ${vData.value}</div>`);
        } else if (vData.delta && vData.delta > 0 && s.barLayout !== 'compact') {
            moralChips.push(`<div role="button" tabindex="0" class="msb-chip msb-virtue" data-action="open-user">${L.virtue} +${vData.delta}</div>`);
        }

        const missingChip = (s.showRecoverBtn && missingLatest)
            ? `<div role="button" tabindex="0" class="msb-chip msb-missing" data-action="recover-status" title="최근 응답에 상태 블록이 누락되었습니다. 클릭하여 직전 상태를 복구합니다.">복구</div>`
            : '';

        let barMiddleHtml = '';
        if (s.barLayout === 'compact') {
            barMiddleHtml = `<span class="msb-env-only" title="${escapeHtml(envFull)}">${escapeHtml(envShort || summaryFormatted || '상태 기록됨')}</span>`;
        } else {
            const barMode = s.barMode === 'thought' && mainChar ? 'thought' : 'summary';
            let centerInner = '';
            if (barMode === 'thought' && mainChar) {
                const k = getKaomoji(mainChar.name, mainChar.emotion);
                centerInner = `
                    <div role="button" tabindex="0" class="msb-mode-btn" data-action="toggle-mode" title="${L.summary} / ${L.thought} 전환">${L.thought}</div>
                    <span class="msb-center-text">
                        <strong>${escapeHtml(mainChar.name)}</strong>
                        <span class="msb-inline-kao">${escapeHtml(k)}</span>
                        <span class="msb-quote">“${escapeHtml(mainChar.thought || '...')}”</span>
                    </span>
                `;
            } else {
                centerInner = `
                    <div role="button" tabindex="0" class="msb-mode-btn" data-action="toggle-mode" title="${L.summary} / ${L.thought} 전환">${L.summary}</div>
                    <span class="msb-center-text">${escapeHtml(summaryFormatted || '상태 기록됨')}</span>
                `;
            }
            barMiddleHtml = `
                ${envShort ? `<span class="msb-env" title="${escapeHtml(envFull)}">${escapeHtml(envShort)}</span><span class="msb-sep">·</span>` : ''}
                <div class="msb-center">${centerInner}</div>
            `;
        }

        const isArchiveSelected = state.activeTab.startsWith('archive:');
        // 외지를 펼쳤거나 외지 인물을 보는 동안에는 외지 탭만 선택 표시한다
        const archiveFocus = Boolean(archivedChars.length && (state.archiveTrayOpen || isArchiveSelected));
        const tabItems = [
            `<div role="button" tabindex="0" class="msb-tab ${state.activeTab === 'user' && !archiveFocus ? 'msb-selected' : ''}" data-action="tab" data-tab="user">${escapeHtml(personaName)}</div>`,
            ...latest.chars.map((c, idx) =>
                `<div role="button" tabindex="0" class="msb-tab ${state.activeTab === `char:${idx}` && !archiveFocus ? 'msb-selected' : ''}" data-action="tab" data-tab="char:${idx}">${escapeHtml(c.name)}</div>`
            ),
        ];

        if (archivedChars.length) {
            tabItems.push(
                `<div role="button" tabindex="0" class="msb-tab msb-tab-archive ${archiveFocus ? 'msb-selected' : ''}" data-action="toggle-archive-tray" aria-expanded="${state.archiveTrayOpen}">${L.archiveTab} <span class="msb-tab-cnt">${archivedChars.length}</span> <span class="msb-mini-arrow">${state.archiveTrayOpen ? '▴' : '▾'}</span></div>`
            );
        }

        // 인물이 많아도 항상 보이도록 스크롤 영역 밖에 둔다.
        const logTabHtml = `<div role="button" tabindex="0" class="msb-tab msb-tab-log ${state.activeTab === 'log' ? 'msb-selected' : ''}" data-action="tab" data-tab="log">${L.log}</div>`;

        const archiveTrayHtml = (state.isOpen && state.archiveTrayOpen && archivedChars.length)
            ? `
                ${activeArchivedChar ? renderArchiveBanner(activeArchivedChar, isSamgukji, L) : ''}
                <div class="msb-archive-tray" role="tablist" aria-label="외지 인물">
                    ${archivedChars.map((c) => {
                        const isCur = state.activeTab === `archive:${c.name}`;
                        const rel = getRelationStage(c.affinity, isSamgukji);
                        return `
                            <div role="tab" tabindex="0" aria-selected="${isCur}" class="msb-tab msb-archive-pill ${isCur ? 'msb-selected' : ''}" data-action="select-archive" data-name="${escapeHtml(c.name)}">
                                <span class="msb-archive-name">${escapeHtml(c.name)}</span>
                            </div>
                        `;
                    }).join('')}
                </div>
            `
            : '';

        const summaryStripHtml = (state.isOpen && summaryFormatted && state.activeTab === 'user') // 전황은 내 탭에서만
            ? `
                <div class="msb-summary-strip">
                    <span class="msb-summary-tag">${L.summary}</span>
                    <span class="msb-summary-body">${escapeHtml(summaryFormatted)}</span>
                </div>
            `
            : '';

        let drawerBodyHtml = '';
        if (state.isOpen) {
            if (state.activeTab === 'user') {
                drawerBodyHtml = renderUserTab(latest, prev, entries, karmaLogs, virtueLogs, personaName, s.detailMode, isSamgukji, L);
            } else if (state.activeTab === 'log') {
                drawerBodyHtml = renderLogTab(entries, L);
            } else if (state.activeTab.startsWith('char:')) {
                const idx = Number(state.activeTab.split(':')[1]);
                const c = latest.chars[idx];
                const prevChar = prev?.chars?.find((pc) => pc.name === c?.name) || null;
                drawerBodyHtml = c ? renderCharTab(c, prevChar, idx, false, personaName, s.detailMode, isSamgukji, L, latest.msgIdx) : '';
            } else if (activeArchivedChar) {
                drawerBodyHtml = renderCharTab(activeArchivedChar, null, -1, true, personaName, s.detailMode, isSamgukji, L);
            }
        }

        bar.innerHTML = `
            <div class="msb-drawer">
                <div class="msb-ribbon"></div>
                <div class="msb-drawer-head">
                    ${emblemHtml}
                    <div class="msb-tabs">${tabItems.join('')}</div>
                    ${logTabHtml}
                    <div role="button" tabindex="0" class="msb-close-btn" data-action="close" title="닫기 (Esc)" aria-label="닫기">✕</div>
                </div>
                ${archiveTrayHtml}
                ${summaryStripHtml}
                <div class="msb-drawer-body">${drawerBodyHtml}</div>
            </div>
            <div role="button" tabindex="0" class="msb-line" data-action="toggle-drawer" aria-expanded="${state.isOpen}" title="${state.isOpen ? '접기' : '펼치기'} (Alt+S)">
                ${emblemHtml}
                ${barMiddleHtml}
                <div class="msb-right">
                    ${missingChip}
                    ${moralChips.join('')}
                    <span class="msb-count">${latest.chars.length}명</span>
                    <span class="msb-caret">${state.isOpen ? '▾' : '▴'}</span>
                </div>
            </div>
            <div id="msb-faction-tip" class="msb-faction-tip" style="display:none;"></div>
        `;

        const nextBody = bar.querySelector('.msb-drawer-body');
        if (nextBody) {
            nextBody.scrollTop = (state.lastRenderedTab === state.activeTab) ? prevScrollTop : 0;
            nextBody.addEventListener('scroll', hideFactionTooltip, { passive: true });
        }
        state.lastRenderedTab = state.activeTab;

        // 선택한 탭이 화면 밖에 있으면 보이는 곳으로 옮긴다.
        const tabs = bar.querySelector('.msb-tabs');
        const selected = tabs?.querySelector('.msb-selected');
        if (selected && state.isOpen) {
            tabs.scrollLeft = selected.offsetLeft - tabs.offsetLeft - (tabs.clientWidth - selected.offsetWidth) / 2;
        }
        if (tabs) {
            const markMore = () => tabs.classList.toggle('msb-tabs-more', tabs.scrollLeft + tabs.clientWidth < tabs.scrollWidth - 2);
            tabs.addEventListener('scroll', markMore, { passive: true });
            markMore();
        }
        if (focusKey) {
            Array.from(bar.querySelectorAll('[data-action]'))
                .find((el) => el.tabIndex >= 0 && getFocusKey(el) === focusKey)
                ?.focus({ preventScroll: true });
        }
    }

    function sendFormParentClosed() {
        document.getElementById('send_form')?.parentElement?.classList.remove('msb-parent-open');
    }

    function renderUserTab(latest, prev, entries, karmaLogs, virtueLogs, personaName, detailMode, isSamgukji, L) {
        const u = latest.user || { faction: '', role: '', emotion: '', hp: 100, condition: '', outfit: '', stats: '', items: '' };
        const pu = prev?.user || null;
        const k = latest.karma;
        const v = latest.virtue;
        const kStage = getMoralStage('karma', k, L);
        const vStage = getMoralStage('virtue', v, L);
        const limit = getMoralLimit();
        const userKao = getKaomoji(`__user__:${personaName}`, u.emotion || '여유');

        if (state.userEditMode) {
            return `
                <form class="msb-edit-form" data-form="save-user" data-msg-idx="${latest.msgIdx}">
                    <div class="msb-edit-head">
                        <strong class="msb-brush-title">${escapeHtml(personaName)} 수정</strong>
                        <div class="msb-edit-actions">
                            <button type="submit" class="msb-btn-primary">저장</button>
                            <div role="button" tabindex="0" class="msb-btn-ghost" data-action="cancel-user-edit">취소</div>
                        </div>
                    </div>
                    <div class="msb-edit-grid">
                        <label>${L.faction}<input name="faction" placeholder="${isSamgukji ? '위, 촉, 오, 한, 군웅, 재야' : '소속 없으면 비워 두세요'}" value="${escapeHtml(u.faction)}" /></label>
                        <label>${L.role}<input name="role" value="${escapeHtml(u.role)}" /></label>
                        <label>분위기·감정<input name="emotion" value="${escapeHtml(u.emotion)}" /></label>
                        <label>${L.hp} (0~100)<input name="hp" type="number" inputmode="numeric" min="0" max="100" value="${u.hp ?? 100}" /></label>
                        <label>${L.condition}<input name="condition" value="${escapeHtml(u.condition)}" /></label>
                        <label>${L.outfit}<input name="outfit" value="${escapeHtml(u.outfit)}" /></label>
                        <label>${L.stats}<input name="stats" value="${escapeHtml(u.stats)}" /></label>
                        <label>${L.items}<input name="items" value="${escapeHtml(u.items)}" /></label>
                        <label>${L.karma} (0~100)<input name="karmaValue" type="number" inputmode="numeric" min="0" max="100" value="${k.value}" /></label>
                        <label>${L.virtue} (0~100)<input name="virtueValue" type="number" inputmode="numeric" min="0" max="100" value="${v.value}" /></label>
                        ${isSamgukji ? REPUTE_KEYS.map(([key, name]) => `<label>${name}나라 평판 (0~100)<input name="repute${key[0].toUpperCase()}${key.slice(1)}" type="number" inputmode="numeric" min="0" max="100" value="${latest.repute?.[key] ?? 50}" /></label>`).join('') : ''}
                        <label>${L.karma} 사유 (선택)<input name="karmaReason" value="${escapeHtml(k.reason)}" /></label>
                        <label>${L.virtue} 사유 (선택)<input name="virtueReason" value="${escapeHtml(v.reason)}" /></label>
                    </div>
                </form>
            `;
        }

        const userDetailRows = [];
        if (detailMode !== 'slim' && u.outfit) {
            userDetailRows.push(`<div class="msb-detail-row"><span class="msb-dk">${L.outfit}</span><span class="msb-dv">${renderDiffText(u.outfit, pu?.outfit)}</span></div>`);
        }
        if (u.stats) {
            userDetailRows.push(`<div class="msb-detail-row"><span class="msb-dk">${L.stats}</span><span class="msb-dv">${renderStats(u.stats, isSamgukji)}</span></div>`);
        }
        if (u.items) {
            userDetailRows.push(`<div class="msb-detail-row"><span class="msb-dk">${L.items}</span><span class="msb-dv">${renderDiffText(u.items, pu?.items)}</span></div>`);
        }

        const renderMoralCard = (type, data, stage, logs, isOpen) => {
            const isKarma = type === 'karma';
            const title = isKarma ? L.karma : L.virtue;
            const cardCls = isKarma ? 'msb-karma-card' : 'msb-virtue-card';
            const badgeCls = isKarma ? 'msb-karma-badge' : 'msb-virtue-badge';
            const triggerPrefix = isKarma ? L.karmaEvent : L.virtueEvent;

            const countText = data.triggered
                ? '0부터 다시'
                : (data.value >= limit ? (getSettings().injectPrompt ? '다음 답변에 발동' : '기준 도달') : `발동까지 ${limit - data.value}`);
            const toggleLabel = logs.length ? (isOpen ? '접기 ▴' : `기록 ${logs.length} ▾`) : '';

            const historyHtml = (isOpen && logs.length)
                ? `
                    <ul class="msb-moral-history">
                        ${logs.map((l) => `
                            <li>
                                <span class="msb-hist-badge ${badgeCls} ${l.triggered ? 'msb-fired' : ''}">${l.triggered ? '발동' : `+${l.delta}`}</span>
                                <span class="msb-hist-text ${l.muted ? 'msb-hist-muted' : ''}">
                                    ${escapeHtml(l.reason)}
                                    ${l.location ? `<span class="msb-hist-loc"> · ${escapeHtml(l.location)}</span>` : ''}
                                </span>
                            </li>
                        `).join('')}
                    </ul>
                `
                : '';

            return `
                <div role="button" tabindex="0" class="msb-moral-card ${cardCls} ${stage.cls} ${logs.length ? 'msb-clickable' : ''} ${isOpen && logs.length ? 'is-open' : ''}" data-action="toggle-moral" data-moral="${type}">
                    <div class="msb-moral-top">
                        ${isSamgukji ? `<span class="msb-moral-seal">${isKarma ? '惡' : '德'}</span>` : '<span class="msb-moral-dot"></span>'}
                        <span class="msb-moral-title msb-brush-sub">${title}</span>
                        <span class="msb-moral-val">${data.value}<small>/${limit}</small></span>
                    </div>
                    <div class="msb-gauge"><i style="width:${Math.min(100, (data.value / limit) * 100)}%"></i></div>
                    ${stage.label && !data.triggered ? `<span class="msb-moral-stage">${stage.label}</span>` : ''}
                    ${data.triggered ? `<div class="msb-trigger-note msb-fired"><b>${triggerPrefix}</b>${data.reason ? `<span>${escapeHtml(data.reason)}</span>` : ''}</div>` : ''}
                    <div class="msb-moral-foot">
                        <span>${countText}</span>
                        ${toggleLabel ? `<span class="msb-moral-toggle">${toggleLabel}</span>` : ''}
                    </div>
                    ${historyHtml}
                </div>
            `;
        };

        const { current: titleName, earned } = isSamgukji ? computeTitles(entries) : {};
        const titleHtml = isSamgukji
            ? `
                <div role="button" tabindex="0" class="msb-title-band" data-action="toggle-titles" aria-expanded="${state.titlesOpen}" title="칭호 도감">
                    <span class="msb-title-name">${titleName}</span>
                    <small>칭호 ${earned.size}/${TITLES.length} ${state.titlesOpen ? '▴' : '▾'}</small>
                </div>
                ${state.titlesOpen ? `
                    <ul class="msb-title-book">
                        ${TITLES.slice().reverse().map((t) => `<li class="${earned.has(t.name) ? 'is-earned' : ''} ${t.name === titleName ? 'is-now' : ''}"><b>${t.name}</b><span>${t.how}</span></li>`).join('')}
                    </ul>
                ` : ''}
            `
            : '';
        const reputeHtml = isSamgukji
            ? `
                <div class="msb-repute ${REPUTE_KEYS.some(([key]) => prev?.repute && latest.repute?.[key] !== prev.repute[key]) ? 'has-delta' : ''}">
                    <div class="msb-repute-title msb-brush-sub">천하의 평판</div>
                    ${REPUTE_KEYS.map(([key, name]) => {
                        const n = latest.repute?.[key] ?? 50;
                        return `
                            <div class="msb-repute-row fac-${key}">
                                ${renderFactionSeal(name, true)}
                                <div class="msb-gauge"><i style="width:${n}%"></i></div>
                                <span class="msb-repute-val">${getReputeStage(n)}</span>
                                <span class="msb-repute-val">${n}</span>
                                ${renderDelta(n, prev?.repute?.[key])}
                            </div>
                        `;
                    }).join('')}
                </div>
            `
            : '';

        const hpVal = u.hp ?? 100;
        const hpTone = hpVal <= 30 ? 'hp-low' : hpVal <= 60 ? 'hp-mid' : '';

        return `
            <div class="msb-char-header">
                <div class="msb-char-title-group">
                    ${renderFactionSeal(u.faction, isSamgukji, { fallbackYa: true, interactive: true })}
                    <strong class="msb-char-name msb-brush-title">${escapeHtml(personaName)}</strong>
                    ${renderEmotionTags(u.emotion, pu?.emotion)}
                    <div role="button" tabindex="0" class="msb-kao-btn" data-action="cycle-kao" data-name="${escapeHtml(`__user__:${personaName}`)}" data-emo="${escapeHtml(u.emotion || '여유')}" title="클릭하여 다른 표정 보기">${escapeHtml(userKao)}</div>
                </div>
                <div class="msb-char-head-right">
                    ${u.role ? `<span class="msb-role-pill">${escapeHtml(u.role)}</span>` : ''}
                    <div role="button" tabindex="0" class="msb-icon-edit" data-action="start-user-edit" title="내 상태 수정" aria-label="내 상태 수정"><svg class="msb-pencil" viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M3 13l.8-3.2L10.6 3a1.4 1.4 0 0 1 2 0l.4.4a1.4 1.4 0 0 1 0 2L6.2 12.2z M9.5 4.1l2.4 2.4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg></div>
                </div>
            </div>

            ${titleHtml}

            ${latest.user ? `
                <div class="msb-user-hp-card">
                    <div class="msb-user-hp-top">
                        <span>${L.hp} <strong class="msb-mini-hp ${hpTone}">✚ ${hpVal}${latest.user ? renderDelta(hpVal, pu?.hp) : ''}</strong><small class="msb-muted">/100</small></span>
                        ${u.condition ? `<span class="msb-cond-pill ${getConditionTone(u.condition)}"><i></i>${renderDiffText(u.condition, pu?.condition)}</span>` : ''}
                    </div>
                    <div class="msb-gauge msb-hp-bar ${hpTone}"><i style="width:${hpVal}%"></i></div>
                </div>
            ` : ''}

            <div class="msb-moral-grid">
                ${renderMoralCard('karma', k, kStage, karmaLogs, state.karmaOpen)}
                ${renderMoralCard('virtue', v, vStage, virtueLogs, state.virtueOpen)}
            </div>

            ${reputeHtml}

            ${userDetailRows.length ? `<div class="msb-detail-card">${userDetailRows.join('')}</div>` : ''}
        `;
    }

    function renderArchiveBanner(c, isSamgukji, L) {
        const where = [c.lastTime, c.lastLocation].filter(Boolean).join(' · ');
        return `
                <div class="msb-archive-banner">
                    <span class="msb-archive-stamp" aria-hidden="true">${isSamgukji ? '外' : '✉'}</span>
                    <span class="msb-archive-copy">
                        <b>${L.archiveBanner}</b>
                        <small>${where ? `마지막으로 본 곳 · ${escapeHtml(where)}` : '마지막 기록이에요'}</small>
                    </span>
                </div>`;
    }

    function renderCharTab(c, prevChar, idx, isArchived, personaName, detailMode, isSamgukji, L, msgIdx) {
        const rel = getRelationStage(c.affinity, isSamgukji);
        const kao = getKaomoji(c.name, c.emotion);

        if (!isArchived && state.editMode) {
            return `
                <form class="msb-edit-form" data-form="save-edit" data-char-idx="${idx}" data-msg-idx="${msgIdx}">
                    <div class="msb-edit-head">
                        <strong class="msb-brush-title">${escapeHtml(c.name)} 수정</strong>
                        <div class="msb-edit-actions">
                            <button type="submit" class="msb-btn-primary">저장</button>
                            <div role="button" tabindex="0" class="msb-btn-ghost" data-action="cancel-edit">취소</div>
                        </div>
                    </div>
                    <div class="msb-edit-grid">
                        <label>${L.faction}<input name="faction" placeholder="${isSamgukji ? '위, 촉, 오, 한, 군웅, 재야' : '소속 없으면 비워 두세요'}" value="${escapeHtml(c.faction)}" /></label>
                        <label>감정<input name="emotion" value="${escapeHtml(c.emotion)}" /></label>
                        <label>${L.affinity} (0~100)<input name="affinity" type="number" inputmode="numeric" min="0" max="100" value="${c.affinity}" /></label>
                        <label>${L.hp} (0~100)<input name="hp" type="number" inputmode="numeric" min="0" max="100" value="${c.hp}" /></label>
                        <label class="msb-span-2">${L.thought}<input name="thought" value="${escapeHtml(c.thought)}" /></label>
                        <label>${L.appearance}<input name="appearance" value="${escapeHtml(c.appearance)}" /></label>
                        <label>${L.outfit}<input name="outfit" value="${escapeHtml(c.outfit)}" /></label>
                        <label>${L.pose}<input name="pose" value="${escapeHtml(c.pose)}" /></label>
                        <label>${L.stats}<input name="stats" value="${escapeHtml(c.stats)}" /></label>
                        <label class="msb-span-2">${L.items}<input name="items" value="${escapeHtml(c.items)}" /></label>
                    </div>
                </form>
            `;
        }


        const detailRows = [];
        if (detailMode === 'full') {
            detailRows.push(`<div class="msb-detail-row"><span class="msb-dk">${L.appearance}</span><span class="msb-dv">${renderDiffText(c.appearance, prevChar?.appearance)}</span></div>`);
            detailRows.push(`<div class="msb-detail-row"><span class="msb-dk">${L.outfit}</span><span class="msb-dv">${renderDiffText(c.outfit, prevChar?.outfit)}</span></div>`);
            detailRows.push(`<div class="msb-detail-row"><span class="msb-dk">${L.pose}</span><span class="msb-dv">${renderDiffText(c.pose, prevChar?.pose)}</span></div>`);
        } else if (detailMode === 'outfit') {
            detailRows.push(`<div class="msb-detail-row"><span class="msb-dk">${L.outfit}</span><span class="msb-dv">${renderDiffText(c.outfit, prevChar?.outfit)}</span></div>`);
        }
        detailRows.push(`<div class="msb-detail-row"><span class="msb-dk">${L.stats}</span><span class="msb-dv">${renderStats(c.stats, isSamgukji)}</span></div>`);
        detailRows.push(`<div class="msb-detail-row"><span class="msb-dk">${L.items}</span><span class="msb-dv">${renderDiffText(c.items, prevChar?.items)}</span></div>`);

        return `
            <div class="msb-char-header">
                <div class="msb-char-title-group">
                    ${renderFactionSeal(c.faction, isSamgukji, { interactive: true })}
                    <strong class="msb-char-name msb-brush-title">${escapeHtml(c.name)}</strong>
                    ${renderEmotionTags(c.emotion, prevChar?.emotion)}
                    <div role="button" tabindex="0" class="msb-kao-btn" data-action="cycle-kao" data-name="${escapeHtml(c.name)}" data-emo="${escapeHtml(c.emotion)}" title="클릭하여 다른 표정 보기">${escapeHtml(kao)}</div>
                </div>
                <div class="msb-char-head-right">
                    <div role="button" tabindex="0" class="msb-rel msb-rel-btn ${rel.cls}" data-action="toggle-rel" aria-expanded="${state.relOpen}" title="관계 단계 보기">${rel.label}</div>
                    ${isArchived ? '' : `<div role="button" tabindex="0" class="msb-icon-edit" data-action="start-edit" title="인물 상태 수정" aria-label="인물 상태 수정"><svg class="msb-pencil" viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M3 13l.8-3.2L10.6 3a1.4 1.4 0 0 1 2 0l.4.4a1.4 1.4 0 0 1 0 2L6.2 12.2z M9.5 4.1l2.4 2.4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg></div>`}
                </div>
            </div>

            ${state.relOpen ? `
                <div class="msb-rel-scale">
                    ${RELATIONS.map((x) => {
                        const label = isSamgukji ? x.sam : x.label;
                        return `<span class="${label === rel.label ? `is-now ${x.cls}` : ''}"><b>${label}</b><small>${x.min}~</small></span>`;
                    }).join('')}
                </div>
            ` : ''}

            <div class="msb-bars-row">
                <div class="msb-bar-item">
                    <div class="msb-bar-label"><span>${L.affinity}</span><strong class="msb-mini-heart">♥ ${c.affinity}${renderDelta(c.affinity, prevChar?.affinity)}</strong></div>
                    <div class="msb-gauge msb-heart-bar"><i style="width:${c.affinity}%"></i></div>
                </div>
                <div class="msb-bar-item">
                    <div class="msb-bar-label"><span>${L.hp}</span><strong class="msb-mini-hp">✚ ${c.hp}${renderDelta(c.hp, prevChar?.hp)}</strong></div>
                    <div class="msb-gauge msb-hp-bar"><i style="width:${c.hp}%"></i></div>
                </div>
            </div>

            ${c.thought ? `<div class="msb-thought-box"><span class="msb-quote-mark">“</span><span class="msb-thought-text">${renderDiffText(c.thought, prevChar?.thought)}</span></div>` : ''}

            <div class="msb-detail-card">${detailRows.join('')}</div>
        `;
    }

    function renderLogItems(entries, L) {
        const q = state.searchQuery.trim().toLowerCase();
        const isSamgukji = getEffectiveTheme() === 'samgukji';
        const filtered = entries.map((e, i) => ({ ...e, no: i + 1 })).reverse().filter((e) => {
            if (!q) return true;
            const hay = `${e.time} ${e.location} ${e.weather} ${e.summary} ${e.karma.reason} ${e.virtue.reason}`.toLowerCase();
            return hay.includes(q);
        });

        let lastSceneKey = '';
        return filtered.length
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
                        chips.push(`<span class="msb-log-chip msb-karma-chip msb-fired">${L.karmaFired}${e.karma.reason ? ` · ${escapeHtml(e.karma.reason)}` : ''}</span>`);
                    } else if (e.karma.delta && e.karma.delta > 0 && e.karma.reason) {
                        chips.push(`<span class="msb-log-chip msb-karma-chip">${L.karma} +${e.karma.delta} · ${escapeHtml(e.karma.reason)}</span>`);
                    }
                    if (e.virtue.triggered) {
                        chips.push(`<span class="msb-log-chip msb-virtue-chip msb-fired">보답 발동${e.virtue.reason ? ` · ${escapeHtml(e.virtue.reason)}` : ''}</span>`);
                    } else if (e.virtue.delta && e.virtue.delta > 0 && e.virtue.reason) {
                        chips.push(`<span class="msb-log-chip msb-virtue-chip">${L.virtue} +${e.virtue.delta} · ${escapeHtml(e.virtue.reason)}</span>`);
                    }

                    const metaText = e.time; // 장소는 위 구분선에 있음
                    const summaryText = formatSummaryDisplay(e.summary) || '-';

                    return `
                        ${divider}
                        <div class="msb-log-item">
                            ${(metaText || chips.length || isSamgukji) ? `
                                <div class="msb-log-meta">
                                    <span>${isSamgukji ? `<b class="msb-log-no">제${e.no}회</b>` : ''}${escapeHtml(metaText)}</span>
                                    ${chips.length ? `<span class="msb-log-chips">${chips.join('')}</span>` : ''}
                                </div>
                            ` : ''}
                            <div class="msb-log-summary">${escapeHtml(summaryText)}</div>
                        </div>
                    `;
                })
                .join('')
            : `<div class="msb-empty-card">${q ? '찾는 기록이 없어요. 다른 낱말로 검색해 보세요.' : '아직 기록이 없어요.'}</div>`;
    }

    function renderLogTab(entries, L) {
        return `
            <div class="msb-log-search-wrap">
                <input type="search" class="msb-log-search" aria-label="기록 검색" placeholder="${escapeHtml(L.logSearch)}" value="${escapeHtml(state.searchQuery)}" />
            </div>
            <div class="msb-log-list">${renderLogItems(entries, L)}</div>
        `;
    }

    function readForm(form) {
        const fd = new FormData(form);
        return {
            text: (name) => String(fd.get(name) || '').replace(/[<>\r\n]/g, ' ').trim(),
            score: (name, fallback) => {
                const raw = String(fd.get(name) ?? '').trim();
                return raw === '' || Number.isNaN(Number(raw)) ? fallback : clamp100(Math.round(Number(raw)));
            },
        };
    }

    // 수정하는 사이 새 답변이 와도, 수정을 시작한 메시지에 저장한다.
    function getEditTarget(form) {
        const { entries } = collectHistory();
        const i = entries.findIndex((e) => e.msgIdx === Number(form.dataset.msgIdx));
        const msg = getCtx()?.chat?.[entries[i]?.msgIdx];
        return msg ? { msg, prev: entries[i - 1] || null, data: JSON.parse(JSON.stringify(entries[i])) } : null;
    }

    async function commitEdit(target) {
        try {
            await saveStatusToMessage(target.msg, buildStatusXml(target.data));
            notify('success', '수정한 내용을 저장했어요.');
        } catch (err) {
            console.error('[스테이터스 레터] save error:', err);
            notify('error', '저장하지 못했어요. 다시 시도해 주세요.');
            return;
        }
        stopEditing();
        renderBar();
        scheduleHideAllStatuses();
    }

    async function saveCharacterEdit(form) {
        const target = getEditTarget(form);
        const c = target?.data.chars[Number(form.dataset.charIdx)];
        if (!c) {
            notify('error', '수정하던 메시지를 찾지 못했어요.');
            return;
        }
        const f = readForm(form);
        for (const key of ['faction', 'emotion', 'thought', 'appearance', 'outfit', 'pose', 'stats', 'items']) c[key] = f.text(key);
        c.affinity = f.score('affinity', c.affinity);
        c.hp = f.score('hp', c.hp);
        await commitEdit(target);
    }

    function editMoral(current, prevValue, value, reason) {
        // 건드리지 않았으면 사건 발동 기록까지 그대로 보존한다.
        if (value === current.value && reason === current.reason) return current;
        return { value, delta: (value - prevValue) || null, reason, triggered: false };
    }

    async function saveUserEdit(form) {
        const target = getEditTarget(form);
        if (!target) {
            notify('error', '수정하던 메시지를 찾지 못했어요.');
            return;
        }
        const { data, prev } = target;
        const f = readForm(form);
        const user = { hp: f.score('hp', data.user?.hp ?? 100) };
        for (const key of ['faction', 'role', 'emotion', 'condition', 'outfit', 'stats', 'items']) user[key] = f.text(key);
        data.user = user;
        data.karma = editMoral(data.karma, prev?.karma.value ?? 0, f.score('karmaValue', data.karma.value), f.text('karmaReason'));
        if (form.elements.reputeWei) {
            const before = data.repute;
            const next = {};
            for (const [key] of REPUTE_KEYS) next[key] = f.score(`repute${key[0].toUpperCase()}${key.slice(1)}`, before?.[key] ?? 50);
            if (before || Object.values(next).some((n) => n !== 50)) data.repute = next;
        }
        data.virtue = editMoral(data.virtue, prev?.virtue.value ?? 0, f.score('virtueValue', data.virtue.value), f.text('virtueReason'));
        await commitEdit(target);
    }

    async function recoverMissingStatus() {
        const ctx = getCtx();
        const { latest, lastAiIdx, missingLatest } = collectHistory();
        const msg = ctx?.chat?.[lastAiIdx];
        if (!latest || !missingLatest || !msg) return;

        // 직전 상태를 이어 쓰되, 업보·선행 변동은 두 번 기록되지 않게 숫자만 옮긴다.
        const still = (m) => ({ value: m.value, delta: null, reason: '', triggered: false });
        const xml = buildStatusXml({ ...latest, karma: still(latest.karma), virtue: still(latest.virtue) });
        msg.mes = `${(msg.mes || '').trimEnd()}\n\n${xml}`;
        if (typeof msg.extra?.display_text === 'string') {
            msg.extra.display_text = `${msg.extra.display_text.trimEnd()}\n\n${xml}`;
        }
        syncCurrentSwipe(msg);
        await ctx.saveChat?.();
        renderBar();
        scheduleHideAllStatuses();
    }

    // 사건이 발동한 답변이 도착했을 때 한 번만 알린다.
    function getEventKeys() {
        const { latest, prev, missingLatest } = collectHistory();
        if (!latest || missingLatest) return [];
        const swipe = getCtx().chat[latest.msgIdx]?.swipe_id ?? 0;
        const events = ['karma', 'virtue'].filter((t) => latest[t].triggered)
            .map((type) => ({ type, reason: latest[type].reason, time: latest.time, key: `${getChatKey()}#${latest.msgIdx}#${swipe}#${type}` }));
        // 신임이 이번 답변에서 처음 90을 넘으면 도원결의
        const prevChars = prev?.chars || [];
        for (const c of latest.chars || []) {
            const before = prevChars.find((x) => x.name === c.name);
            if (c.affinity >= 90 && before && before.affinity != null && before.affinity < 90) {
                events.push({ type: 'oath', name: c.name, time: latest.time, key: `${getChatKey()}#${latest.msgIdx}#${swipe}#oath#${c.name}` });
            }
            // 신임이 이번 답변에서 처음 20 아래로 떨어지면 원수
            if (c.affinity != null && c.affinity < 20 && before && before.affinity != null && before.affinity >= 20) {
                events.push({ type: 'feud', name: c.name, time: latest.time, key: `${getChatKey()}#${latest.msgIdx}#${swipe}#feud#${c.name}` });
            }
        }
        return events;
    }

    let proclaimTimer = null;
    let proclaimQueue = [];

    function closeProclaim() {
        clearTimeout(proclaimTimer);
        const box = document.getElementById('msb-proclaim');
        if (!box || box.classList.contains('is-leaving')) return;
        box.classList.add('is-leaving');
        setTimeout(() => {
            box.remove();
            if (proclaimQueue.length) openProclaim(proclaimQueue.shift());
            else closeProclaimLayer();
        }, 400);
    }

    function hideProclaim() {
        clearTimeout(proclaimTimer);
        proclaimQueue = [];
        document.getElementById('msb-proclaim')?.remove();
        closeProclaimLayer();
    }

    // 연출은 <dialog>로 브라우저 최상단 층에 띄운다. 테마나 다른 확장이 아무리 높은 층을 써도 가리지 못한다.
    function getProclaimLayer() {
        let layer = document.getElementById('msb-proclaim-layer');
        if (!layer) {
            layer = document.createElement('dialog');
            layer.id = 'msb-proclaim-layer';
            layer.setAttribute('aria-label', '사건 연출');
            layer.addEventListener('cancel', (ev) => {
                ev.preventDefault();
                closeProclaim();
            });
            document.body.append(layer);
        }
        return layer;
    }

    function openProclaimLayer(layer) {
        if (layer.open) return;
        try {
            layer.showModal();
        } catch (_) {
            layer.setAttribute('open', '');
        }
    }

    function closeProclaimLayer() {
        const layer = document.getElementById('msb-proclaim-layer');
        if (!layer || layer.querySelector('#msb-proclaim')) return;
        try {
            layer.close();
        } catch (_) {
            layer.removeAttribute('open');
        }
    }

    // 글이 칸을 꽉 채우도록 글자 크기를 고르고, 남는 폭만큼 두루마리를 좁힌다.
    function fitProclaim(box, maxWidth, height) {
        const title = box.querySelector('.msb-p-title');
        const body = box.querySelector('.msb-p-body');
        const small = body.querySelector('small');
        title.style.fontSize = `${Math.round(Math.min(82, height * 0.2))}px`;
        box.style.setProperty('--w', `${maxWidth}px`);
        let size = 44;
        for (; size > 16; size -= 1) {
            body.style.fontSize = `${size}px`;
            if (body.scrollWidth <= body.clientWidth + 1) break;
        }
        const range = document.createRange();
        range.selectNodeContents(body);
        const used = range.getBoundingClientRect().width;
        const spare = body.clientWidth - used;
        if (spare > 0) box.style.setProperty('--w', `${Math.round(Math.max(250, maxWidth - spare + 6))}px`);
    }

    function withParticle(word) {
        const code = String(word || '').trim().slice(-1).charCodeAt(0) - 0xac00;
        if (code < 0 || code > 11171) return `${word}와(과)`;
        return `${word}${code % 28 ? '과' : '와'}`;
    }

    const PROCLAIM_KINDS = {
        karma: { cls: 'is-karma', title: '격문', seal: '因果應報', bits: 18, fallback: '악행의 대가가 돌아왔다' },
        virtue: { cls: 'is-virtue', title: '교지', seal: '積善餘慶', bits: 14, fallback: '덕행이 보답을 받았다' },
        oath: { cls: 'is-oath', title: '결의', seal: '桃園結義', bits: 16, fallback: '의형제의 연을 맺다' },
        feud: { cls: 'is-feud', title: '원수', seal: '不俱戴天', bits: 16, fallback: '하늘을 함께 이지 못할 원수가 되다' },
    };

    function openProclaim(e) {
        const kind = PROCLAIM_KINDS[e.type] || PROCLAIM_KINDS.virtue;
        const reasonText = e.type === 'oath' ? `${withParticle(e.name)} 복사꽃 아래에서 의형제를 맺다`
            : e.type === 'feud' ? `${withParticle(e.name)} 하늘을 함께 이지 못할 원수가 되다` : e.reason;
        const isRelation = e.type === 'oath' || e.type === 'feud';
        const full = Array.from(reasonText || kind.fallback);
        const reason = full.length > 48 ? `${full.slice(0, 47).join('')}…` : full.join('');
        const width = Math.min(440, window.innerWidth - 32);
        const height = Math.min(430, Math.max(300, window.innerHeight - 230));
        const rand = (min, max) => (min + Math.random() * (max - min)).toFixed(2);
        // 느린 기기와 좁은 화면에서는 조각 수를 줄인다.
        const lite = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4 || window.innerWidth < 520;
        const bits = Array.from({ length: kind.bits - (lite ? 6 : 0) }, () =>
            `<i style="--x:${rand(0, 100)}%;--s:${rand(10, 19)}px;--t:${rand(4, 8)}s;--d:${rand(0.3, 4)}s;--dx:${rand(-90, 90)}px"></i>`).join('');

        const box = document.createElement('div');
        box.id = 'msb-proclaim';
        box.className = kind.cls;
        box.setAttribute('role', 'status');
        box.style.setProperty('--w', `${width}px`);
        box.style.setProperty('--h', `${height}px`);
        box.innerHTML = `
            <div class="msb-p-light"></div>
            <div class="msb-p-scroll">
                <div class="msb-p-paper">
                    <div class="msb-p-text">
                        <div class="msb-p-title" aria-label="${kind.title}">${kind.title.split('').map((ch) => `<b>${ch}</b>`).join('')}</div>
                        <div class="msb-p-body">${escapeHtml(reason)}${e.time && full.length <= 34 ? `<small>${escapeHtml(e.time)}</small>` : ''}</div>
                    </div>
                </div>
                <div class="msb-p-rod is-l"></div>
                <div class="msb-p-rod is-r"></div>
                <div class="msb-p-ring"></div>
                <div class="msb-p-seal" aria-hidden="true">${kind.seal.split('').map((c) => `<span>${c}</span>`).join('')}</div>
            </div>
            <div class="msb-p-award"><small>${e.type === 'oath' ? '관계가 깊어졌어요' : e.type === 'feud' ? '관계가 무너졌어요' : '칭호를 얻었어요'}</small><strong>${escapeHtml(isRelation ? `${e.name} · ${e.type === 'oath' ? '도원결의' : '원수'}` : e.title)}</strong></div>
            <div class="msb-p-bits" aria-hidden="true">${bits}</div>
            <div class="msb-p-flash"></div>
            <div class="msb-p-hint" aria-hidden="true">화면을 누르면 닫혀요</div>
            ${e.type === 'feud' ? `<div class="msb-p-storm" aria-hidden="true">
                <svg class="msb-p-bolt b1" viewBox="0 0 60 300" preserveAspectRatio="none"><path d="M34 0 18 112h16L8 214h18L2 300 46 186H28L52 92H34L46 0z"/></svg>
                <svg class="msb-p-bolt b2" viewBox="0 0 60 300" preserveAspectRatio="none"><path d="M30 0 40 96H24L44 190H28L50 300 8 176h18L4 84h18L18 0z"/></svg>
                <svg class="msb-p-bolt b3" viewBox="0 0 60 300" preserveAspectRatio="none"><path d="M26 0 12 120h18L10 220h16L18 300 48 200H32L50 104H34L40 0z"/></svg>
            </div>` : ''}
        `;
        // 뒤에 있는 화면(설정 창 등)이 눌린 것으로 처리되지 않게 막는다.
        ['pointerdown', 'mousedown', 'touchstart'].forEach((type) => box.addEventListener(type, (ev) => ev.stopPropagation(), { passive: true }));
        // 저절로 닫히지 않는다. 펼쳐지는 도중 실수로 누른 건 무시하고, 그 뒤엔 눌러야 닫힌다.
        const openedAt = Date.now();
        box.addEventListener('click', (ev) => {
            ev.stopPropagation();
            if (Date.now() - openedAt < 1500) return;
            closeProclaim();
        });
        const layer = getProclaimLayer();
        layer.replaceChildren(box);
        openProclaimLayer(layer);
        fitProclaim(box, width, height);
        if (document.fonts && !document.fonts.check('27px YiSunShinRegular', reason)) {
            document.fonts.load('27px YiSunShinRegular', reason).then(() => box.isConnected && fitProclaim(box, width, height)).catch(() => {});
        }
    }

    // 삼국지 테마: 사건이 발동하면 격문(응보)·교지(보답) 두루마리를 펼친다. 둘 다 터지면 차례로 보여준다.
    function showProclaim(events) {
        try {
            hideProclaim();
            const list = events.map((e) => (e.type === 'oath' || e.type === 'feud' ? e : { ...e, title: TITLES.find((t) => t.test(e.type === 'karma' ? { kFired: true } : { vFired: true })).name }));
            proclaimQueue = list.slice(1);
            openProclaim(list[0]);
        } catch (err) {
            // 어떤 환경에서 안 뜨는지 알 수 있게 오류를 화면에 보여준다.
            console.error('[스테이터스 레터] proclaim error:', err);
            notify('error', `격문·교지를 띄우지 못했어요: ${escapeHtml(err?.message || err)}`);
        }
    }

    function notifyEvents() {
        if (!getEffectiveEnabled()) return;
        const isSamgukji = getEffectiveTheme() === 'samgukji';
        const L = getLabels(isSamgukji);
        const fresh = getEventKeys().filter((e) => !state.notified.has(e.key));
        fresh.forEach((e) => state.notified.add(e.key));
        if (isSamgukji && getSettings().eventEffect) {
            if (fresh.length) showProclaim(fresh);
            return;
        }
        for (const e of fresh) {
            if (e.type === 'oath') {
                notify('success', `${escapeHtml(withParticle(e.name))} 각별한 사이가 됐어요`);
                continue;
            }
            if (e.type === 'feud') {
                notify('warning', `${escapeHtml(withParticle(e.name))} 적대하는 사이가 됐어요`);
                continue;
            }
            notify(e.type === 'karma' ? 'warning' : 'success', `${e.type === 'karma' ? L.karmaEvent : L.virtueEvent}${e.reason ? `: ${escapeHtml(e.reason)}` : ''}`);
        }
    }

    function handleButtonKey(e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        if (!e.target.matches?.('[role="button"]')) return;
        e.preventDefault();
        e.stopPropagation();
        e.target.click();
    }

    function isFormDirty(form) {
        return Array.from(form?.elements || []).some((el) => el.name && el.value !== el.defaultValue);
    }

    function bindBarEvents(bar) {
        bar.addEventListener('keydown', handleButtonKey);

        bar.addEventListener('click', async (e) => {
            const actionEl = e.target.closest('[data-action]');
            const action = actionEl?.dataset.action;
            const tipWasOpen = document.getElementById('msb-faction-tip')?.style.display === 'block';
            if (!actionEl && e.target.closest('#msb-faction-tip')) return;
            hideFactionTooltip();
            if (!actionEl) return;

            e.stopPropagation();

            if (isEditing() && !action.startsWith('cancel') && isFormDirty(bar.querySelector('.msb-edit-form'))) {
                notify('info', '수정 중인 내용이 있어요. 저장이나 취소를 먼저 눌러 주세요.');
                return;
            }

            if (action === 'faction-seal') {
                if (!tipWasOpen) showFactionTooltip(actionEl);
            } else if (action === 'toggle-script') {
                const s = getSettings();
                s.factionScript = s.factionScript === 'hangul' ? 'hanja' : 'hangul';
                saveSettings();
                syncSettingsPanelUI();
                renderBar();
            } else if (action === 'toggle-drawer') {
                state.isOpen = !state.isOpen;
                if (!state.isOpen) state.archiveTrayOpen = false;
                state.editMode = false;
                state.userEditMode = false;
                renderBar();
            } else if (action === 'close') {
                state.isOpen = false;
                state.archiveTrayOpen = false;
                state.editMode = false;
                state.userEditMode = false;
                renderBar();
            } else if (action === 'toggle-mode') {
                const s = getSettings();
                s.barMode = s.barMode === 'thought' ? 'summary' : 'thought';
                saveSettings();
                renderBar();
            } else if (action === 'open-user') {
                state.isOpen = true;
                state.activeTab = 'user';
                state.archiveTrayOpen = false;
                state.editMode = false;
                state.userEditMode = false;
                renderBar();
            } else if (action === 'tab') {
                state.activeTab = actionEl.dataset.tab;
                state.archiveTrayOpen = false;
                state.editMode = false;
                state.userEditMode = false;
                renderBar();
            } else if (action === 'toggle-archive-tray') {
                // 외지를 누르면 아랫줄에 떠난 인물 탭이 생기고 첫 인물을 바로 보여 준다. 다시 누르면 보던 탭으로
                const onArchive = state.activeTab.startsWith('archive:');
                if (!state.archiveTrayOpen) {
                    state.archiveTrayOpen = true;
                    if (!onArchive) {
                        state.lastSceneTab = state.activeTab;
                        const first = (state.archiveNames || [])[0];
                        if (first) state.activeTab = `archive:${first}`;
                    }
                } else {
                    state.archiveTrayOpen = false;
                    if (onArchive) state.activeTab = state.lastSceneTab || 'user';
                }
                state.editMode = false;
                state.userEditMode = false;
                renderBar();
            } else if (action === 'select-archive') {
                state.activeTab = `archive:${actionEl.dataset.name}`;
                state.archiveTrayOpen = true;
                state.editMode = false;
                state.userEditMode = false;
                renderBar();
            } else if (action === 'toggle-moral') {
                const mType = actionEl.dataset.moral;
                if (mType === 'karma') state.karmaOpen = !state.karmaOpen;
                if (mType === 'virtue') state.virtueOpen = !state.virtueOpen;
                renderBar();
            } else if (action === 'toggle-titles') {
                state.titlesOpen = !state.titlesOpen;
                renderBar();
            } else if (action === 'toggle-rel') {
                state.relOpen = !state.relOpen;
                renderBar();
            } else if (action === 'cycle-kao') {
                cycleKaomoji(actionEl.dataset.name, actionEl.dataset.emo);
                renderBar();
            } else if (action === 'start-edit') {
                state.editMode = true;
                renderBar();
            } else if (action === 'cancel-edit') {
                state.editMode = false;
                renderBar();
            } else if (action === 'start-user-edit') {
                state.userEditMode = true;
                renderBar();
            } else if (action === 'cancel-user-edit') {
                state.userEditMode = false;
                renderBar();
            } else if (action === 'recover-status') {
                await recoverMissingStatus();
            }
        });

        // 입력창은 그대로 두고 목록만 바꿔야 한글 조합이 끊기지 않는다.
        bar.addEventListener('input', (e) => {
            if (!e.target.matches('.msb-log-search')) return;
            state.searchQuery = e.target.value;
            updateLogList(bar);
        });

        bar.addEventListener('submit', async (e) => {
            const form = e.target.closest('.msb-edit-form');
            if (!form) return;
            e.preventDefault();
            e.stopPropagation();
            await (form.dataset.form === 'save-user' ? saveUserEdit(form) : saveCharacterEdit(form));
        });
    }

    function syncSettingsPanelUI() {
        const root = document.getElementById('msb-settings-root');
        if (!root) return;

        const s = getSettings();
        const enabled = getEffectiveEnabled();
        const theme = getEffectiveTheme();
        const isLight = detectLightTheme();
        const isSamgukji = theme === 'samgukji';

        root.classList.toggle('msb-light', isLight);
        root.classList.toggle('msb-dark', !isLight);
        root.classList.toggle('msb-theme-samgukji', isSamgukji);
        root.classList.toggle('msb-theme-letter', !isSamgukji);


        const headPill = root.querySelector('#msb-set-status-pill');
        if (headPill) {
            // 편지 봉투 가운데 하트: 켜지면 빨갛게, 꺼지면 색이 빠진다
            headPill.classList.toggle('is-on', enabled);
            headPill.title = enabled ? '켜짐' : '꺼짐';
            headPill.setAttribute('aria-label', enabled ? '켜짐' : '꺼짐');
        }

        const enabledEl = root.querySelector('#msb-opt-enabled');
        if (enabledEl) enabledEl.checked = enabled;

        const scopeHint = root.querySelector('#msb-set-scope-hint');
        if (scopeHint) {
            scopeHint.textContent = !s.perChatPrefs
                ? '모든 채팅방에 적용돼요'
                : (getChatKey() ? '지금 열린 채팅방에만 적용돼요' : '새 채팅방의 기본값이 돼요');
        }

        const subEl = root.querySelector('#msb-sub-options');
        if (subEl) subEl.classList.toggle('msb-disabled', !enabled);

        root.querySelectorAll('[data-set-theme]').forEach((btn) => {
            btn.classList.toggle('is-active', btn.dataset.setTheme === theme);
        });
        root.querySelectorAll('[data-set-barlayout]').forEach((btn) => {
            btn.classList.toggle('is-active', btn.dataset.setBarlayout === s.barLayout);
        });
        root.querySelectorAll('[data-set-detail]').forEach((btn) => {
            btn.classList.toggle('is-active', btn.dataset.setDetail === s.detailMode);
        });

        const tab = state.settingsTab === 'story' || state.settingsTab === 'act' || state.settingsTab === 'adv' ? state.settingsTab : 'look';
        root.querySelectorAll('[data-set-tab]').forEach((btn) => {
            const on = btn.dataset.setTab === tab;
            btn.classList.toggle('is-active', on);
            btn.setAttribute('aria-selected', String(on));
        });
        root.querySelectorAll('[data-panel]').forEach((panel) => { panel.hidden = panel.dataset.panel !== tab; });

        root.querySelectorAll('[data-set-script]').forEach((btn) => {
            btn.classList.toggle('is-active', btn.dataset.setScript === s.factionScript);
        });
        root.querySelectorAll('[data-set-theme], [data-set-barlayout], [data-set-detail], [data-set-script]').forEach((btn) => {
            btn.setAttribute('aria-pressed', String(btn.classList.contains('is-active')));
        });

        root.querySelectorAll('[data-set-limit]').forEach((btn) => {
            const on = Number(btn.dataset.setLimit) === getMoralLimit();
            btn.classList.toggle('is-active', on);
            btn.setAttribute('aria-pressed', String(on));
        });
        const moralName = root.querySelector('#msb-set-moral-name');
        if (moralName) moralName.textContent = isSamgukji ? '악명·덕망' : '업보·선행';
        const preview = root.querySelector('.msb-prompt-preview');
        if (preview) preview.textContent = buildPrompt(getMoralLimit(), '', isSamgukji);
        const effectEl = root.querySelector('#msb-opt-effect');
        if (effectEl) effectEl.checked = Boolean(s.eventEffect);
        const trimEl = root.querySelector('#msb-opt-trim');
        if (trimEl) trimEl.checked = Boolean(s.trimHistory);

        const perChatEl = root.querySelector('#msb-opt-perchat');
        const hideEl = root.querySelector('#msb-opt-hide');
        const recoverEl = root.querySelector('#msb-opt-recover');
        const injectEl = root.querySelector('#msb-opt-inject');
        const posEl = root.querySelector('#msb-opt-pos');
        const depthEl = root.querySelector('#msb-opt-depth');

        if (perChatEl) perChatEl.checked = Boolean(s.perChatPrefs);
        if (hideEl) hideEl.checked = Boolean(s.hideInChat);
        if (recoverEl) recoverEl.checked = Boolean(s.showRecoverBtn);
        if (injectEl) injectEl.checked = Boolean(s.injectPrompt);
        if (posEl) posEl.value = String(Number(s.promptPosition) === 0 ? 0 : 1);
        if (depthEl) depthEl.value = String(Math.max(0, Number(s.promptDepth) || 0));

        const injectBadge = root.querySelector('#msb-set-prompt-badge');
        if (injectBadge) {
            injectBadge.innerHTML = `<span class="msb-t">${s.injectPrompt ? '자동 주입 중' : '주입 꺼짐'}</span>`;
            injectBadge.classList.toggle('is-on', Boolean(s.injectPrompt));
        }
    }

    function mountSettingsPanel() {
        const container = document.getElementById('extensions_settings2') || document.getElementById('extensions_settings');
        if (!container) return false;
        if (document.getElementById('msb-settings-root')) {
            syncSettingsPanelUI();
            return true;
        }

        const s = getSettings();
        const root = document.createElement('div');
        root.id = 'msb-settings-root';
        root.className = 'inline-drawer msb-settings-drawer';
        root.innerHTML = `
            <div class="inline-drawer-toggle inline-drawer-header msb-set-header">
                <div class="msb-set-head-left">
                    <span id="msb-set-status-pill" class="msb-set-env is-on" role="img" aria-label="켜짐" title="켜짐"><svg viewBox="0 0 24 18" width="20" height="15" aria-hidden="true"><rect x="1" y="1" width="22" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M1.8 2l10.2 8 10.2-8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path class="msb-env-heart" transform="translate(0 -2)" d="M12 15.2c-2.6-1.7-4.1-3.1-4.1-4.6 0-1 .8-1.8 1.8-1.8.9 0 1.6.5 2.3 1.3.7-.8 1.4-1.3 2.3-1.3 1 0 1.8.8 1.8 1.8 0 1.5-1.5 2.9-4.1 4.6z"/></svg></span>
                    <b class="msb-set-title">ˢᵗᵃᵗᵘˢ ˡᵉᵗᵗᵉʳ</b>
                    <span class="msb-set-ver">v${VERSION}</span>
                </div>
                <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
            </div>
            <div class="inline-drawer-content msb-set-content">
                <div class="msb-set-shell">
                    <div class="msb-set-ribbon"></div>
                    <div class="msb-set-inner">

                        <label class="msb-set-master">
                            <div class="msb-set-master-text">
                                <strong>상태창 활성화</strong>
                                <span id="msb-set-scope-hint"></span>
                            </div>
                            <span class="msb-switch">
                                <input id="msb-opt-enabled" type="checkbox" />
                                <span class="msb-switch-track"><i></i></span>
                            </span>
                        </label>

                        <div id="msb-sub-options" class="msb-set-sub">
                            <div class="msb-set-tabs" role="tablist">
                                <div role="tab" tabindex="0" class="msb-set-tab" data-set-tab="look">꾸미기</div><div role="tab" tabindex="0" class="msb-set-tab" data-set-tab="story">이야기</div><div role="tab" tabindex="0" class="msb-set-tab" data-set-tab="act">동작</div><div role="tab" tabindex="0" class="msb-set-tab" data-set-tab="adv">고급</div>
                            </div>
                            <div class="msb-set-panel" data-panel="look">
                            <div class="msb-set-block">
                                <div class="msb-theme-grid">
                                    <div role="button" tabindex="0" class="msb-theme-card msb-tc-letter" data-set-theme="letter">
                                        <div class="msb-tc-art" aria-hidden="true"><span class="msb-tc-flap"></span><span class="msb-tc-heart">♥</span></div>
                                        <div class="msb-tc-top"><strong>레터</strong><span class="msb-tc-check">✓</span></div>
                                        <div class="msb-tc-desc">부드러운 파스텔 편지</div>
                                    </div>
                                    <div role="button" tabindex="0" class="msb-theme-card msb-tc-samgukji" data-set-theme="samgukji">
                                        <div class="msb-tc-art" aria-hidden="true"><span class="msb-tc-seal">魏</span><span class="msb-tc-seal">蜀</span><span class="msb-tc-seal">吳</span></div>
                                        <div class="msb-tc-top"><strong>삼국지</strong><span class="msb-tc-check">✓</span></div>
                                        <div class="msb-tc-desc">두루마리 · 칭호 · 평판</div>
                                    </div>
                                </div>
                            </div>

                            <div class="msb-set-block">
                                <div class="msb-set-label">한 줄 바에 보일 내용</div>
                                <div class="msb-seg-group msb-seg-2">
                                    <div role="button" tabindex="0" class="msb-seg-btn" data-set-barlayout="compact"><span class="msb-t">시간 · 장소만</span></div>
                                    <div role="button" tabindex="0" class="msb-seg-btn" data-set-barlayout="summary"><span class="msb-t">요약 포함</span></div>
                                </div>
                            </div>

                            <div class="msb-set-block">
                                <div class="msb-set-label">인물 정보 양</div>
                                <div class="msb-seg-group msb-seg-3">
                                    <div role="button" tabindex="0" class="msb-seg-btn" data-set-detail="slim"><span class="msb-t">간단히</span></div>
                                    <div role="button" tabindex="0" class="msb-seg-btn" data-set-detail="outfit"><span class="msb-t">복장까지</span></div>
                                    <div role="button" tabindex="0" class="msb-seg-btn" data-set-detail="full"><span class="msb-t">전부</span></div>
                                </div>
                            </div>

                            <div class="msb-set-block msb-only-samgukji">
                                <div class="msb-set-label">세력 표시 글자</div>
                                <div class="msb-seg-group msb-seg-2">
                                    <div role="button" tabindex="0" class="msb-seg-btn" data-set-script="hanja"><span class="msb-t">한자 (魏)</span></div>
                                    <div role="button" tabindex="0" class="msb-seg-btn" data-set-script="hangul"><span class="msb-t">한글 (위)</span></div>
                                </div>
                            </div>

                            </div>
                            <div class="msb-set-panel" data-panel="story">
                            <div class="msb-set-block">
                                <div class="msb-set-label"><span id="msb-set-moral-name">업보·선행</span> 발동 기준 <small>낮을수록 자주 일어나요</small></div>
                                <div class="msb-seg-group msb-seg-3">
                                    ${MORAL_LIMITS.map((n) => `<div role="button" tabindex="0" class="msb-seg-btn" data-set-limit="${n}"><span class="msb-t">${n}점</span></div>`).join('')}
                                </div>
                            </div>

                            <div class="msb-set-block msb-only-samgukji">
                                <div class="msb-set-label">사건 연출 미리보기</div>
                                <div class="msb-preview-row">
                                    <div role="button" tabindex="0" class="msb-preview-btn" data-preview="virtue"><span class="msb-t">교지</span></div>
                                    <div role="button" tabindex="0" class="msb-preview-btn" data-preview="karma"><span class="msb-t">격문</span></div>
                                    <div role="button" tabindex="0" class="msb-preview-btn" data-preview="oath"><span class="msb-t">결의</span></div>
                                    <div role="button" tabindex="0" class="msb-preview-btn" data-preview="feud"><span class="msb-t">원수</span></div>
                                </div>
                            </div>

                            </div>
                            <div class="msb-set-panel" data-panel="act">
                            <div class="msb-set-toggle-list">
                                <label class="msb-toggle-row">
                                    <div class="msb-toggle-copy">
                                        <strong>채팅방마다 따로 설정</strong>
                                        <span>테마와 켜기·끄기를 방마다 기억해요</span>
                                    </div>
                                    <span class="msb-switch">
                                        <input id="msb-opt-perchat" type="checkbox" />
                                        <span class="msb-switch-track"><i></i></span>
                                    </span>
                                </label>
                                <label class="msb-toggle-row">
                                    <div class="msb-toggle-copy">
                                        <strong>채팅 본문에서 상태 기록 숨기기</strong>
                                        <span>메시지 끝에 붙는 원문을 가려요</span>
                                    </div>
                                    <span class="msb-switch">
                                        <input id="msb-opt-hide" type="checkbox" />
                                        <span class="msb-switch-track"><i></i></span>
                                    </span>
                                </label>
                                <label class="msb-toggle-row msb-only-samgukji">
                                    <div class="msb-toggle-copy">
                                        <strong>격문·교지 연출</strong>
                                        <span>끄면 사건이 일반 알림으로 나와요</span>
                                    </div>
                                    <span class="msb-switch">
                                        <input id="msb-opt-effect" type="checkbox" />
                                        <span class="msb-switch-track"><i></i></span>
                                    </span>
                                </label>
                                <label class="msb-toggle-row">
                                    <div class="msb-toggle-copy">
                                        <strong>지난 상태 기록 줄여 보내기</strong>
                                        <span>AI에게 최근 2개만 보내 토큰을 아껴요. 저장된 채팅은 그대로예요</span>
                                    </div>
                                    <span class="msb-switch">
                                        <input id="msb-opt-trim" type="checkbox" />
                                        <span class="msb-switch-track"><i></i></span>
                                    </span>
                                </label>
                                <label class="msb-toggle-row">
                                    <div class="msb-toggle-copy">
                                        <strong>누락 복구 버튼</strong>
                                        <span>AI가 상태를 빠뜨리면 직전 상태를 이어 붙일 수 있어요</span>
                                    </div>
                                    <span class="msb-switch">
                                        <input id="msb-opt-recover" type="checkbox" />
                                        <span class="msb-switch-track"><i></i></span>
                                    </span>
                                </label>
                            </div>

                            <div class="msb-set-foot"><code>Alt + S</code> 열고 닫기 · <code>Esc</code> 닫기</div>
                            </div>
                            <div class="msb-set-panel" data-panel="adv">
                                <div class="msb-adv-body">
                                    <div class="msb-set-label">프롬프트 <span id="msb-set-prompt-badge" class="msb-adv-badge is-on">자동 주입 중</span></div>
                                    <label class="msb-toggle-row msb-toggle-compact">
                                        <div class="msb-toggle-copy">
                                            <strong>내장 프롬프트 자동 주입</strong>
                                            <span>끄면 프리셋에 직접 넣은 규칙만 써요</span>
                                        </div>
                                        <span class="msb-switch">
                                            <input id="msb-opt-inject" type="checkbox" />
                                            <span class="msb-switch-track"><i></i></span>
                                        </span>
                                    </label>
                                    <div class="msb-adv-grid">
                                        <label>
                                            <span>주입 위치</span>
                                            <select id="msb-opt-pos" class="msb-set-input">
                                                <option value="1">채팅 내부 (Depth)</option>
                                                <option value="0">메인 프롬프트 뒤</option>
                                            </select>
                                        </label>
                                        <label>
                                            <span>Depth (권장 0)</span>
                                            <input id="msb-opt-depth" type="number" min="0" max="20" class="msb-set-input" value="${Number(s.promptDepth) || 0}" />
                                        </label>
                                    </div>
                                    <div class="msb-prompt-preview-wrap">
                                        <div class="msb-prompt-preview-head">
                                            <span>내장 프롬프트 (자동 적용 · 읽기 전용)</span>
                                            <div role="button" tabindex="0" id="msb-copy-prompt" class="msb-copy-btn"><span class="msb-t">복사</span></div>
                                        </div>
                                        <pre class="msb-prompt-preview"></pre>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        `;

        container.appendChild(root);
        root.addEventListener('keydown', handleButtonKey);

        root.querySelectorAll('[data-set-script]').forEach((btn) => {
            btn.addEventListener('click', () => {
                getSettings().factionScript = btn.dataset.setScript;
                saveSettings();
                syncSettingsPanelUI();
                renderBar();
            });
        });

        root.querySelector('#msb-opt-enabled').addEventListener('change', (e) => {
            const on = e.target.checked;
            setChatOrGlobalPref('enabled', on);
            syncSettingsPanelUI();
            applyBodyFlags();
            syncExtensionPrompt();
            renderBar();
            if (on) scheduleHideAllStatuses();
        });

        root.querySelectorAll('[data-set-theme]').forEach((btn) => {
            btn.addEventListener('click', () => {
                setChatOrGlobalPref('theme', btn.dataset.setTheme);
                syncExtensionPrompt();
                syncSettingsPanelUI();
                renderBar();
            });
        });

        root.querySelectorAll('[data-set-barlayout]').forEach((btn) => {
            btn.addEventListener('click', () => {
                getSettings().barLayout = btn.dataset.setBarlayout;
                saveSettings();
                syncSettingsPanelUI();
                renderBar();
            });
        });

        root.querySelectorAll('[data-set-detail]').forEach((btn) => {
            btn.addEventListener('click', () => {
                getSettings().detailMode = btn.dataset.setDetail;
                saveSettings();
                syncSettingsPanelUI();
                renderBar();
            });
        });

        root.querySelector('#msb-opt-perchat').addEventListener('change', (e) => {
            getSettings().perChatPrefs = e.target.checked;
            saveSettings();
            syncSettingsPanelUI();
            applyBodyFlags();
            syncExtensionPrompt();
            renderBar();
            if (getEffectiveEnabled()) scheduleHideAllStatuses();
        });

        root.querySelector('#msb-opt-hide').addEventListener('change', (e) => {
            getSettings().hideInChat = e.target.checked;
            saveSettings();
            applyBodyFlags();
            if (e.target.checked) scheduleHideAllStatuses();
        });

        root.querySelectorAll('[data-set-tab]').forEach((btn) => {
            btn.addEventListener('click', () => {
                state.settingsTab = btn.dataset.setTab;
                syncSettingsPanelUI();
            });
        });

        root.querySelectorAll('[data-set-limit]').forEach((btn) => {
            btn.addEventListener('click', () => {
                getSettings().moralLimit = Number(btn.dataset.setLimit);
                saveSettings();
                syncSettingsPanelUI();
                syncExtensionPrompt();
                renderBar();
            });
        });

        root.querySelectorAll('[data-preview]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const type = btn.dataset.preview;
                showProclaim([{ type, name: type === 'feud' ? '여포' : '관우', time: '건안 2년 봄 아침', reason: type === 'karma' ? '거짓 밀서의 죄가 천하에 드러나다' : '구해준 병사가 은혜를 갚다' }]);
            });
        });

        root.querySelector('#msb-opt-effect').addEventListener('change', (e) => {
            getSettings().eventEffect = e.target.checked;
            saveSettings();
        });

        root.querySelector('#msb-opt-trim').addEventListener('change', (e) => {
            getSettings().trimHistory = e.target.checked;
            saveSettings();
            syncExtensionPrompt();
        });

        root.querySelector('#msb-opt-recover').addEventListener('change', (e) => {
            getSettings().showRecoverBtn = e.target.checked;
            saveSettings();
            renderBar();
        });

        root.querySelector('#msb-opt-inject').addEventListener('change', (e) => {
            getSettings().injectPrompt = e.target.checked;
            saveSettings();
            syncSettingsPanelUI();
            syncExtensionPrompt();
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

        root.querySelector('#msb-copy-prompt').addEventListener('click', async (e) => {
            const btn = e.currentTarget;
            try {
                await navigator.clipboard.writeText(buildPrompt(getMoralLimit(), '', getEffectiveTheme() === 'samgukji'));
                btn.innerHTML = '<span class="msb-t">복사됨 ✓</span>';
                setTimeout(() => { btn.innerHTML = '<span class="msb-t">복사</span>'; }, 1500);
            } catch (_) {
                btn.innerHTML = '<span class="msb-t">실패</span>';
                setTimeout(() => { btn.innerHTML = '<span class="msb-t">복사</span>'; }, 1500);
            }
        });

        syncSettingsPanelUI();
        return true;
    }

    function handleChatSwitch() {
        state.lastChatKey = getChatKey();
        state.lastPersonaName = getPersonaName();
        resetTransientState();
        state.notified = new Set(getEventKeys().map((e) => e.key)); // 예전 사건은 다시 알리지 않음
        syncSettingsPanelUI();
        applyBodyFlags();
        syncExtensionPrompt();
        renderBar();
        scheduleHideAllStatuses();

        // 채팅이 늦게 그려지는 경우를 대비해 잠시 뒤 한 번 더 맞춘다.
        setTimeout(() => {
            try {
                refreshBar();
                scheduleHideAllStatuses();
            } catch (_) {}
        }, 400);
    }

    function bindGlobalEvents(ctx) {
        const { eventSource, event_types } = ctx;
        const onUpdate = () => {
            try {
                mountSettingsPanel();
                const curKey = getChatKey();
                if (curKey && curKey !== state.lastChatKey) {
                    handleChatSwitch();
                    return;
                }
                syncSettingsPanelUI();
                applyBodyFlags();
                refreshBar();
                scheduleHideAllStatuses();
            } catch (err) {
                console.error('[스테이터스 레터] update error:', err);
            }
        };

        if (eventSource && event_types) {
            if (event_types.CHAT_CHANGED) {
                eventSource.on(event_types.CHAT_CHANGED, () => {
                    try { handleChatSwitch(); } catch (err) { console.error('[스테이터스 레터] chat switch error:', err); }
                });
            }

            [
                event_types.APP_READY,
                event_types.CHARACTER_MESSAGE_RENDERED,
                event_types.USER_MESSAGE_RENDERED,
                event_types.MESSAGE_EDITED,
                event_types.MESSAGE_DELETED,
                event_types.MESSAGE_SWIPED,
                event_types.MESSAGE_UPDATED,
                event_types.GENERATION_ENDED,
                event_types.SETTINGS_UPDATED,
            ]
                .filter(Boolean)
                .forEach((ev) => eventSource.on(ev, onUpdate));

            if (event_types.GENERATION_ENDED) {
                eventSource.on(event_types.GENERATION_ENDED, () => {
                    try { notifyEvents(); } catch (err) { console.error('[스테이터스 레터] notify error:', err); }
                });
            }

            if (event_types.STREAM_TOKEN_RECEIVED) {
                eventSource.on(event_types.STREAM_TOKEN_RECEIVED, scheduleHideAllStatuses);
            }
        }

        setInterval(() => {
            try {
                const curKey = getChatKey();
                if (curKey && curKey !== state.lastChatKey) {
                    handleChatSwitch();
                    return;
                }
                const curPersona = getPersonaName();
                if (curPersona && curPersona !== state.lastPersonaName) {
                    state.lastPersonaName = curPersona;
                    refreshBar();
                }
            } catch (_) {}
        }, 800);

        const chatEl = document.getElementById('chat');
        if (chatEl) {
            const obs = new MutationObserver(() => scheduleHideAllStatuses());
            obs.observe(chatEl, { childList: true, subtree: true });
        }

        document.addEventListener('click', (e) => {
            const bar = document.getElementById(BAR_ID);
            if (!state.isOpen || !bar) return;
            const path = typeof e.composedPath === 'function' ? e.composedPath() : [];
            if (path.includes(bar) || bar.contains(e.target)) return;
            hideFactionTooltip();
            if (isEditing()) return; // 바깥을 잘못 눌러 수정 내용이 사라지지 않게 함
            closeDrawer();
            renderBar();
        });

        document.addEventListener('keydown', (e) => {
            if (!getEffectiveEnabled()) return;
            if (e.key === 'Escape' && document.getElementById('msb-proclaim')) {
                closeProclaim();
                return;
            }
            if (e.key === 'Escape' && state.isOpen && !e.isComposing) {
                const tip = document.getElementById('msb-faction-tip');
                if (tip && tip.style.display !== 'none') {
                    hideFactionTooltip();
                } else if (!isEditing()) {
                    closeDrawer();
                    renderBar();
                }
                return;
            }
            // 한글 입력 상태에서는 e.key가 'ㄴ'이 되므로 자판 위치(e.code)로 확인한다.
            if (e.altKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyS') {
                e.preventDefault();
                if (isEditing()) return;
                if (state.isOpen) closeDrawer();
                else state.isOpen = true;
                hideFactionTooltip();
                renderBar();
            }
        });
    }

    function tryBoot() {
        const ctx = getCtx();
        const container = document.getElementById('extensions_settings2') || document.getElementById('extensions_settings');
        if (!ctx || !container) return false;

        if (!state.initialized) {
            state.initialized = true;
            state.lastChatKey = getChatKey();
            state.lastPersonaName = getPersonaName();
            state.notified = new Set(getEventKeys().map((e) => e.key));
            try { mountSettingsPanel(); } catch (err) { console.error('[스테이터스 레터] settings mount error:', err); }
            try { applyBodyFlags(); } catch (err) { console.error('[스테이터스 레터] body flag error:', err); }
            try { syncExtensionPrompt(); } catch (err) { console.error('[스테이터스 레터] prompt sync error:', err); }
            try { renderBar(); } catch (err) { console.error('[스테이터스 레터] render error:', err); }
            try { scheduleHideAllStatuses(); } catch (err) { console.error('[스테이터스 레터] hide error:', err); }
            try { bindGlobalEvents(ctx); } catch (err) { console.error('[스테이터스 레터] events error:', err); }
        } else {
            try { mountSettingsPanel(); } catch (_) {}
        }
        return true;
    }

    let bootAttempts = 0;
    const bootTimer = setInterval(() => {
        bootAttempts++;
        if (tryBoot() || bootAttempts >= 60) {
            clearInterval(bootTimer);
        }
    }, 250);

    if (window.jQuery) {
        window.jQuery(() => tryBoot());
    } else {
        window.addEventListener('DOMContentLoaded', () => tryBoot());
    }
})();
