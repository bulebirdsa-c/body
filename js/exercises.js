/* 운동 목록. 캡처 파일(사진 폴더)에 나온 운동만 넣었습니다.
   한 줄 = 부위;운동 이름;종류;도구(쉼표로 구분);그림 동작;그림 도구;기록 방식;강조 부위(다를 때만)
   기록 방식: wr=무게x횟수, lr=단계x횟수, r=횟수, t=시간, rt=횟수x시간(한 번에 버틴 시간), cd=시간+거리
   운동의 고유 이름은 "운동 이름: 종류" 입니다. 이미 기록한 운동의 이름을 바꾸면 기록이 끊어지니 추가만 하세요. */
(function () {
  const RAW = `
목;넥 레이즈;;원판;neckraise;plate;wr
목;넥 레이즈;사이드;맨몸;neckside;none;wr
승모근;Y-레이즈;인클라인, 덤벨;덤벨;yinc;db;wr
승모근;Y-레이즈;인클라인, 맨몸;맨몸;yincbody;none;r
승모근;Y-레이즈;스탠딩, 맨몸;맨몸;ystand;none;r
승모근;Y-레이즈;누워서, 맨몸;맨몸;yprone;none;r
승모근;월 슬라이드;;맨몸;wallslide;none;r
승모근;T-레이즈;인클라인, 덤벨;덤벨;tinc;db;wr
승모근;슈러그;;케이블;shrugcable;short;wr
승모근;스카풀라 딥스;;맨몸;scapdip;none;r
어깨;숄더 프레스;앉아서, 덤벨;덤벨;pressSeat;db;wr
어깨;숄더 프레스;스탠딩, 바벨;바벨;press;bar;wr
어깨;숄더 프레스;앉아서, 핀 머신;핀 머신;pressMach;short;wr
어깨;숄더 프레스;앉아서, 스미스 머신;스미스 머신;pressSmith;bar;wr
어깨;숄더 프레스;앉아서, 바벨;바벨;pressSeat;bar;wr
어깨;숄더 프레스;스탠딩, 번갈아가며, 덤벨;덤벨;pressAlt;db;wr
어깨;숄더 프레스;스탠딩, 원암, 덤벨;덤벨;pressOne;db1;wr
어깨;사이드 레터럴 레이즈;덤벨;덤벨;lateral;db;wr
어깨;사이드 레터럴 레이즈;벤트 오버, 원암, 케이블;케이블;latBent;grip;wr
어깨;사이드 레터럴 레이즈;핀 머신;핀 머신;latMach;grip;wr
어깨;사이드 레터럴 레이즈;leaning, 덤벨;덤벨;latLean;db1;wr
어깨;사이드 레터럴 레이즈;밴드;밴드;latBand;none;lr
어깨;사이드 레터럴 레이즈;leaning, 케이블;케이블;latLeanCable;none;wr
어깨;사이드 레터럴 레이즈;케이블;케이블;latCable;none;wr
어깨;프론트 레이즈;덤벨;덤벨;front;db;wr
어깨;프론트 레이즈;밴드;밴드;frontBand;grip;lr
어깨;프론트 레이즈;원암, 케이블;케이블;frontCable;grip;wr
어깨;백 플라이;핀 머신;핀 머신;flyMach;grip;wr
어깨;백 플라이;케이블;케이블;flyCable;none;wr
어깨;백 플라이;밴드;밴드;flyBand;none;lr
어깨;리어 레터럴 레이즈;;덤벨;rearfly;db;wr
어깨;업라이트 로우;바벨;바벨;uprightBack;ez;wr
어깨;업라이트 로우;원암, 덤벨;덤벨;uprightOne;db1;wr
어깨;업라이트 로우;케이블;케이블;uprightCable;short;wr
어깨;페이스 풀;케이블;케이블;facepull;grip;wr
어깨;페이스 풀;벤트오버, 덤벨;덤벨;faceBent;db;wr
어깨;원판 돌리기;;원판;plateRot;plate;wr
어깨;아놀드 프레스;덤벨;덤벨;arnold;db;wr
가슴;벤치 프레스;바벨;바벨,벤치;bench;bar;wr
가슴;벤치 프레스;길로틴, 바벨;바벨,벤치;benchNeck;bar;wr
가슴;벤치 프레스;스미스 머신;스미스 머신,벤치;benchSmith;bar;wr
가슴;벤치 프레스;인클라인, 스미스 머신;스미스 머신,벤치;incSmith;bar;wr
가슴;벤치 프레스;덤벨;덤벨,벤치;benchDb;db;wr
가슴;체스트 프레스;핀 머신;핀 머신;chestMach;grip;wr
가슴;체스트 프레스;인클라인, 핀 머신;핀 머신;chestInc;grip;wr
가슴;체스트 프레스;시티드, 케이블;케이블;chestCable;grip;wr
등;랫풀다운;와이드 그립;케이블;pulldown;short;wr
등;랫풀다운;원판 머신;원판 머신;pulldownMach;short;wr
등;랫풀다운;V바;케이블;pulldownV;short;wr
등;벤트 오버 로우;바벨;바벨;bentrow;bar;wr
등;풀업;맨몸, 횟수;바;pullup;none;r
등;데드리프트;스모, 등;바벨;sumo;bar;wr;하체
등;데드리프트;스미스 머신;스미스 머신;deadSmith;bar;wr;하체
등;데드리프트;바벨, 등;바벨;deadlift;bar;wr;하체
등;데드리프트;루마니안, 등;바벨;rdl;bar;wr;엉덩이
등;데드리프트;케틀벨, 등;케틀벨;deadKb;kb;wr;하체
등;로우;핀 머신;핀 머신;rowMach;grip;wr
등;로우;T바, 원판 머신;원판 머신;rowT;bar;wr
등;로우;스탠딩, 케이블;케이블;rowStand;grip;wr
등;푸시다운;광배근;케이블;latPush;grip;wr
등;암풀다운;;케이블;armPull;grip;wr
삼두;푸시다운;로프;케이블;pushdown;rope;wr
삼두;푸시다운;V바;케이블;pushdown;grip;wr
삼두;푸시다운;;케이블;pushdownWide;grip;wr
이두;바벨 컬;이지바;이지바;curlF;ez;wr
이두;바벨 컬;;바벨;curlF;bar;wr
이두;덤벨 컬;;덤벨;curlF;db;wr
이두;덤벨 컬;앉아서;덤벨;curlSeat;db;wr
전완;리스트 컬;덤벨, 리버스 그립;덤벨;wrist;db;wr
전완;악력기;무게 x 횟수;그 외;gripper;none;wr
전완;추감기;;추,원판;wristRoll;grip;wr
복부;버드독;;맨몸;birddog;none;r
복부;레그 레이즈;;맨몸;legraise;none;r
복부;싯업;;맨몸;crunch;none;r
허리;백 익스텐션;중량;원판;bextRoman;plate;wr
허리;백 익스텐션;짐볼;짐볼;bextBall;none;r
허리;백 익스텐션;;맨몸;bextRoman;none;lr
허리;슈퍼맨;횟수 x 시간;맨몸;superman;none;rt
허리;슈퍼맨;시간;맨몸;superman;none;t
허리;슈퍼맨;횟수;맨몸;superman;none;r
엉덩이;백 익스텐션;리버스, 인클라인;맨몸;revIncl;none;r
엉덩이;백 익스텐션;리버스, 벤치;맨몸;revBench;none;r
엉덩이;킥백;벤트;맨몸;donkey;none;r
엉덩이;브릿지;횟수;맨몸;bridge;none;r
하체;스쿼트;하이바;바벨;squat;bar;wr
하체;스쿼트;바벨;바벨;squatLow;bar;wr
하체;스쿼트;스미스 머신;스미스 머신;squatSmith;bar;wr
하체;스쿼트;브이 스쿼트, 핀 머신;핀 머신;squatV;grip;wr
하체;스쿼트;고블릿;케틀벨;frontsquat;kb;wr
하체;스쿼트;누워서, 핀 머신;핀 머신;legpressH;none;wr
하체;데드리프트;덤벨, 하체;덤벨;rdl;db;wr
하체;레그 익스텐션;핀 머신;핀 머신;legextMach;none;wr
하체;레그 컬;핀 머신;핀 머신;legcurlMach;none;wr
하체;레그 프레스;원판 머신;원판 머신;legpress;none;wr
종아리;카프 레이즈;스탠딩, 핀 머신;핀 머신;calfMach;grip;wr
종아리;카프 레이즈;리버스, 스미스 머신;스미스 머신;calfSmith;bar;wr
종아리;카프 레이즈;앉아서, 원판 머신;원판 머신;calfPlate;none;wr
전신;스윙;케틀벨;케틀벨;swing;kb;wr
전신;스윙;덤벨;덤벨;swing;db;wr
전신;스윙;원암, 케틀벨;케틀벨;swingOne;kb;wr
스트레칭;무릎 돌리기;;맨몸;kneecircle;none;r;하체
스트레칭;백 로테이션;무릎 대고;맨몸;backrot;none;r;복부
유산소;사이클;;머신;cycle;none;cd
유산소;로잉 머신;;머신;rowerM;grip;cd
유산소;줄넘기;;맨몸;jump;none;t
유산소;스텝밀;;머신;stepmill;none;cd
유산소;런닝;;머신;treadmill;none;cd
유산소;걷기;;맨몸;walk;none;cd
유산소;계단 오르기;;맨몸;stairs;none;cd
`;

  // 1.0 버전에 있던 운동. 목록에는 나오지 않고, 예전에 기록한 것을 보여줄 때만 씁니다. (부위;운동 이름;그림;기록 방식;종류들)
  const OLD = `
목;넥 플렉션;neck;wr;플레이트,머신
목;넥 익스텐션;neck;wr;플레이트,하네스
승모근;슈러그;shrug;wr;바벨,덤벨,스미스 머신,케이블,트랩바
승모근;업라이트 로우;upright;wr;바벨,덤벨,EZ바,케이블
승모근;페이스 풀;facepull;wr;케이블,밴드
승모근;파머스 워크;shrug;t;덤벨,케틀벨
어깨;오버헤드 프레스;press;wr;바벨,덤벨,스미스 머신,머신,케틀벨
어깨;숄더 프레스;pressSeat;wr;덤벨,머신,바벨,스미스 머신
어깨;비하인드 넥 프레스;pressSeat;wr;바벨,스미스 머신
어깨;아놀드 프레스;pressSeat;wr;덤벨
어깨;푸시 프레스;press;wr;바벨,덤벨
어깨;사이드 레터럴 레이즈;lateral;wr;덤벨,케이블,머신,밴드
어깨;프론트 레이즈;front;wr;덤벨,바벨,케이블,플레이트
어깨;벤트 오버 레터럴 레이즈;rearfly;wr;덤벨,케이블
어깨;리버스 펙 덱 플라이;pecdeck;wr;머신
어깨;랜드마인 프레스;front;wr;바벨
어깨;파이크 푸시업;pushup;r;맨몸
가슴;벤치 프레스;bench;wr;바벨,덤벨,스미스 머신,머신,클로즈 그립 바벨
가슴;인클라인 벤치 프레스;incline;wr;바벨,덤벨,스미스 머신,머신
가슴;디클라인 벤치 프레스;bench;wr;바벨,덤벨,스미스 머신,머신
가슴;체스트 프레스;chestpress;wr;머신,케이블,해머 머신
가슴;덤벨 플라이;fly;wr;플랫 덤벨,인클라인 덤벨,디클라인 덤벨
가슴;펙 덱 플라이;pecdeck;wr;머신
가슴;케이블 크로스오버;crossover;wr;하이 케이블,미들 케이블,로우 케이블
가슴;푸시업;pushup;r;맨몸,와이드 맨몸,인클라인 맨몸,디클라인 맨몸
가슴;딥스;dips;r;맨몸
가슴;중량 딥스;dips;wr;플레이트
가슴;어시스트 딥스;dips;wr;머신
가슴;풀오버;pullover;wr;덤벨,케이블,머신
등;랫풀다운;pulldown;wr;와이드 그립,클로즈 그립,언더 그립,비하인드 넥,패러럴 그립,원암 케이블
등;풀업;pullup;r;맨몸,와이드 그립 맨몸,뉴트럴 그립 맨몸
등;친업;pullup;r;맨몸
등;중량 풀업;pullup;wr;플레이트
등;어시스트 풀업;pullup;wr;머신,밴드
등;벤트 오버 로우;bentrow;wr;바벨,덤벨,언더 그립 바벨,스미스 머신
등;펜들레이 로우;bentrow;wr;바벨
등;원암 로우;bentrow;wr;덤벨,케이블
등;티바 로우;bentrow;wr;바벨,머신
등;시티드 로우;seatrow;wr;케이블,머신,와이드 그립 케이블
등;하이 로우;highrow;wr;머신,케이블
등;체스트 서포티드 로우;bentrow;wr;덤벨,머신
등;스트레이트 암 풀다운;pushdown;wr;케이블
등;인버티드 로우;inverted;r;맨몸
등;데드리프트;deadlift;wr;바벨,덤벨,스모 바벨,트랩바
등;랙 풀;deadlift;wr;바벨
삼두;트라이셉스 푸시다운;pushdown;wr;케이블,로프 케이블,V바 케이블,밴드
삼두;오버헤드 익스텐션;overext;wr;덤벨,로프 케이블,EZ바
삼두;라잉 트라이셉스 익스텐션;skull;wr;EZ바,바벨,덤벨
삼두;킥백;kickback;wr;덤벨,케이블
삼두;클로즈 그립 푸시업;pushup;r;맨몸
삼두;벤치 딥스;benchdip;r;맨몸
삼두;트라이셉스 익스텐션;chestpress;wr;머신
이두;바벨 컬;curl;wr;바벨,EZ바,와이드 그립 바벨
이두;덤벨 컬;curl;wr;덤벨,얼터네이트 덤벨,시티드 덤벨
이두;해머 컬;curl;wr;덤벨,로프 케이블
이두;프리처 컬;preacher;wr;EZ바,덤벨,머신
이두;인클라인 컬;preacher;wr;덤벨
이두;컨센트레이션 컬;preacher;wr;덤벨
이두;케이블 컬;curl;wr;케이블,로프 케이블
전완;리스트 컬;wrist;wr;바벨,덤벨
전완;리버스 리스트 컬;wrist;wr;바벨,덤벨
전완;리버스 컬;curl;wr;바벨,EZ바
전완;데드 행;hang;t;맨몸
복부;크런치;crunch;r;맨몸
복부;크런치 머신;chestpress;wr;머신
복부;케이블 크런치;crunchcable;wr;케이블
복부;싯업;crunch;r;맨몸,디클라인 맨몸
복부;레그 레이즈;legraise;r;맨몸
복부;행잉 레그 레이즈;hanglift;r;맨몸
복부;행잉 니 레이즈;hanglift;r;맨몸
복부;바이시클 크런치;crunch;r;맨몸
복부;러시안 트위스트;twist;r;맨몸
복부;중량 러시안 트위스트;twist;wr;플레이트,덤벨
복부;플랭크;plank;t;맨몸
복부;사이드 플랭크;plank;t;맨몸
복부;AB 롤아웃;rollout;r;롤러
복부;마운틴 클라이머;climber;r;맨몸
복부;데드 버그;legraise;r;맨몸
허리;백 익스텐션;backext;r;맨몸
허리;중량 백 익스텐션;backext;wr;플레이트
허리;굿모닝;goodmorning;wr;바벨,스미스 머신
허리;슈퍼맨;superman;r;맨몸
엉덩이;힙 쓰러스트;hipthrust;wr;바벨,스미스 머신,머신
엉덩이;글루트 브릿지;hipthrust;r;맨몸
엉덩이;케이블 킥백;hipkick;wr;케이블,머신
엉덩이;동키 킥;donkey;r;맨몸
엉덩이;힙 어브덕션;abduct;wr;머신,케이블
엉덩이;케틀벨 스윙;swing;wr;케틀벨
엉덩이;케이블 풀 스루;swing;wr;케이블
하체;스쿼트;squat;wr;하이바 바벨,로우바 바벨,스미스 머신,박스 바벨
하체;맨몸 스쿼트;squat;r;맨몸
하체;프론트 스쿼트;frontsquat;wr;바벨,스미스 머신
하체;고블릿 스쿼트;frontsquat;wr;덤벨,케틀벨
하체;핵 스쿼트;hack;wr;머신
하체;레그 프레스;legpress;wr;머신,원레그 머신
하체;레그 익스텐션;legext;wr;머신,원레그 머신
하체;라잉 레그 컬;legcurl;wr;머신
하체;시티드 레그 컬;legext;wr;머신
하체;루마니안 데드리프트;rdl;wr;바벨,덤벨,스미스 머신
하체;스티프 레그 데드리프트;rdl;wr;바벨,덤벨
하체;런지;lunge;wr;바벨,덤벨,스미스 머신
하체;워킹 런지;lunge;wr;바벨,덤벨
하체;맨몸 런지;lunge;r;맨몸
하체;불가리안 스플릿 스쿼트;lunge;wr;덤벨,바벨,스미스 머신
하체;스텝 업;stepup;wr;덤벨,바벨
하체;이너 타이;abduct;wr;머신
하체;월 싯;wallsit;t;맨몸
종아리;스탠딩 카프 레이즈;calf;wr;바벨,덤벨,머신,스미스 머신
종아리;시티드 카프 레이즈;calfseat;wr;머신,덤벨
종아리;레그 프레스 카프 레이즈;legpress;wr;머신
종아리;맨몸 카프 레이즈;calf;r;맨몸
유산소;러닝머신;run;cd;머신
유산소;달리기;run;cd;야외
유산소;걷기;walk;cd;야외,인클라인 머신
유산소;실내 자전거;bike;cd;머신,스피닝 머신
유산소;자전거;bike;cd;야외
유산소;로잉 머신;rower;cd;머신
유산소;일립티컬;walk;cd;머신
유산소;천국의 계단;stepup;cd;머신
유산소;등산;stepup;cd;야외
유산소;줄넘기;jump;cd;맨몸
유산소;수영;superman;cd;자유형,평영,배영
전신;버피;burpee;r;맨몸
전신;점핑 잭;jack;r;맨몸
전신;클린;deadlift;wr;바벨,덤벨,케틀벨
전신;클린 앤 저크;press;wr;바벨
전신;스내치;press;wr;바벨,덤벨,케틀벨
전신;쓰러스터;frontsquat;wr;바벨,덤벨
전신;월 볼;frontsquat;wr;메디신볼
전신;터키시 겟업;lunge;wr;케틀벨
전신;배틀 로프;swing;t;로프
전신;박스 점프;stepup;r;맨몸
스트레칭;전신 스트레칭;stretch;t;맨몸
스트레칭;햄스트링 스트레칭;stretch;t;맨몸
스트레칭;폼롤러;superman;t;롤러`;

  const list = [], byId = {}, lines = t => t.trim().split('\n').map(l => l.split(';').map(s => s.trim()));
  lines(RAW).forEach(([part, group, variant, tags, pose, eq, kind, mus]) => {
    const e = { id: variant ? group + ': ' + variant : group, part, group, pose, kind, variant, eq, mus: mus || part, tags: tags.split(',') };
    if (byId[e.id]) console.error('겹치는 운동', e.id); list.push(e); byId[e.id] = e;
  });
  lines(OLD).forEach(([part, group, pose, kind, vars]) => vars.split(',').forEach(variant => {
    const id = group + ': ' + variant; if (!byId[id]) byId[id] = { id, part, group, pose, kind, variant, tags: [], old: true };
  }));

  // 이름만 달라진 운동은 예전 기록을 새 이름으로 이어줍니다
  const RENAME = {
    '스쿼트: 하이바 바벨': '스쿼트: 하이바', '스쿼트: 로우바 바벨': '스쿼트: 바벨', '고블릿 스쿼트: 케틀벨': '스쿼트: 고블릿', '풀업: 맨몸': '풀업: 맨몸, 횟수',
    '데드리프트: 바벨': '데드리프트: 바벨, 등', '데드리프트: 스모 바벨': '데드리프트: 스모, 등', '루마니안 데드리프트: 바벨': '데드리프트: 루마니안, 등', '루마니안 데드리프트: 덤벨': '데드리프트: 덤벨, 하체',
    '레그 프레스: 머신': '레그 프레스: 원판 머신', '레그 익스텐션: 머신': '레그 익스텐션: 핀 머신', '라잉 레그 컬: 머신': '레그 컬: 핀 머신',
    '숄더 프레스: 덤벨': '숄더 프레스: 앉아서, 덤벨', '숄더 프레스: 머신': '숄더 프레스: 앉아서, 핀 머신', '숄더 프레스: 바벨': '숄더 프레스: 앉아서, 바벨', '숄더 프레스: 스미스 머신': '숄더 프레스: 앉아서, 스미스 머신', '오버헤드 프레스: 바벨': '숄더 프레스: 스탠딩, 바벨',
    '사이드 레터럴 레이즈: 머신': '사이드 레터럴 레이즈: 핀 머신', '벤트 오버 레터럴 레이즈: 덤벨': '리어 레터럴 레이즈', '리버스 펙 덱 플라이: 머신': '백 플라이: 핀 머신',
    '인클라인 벤치 프레스: 스미스 머신': '벤치 프레스: 인클라인, 스미스 머신', '체스트 프레스: 머신': '체스트 프레스: 핀 머신', '티바 로우: 머신': '로우: T바, 원판 머신', '스트레이트 암 풀다운: 케이블': '푸시다운: 광배근',
    '트라이셉스 푸시다운: 로프 케이블': '푸시다운: 로프', '트라이셉스 푸시다운: V바 케이블': '푸시다운: V바', '트라이셉스 푸시다운: 케이블': '푸시다운', '바벨 컬: 바벨': '바벨 컬', '바벨 컬: EZ바': '바벨 컬: 이지바', '덤벨 컬: 덤벨': '덤벨 컬', '덤벨 컬: 시티드 덤벨': '덤벨 컬: 앉아서',
    '레그 레이즈: 맨몸': '레그 레이즈', '싯업: 맨몸': '싯업', '스탠딩 카프 레이즈: 머신': '카프 레이즈: 스탠딩, 핀 머신', '시티드 카프 레이즈: 머신': '카프 레이즈: 앉아서, 원판 머신', '케틀벨 스윙: 케틀벨': '스윙: 케틀벨',
    '중량 백 익스텐션: 플레이트': '백 익스텐션: 중량', '슈퍼맨: 맨몸': '슈퍼맨: 횟수', '글루트 브릿지: 맨몸': '브릿지: 횟수', '동키 킥: 맨몸': '킥백: 벤트',
    '실내 자전거: 머신': '사이클', '로잉 머신: 머신': '로잉 머신', '줄넘기: 맨몸': '줄넘기', '천국의 계단: 머신': '스텝밀', '러닝머신: 머신': '런닝', '걷기: 야외': '걷기', '리버스 리스트 컬: 덤벨': '리스트 컬: 덤벨, 리버스 그립'
  };

  window.EXDB = {
    list, byId, RENAME,
    parts: ['목', '승모근', '어깨', '가슴', '등', '삼두', '이두', '전완', '복부', '허리', '엉덩이', '하체', '종아리'],
    extra: ['유산소', '전신', '스트레칭'],
    kinds: { wr: '무게 x 횟수', lr: '단계 x 횟수', r: '횟수', t: '시간', rt: '횟수 x 시간', cd: '시간 + 거리' }
  };
})();
