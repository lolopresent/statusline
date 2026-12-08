(function () {
    const EXT_KEY = 'status_letter_ext';
    const PROMPT_KEY = 'status_letter_prompt';
    const BAR_ID = 'st-minimal-status-bar';

    // 확장 내장 프롬프트 (업데이트 시 모든 사용자에게 자동 반영)
    const BUILT_IN_PROMPT = `[필수 시스템 규칙: 스테이터스 레터]
다른 형식(<state>, <choices> 등)과 완전히 별개로, 모든 응답 출력(</choices> 포함)이 끝난 진짜 맨 마지막 줄에 반드시 아래 <status> 블록을 추가한다.
- <state> 블록은 <status>를 대신할 수 없으며, 직전 턴에 <status>가 누락되었더라도 이번 응답에서는 무조건 출력한다.
- 이전 턴의 <status>에 <user> 블록이나 세력 항목이 빠져 있었더라도, 이번 턴부터는 반드시 아래 최신 양식(<user> 블록과 세력 항목 포함)을 빠짐없이 출력한다.
- 본문이나 <state>가 중국어·한자·영어로 작성되더라도 <status> 블록 안의 모든 항목명과 내용(시간·장소·날씨·인물명·신분·소지품·요약 포함)은 한자·중국어·외국어 없이 반드시 순한글과 아라비아 숫자로만 적는다. <state>의 한자 표기를 절대 그대로 복사하지 않는다. (예: 建安二年春 清晨 → 건안 2년 봄 이른 아침 / 豫州 許縣 曹軍大營 → 예주 허현 조조군 대영)
- 항목 이름과 순서를 바꾸지 않는다. 코드블록·굵게·글머리 기호(-) 같은 마크다운을 절대 쓰지 않는다.
- 모든 항목은 짧게 쓴다. 숫자 항목을 뺀 나머지는 각각 15자 안팎.
- {{user}}를 '당신', '너'라고 부르지 않고 이름({{user}})으로 쓴다.
- 세력: {{user}}와 각 인물의 소속 나라·진영을 반드시 한글로 적는다. 삼국지 배경이면 '위·촉·오·한·군웅·재야' 중 하나를 적으며, 정식 소속 나라가 없으면 비우지 말고 반드시 '재야'로 적는다.
- <user> 블록에는 {{user}}의 현재 상태를 반드시 적는다.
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
- 업보·선행 출력 형식: 변동이 없으면 직전 숫자만 적는다(예: 42). 변동이 있을 때만 '누적점수 (+증감, {{user}}의 행동 사유)' 형식으로 적는다(예: 42 (+5, 거짓 밀서로 함정 유도)). 사유는 15자 이내 명사구로 통일하며 턴 요약 문장을 복사하지 않는다.
- 업보가 100에 닿으면 악행이 되돌아오는 큰 사건을, 선행이 100에 닿으면 보답받는 큰 사건을 그 응답에서 일으키고 해당 수치를 0으로 되돌리며 '0 (보복 발동, 사유)' 또는 '0 (보답 발동, 사유)'로 적는다.
- 요약: 지금까지의 흐름을 한국어 1문장으로 적되, 반드시 '~한다.' 또는 '~했다.' 형태의 평서체(해라체)로 말투를 통일하고 마침표(.)로 끝낸다. '~함', '~임', '~하는 자리' 같은 개조식·명사형 종결은 절대 쓰지 않는다.

<status>
시간: 
장소: 
날씨: 
<user>
세력: 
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
        perChatPrefs: true,
        chatPrefs: {},
        theme: 'samgukji',      // 'letter' | 'samgukji'
        factionScript: 'hanja', // 'hanja' | 'hangul'
        barLayout: 'compact',   // 'compact' | 'summary'
        detailMode: 'slim',     // 'slim' | 'outfit' | 'full'
        promptPosition: 1,
        promptDepth: 0,
        barMode: 'summary',
    };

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
        editMode: false,
        userEditMode: false,
        searchQuery: '',
        kaomojiIndexMap: {},
        lastRenderedTab: 'user',
        lastChatKey: '',
        lastPersonaName: '',
        initialized: false,
    };

    const longPress = {
        timer: null,
        startX: 0,
        startY: 0,
        ignoreClickUntil: 0,
    };

    function getLabels(isSamgukji) {
        if (isSamgukji) {
            return {
                karma: '악명',
                virtue: '덕망',
                karmaEvent: '응보 사건 발동',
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
                activeChars: '동석 인물',
                archiveTab: '외지',
                archiveBanner: '외지 마지막 기록',
                archiveOpenerPrefix: '외지 인물',
                log: '연대기',
                logSearch: '전황, 장소, 악명·덕망 사유 검색...',
            };
        }
        return {
            karma: '업보',
            virtue: '선행',
            karmaEvent: '보복 사건 발동',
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
            activeChars: '현재 장면 인물',
            archiveTab: '장면 밖',
            archiveBanner: '장면 밖 마지막 기록',
            archiveOpenerPrefix: '장면 밖 인물',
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

    function resolveFaction(factionText, isSamgukji) {
        const raw = String(factionText || '').trim();
        if (!raw || EMPTY_FACTION_ONLY.has(raw.toLowerCase())) return null;

        const lower = raw.toLowerCase();
        let key = 'other';

        if (/(?:^|[\s(·,])(?:위|위국|위나라|조위|조조|wei|魏)(?:$|[\s)군국나라·,])|조조|조위|위나라|위군/.test(lower)) {
            key = 'wei';
        } else if (/(?:^|[\s(·,])(?:촉|촉국|촉한|촉나라|유비|shu|蜀)(?:$|[\s)군국나라·,])|유비|촉한|촉나라|촉군/.test(lower)) {
            key = 'shu';
        } else if (/(?:^|[\s(·,])(?:오|오국|동오|손오|오나라|손권|손책|손견|wu|吳|吴)(?:$|[\s)군국나라·,])|동오|손오|오나라|손권|손책|오군/.test(lower)) {
            key = 'wu';
        } else if (/(?:^|[\s(·,])(?:한|한실|후한|동한|한나라|황실|조정|헌제|유협|han|漢|汉)(?:$|[\s)군국나라·,])|한실|후한|동한|황실|조정|헌제/.test(lower)) {
            key = 'han';
        } else if (/군웅|군벌|원소|원술|여포|유표|유장|마등|마초|공손찬|동탁|장로|황건|맹획|남만|도겸|장수|한수|유언|群/.test(lower)) {
            key = 'qun';
        } else if (/재야|무소속|미소속|없음|중립|방랑|유사|야인|객사|민간|유랑|野/.test(lower)) {
            key = 'ya';
        }

        const meta = FACTION_META[key];
        if (meta) {
            return { key, raw, ...meta };
        }
        const shortLabel = isSamgukji ? Array.from(raw)[0] : raw.slice(0, 3);
        return {
            key: 'other',
            raw,
            hanja: shortLabel,
            hangul: shortLabel,
            title: raw,
            desc: `${raw} 소속`,
        };
    }

    function renderFactionSeal(factionText, isSamgukji, fallbackYa = false) {
        let f = resolveFaction(factionText, isSamgukji);
        if (!f && fallbackYa && isSamgukji) {
            f = { key: 'ya', raw: '미기재', ...FACTION_META.ya };
        }
        if (!f) return '';
        const script = getSettings().factionScript === 'hangul' ? 'hangul' : 'hanja';
        const displayChar = script === 'hangul' ? f.hangul : f.hanja;

        return `<span role="button" tabindex="0" class="msb-faction-seal fac-${f.key}" data-action="faction-seal" data-fac-key="${escapeHtml(f.key)}" data-fac-raw="${escapeHtml(f.raw)}" title="${escapeHtml(f.title)} — 짧게 눌러 전환 / 길게 눌러 설명">${escapeHtml(displayChar)}</span>`;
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
        const title = meta ? meta.title : (raw || badgeChar);
        const desc = meta ? meta.desc : `${raw} 소속`;
        const showRawSub = Boolean(meta && raw && !['위', '촉', '오', '한', '군', '야', '조위', '촉한', '동오', '한실', '군웅', '재야', '없음', '미기재', meta.hanja].includes(raw));

        tip.innerHTML = `
            <div class="msb-ftip-head">
                <span class="msb-faction-seal msb-ftip-badge fac-${escapeHtml(key)}">${escapeHtml(badgeChar)}</span>
                <strong class="msb-ftip-title">${escapeHtml(title)}</strong>
                ${showRawSub ? `<span class="msb-ftip-raw">${escapeHtml(raw)}</span>` : ''}
            </div>
            <div class="msb-ftip-desc">${escapeHtml(desc)}</div>
            <div class="msb-ftip-hint">짧게 누르면 한자·한글 전환${raw === '미기재' ? ' · ✎ 보정으로 직접 지정 가능' : ''}</div>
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

        try {
            if (typeof navigator?.vibrate === 'function') navigator.vibrate(12);
        } catch (_) {}
    }

    function getCtx() {
        return window.SillyTavern?.getContext?.() || null;
    }

    function getChatKey() {
        const ctx = getCtx();
        if (!ctx) return '';
        const chatId = typeof ctx.getCurrentChatId === 'function' ? ctx.getCurrentChatId() : (ctx.chatId || '');
        const scope = ctx.groupId ? `g:${ctx.groupId}` : `c:${ctx.characterId ?? ''}`;
        return `${scope}|${chatId}`;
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
        const s = getSettings();
        if (s.perChatPrefs) {
            const key = getChatKey();
            if (key && s.chatPrefs[key] && typeof s.chatPrefs[key].enabled === 'boolean') {
                return s.chatPrefs[key].enabled;
            }
        }
        return Boolean(s.enabled);
    }

    function getEffectiveTheme() {
        const s = getSettings();
        if (s.perChatPrefs) {
            const key = getChatKey();
            if (key && s.chatPrefs[key] && s.chatPrefs[key].theme) {
                return s.chatPrefs[key].theme;
            }
        }
        return s.theme || 'samgukji';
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
        const text = (getEffectiveEnabled() && s.injectPrompt) ? BUILT_IN_PROMPT : '';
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
        const faction = extractFieldAny(chunk, ['세력', '나라', '국가', '소속국', '진영', '소속', 'Faction']);
        return {
            name,
            faction: EMPTY_FACTION_ONLY.has(faction.trim().toLowerCase()) ? '' : faction,
            emotion: extractFieldAny(chunk, ['감정', '기분', '심리']),
            appearance: extractFieldAny(chunk, ['외형', '풍채', '외모', '인상']),
            outfit: extractFieldAny(chunk, ['복장', '의상', '의복', '옷차림', '착장']),
            pose: extractFieldAny(chunk, ['자세', '거동', '행동', '동작', '태도']),
            affinity: Math.max(0, Math.min(100, parseNumber(extractFieldAny(chunk, ['호감도', '신임', '호감', '친밀도']), 0))),
            thought: extractFieldAny(chunk, ['속마음', '속내', '내면', '생각', '속생각']),
            hp: Math.max(0, Math.min(100, parseNumber(extractFieldAny(chunk, ['HP', '체력', '기력', '생명력']), 100))),
            stats: extractFieldAny(chunk, ['능력치', '능력', '스탯', '특성']),
            items: extractFieldAny(chunk, ['소지품', '행장', '아이템', '물건']),
        };
    }

    function parseStatusBlock(rawText) {
        if (!rawText) return null;
        const cleaned = String(rawText).replace(/<think\b[^>]*>[\s\S]*?<\/think>/gi, '');
        const allMatches = Array.from(cleaned.matchAll(/<(?:status|status_block)\b[^>]*>([\s\S]*?)(?:<\/(?:status|status_block)>|$)/gi));
        if (!allMatches.length) return null;
        const match = allMatches[allMatches.length - 1];

        const body = match[1];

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
            summary: isPlaceholder(summary) ? '' : summary,
            rawBlock: match[0],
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

    function replaceStatusInMessage(msg, newXml) {
        if (!msg) return;
        const rx = /<(?:status|status_block)\b[^>]*>[\s\S]*?(?:<\/(?:status|status_block)>|$)/i;
        if (typeof msg.mes === 'string' && rx.test(msg.mes)) {
            msg.mes = msg.mes.replace(rx, newXml);
        }
        if (typeof msg.extra?.display_text === 'string' && rx.test(msg.extra.display_text)) {
            msg.extra.display_text = msg.extra.display_text.replace(rx, newXml);
        }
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
                `세력: ${data.user.faction || ''}`,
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
            const parsed = parseMessageStatus(msg);
            if (parsed) {
                const prevEntry = entries.length ? entries[entries.length - 1] : null;
                parsed.karmaDiff = prevEntry ? (parsed.karma.value - prevEntry.karma.value) : parsed.karma.value;
                parsed.virtueDiff = prevEntry ? (parsed.virtue.value - prevEntry.virtue.value) : parsed.virtue.value;

                if (prevEntry) {
                    const isAdjacent = (i - prevEntry.msgIdx) <= 3;
                    if (parsed.karma.delta === null && !parsed.karma.triggered && isAdjacent) {
                        if (prevEntry.karma.value >= 85 && parsed.karma.value === 0) {
                            parsed.karma.triggered = true;
                        } else if (parsed.karmaDiff !== 0) {
                            parsed.karma.delta = parsed.karmaDiff;
                        }
                    }
                    if (parsed.virtue.delta === null && !parsed.virtue.triggered && isAdjacent) {
                        if (prevEntry.virtue.value >= 85 && parsed.virtue.value === 0) {
                            parsed.virtue.triggered = true;
                        } else if (parsed.virtueDiff !== 0) {
                            parsed.virtue.delta = parsed.virtueDiff;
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

    function getKarmaStage(val, triggered, isSamgukji) {
        if (triggered) return { label: isSamgukji ? '응보 발동' : '보복 발동', cls: 'msb-alert' };
        if (val >= 85) return { label: isSamgukji ? '응보 임박' : '보복 임박', cls: 'msb-alert' };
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

    function renderStats(statsText, isSamgukji) {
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
                const colorCls = getStatColorClass(label, num, isSamgukji);
                return `
                    <span class="msb-stat-chip ${colorCls}">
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
        if (!getEffectiveEnabled() || !s.hideInChat || !mesEl) return;

        const mesIdAttr = mesEl.getAttribute('mesid');
        if (mesIdAttr === null) return;
        const mesId = Number(mesIdAttr);
        const ctx = getCtx();
        const msg = ctx?.chat?.[mesId];
        const raw = `${msg?.mes || ''}\n${msg?.extra?.display_text || ''}`;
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
            }
        }

        const idxRegex = /(?:<br\s*\/?>|\n|<p[^>]*>)\s*(?:[-*•·>]\s*)?시간\s*[:：][\s\S]*$/i;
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

    function renderBar() {
        const s = getSettings();
        if (!getEffectiveEnabled()) {
            state.isOpen = false;
            state.archiveTrayOpen = false;
            state.editMode = false;
            state.userEditMode = false;
            hideFactionTooltip();
            const existing = document.getElementById(BAR_ID);
            if (existing) existing.style.display = 'none';
            const sendForm = document.getElementById('send_form');
            sendForm?.parentElement?.classList.remove('msb-parent-open');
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

        if (!latest) {
            bar.style.display = 'none';
            return;
        }
        bar.style.display = 'block';
        bar.classList.toggle('msb-open', state.isOpen);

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
            moralChips.push(`<div role="button" tabindex="0" class="msb-chip msb-karma msb-alert" data-action="open-user">${L.karma} 발동</div>`);
        } else if (kData.value >= 85) {
            moralChips.push(`<div role="button" tabindex="0" class="msb-chip msb-karma msb-alert" data-action="open-user">${L.karma} 임박 ${kData.value}</div>`);
        } else if (kData.delta && kData.delta > 0 && s.barLayout !== 'compact') {
            moralChips.push(`<div role="button" tabindex="0" class="msb-chip msb-karma" data-action="open-user">${L.karma} +${kData.delta}</div>`);
        }

        if (vData.triggered) {
            moralChips.push(`<div role="button" tabindex="0" class="msb-chip msb-virtue msb-alert" data-action="open-user">${L.virtue} 발동</div>`);
        } else if (vData.value >= 85) {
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
        const tabItems = [
            `<div role="button" tabindex="0" class="msb-tab ${state.activeTab === 'user' ? 'msb-selected' : ''}" data-action="tab" data-tab="user">${escapeHtml(personaName)}</div>`,
            ...latest.chars.map((c, idx) =>
                `<div role="button" tabindex="0" class="msb-tab ${state.activeTab === `char:${idx}` ? 'msb-selected' : ''}" data-action="tab" data-tab="char:${idx}">${escapeHtml(c.name)}</div>`
            ),
        ];

        if (archivedChars.length) {
            tabItems.push(
                `<div role="button" tabindex="0" class="msb-tab msb-tab-archive ${(state.archiveTrayOpen || isArchiveSelected) ? 'msb-selected' : ''}" data-action="toggle-archive-tray">${L.archiveTab} <span class="msb-tab-cnt">${archivedChars.length}</span> <span class="msb-mini-arrow">${state.archiveTrayOpen ? '▴' : '▾'}</span></div>`
            );
        }

        tabItems.push(
            `<div role="button" tabindex="0" class="msb-tab ${state.activeTab === 'log' ? 'msb-selected' : ''}" data-action="tab" data-tab="log">${L.log}</div>`
        );

        const archiveTrayHtml = (state.isOpen && state.archiveTrayOpen && archivedChars.length)
            ? `
                <div class="msb-archive-tray">
                    ${archivedChars.map((c) => {
                        const isCur = state.activeTab === `archive:${c.name}`;
                        const rel = getRelationStage(c.affinity);
                        return `
                            <div role="button" tabindex="0" class="msb-archive-pill ${isCur ? 'msb-selected' : ''}" data-action="select-archive" data-name="${escapeHtml(c.name)}">
                                ${renderFactionSeal(c.faction, isSamgukji)}
                                <strong>${escapeHtml(c.name)}</strong>
                                <span class="msb-rel ${rel.cls}">${rel.label}</span>
                                <span class="msb-mini-heart">♥${c.affinity}</span>
                            </div>
                        `;
                    }).join('')}
                </div>
            `
            : '';

        const summaryStripHtml = (state.isOpen && summaryFormatted)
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
                drawerBodyHtml = renderUserTab(latest, prev, archivedChars, karmaLogs, virtueLogs, personaName, s.detailMode, isSamgukji, L);
            } else if (state.activeTab === 'log') {
                drawerBodyHtml = renderLogTab(entries, L);
            } else if (state.activeTab.startsWith('char:')) {
                const idx = Number(state.activeTab.split(':')[1]);
                const c = latest.chars[idx];
                const prevChar = prev?.chars?.find((pc) => pc.name === c?.name) || null;
                drawerBodyHtml = c ? renderCharTab(c, prevChar, idx, false, personaName, s.detailMode, isSamgukji, L) : '';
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
                    <div role="button" tabindex="0" class="msb-close-btn" data-action="close" title="닫기 (Alt+S)">✕</div>
                </div>
                ${archiveTrayHtml}
                ${summaryStripHtml}
                <div class="msb-drawer-body">${drawerBodyHtml}</div>
            </div>
            <div class="msb-line" data-action="toggle-drawer">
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
    }

    function renderUserTab(latest, prev, archivedChars, karmaLogs, virtueLogs, personaName, detailMode, isSamgukji, L) {
        const u = latest.user || { faction: '', role: '', emotion: '', hp: 100, condition: '', outfit: '', stats: '', items: '' };
        const pu = prev?.user || null;
        const k = latest.karma;
        const v = latest.virtue;
        const kStage = getKarmaStage(k.value, k.triggered, isSamgukji);
        const vStage = getVirtueStage(v.value, v.triggered);
        const userKao = getKaomoji(`__user__:${personaName}`, u.emotion || '여유');

        if (state.userEditMode) {
            return `
                <form class="msb-edit-form msb-moral-edit-box" data-action="save-user">
                    <div class="msb-edit-head">
                        <strong class="msb-brush-title">${escapeHtml(personaName)} 상태 · 평판 보정</strong>
                        <div class="msb-edit-actions">
                            <button type="submit" class="msb-btn-primary">저장</button>
                            <div role="button" tabindex="0" class="msb-btn-ghost" data-action="cancel-user-edit">취소</div>
                        </div>
                    </div>
                    <div class="msb-edit-grid">
                        <label>${L.faction} (예: 위/촉/오/한/군웅/재야)<input name="faction" value="${escapeHtml(u.faction)}" /></label>
                        <label>${L.role}<input name="role" value="${escapeHtml(u.role)}" /></label>
                        <label>분위기·감정<input name="emotion" value="${escapeHtml(u.emotion)}" /></label>
                        <label>${L.hp} (0~100)<input name="hp" type="number" min="0" max="100" value="${u.hp ?? 100}" /></label>
                        <label>${L.condition}<input name="condition" value="${escapeHtml(u.condition)}" /></label>
                        <label>${L.outfit}<input name="outfit" value="${escapeHtml(u.outfit)}" /></label>
                        <label>${L.stats}<input name="stats" value="${escapeHtml(u.stats)}" /></label>
                        <label>${L.items}<input name="items" value="${escapeHtml(u.items)}" /></label>
                        <label>${L.karma} (0~100)<input name="karmaValue" type="number" min="0" max="100" value="${k.value}" /></label>
                        <label>${L.virtue} (0~100)<input name="virtueValue" type="number" min="0" max="100" value="${v.value}" /></label>
                        <label>${L.karma} 사유 (비우면 숫자만)<input name="karmaReason" value="${escapeHtml(k.reason)}" /></label>
                        <label>${L.virtue} 사유 (비우면 숫자만)<input name="virtueReason" value="${escapeHtml(v.reason)}" /></label>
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

            const countText = logs.length ? `누적 기록 ${logs.length}건` : '기록된 변동 없음';
            const toggleLabel = logs.length ? (isOpen ? '접기 ▴' : '펼치기 ▾') : '';

            const historyHtml = (isOpen && logs.length)
                ? `
                    <ul class="msb-moral-history">
                        ${logs.map((l) => `
                            <li>
                                <span class="msb-hist-badge ${badgeCls}">${l.triggered ? '발동' : `+${l.delta}`}</span>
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
                <div role="button" tabindex="0" class="msb-moral-card ${cardCls} ${stage.cls} ${logs.length ? 'msb-clickable' : ''}" data-action="toggle-moral" data-moral="${type}">
                    <div class="msb-moral-top">
                        <span class="msb-moral-dot"></span>
                        <span class="msb-moral-title msb-brush-sub">${title}</span>
                        <span class="msb-moral-stage">${stage.label}</span>
                        <span class="msb-moral-val">${data.value}<small>/100</small></span>
                    </div>
                    <div class="msb-gauge"><i style="width:${data.value}%"></i></div>
                    ${data.triggered ? `<div class="msb-trigger-note">${triggerPrefix}${data.reason ? ` — ${escapeHtml(data.reason)}` : ''}</div>` : ''}
                    <div class="msb-moral-foot">
                        <span>${countText}</span>
                        ${toggleLabel ? `<span class="msb-moral-toggle">${toggleLabel}</span>` : ''}
                    </div>
                    ${historyHtml}
                </div>
            `;
        };

        const activeCharsHtml = latest.chars.length
            ? latest.chars
                .map((c, idx) => {
                    const rel = getRelationStage(c.affinity);
                    const kao = getKaomoji(c.name, c.emotion);
                    const emoTags = renderEmotionTags(c.emotion, null);
                    return `
                        <div role="button" tabindex="0" class="msb-char-row" data-action="tab" data-tab="char:${idx}">
                            <div class="msb-char-row-left">
                                ${renderFactionSeal(c.faction, isSamgukji)}
                                <strong class="msb-brush-name">${escapeHtml(c.name)}</strong>
                                ${emoTags}
                                <span class="msb-row-kao">${escapeHtml(kao)}</span>
                            </div>
                            <div class="msb-char-row-right">
                                <span class="msb-rel ${rel.cls}">${rel.label}</span>
                                <span class="msb-mini-heart">♥ ${c.affinity}</span>
                                <span class="msb-mini-hp">✚ ${c.hp}</span>
                            </div>
                        </div>
                    `;
                })
                .join('')
            : '<div class="msb-empty-card">현재 기록된 인물이 없습니다.</div>';

        const archiveTriggerHtml = archivedChars.length
            ? `
                <div role="button" tabindex="0" class="msb-archive-opener" data-action="toggle-archive-tray">
                    <span>${L.archiveOpenerPrefix} ${archivedChars.length}명 ${state.archiveTrayOpen ? '접기' : '펼쳐보기'}</span>
                    <span class="msb-mini-arrow">${state.archiveTrayOpen ? '▴' : '▸'}</span>
                </div>
            `
            : '';

        const hpVal = u.hp ?? 100;
        const hpTone = hpVal <= 30 ? 'hp-low' : hpVal <= 60 ? 'hp-mid' : '';

        return `
            <div class="msb-char-header">
                <div class="msb-char-title-group">
                    ${renderFactionSeal(u.faction, isSamgukji, true)}
                    <strong class="msb-char-name msb-brush-title">${escapeHtml(personaName)}</strong>
                    ${renderEmotionTags(u.emotion, pu?.emotion)}
                    <div role="button" tabindex="0" class="msb-kao-btn" data-action="cycle-kao" data-name="${escapeHtml(`__user__:${personaName}`)}" data-emo="${escapeHtml(u.emotion || '여유')}" title="클릭하여 다른 표정 보기">${escapeHtml(userKao)}</div>
                </div>
                <div class="msb-char-head-right">
                    ${u.role ? `<span class="msb-role-pill">${escapeHtml(u.role)}</span>` : ''}
                    <div role="button" tabindex="0" class="msb-icon-edit" data-action="start-user-edit" title="상태·평판 보정">✎</div>
                </div>
            </div>

            ${latest.user ? `
                <div class="msb-user-hp-card">
                    <div class="msb-user-hp-top">
                        <span>${L.hp} <strong class="msb-mini-hp ${hpTone}">✚ ${hpVal}</strong><small class="msb-muted">/100</small></span>
                        ${u.condition ? `<span class="msb-cond-pill ${getConditionTone(u.condition)}"><i></i>${renderDiffText(u.condition, pu?.condition)}</span>` : ''}
                    </div>
                    <div class="msb-gauge msb-hp-bar ${hpTone}"><i style="width:${hpVal}%"></i></div>
                </div>
            ` : ''}

            ${userDetailRows.length ? `<div class="msb-detail-card">${userDetailRows.join('')}</div>` : ''}

            <div class="msb-moral-grid">
                ${renderMoralCard('karma', k, kStage, karmaLogs, state.karmaOpen)}
                ${renderMoralCard('virtue', v, vStage, virtueLogs, state.virtueOpen)}
            </div>

            <div class="msb-section">
                <div class="msb-section-title"><span>${L.activeChars}</span><span class="msb-section-pill">${latest.chars.length}</span></div>
                <div class="msb-char-list">${activeCharsHtml}</div>
            </div>

            ${archiveTriggerHtml}
        `;
    }

    function renderCharTab(c, prevChar, idx, isArchived, personaName, detailMode, isSamgukji, L) {
        const rel = getRelationStage(c.affinity);
        const kao = getKaomoji(c.name, c.emotion);

        if (!isArchived && state.editMode) {
            return `
                <form class="msb-edit-form" data-action="save-edit" data-char-idx="${idx}">
                    <div class="msb-edit-head">
                        <strong class="msb-brush-title">${escapeHtml(c.name)} 상태 보정</strong>
                        <div class="msb-edit-actions">
                            <button type="submit" class="msb-btn-primary">저장</button>
                            <div role="button" tabindex="0" class="msb-btn-ghost" data-action="cancel-edit">취소</div>
                        </div>
                    </div>
                    <div class="msb-edit-grid">
                        <label>${L.faction} (예: 위/촉/오/한/군웅/재야)<input name="faction" value="${escapeHtml(c.faction)}" /></label>
                        <label>감정<input name="emotion" value="${escapeHtml(c.emotion)}" /></label>
                        <label>${L.affinity} (0~100)<input name="affinity" type="number" min="0" max="100" value="${c.affinity}" /></label>
                        <label>${L.hp} (0~100)<input name="hp" type="number" min="0" max="100" value="${c.hp}" /></label>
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

        const archiveBanner = isArchived
            ? `
                <div class="msb-archive-banner">
                    <span>${L.archiveBanner}${(c.lastTime || c.lastLocation) ? ` · ${escapeHtml([c.lastTime, c.lastLocation].filter(Boolean).join(' · '))}` : ''}</span>
                    <div role="button" tabindex="0" class="msb-btn-ghost" data-action="tab" data-tab="user">← ${escapeHtml(personaName)}</div>
                </div>
            `
            : '';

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
            ${archiveBanner}
            <div class="msb-char-header">
                <div class="msb-char-title-group">
                    ${renderFactionSeal(c.faction, isSamgukji)}
                    <strong class="msb-char-name msb-brush-title">${escapeHtml(c.name)}</strong>
                    ${renderEmotionTags(c.emotion, prevChar?.emotion)}
                    <div role="button" tabindex="0" class="msb-kao-btn" data-action="cycle-kao" data-name="${escapeHtml(c.name)}" data-emo="${escapeHtml(c.emotion)}" title="클릭하여 다른 표정 보기">${escapeHtml(kao)}</div>
                </div>
                <div class="msb-char-head-right">
                    <span class="msb-rel ${rel.cls}">${rel.label}</span>
                    ${isArchived ? '' : `<div role="button" tabindex="0" class="msb-icon-edit" data-action="start-edit" title="인물 상태 보정">✎</div>`}
                </div>
            </div>

            <div class="msb-bars-row">
                <div class="msb-bar-item">
                    <div class="msb-bar-label"><span>${L.affinity}</span><strong class="msb-mini-heart">♥ ${c.affinity}</strong></div>
                    <div class="msb-gauge msb-heart-bar"><i style="width:${c.affinity}%"></i></div>
                </div>
                <div class="msb-bar-item">
                    <div class="msb-bar-label"><span>${L.hp}</span><strong class="msb-mini-hp">✚ ${c.hp}</strong></div>
                    <div class="msb-gauge msb-hp-bar"><i style="width:${c.hp}%"></i></div>
                </div>
            </div>

            ${c.thought ? `<div class="msb-thought-box"><span class="msb-quote-mark">“</span><span class="msb-thought-text">${renderDiffText(c.thought, prevChar?.thought)}</span></div>` : ''}

            <div class="msb-detail-card">${detailRows.join('')}</div>
        `;
    }

    function renderLogTab(entries, L) {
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
                        chips.push(`<span class="msb-log-chip msb-karma-chip">${L.karma} 발동${e.karma.reason ? ` · ${escapeHtml(e.karma.reason)}` : ''}</span>`);
                    } else if (e.karma.delta && e.karma.delta > 0 && e.karma.reason) {
                        chips.push(`<span class="msb-log-chip msb-karma-chip">${L.karma} +${e.karma.delta} · ${escapeHtml(e.karma.reason)}</span>`);
                    }
                    if (e.virtue.triggered) {
                        chips.push(`<span class="msb-log-chip msb-virtue-chip">${L.virtue} 발동${e.virtue.reason ? ` · ${escapeHtml(e.virtue.reason)}` : ''}</span>`);
                    } else if (e.virtue.delta && e.virtue.delta > 0 && e.virtue.reason) {
                        chips.push(`<span class="msb-log-chip msb-virtue-chip">${L.virtue} +${e.virtue.delta} · ${escapeHtml(e.virtue.reason)}</span>`);
                    }

                    const metaText = [e.time, e.location].filter(Boolean).join(' · ');
                    const summaryText = formatSummaryDisplay(e.summary) || '-';

                    return `
                        ${divider}
                        <div class="msb-log-item">
                            ${(metaText || chips.length) ? `
                                <div class="msb-log-meta">
                                    <span>${escapeHtml(metaText)}</span>
                                    ${chips.length ? `<span class="msb-log-chips">${chips.join('')}</span>` : ''}
                                </div>
                            ` : ''}
                            <div class="msb-log-summary">${escapeHtml(summaryText)}</div>
                        </div>
                    `;
                })
                .join('')
            : '<div class="msb-empty-card">표시할 기록이 없습니다.</div>';

        return `
            <div class="msb-log-search-wrap">
                <input type="text" class="msb-log-search" data-action="search-log" placeholder="${escapeHtml(L.logSearch)}" value="${escapeHtml(state.searchQuery)}" />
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
        target.faction = String(fd.get('faction') || '').trim();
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
        if (msg) {
            replaceStatusInMessage(msg, newXml);
            if (typeof ctx.saveChat === 'function') await ctx.saveChat();
        }
        state.editMode = false;
        renderBar();
        scheduleHideAllStatuses();
    }

    async function saveUserEdit(form) {
        const ctx = getCtx();
        const history = collectHistory();
        if (!ctx || !history.latest) return;

        const updated = JSON.parse(JSON.stringify(history.latest));
        const fd = new FormData(form);
        const prevK = history.prev?.karma?.value ?? 0;
        const prevV = history.prev?.virtue?.value ?? 0;

        updated.user = {
            faction: String(fd.get('faction') || '').trim(),
            role: String(fd.get('role') || '').trim(),
            emotion: String(fd.get('emotion') || '').trim(),
            hp: Math.max(0, Math.min(100, Number(fd.get('hp')) || 0)),
            condition: String(fd.get('condition') || '').trim(),
            outfit: String(fd.get('outfit') || '').trim(),
            stats: String(fd.get('stats') || '').trim(),
            items: String(fd.get('items') || '').trim(),
        };

        const kVal = Math.max(0, Math.min(100, Number(fd.get('karmaValue')) || 0));
        const vVal = Math.max(0, Math.min(100, Number(fd.get('virtueValue')) || 0));
        const kReason = String(fd.get('karmaReason') || '').trim();
        const vReason = String(fd.get('virtueReason') || '').trim();

        updated.karma = {
            value: kVal,
            delta: kReason ? (kVal - prevK || 1) : null,
            reason: kReason,
            triggered: false,
            raw: '',
        };
        updated.virtue = {
            value: vVal,
            delta: vReason ? (vVal - prevV || 1) : null,
            reason: vReason,
            triggered: false,
            raw: '',
        };

        const newXml = buildStatusXml(updated);
        const msg = ctx.chat[history.latest.msgIdx];
        if (msg) {
            replaceStatusInMessage(msg, newXml);
            if (typeof ctx.saveChat === 'function') await ctx.saveChat();
        }
        state.userEditMode = false;
        renderBar();
        scheduleHideAllStatuses();
    }

    async function recoverMissingStatus() {
        const ctx = getCtx();
        const history = collectHistory();
        if (!ctx || !history.latest || history.lastAiIdx < 0) return;

        const msg = ctx.chat[history.lastAiIdx];
        if (!msg || /<(?:status|status_block)\b/i.test(`${msg.mes || ''}${msg.extra?.display_text || ''}`)) return;

        msg.mes = `${(msg.mes || '').trimEnd()}\n\n${history.latest.rawBlock}`;
        if (typeof msg.extra?.display_text === 'string') {
            msg.extra.display_text = `${msg.extra.display_text.trimEnd()}\n\n${history.latest.rawBlock}`;
        }
        if (typeof ctx.saveChat === 'function') await ctx.saveChat();
        renderBar();
        scheduleHideAllStatuses();
    }

    function cancelLongPressTimer() {
        if (longPress.timer) {
            clearTimeout(longPress.timer);
            longPress.timer = null;
        }
    }

    function bindBarEvents(bar) {
        bar.addEventListener('pointerdown', (e) => {
            const sealEl = e.target.closest('[data-action="faction-seal"]');
            if (!sealEl) return;
            if (e.pointerType === 'mouse' && e.button !== 0) return;

            cancelLongPressTimer();
            longPress.startX = e.clientX;
            longPress.startY = e.clientY;
            longPress.timer = setTimeout(() => {
                longPress.timer = null;
                longPress.ignoreClickUntil = Date.now() + 550;
                showFactionTooltip(sealEl);
            }, 400);
        });

        bar.addEventListener('pointermove', (e) => {
            if (!longPress.timer) return;
            const dx = e.clientX - longPress.startX;
            const dy = e.clientY - longPress.startY;
            if (Math.hypot(dx, dy) > 10) {
                cancelLongPressTimer();
            }
        });

        bar.addEventListener('pointerup', cancelLongPressTimer);
        bar.addEventListener('pointercancel', cancelLongPressTimer);
        bar.addEventListener('pointerleave', cancelLongPressTimer);

        bar.addEventListener('contextmenu', (e) => {
            if (e.target.closest('[data-action="faction-seal"]')) {
                e.preventDefault();
            }
        });

        bar.addEventListener('click', async (e) => {
            if (e.target.closest('#msb-faction-tip')) {
                e.stopPropagation();
                return;
            }

            if (Date.now() < longPress.ignoreClickUntil) {
                e.stopPropagation();
                return;
            }

            hideFactionTooltip();

            const actionEl = e.target.closest('[data-action]');
            if (!actionEl) return;
            const action = actionEl.dataset.action;

            e.stopPropagation();

            if (action === 'faction-seal') {
                const s = getSettings();
                s.factionScript = s.factionScript === 'hangul' ? 'hanja' : 'hangul';
                saveSettings();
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
                state.archiveTrayOpen = !state.archiveTrayOpen;
                renderBar();
            } else if (action === 'select-archive') {
                state.activeTab = `archive:${actionEl.dataset.name}`;
                state.archiveTrayOpen = false;
                state.editMode = false;
                state.userEditMode = false;
                renderBar();
            } else if (action === 'toggle-moral') {
                const mType = actionEl.dataset.moral;
                if (mType === 'karma') state.karmaOpen = !state.karmaOpen;
                if (mType === 'virtue') state.virtueOpen = !state.virtueOpen;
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
            const charForm = e.target.closest('[data-action="save-edit"]');
            if (charForm) {
                e.preventDefault();
                e.stopPropagation();
                await saveCharacterEdit(charForm);
                return;
            }
            const userForm = e.target.closest('[data-action="save-user"]');
            if (userForm) {
                e.preventDefault();
                e.stopPropagation();
                await saveUserEdit(userForm);
            }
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

        const headEmblem = root.querySelector('#msb-set-emblem');
        if (headEmblem) {
            headEmblem.innerHTML = isSamgukji ? '<span class="msb-stamp msb-stamp-sm">印</span>' : '💌';
        }

        const headPill = root.querySelector('#msb-set-status-pill');
        if (headPill) {
            headPill.textContent = enabled ? 'ON' : 'OFF';
            headPill.classList.toggle('is-on', enabled);
        }

        const enabledEl = root.querySelector('#msb-opt-enabled');
        if (enabledEl) enabledEl.checked = enabled;

        const scopeHint = root.querySelector('#msb-set-scope-hint');
        if (scopeHint) {
            scopeHint.textContent = s.perChatPrefs
                ? '현재 채팅방에 적용 · 내장 프롬프트 자동 연동'
                : '전체 채팅방 공통 적용 · 내장 프롬프트 자동 연동';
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
            injectBadge.textContent = s.injectPrompt ? '자동 주입 중' : '주입 꺼짐';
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
                    <span id="msb-set-emblem" class="msb-set-emblem">💌</span>
                    <b class="msb-set-title">스테이터스 레터</b>
                    <span id="msb-set-status-pill" class="msb-set-pill">ON</span>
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
                                <span id="msb-set-scope-hint">현재 채팅방에 적용 · 내장 프롬프트 자동 연동</span>
                            </div>
                            <span class="msb-switch">
                                <input id="msb-opt-enabled" type="checkbox" />
                                <span class="msb-switch-track"><i></i></span>
                            </span>
                        </label>

                        <div id="msb-sub-options" class="msb-set-sub">
                            <div class="msb-set-block">
                                <div class="msb-set-label">테마</div>
                                <div class="msb-theme-grid">
                                    <div role="button" tabindex="0" class="msb-theme-card msb-tc-letter" data-set-theme="letter">
                                        <div class="msb-tc-top">
                                            <span class="msb-tc-icon">💌</span>
                                            <strong>레터</strong>
                                            <span class="msb-tc-check">✓</span>
                                        </div>
                                        <div class="msb-tc-desc">부드러운 파스텔 편지지</div>
                                        <div class="msb-tc-swatches">
                                            <i style="background:#9896d6"></i>
                                            <i style="background:#9bb7d4"></i>
                                            <i style="background:#f2b5c4"></i>
                                            <i style="background:#f3d27a"></i>
                                        </div>
                                    </div>
                                    <div role="button" tabindex="0" class="msb-theme-card msb-tc-samgukji" data-set-theme="samgukji">
                                        <div class="msb-tc-top">
                                            <span class="msb-stamp msb-stamp-sm">印</span>
                                            <strong>삼국지</strong>
                                            <span class="msb-tc-check">✓</span>
                                        </div>
                                        <div class="msb-tc-desc">한지 · 먹선 · 세력 낙관</div>
                                        <div class="msb-tc-swatches">
                                            <i style="background:#a83226"></i>
                                            <i style="background:#244675"></i>
                                            <i style="background:#266347"></i>
                                            <i style="background:#b5892b"></i>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div class="msb-set-block">
                                <div class="msb-set-label">하단 바 표시</div>
                                <div class="msb-seg-group msb-seg-2">
                                    <div role="button" tabindex="0" class="msb-seg-btn" data-set-barlayout="compact">시간 · 장소만</div>
                                    <div role="button" tabindex="0" class="msb-seg-btn" data-set-barlayout="summary">요약 포함</div>
                                </div>
                            </div>

                            <div class="msb-set-block">
                                <div class="msb-set-label">인물 상세 밀도</div>
                                <div class="msb-seg-group msb-seg-3">
                                    <div role="button" tabindex="0" class="msb-seg-btn" data-set-detail="slim">슬림</div>
                                    <div role="button" tabindex="0" class="msb-seg-btn" data-set-detail="outfit">복장 추가</div>
                                    <div role="button" tabindex="0" class="msb-seg-btn" data-set-detail="full">전체</div>
                                </div>
                            </div>

                            <div class="msb-set-toggle-list">
                                <label class="msb-toggle-row">
                                    <div class="msb-toggle-copy">
                                        <strong>채팅방별 설정 기억</strong>
                                        <span>방마다 테마와 ON/OFF 상태를 따로 저장</span>
                                    </div>
                                    <span class="msb-switch">
                                        <input id="msb-opt-perchat" type="checkbox" />
                                        <span class="msb-switch-track"><i></i></span>
                                    </span>
                                </label>
                                <label class="msb-toggle-row">
                                    <div class="msb-toggle-copy">
                                        <strong>본문 상태 태그 숨김</strong>
                                        <span>채팅창에서 &lt;status&gt; 원문을 자동으로 가림</span>
                                    </div>
                                    <span class="msb-switch">
                                        <input id="msb-opt-hide" type="checkbox" />
                                        <span class="msb-switch-track"><i></i></span>
                                    </span>
                                </label>
                                <label class="msb-toggle-row">
                                    <div class="msb-toggle-copy">
                                        <strong>누락 복구 버튼</strong>
                                        <span>AI가 상태를 빠뜨렸을 때 하단 바에 복구 표시</span>
                                    </div>
                                    <span class="msb-switch">
                                        <input id="msb-opt-recover" type="checkbox" />
                                        <span class="msb-switch-track"><i></i></span>
                                    </span>
                                </label>
                            </div>

                            <details class="msb-adv-box">
                                <summary class="msb-adv-summary">
                                    <span>내장 프롬프트 · 고급 설정</span>
                                    <span id="msb-set-prompt-badge" class="msb-adv-badge is-on">자동 주입 중</span>
                                </summary>
                                <div class="msb-adv-body">
                                    <label class="msb-toggle-row msb-toggle-compact">
                                        <div class="msb-toggle-copy">
                                            <strong>내장 프롬프트 자동 주입</strong>
                                            <span>꺼두면 프리셋에 직접 넣은 규칙만 사용</span>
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
                                            <div role="button" tabindex="0" id="msb-copy-prompt" class="msb-copy-btn">복사</div>
                                        </div>
                                        <pre class="msb-prompt-preview">${escapeHtml(BUILT_IN_PROMPT)}</pre>
                                    </div>
                                </div>
                            </details>

                            <div class="msb-set-foot">단축키 <code>Alt + S</code> · 세력 낙관 탭(한자↔한글) / 길게 누르기(설명)</div>
                        </div>

                    </div>
                </div>
            </div>
        `;

        container.appendChild(root);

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
                await navigator.clipboard.writeText(BUILT_IN_PROMPT);
                btn.textContent = '복사됨 ✓';
                setTimeout(() => { btn.textContent = '복사'; }, 1500);
            } catch (_) {
                btn.textContent = '실패';
                setTimeout(() => { btn.textContent = '복사'; }, 1500);
            }
        });

        syncSettingsPanelUI();
        return true;
    }

    function handleChatSwitch() {
        state.lastChatKey = getChatKey();
        state.lastPersonaName = getPersonaName();
        resetTransientState();
        syncSettingsPanelUI();
        applyBodyFlags();
        syncExtensionPrompt();
        renderBar();
        scheduleHideAllStatuses();

        setTimeout(() => {
            try {
                syncSettingsPanelUI();
                applyBodyFlags();
                syncExtensionPrompt();
                renderBar();
                scheduleHideAllStatuses();
            } catch (_) {}
        }, 200);
        setTimeout(() => {
            try {
                renderBar();
                scheduleHideAllStatuses();
            } catch (_) {}
        }, 650);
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
                renderBar();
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
                    renderBar();
                }
            } catch (_) {}
        }, 800);

        const chatEl = document.getElementById('chat');
        if (chatEl) {
            const obs = new MutationObserver(() => scheduleHideAllStatuses());
            obs.observe(chatEl, { childList: true, subtree: true });
        }

        document.addEventListener('click', (e) => {
            if (Date.now() < longPress.ignoreClickUntil) return;

            const tip = document.getElementById('msb-faction-tip');
            if (tip && tip.style.display !== 'none' && !tip.contains(e.target)) {
                hideFactionTooltip();
            }

            if (!state.isOpen) return;
            const bar = document.getElementById(BAR_ID);
            if (!bar) return;
            const path = typeof e.composedPath === 'function' ? e.composedPath() : [];
            if (!path.includes(bar) && !bar.contains(e.target)) {
                state.isOpen = false;
                state.archiveTrayOpen = false;
                state.editMode = false;
                state.userEditMode = false;
                hideFactionTooltip();
                renderBar();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                hideFactionTooltip();
            }
            if (!getEffectiveEnabled()) return;
            if (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 's') {
                e.preventDefault();
                state.isOpen = !state.isOpen;
                if (!state.isOpen) state.archiveTrayOpen = false;
                state.editMode = false;
                state.userEditMode = false;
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
