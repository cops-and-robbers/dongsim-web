import type { Locale } from "./config";

// 로케일별 문구. 기계번역이 아니라 현지에서 실제로 쓰는 마케팅 말투로 작성한다.
// - en: 미국 실사 태그/GPS 게임 앱(GeoHunt, FoxHunt, TagTown) 톤 - 명령형·구어체.
//   "Grab your friends", "set your zone", "the chase is on", "no gear, just your phone".
// - ja: 현지 명칭 ケイドロ(警察/泥棒) + 「リアル鬼ごっこ」「ワイワイ」 등 실제 앱 표현,
//   キャッチコピー 리듬(体言止め·「〜か、〜か。」).

export type Messages = typeof ko;

const ko = {
  home: {
    // 홈 아래 최근 글 칸. 글이 없는 언어는 칸을 그리지 않는다(#343)
    stories: {
      title1: "놀고 만들며",
      title2: "남긴 이야기들",
      sub: "규칙과 꿀팁, 팀이 겪은 일을 글로 모아 뒀어요.",
      more: "이야기 모두 보기",
    },
    meta: {
      title: "경찰과 도둑",
      description:
        "GPS 기반 오프라인 술래잡기 게임. 친구들과 밖에서 직접 뛰며 놀던 그 놀이를 이제 앱과 함께 즐기세요.",
    },
    hero: {
      title1: "경찰과 도둑이",
      title2: "돌아왔어요",
      lead: "스마트폰 하나면 준비 끝이에요.",
      leadExtra: "진행은 앱이 알아서 해요.",
      free: "무료",
      players: "최대 50명까지 함께 놀아요",
      timeLeft: "남은 시간",
    },
    characters: {
      title: "두 팀, 서로 다른 전략",
      sub: "카드를 눌러 팀을 선택해 보세요.",
      selected: "선택됨",
      pick: "팀 선택",
      pickAria: "{name} 팀 선택",
      // 팀을 고르면 뜨는 역할 배너 - 앱 4.0.1 게임 시작 장면 문구(l10n) 그대로
      banner: {
        label: "내 역할",
        police: {
          title: "도둑을 찾아\n모두 체포해요!",
          titleAccent: "체포해요!",
          sentence: "이번 판은 경찰이에요",
          role: "경찰",
        },
        robber: {
          title: "경찰을 피해\n끝까지 도망쳐요!",
          titleAccent: "도망쳐요!",
          sentence: "이번 판은 도둑이에요",
          role: "도둑",
        },
      },
      cop: {
        name: "경찰",
        summary: "공개되는 발자국을 쫓아 도둑을 모두 잡으세요.",
      },
      robber: {
        name: "도둑",
        summary: "잡히지 말고 제한 시간까지 살아남으세요.",
      },
    },
    how: {
      title1: "앱을 열고,",
      title2: "공원으로 나가면 끝",
      sub: "친구한테 코드 보내고, 지도에 구역만 그리면 바로 시작이에요.",
      steps: [
        {
          title: "방 만들기",
          description: "모드를 고르고 방을 만들면 6자리 초대 코드와 QR 코드가 나와요.",
        },
        {
          title: "구역 그리기",
          description: "지도에 원을 그리거나 핀을 찍어 구역을 정해요. 경찰과 도둑에서는 감옥 자리도 골라요.",
        },
        {
          title: "팀 정하기",
          description: "대기실에서 팀을 바꿀 수 있어요. 좀비 모드에서는 게임을 시작할 때 앱이 무작위로 좀비를 뽑아요.",
        },
        {
          title: "이제 뛰면 돼요",
          description:
            "제한 시간 안에 모두 잡으면 쫓는 팀이 이겨요. 한 명이라도 끝까지 버티면 도망치는 팀이 이겨요.",
        },
      ],
    },
    features: {
      title1: "복잡한 건 앱에 맡기고",
      title2: "즐기기만 하세요",
      sub: "앱에서 위치와 구역을 확인하고 팀원과 이야기할 수 있어요.",
      items: [
        {
          title: "세 가지 게임 모드",
          description:
            "경찰과 도둑, 술래잡기, 좀비 중에서 골라요.",
        },
        {
          title: "주기적으로 남는 발자국",
          description:
            "설정한 주기마다 도둑 위치가 발자국으로 찍혀요. 경찰이 따라갈 유일한 단서예요.",
        },
        {
          title: "점점 좁아지는 구역",
          description:
            "방장이 켜면 시간이 갈수록 구역이 좁아져서, 끝으로 갈수록 숨을 곳이 줄어요.",
        },
        {
          title: "팀원에게만 닿는 대화",
          description:
            "경찰과 도둑, 술래잡기 모드에서는 팀 채팅을 쓸 수 있어요. 쫓는 팀은 무전도 쓸 수 있어요.",
        },
      ],
    },
    finalCta: {
      title: "이제 공원에서 만나요",
      lead1: "같이 뛸 사람이 없다고요? 커뮤니티에서 구하면 돼요.",
      lead2: "폰 하나만 들고 나가면 준비 끝이에요.",
      demoCta: "설치 전에 한 판 해보기",
    },
    minigame: {
      badge: "🧀 미니게임",
      title: "치즈 은행이 털렸어요!",
      description: "경찰을 도와, 곳곳에 숨어든 치즈 도둑을 모두 검거해주세요.",
      button: "잡으러 가기",
      wantedName: "치즈 도둑",
      bounty: "현상금 🧀 듬뿍",
    },
    updateNotice: {
      badge: "앱 새 소식",
      tag: "4.3 업데이트",
      title: "이제 모드를 골라서 놀아요",
      highlights: [
        {
          title: "좀비 모드",
          description: "잡히면 좀비가 돼요. 한 명이라도 끝까지 버티면 생존자가 이겨요.",
        },
        {
          title: "술래잡기",
          description: "감옥은 없어요. 잡히면 바로 탈락해요.",
        },
        {
          title: "무전(베타)",
          description: "쫓는 팀만 쓸 수 있어요. 버튼을 누른 채로 말해요.",
        },
      ],
      demoCta: "웹에서 미리 해 보기",
      close: "닫기",
    },
  },
  demo: {
    meta: {
      title: "설치 없이 한 판 해보기",
      description:
        "웹에서 경찰과 도둑을 체험해 보세요. 실제 앱 화면에서 발자국을 따라가 QR 코드로 체포하고, 좀비 모드도 해 볼 수 있어요.",
    },
  },
  game: {
    meta: {
      title: "게임 소개",
      description:
        "경찰과 도둑(경도) 하는 법을 정리하고, 좀비 모드와 무전, 좁아지는 구역, QR 체포 같은 앱 기능을 실제 화면으로 보여 줘요.",
    },
    hero: {
      title1: "경찰과 도둑,",
      title2: "이렇게 플레이해요",
      lead: "어릴 때 하던 경찰과 도둑 그대로 뛰면 되고, 판단은 앱이 도와줘요.",
    },
    rules: {
      heading: "경찰과 도둑, 이렇게 해요",
      sub: "어릴 때 하던 그대로예요. 앱은 옆에서 진행만 봐줘요.",
      appLabel: "앱에서는",
      // 규칙을 더 길게 다룬 글. 글이 없는 언어는 null(#343)
      more: { label: "규칙과 꿀팁 자세히 보기", href: "/blog/honey-tips" } as { label: string; href: string } | null,
      steps: [
        {
          title: "팀부터 나눠요",
          play: "경찰 할 사람, 도둑 할 사람을 정해요. 도둑이 좀 더 많아야 쫓고 쫓기는 맛이 나요.",
          app: "초대 코드를 보내면 친구가 같은 방에 들어오고, 팀은 대기실에서 바꿀 수 있어요.",
        },
        {
          title: "구역을 정해요",
          play: "여기서부터 저기까지, 도망 다닐 수 있는 범위를 정해요. 잡힌 도둑이 들어갈 감옥 자리도 하나 골라요.",
          app: "방장이 지도에 원이나 핀으로 구역을 그리고, 그 밖으로 나가면 화면이 잠겨요.",
        },
        {
          title: "도둑이 먼저 도망가요",
          play: "경찰이 열까지 세는 동안 도둑은 최대한 멀리 흩어져요.",
          app: "정해 둔 시간 동안 경찰을 기다리게 했다가, 사이렌이 울리면 출동해요.",
        },
        {
          title: "쫓고, 잡아요",
          play: "도둑을 찾으면 달려가서 터치해요.",
          app: "터치한 뒤 도둑의 QR까지 찍어야 체포라서, 잡았네 안 잡혔네 다툴 일이 없어요. 도둑 위치는 정해진 시간마다 발자국으로 떠요.",
        },
        {
          title: "잡히면 감옥, 터치하면 탈옥",
          play: "잡힌 도둑은 감옥에서 기다려요. 아직 안 잡힌 동료가 몰래 와서 터치하면 다시 도망갈 수 있어요.",
          app: "동료의 터치를 받고 감옥 밖으로 나가 3초가 지나면 앱이 탈옥으로 처리해요.",
        },
        {
          title: "이기는 법",
          play: "도둑을 다 잡으면 경찰이 이겨요. 시간이 끝날 때까지 한 명이라도 살아남으면 도둑 승리예요.",
          app: "남은 시간과 남은 도둑 수가 화면과 잠금 화면에 계속 떠요.",
        },
      ],
    },
    features: [
      {
        title: "세 가지 모드 중에 골라요",
        description:
          "방을 만들 때 모드를 골라요. 잡히면 어떻게 되는지는 모드마다 달라요.",
        checks: [
          "경찰과 도둑: 감옥에 갇혀도 동료가 구해 줄 수 있어요",
          "술래잡기: 감옥은 없고 잡히면 바로 탈락해요",
          "좀비: 잡히면 좀비가 되어 함께 쫓아요",
        ],
      },
      {
        title: "좀비 모드에서는 시야 밖이 안개로 덮여요",
        description:
          "좀비 모드에서는 같은 편이 늘 보이고, 상대는 내 시야 안에 있을 때만 보여요. 시야 밖은 안개에 가려져요.",
        checks: [
          "게임을 시작할 때 앱이 무작위로 좀비를 뽑아요",
          "감염된 사람이 늘수록 생존자 시야는 넓어지고 좀비 시야는 좁아져요",
          "한 명이라도 끝까지 버티면 생존자가 이겨요",
        ],
      },
      {
        title: "지도에 구역을 그려요",
        description:
          "방장이 지도에 원을 그리거나 핀을 찍어 구역을 정하고, 경찰과 도둑 모드라면 그 안에 감옥 자리도 골라요.",
        checks: [
          "원이나 핀으로 구역 설정",
          "구역 안에 감옥 지정",
          "구역 밖으로 나가면 화면 잠김",
        ],
      },
      {
        title: "구역이 점점 좁아져요",
        description:
          "방장이 구역 축소를 켜면 원형 구역이 게임 중에 네 번에 걸쳐 좁아져서, 끝으로 갈수록 숨을 곳이 줄어요.",
        checks: [
          "켜고 끄는 건 방장 선택",
          "다음 축소까지 남은 시간 표시",
          "구역 밖에 오래 머문 도둑은 자동 체포",
        ],
      },
      {
        title: "일정 주기마다 발자국이 찍혀요",
        description:
          "방장이 정한 주기마다 도둑의 위치가 발자국으로 공개돼요. 공개 전에 자리를 옮기지 않으면 그대로 잡힐 수 있어요.",
        checks: [
          "공개 주기는 0~30분 중에 선택",
          "다음 공개까지 남은 시간 표시",
        ],
      },
      {
        title: "터치하고 QR로 체포해요",
        description:
          "도둑을 터치한 뒤 QR을 찍으면 바로 체포돼요. QR은 30초만 유효해서 미리 캡처해 둘 수 없어요.",
        checks: ["스캔 한 번이면 바로 체포", "도둑은 메뉴에서 내 QR 열기"],
      },
      {
        title: "뛰면서 무전으로 말해요",
        description:
          "방장이 무전을 켜면 쫓는 팀은 팀원끼리 목소리로 이야기할 수 있어요. 버튼을 누르고 있는 동안만 내 목소리가 팀원에게 들려요.",
        checks: [
          "경찰, 술래, 좀비가 각각 자기 팀 안에서만 써요",
          "한 번에 한 명씩 말하기",
          "지금은 베타 기능이에요",
        ],
      },
      {
        title: "우리 팀끼리만 작전을 짜요",
        description:
          "경찰은 경찰끼리, 도둑은 도둑끼리 나눈 대화는 상대 팀에 보이지 않아요.",
        checks: [
          "팀 채팅과 전체 채팅 따로",
          "지도를 길게 눌러 팀에게 핑",
          "실시간 메시지",
        ],
      },
      {
        title: "끝나면 팀마다 MVP가 나와요",
        description:
          "게임이 끝나면 팀마다 MVP를 한 명씩 뽑고, 내가 뛴 거리와 지나온 길도 지도로 남겨 줘요.",
        checks: [
          "경찰은 가장 많이 잡은 사람, 도둑은 가장 덜 잡힌 사람",
          "이동 거리와 경로 지도",
          "결과 이미지 저장과 공유",
        ],
      },
      {
        title: "동네에서 같이 뛸 사람을 찾아요",
        description:
          "같이 할 친구가 부족하면 동네 모집 글을 둘러보세요. 마음에 드는 판에 들어가면 채팅방에서 바로 약속을 잡을 수 있어요.",
        checks: [
          "장소·시간·인원을 한눈에",
          "댓글로 먼저 물어보기",
          "참여하면 바로 채팅방 입장",
        ],
      },
    ],
    faqHeading: "자주 묻는 질문",
    faq: [
      {
        question: "몇 명이서 할 수 있나요?",
        answer:
          "2명부터 최대 50명까지 할 수 있고, 양 팀에 한 명씩은 있어야 시작돼요.",
      },
      {
        question: "어떤 게임 모드가 있나요?",
        answer:
          "경찰과 도둑, 술래잡기, 좀비 세 가지예요. 잡히면 경찰과 도둑에서는 감옥에 갇히고, 술래잡기에서는 탈락해요. 좀비 모드에서는 좀비가 돼요.",
      },
      {
        question: "한 판에 얼마나 걸리나요?",
        answer: "방장이 5분부터 60분까지 정할 수 있는데, 처음이라면 30분을 추천해요.",
      },
      {
        question: "도둑 위치는 경찰한테 어떻게 공개되나요?",
        answer:
          "실시간으로 계속 보이지는 않고, 방장이 정한 주기마다 경찰 지도에 발자국으로 찍혀요. 좀비 모드에서는 같은 편이 늘 보이고, 상대는 내 시야 안에 있을 때만 보여요.",
      },
      {
        question: "경찰은 도둑을 어떻게 잡나요?",
        answer: "도둑을 따라잡아 터치한 뒤, 도둑 화면의 QR을 찍으면 체포돼요.",
      },
      {
        question: "감옥에 갇히면 끝인가요?",
        answer: "아니에요. 동료가 터치해 주면 감옥 밖으로 나가 다시 도망칠 수 있어요. 감옥은 경찰과 도둑 모드에만 있어요.",
      },
      {
        question: "구역이 줄어들기도 하나요?",
        answer:
          "방장이 구역 축소를 켜면 원형 구역이 게임 중에 네 번에 걸쳐 좁아져요. 핀으로 그린 구역에서는 쓸 수 없어요.",
      },
      {
        question: "MVP는 어떻게 정해지나요?",
        answer:
          "쫓는 팀에서는 가장 많이 잡은 사람이, 도망치는 팀에서는 잡힌 횟수가 가장 적은 사람이 MVP가 돼요. 좀비 모드에서는 끝까지 살아남은 사람이나 가장 늦게 감염된 사람이 뽑혀요.",
      },
      {
        question: "같은 팀끼리만 대화할 수 있나요?",
        answer:
          "팀 채팅은 우리 팀만 볼 수 있고, 모두와 이야기할 땐 전체 채팅을 쓰면 돼요. 좀비 모드에는 채팅이 없어요.",
      },
      {
        question: "무전은 어떻게 쓰나요?",
        answer:
          "방장이 방 설정에서 무전을 켜면 쫓는 팀에만 무전 버튼이 보여요. 버튼을 누른 채로 말하면 팀원에게 들려요. 쫓는 팀이 두 명 이상일 때 쓸 수 있고, 한 번에 한 명만 말할 수 있어요.",
      },
      {
        question: "아이폰과 안드로이드가 같이 할 수 있나요?",
        answer: "네, 기종과 상관없이 함께 할 수 있어요.",
      },
      {
        question: "위치 정보는 안전하게 처리되나요?",
        answer:
          "게임이 진행되는 동안에만 위치를 모으고 끝나면 바로 멈춰요. 자세한 내용은 위치정보 이용약관에서 볼 수 있어요.",
        link: { label: "위치정보 이용약관 보기", href: "/location" },
      },
      {
        question: "무료인가요?",
        answer: "네, 무료로 받아서 바로 할 수 있어요.",
      },
    ],
  },
  team: {
    meta: {
      title: "동심지키미 팀 소개",
      description:
        "동심지키미 - 게임으로 사람과 사람을 연결하는 팀. 위치 기반 오프라인 게임 ‘경찰과 도둑’을 기획·개발합니다.",
    },
    hero: {
      eyebrow: "동심지키미",
      title1: "게임으로 사람과 사람을",
      title2: "연결합니다",
      para1:
        "동심지키미는 누구나 함께 웃고 뛰어놀며 새로운 추억을 만들 수 있는 경험을 기획·개발하는 팀입니다. 우리는 게임을 통해 사람과 사람을 연결하는 것을 목표로 합니다.",
      para2:
        "대표 서비스 ‘경찰과 도둑’은 실시간 위치 데이터를 기반으로 서로를 쫓고 피하는 플레이를 통해, 단순한 게임을 넘어 몰입감 있는 오프라인 경험을 제공합니다.",
    },
    company: {
      label: "회사 정보",
      rows: [
        { label: "설립", value: "2026년 4월" },
        { label: "대표", value: "정상희" },
        { label: "팀 규모", value: "8명" },
        { label: "분야", value: "위치 기반 오프라인 게임" },
        { label: "대표 서비스", value: "경찰과 도둑" },
        {
          label: "문의",
          value: "help@copsandrobbers.app",
          href: "mailto:help@copsandrobbers.app",
        },
      ],
    },
    preview: {
      eyebrow: "만드는 사람들",
      heading: "여덟 명이 함께 만들어요",
      origin: "상희의 “경찰과 도둑 같이 만들래?” 한마디에서 시작된 팀이에요.",
      membersButton: "구성원 보기",
    },
    records: {
      historyHeading: "걸어온 길",
      awardsHeading: "수상 및 선정 이력",
    },
    moments: {
      eyebrow: "현장에서",
      heading: "직접 뛰며 만들고 검증합니다",
      sub: "사용자와 함께 여러 차례 QA를 진행하며 경험을 다듬어 왔습니다.",
      captions: [
        { label: "1차 QA", date: "2026.03" },
        { label: "2차 QA", date: "2026.04" },
      ],
    },
  },
  blog: {
    meta: {
      title: "이야기",
      description:
        "경찰과 도둑을 만드는 동심지키미 팀이 남기는 발자국들 - 개발기, 행사 후기, 그리고 뒷이야기.",
    },
    title: "이야기",
    lead: "경찰과 도둑을 만들며 남긴 발자국들.\n개발기, 행사 후기, 그리고 뒷이야기를 기록해요.",
    // 글이 없을 때도 무엇을 다룰지 알려준다 - 빈 화면이면 검색엔진이 soft 404로 본다.
    empty: {
      title: "아직 첫 이야기를 준비하고 있어요",
      description:
        "게임을 더 재밌게 즐기는 방법, 직접 연 행사 후기, 만들면서 겪은 일들을 곧 기록할게요.",
    },
    related: "이런 이야기는 어때요?",
    view: {
      label: "글 목록 보기 방식",
      card: "카드형으로 보기",
      list: "목록형으로 보기",
      count: "글 {count}개",
    },
  },
  online: {
    meta: {
      title: "경찰과 도둑 온라인 게임",
      description: "밖에 나가지 않고 온라인으로 즐기는 경찰과 도둑이에요. 구역이 줄어드는 판과 좀비 모드도 있어요. 최대 8명, 한 판 3분이에요.",
    },
    title: ["경찰과 도둑", "온라인 게임"],
    lead: "밖에 나가지 않고 온라인으로 즐겨 보세요.",
    play: "친구랑 한 판 하기",
    stats: [
      ["인원", "최대 8명"],
      ["한 판", "3분"],
      ["설치", "필요 없어요"],
    ],
    // {t} 는 다시 여는 예정 시각("11월 7일 오후 9:30")
    note: { soon: "아직 만들고 있어요", pauseUntil: "{t}쯤 다시 와 주세요", pause: "점검하고 있어요. 조금 뒤에 다시 와 주세요" },
    features: [
      { title: "팀을 선택하세요", body: "대기실에서 경찰 칸이나 도둑 칸으로 들어가세요." },
      { title: "숨거나 찾으세요", body: "수풀에 들어가면 멀리서는 보이지 않아요. 밖으로 나오면 들켜요." },
      { title: "도둑 위치가 틈틈이 공개돼요", body: "도둑 위치가 경찰 지도에 잠깐 표시돼요." },
      { title: "동료를 구출하세요", body: "잡히면 감옥으로 가요. 같은 편이 문 앞에 잠깐 서 있으면 풀려나요." },
    ],
    // 놀이 방식 셋을 경도 → 구역 축소 → 좀비 모드 순서로 소개한다. 몇 초인지는 적지 않는다(게임 값과 판 균형마다 달라진다). 판 안 이름과 한 줄은 게임 화면 문구(client/i18n.js)와 같다
    modes: {
      title: "익숙해지면 판을 바꿔 보세요",
      items: [
        { id: "classic", name: "경도", line: "숨고, 찾고, 동료를 구해요" },
        { id: "shrink", name: "구역 축소", line: "끝으로 갈수록 숨을 곳이 줄어요" },
        { id: "zombie", name: "좀비 모드", line: "물리면 좀비, 구조차를 타면 탈출" },
      ],
    },
    classic: { title: "3분 동안 숨고 찾아요", lead: "편을 고르면 도둑은 숨고 경찰은 찾아요. 처음이라면 여기서 시작해요." },
    shrink: {
      title: "구역이 점점 줄어들어요",
      lead: "방장이 켜면 한 판 동안 구역이 네 번 줄어들어서, 끝으로 갈수록 경찰과 도둑이 가까워져요.",
      points: [
        { title: "흰 선이 다음 구역이에요", body: "줄어들 자리가 미리 보이고, 줄어들기 직전에 한 번 더 알려 줘요." },
        { title: "밖에 있으면 들켜요", body: "구역 밖에서는 앞이 잘 안 보이고, 밖에 머문 도둑은 곧 경찰에게 위치가 보여요." },
        { title: "경찰도 같은 선 안에서 움직여요", body: "경찰도 구역 밖은 보이지 않아서, 두 편 모두 안으로 모여요." },
      ],
    },
    zombie: {
      title: "물리면 좀비, 구조차를 타면 탈출",
      lead: "시작하면 한 명이 좀비로 뽑혀요. 나머지는 생존자가 되어 좀비를 피하며 구조차를 기다려요.",
      steps: [
        { title: "물리면 좀비 편이 돼요", body: "물린 사람은 잠깐 비틀거리다 좀비로 일어나요. 보이지 않는 좀비가 가까이 오면 화면 가장자리가 두근거려요." },
        { title: "무전을 듣고 구조차로 가요", body: "판이 끝나 갈 무렵 구조차가 서요. 생존자는 무전으로 정류장을 먼저 알고, 차 옆에서 잠깐 버티면 올라타요." },
      ],
      win: "한 명이라도 구조차를 타면 생존자가 이기고, 모두 물리거나 아무도 타지 못하면 좀비가 이겨요.",
      balance: { label: "판 균형", note: "방장이 방 설정에서 골라요", options: ["생존자 쪽", "반반", "좀비 쪽"] },
    },
    again: "친구와 함께 즐겨 보세요",
    app: {
      iconAlt: "경찰과 도둑 앱 아이콘",
      title: "오프라인으로도 즐겨 보세요",
      body: "공원이나 운동장에서 친구들과 직접 뛰어요.",
      link: "어떻게 하는지 보기",
    },
  },
  legal: {
    effectiveDate: "시행일",
    history: "이전 버전",
    historyLead: "이전 버전은 아래에서 볼 수 있어요.",
    period: "{from}부터 {until}까지 적용",
    archivedNotice: "{from}부터 {until}까지 적용된 이전 버전이에요.",
    viewCurrent: "현재 버전 보기",
    archivedTitle: "{title} (이전 버전, {from} 시행)",
    upcomingTitle: "{title} (시행 예정, {from})",
    upcomingBanner: "{from}부터 바뀌는 내용이 있어요.",
    viewUpcoming: "바뀌는 내용 미리 보기",
    upcomingNotice: "{from}부터 적용되는 문서예요. 그 전까지는 현재 버전이 적용돼요.",
    upcomingChanges: "바뀌는 점",
  },
  accountDeletion: {
    metaTitle: "계정 삭제",
    metaDescription:
      "경찰과 도둑 계정을 웹에서 바로 삭제할 수 있어요. 지워지는 정보와 남는 정보도 확인해 보세요.",
    homeLabel: "홈",
    title: "계정 삭제",
    lead: "경찰과 도둑 계정을 지울 수 있어요. 앱을 다시 설치하지 않아도 돼요.",
    web: {
      title: "웹에서 삭제하기",
      body: "가입할 때 쓴 방법으로 로그인해 주세요. 계정을 확인한 다음 바로 삭제해요.",
    },
    flow: {
      signIn: { GOOGLE: "Google로 로그인", APPLE: "Apple로 로그인" },
      signingIn: "로그인하는 중",
      inAppBrowser:
        "지금 브라우저에서는 로그인이 안 될 수 있어요. Safari나 Chrome에서 이 페이지를 열어 주세요.",
      confirm: {
        title: "{nickname} 계정을 삭제할까요?",
        body: "삭제하면 되돌릴 수 없어요.",
        cancel: "취소",
        delete: "삭제하기",
        deleting: "삭제하는 중",
      },
      done: {
        title: "계정을 삭제했어요",
        body: "그동안 함께 뛰어 줘서 고마워요.",
        home: "홈으로 가기",
      },
      errors: {
        session: "로그인이 만료됐어요. 다시 로그인해 주세요.",
        notFound:
          "이 계정으로 가입한 기록이 없어요. 가입할 때 쓴 방법으로 로그인했는지 확인해 주세요.",
        activeGame:
          "참여 중인 게임이 있어서 아직 삭제할 수 없어요. 게임을 끝내거나 나간 뒤 다시 시도해 주세요.",
        browser:
          "로그인 창을 열 수 없어요. 팝업 차단을 풀거나 Safari, Chrome에서 이 페이지를 열어 주세요.",
        otherProvider:
          "이 이메일은 다른 방법으로 가입되어 있어요. 가입할 때 쓴 방법으로 로그인해 주세요.",
        failed: "삭제를 끝내지 못했어요. 잠시 뒤 다시 시도해 주세요. 계속 안 되면 메일로 알려 주세요.",
      },
    },
    app: {
      title: "앱에서 삭제하기",
      body: "앱이 설치되어 있다면 세 번만 누르면 돼요. 단계를 누르면 화면이 바뀌어요.",
      steps: [
        {
          label: "마이페이지",
          title: "마이페이지로 가요",
          body: "앱을 열고 화면 아래 맨 오른쪽 마이페이지를 눌러 주세요.",
        },
        {
          label: "회원 탈퇴",
          title: "맨 아래 회원 탈퇴를 눌러요",
          body: "설정 화면을 끝까지 내리면 기타 항목에 회원 탈퇴가 있어요.",
        },
        {
          label: "delete 입력",
          title: "delete를 입력하고 탈퇴를 눌러요",
          body: "입력칸에 delete를 적고 탈퇴를 누르면 바로 삭제돼요.",
        },
      ],
      note: "참여 중인 게임이 있으면 탈퇴할 수 없어요. 게임을 끝내거나 나간 뒤에 해 주세요.",
      dialog: {
        title: "회원 탈퇴",
        message: "탈퇴하면 모든 데이터가 사라지고\n되돌릴 수 없어요\n\n계속하려면 \"delete\"를 입력하세요",
        confirm: "탈퇴",
      },
    },
    data: {
      title: "지워지는 정보와 남는 정보",
      groups: [
        {
          label: "바로 지워져요",
          body: "소셜 계정 식별자와 이메일, 닉네임 같은 회원 정보, 기기 정보, 로그인 토큰을 지워요.",
        },
        {
          label: "누구인지 알 수 없게 바뀌어요",
          body: "게임 기록은 회원 번호를 지우고 닉네임을 \"알수없음\"으로 바꿔요. 커뮤니티 글, 댓글, 채팅은 그대로 남고 작성자만 익명으로 표시돼요. 지우고 싶은 글은 삭제하기 전에 앱에서 직접 지워 주세요.",
        },
        {
          label: "법령에 따라 보관해요",
          body: "접속에 관한 기록은 3개월, 소비자 불만과 분쟁 처리에 관한 기록은 3년 동안 보관한 뒤 파기해요.",
        },
      ],
      privacyLink: "개인정보 처리방침 보기",
    },
    help: {
      title: "로그인할 수 없다면",
      body: "가입할 때 쓴 로그인 방법과 닉네임을 메일로 보내 주세요. 본인인지 확인한 뒤 삭제해 드려요.",
    },
  },
};

const en: Messages = {
  home: {
    stories: {
      title1: "Stories from the field",
      title2: "and from the team",
      sub: "We share game rules, playing tips, and stories from our team.",
      more: "See all stories",
    },
    meta: {
      title: "Cops and Robbers - Real-Life GPS Tag",
      description:
        "The cops-and-robbers chase you grew up with, now powered by live GPS. Grab your friends, set your zone, and play with up to 50 people, all on your phone.",
    },
    hero: {
      title1: "Cops and Robbers,",
      title2: "back in real life",
      lead: "No gear needed. Just your phone.",
      leadExtra: "The app handles the rest.",
      free: "Free",
      players: "Up to 50 players per game",
      timeLeft: "Time left",
    },
    characters: {
      title: "Two teams, opposite goals",
      sub: "Tap a card to pick your side.",
      selected: "Selected",
      pick: "Pick side",
      pickAria: "Pick the {name}",
      // 팀을 고르면 뜨는 역할 배너 - 앱 4.0.1 게임 시작 장면 문구(l10n) 그대로
      banner: {
        label: "Your role",
        police: {
          title: "Find the Robbers,\narrest them all!",
          titleAccent: "arrest them all!",
          sentence: "You're a Cop this round",
          role: "Cop",
        },
        robber: {
          title: "Dodge the Cops,\nrun until the end!",
          titleAccent: "run until the end!",
          sentence: "You're a Robber this round",
          role: "Robber",
        },
      },
      cop: {
        name: "Cops",
        summary: "Track the footprints and tag every robber.",
      },
      robber: {
        name: "Robbers",
        summary: "Dodge the cops and outlast the clock.",
      },
    },
    how: {
      title1: "Open the app,",
      title2: "head to the park",
      sub: "Send a code, draw your zone on the map, and the chase is on.",
      steps: [
        {
          title: "Create a room",
          description:
            "Pick a mode and create a room. You'll get a 6-digit invite code and a QR code.",
        },
        {
          title: "Draw the zone",
          description: "Draw a circle or drop pins on the map to set the play area. In Cops and Robbers, choose a spot for the jail, too.",
        },
        {
          title: "Pick teams",
          description: "You can switch teams in the waiting room. In Zombie mode, the app randomly picks the first Zombies when the game starts.",
        },
        {
          title: "Now just run",
          description:
            "The chasers win if they catch everyone before time runs out. If even one runner makes it to the end, the runners win.",
        },
      ],
    },
    features: {
      title1: "Let the app do the work,",
      title2: "you just play",
      sub: "Use the app to check locations, see the play area, and talk to your team.",
      items: [
        {
          title: "Three modes to pick from",
          description:
            "Choose from Cops and Robbers, Hide and Seek, and Zombie.",
        },
        {
          title: "Footprints on a timer",
          description:
            "At the interval you set, each robber's location appears as a footprint - the cops' only clue.",
        },
        {
          title: "A zone that keeps shrinking",
          description:
            "When the host turns it on, the zone closes in as time goes by, leaving fewer places to hide.",
        },
        {
          title: "Talk to your team",
          description:
            "Use team chat in Cops and Robbers and Hide and Seek. Chasers can also use the radio.",
        },
      ],
    },
    finalCta: {
      title: "See you at the park",
      lead1: "No one to play with? Recruit them in the community.",
      lead2: "All you need to bring is your phone.",
      demoCta: "Play a round before you install",
    },
    minigame: {
      badge: "🧀 Mini-game",
      title: "The cheese bank got robbed!",
      description: "Help the cops catch every cheese thief hiding around town.",
      button: "Go catch them",
      wantedName: "Cheese Thief",
      bounty: "Reward: 🧀 loads",
    },
    updateNotice: {
      badge: "What's new",
      tag: "4.3 update",
      title: "Now you can pick your mode",
      highlights: [
        {
          title: "Zombie mode",
          description: "Get caught and you become a Zombie. If even one Survivor makes it to the end, the Survivors win.",
        },
        {
          title: "Hide and Seek",
          description: "No jail, no jailbreak. Once you're caught, you're out.",
        },
        {
          title: "Radio (beta)",
          description: "If you're chasing, hold the button and talk to your team.",
        },
      ],
      demoCta: "Try it on the web first",
      close: "Close",
    },
  },
  demo: {
    meta: {
      title: "Play a Round in Your Browser - No Install",
      description:
        "Try Cops and Robbers in your browser. Follow footprints, scan a QR code to make an arrest, or try Zombie mode on actual app screens. No download needed.",
    },
  },
  game: {
    meta: {
      title: "How to Play Cops and Robbers - Rules & Game Guide",
      description:
        "Learn the cops and robbers rules - teams, the zone, jail breaks, and how to win. Then see the app in action: Zombie mode, team radio, a shrinking zone, and QR arrests.",
    },
    hero: {
      title1: "Cops and Robbers,",
      title2: "here's how it plays",
      lead: "Play it just like you did as a kid, and let the app make the close calls.",
    },
    rules: {
      heading: "How to play cops and robbers",
      sub: "The same rules you grew up with. The app just runs the game.",
      appLabel: "In the app",
      more: null,
      steps: [
        {
          title: "Split into teams",
          play: "Pick your cops and your robbers. A few extra robbers keep the chase alive.",
          app: "Send an invite code and friends land in the same room, where anyone can switch teams.",
        },
        {
          title: "Set the zone",
          play: "Agree on the boundaries, and pick one spot to be the jail.",
          app: "The host draws the zone on the map with a circle or pins, and stepping outside locks your screen.",
        },
        {
          title: "Robbers run first",
          play: "While the cops count down, the robbers scatter and hide.",
          app: "The cops wait out the head start, then the siren sounds and they're off.",
        },
        {
          title: "Chase and tag",
          play: "Spot a robber, run them down, and tag them.",
          app: "After the tag, the cop scans the robber's QR to lock in the arrest, so there's no arguing about who got caught. Footprints show where robbers were at each interval.",
        },
        {
          title: "Jail and jailbreak",
          play: "Caught robbers wait in jail. A teammate can sneak in and tag them free.",
          app: "Once a teammate tags you, step out of the jail and the app counts it as an escape after 3 seconds.",
        },
        {
          title: "Win the game",
          play: "Cops win by catching every robber. If even one is still free when time runs out, the robbers take it.",
          app: "Time left and robbers left stay on your screen and your lock screen.",
        },
      ],
    },
    features: [
      {
        title: "Pick from three modes",
        description:
          "Choose a mode when you create a room. Each mode has different rules for what happens when you're caught.",
        checks: [
          "Cops and Robbers: go to jail until a teammate frees you",
          "Hide and Seek: no jail. Get caught and you're out",
          "Zombie: get caught and you join the Zombies",
        ],
      },
      {
        title: "Fog limits what you can see in Zombie mode",
        description:
          "In Zombie mode, you can always see your teammates. Fog hides opponents outside your field of view.",
        checks: [
          "The app picks the first Zombies at random",
          "Survivors see farther as infections spread",
          "If even one Survivor makes it to the end, the Survivors win",
        ],
      },
      {
        title: "Draw your zone on the map",
        description:
          "The host sets the zone by drawing a circle or dropping pins on the map. In Cops and Robbers, you pick a jail spot inside it too.",
        checks: [
          "Set the zone with a circle or pins",
          "Mark a jail inside the zone",
          "The screen locks if you leave the zone",
        ],
      },
      {
        title: "The zone keeps shrinking",
        description:
          "When the host turns on Shrinking area, the circle closes in four times during the game, so there are fewer places to hide as the clock runs down.",
        checks: [
          "The host turns it on or off",
          "Countdown to the next shrink",
          "Robbers who stay outside too long get caught automatically",
        ],
      },
      {
        title: "Footprints drop on a timer",
        description:
          "At the interval the host sets, each robber's location is revealed as a footprint. Keep moving before the next reveal, or you might get caught.",
        checks: [
          "Pick a reveal interval from 0 to 30 minutes",
          "Countdown to the next reveal",
        ],
      },
      {
        title: "Tag, then scan the QR",
        description:
          "Tag a robber and scan their QR to make the arrest on the spot. Each QR only works for 30 seconds, so a screenshot won't cut it.",
        checks: ["One scan and they're caught", "Robbers open My QR from the menu"],
      },
      {
        title: "Talk over the radio as you run",
        description:
          "When the host turns on the radio, chasers can talk to their teammates. Hold the button while you speak.",
        checks: [
          "Cops, Seekers, and Zombies can only talk to their own teammates",
          "One person talks at a time",
          "Still in beta",
        ],
      },
      {
        title: "Plan with your own team",
        description:
          "Cops talk with cops, robbers with robbers, and the other side never sees your messages.",
        checks: [
          "Separate team chat and global chat",
          "Long-press the map to ping your team",
          "Messages update instantly",
        ],
      },
      {
        title: "Each team gets an MVP",
        description:
          "When the game ends, each team names one MVP, and the app maps out how far you ran and where you went.",
        checks: [
          "Cops: most arrests. Robbers: caught the fewest times",
          "Distance and route map",
          "Save and share your result as an image",
        ],
      },
      {
        title: "Find neighbors to run with",
        description:
          "Short on players? Browse recruiting posts from your area, and once you join one, settle the meetup right in its chat room.",
        checks: [
          "Place, time, and headcount at a glance",
          "Ask questions in the comments first",
          "You're in the chat as soon as you join",
        ],
      },
    ],
    faqHeading: "Frequently asked questions",
    faq: [
      {
        question: "How many people can play?",
        answer:
          "Anywhere from 2 to 50 players, as long as each team has at least one.",
      },
      {
        question: "What game modes are there?",
        answer:
          "Three: Cops and Robbers, Hide and Seek, and Zombie. If you're caught in Cops and Robbers, you go to jail. In Hide and Seek, you're out. In Zombie mode, you become a Zombie.",
      },
      {
        question: "How long is one game?",
        answer:
          "The host picks anything from 5 to 60 minutes, and 30 minutes is a good place to start.",
      },
      {
        question: "How is a robber's location shown to the cops?",
        answer:
          "It isn't live. At the interval the host sets, each robber's location drops as a footprint on the cops' map. In Zombie mode, you can always see teammates, but you only see opponents within your field of view.",
      },
      {
        question: "How do cops catch a robber?",
        answer:
          "Catch up and tag the robber, then scan the QR on their screen to make the arrest.",
      },
      {
        question: "Is it over once you're in jail?",
        answer:
          "No. When a teammate tags you, step out of the jail and you're back on the run. Only Cops and Robbers mode has a jail.",
      },
      {
        question: "Does the zone get smaller?",
        answer:
          "If the host turns on Shrinking area, the circle closes in four times during the game. It isn't available for zones drawn with pins.",
      },
      {
        question: "How is the MVP chosen?",
        answer:
          "The chaser with the most catches and the runner caught the fewest times are the MVPs. In Zombie mode, the MVP is someone who survived to the end or was the last to get infected.",
      },
      {
        question: "Can only teammates chat with each other?",
        answer:
          "Team chat is just for your team, and global chat is there when you want to talk to everyone. Zombie mode has no chat.",
      },
      {
        question: "How does the radio work?",
        answer:
          "When the host turns on the radio in the room settings, only chasers see the radio button. Hold it while you talk to your team. You need at least two chasers, and only one person can speak at a time.",
      },
      {
        question: "Can iPhone and Android play together?",
        answer: "Yes, everyone can play together regardless of device.",
      },
      {
        question: "Is my location handled safely?",
        answer:
          "Location is only collected while a game is running, and it stops as soon as the game ends.",
      },
      {
        question: "Is it free?",
        answer: "Yes, it's free to download and play.",
      },
    ],
  },
  team: {
    meta: {
      title: "About Team Dongsim",
      description:
        "Team Dongsim connects people through play, designing and building the location-based offline game Cops and Robbers.",
    },
    hero: {
      eyebrow: "Team Dongsim",
      title1: "Connecting people",
      title2: "through play",
      para1:
        "Team Dongsim creates games that get people outdoors, moving, and making memories together. Our goal is to connect people through play.",
      para2:
        "Our flagship game, Cops and Robbers, turns real-time location into an outdoor game of chase and escape. More than a game, it's an experience that gets people moving together.",
    },
    company: {
      label: "Company",
      rows: [
        { label: "Founded", value: "April 2026" },
        { label: "Lead", value: "Sanghee Jeong" },
        { label: "Team size", value: "8 members" },
        { label: "Industry", value: "Location-based games" },
        { label: "Flagship", value: "Cops and Robbers" },
        {
          label: "Contact",
          value: "help@copsandrobbers.app",
          href: "mailto:help@copsandrobbers.app",
        },
      ],
    },
    preview: {
      eyebrow: "The people",
      heading: "Eight of us, building it together",
      origin:
        "It started with Sanghee's one line: “Want to build Cops and Robbers together?”",
      membersButton: "Meet the team",
    },
    records: {
      historyHeading: "Our journey",
      awardsHeading: "Awards & selections",
    },
    moments: {
      eyebrow: "Tested in the real world",
      heading: "We build and test it ourselves",
      sub: "We've tested the game with real players over and over, improving the experience with every round.",
      captions: [
        { label: "1st QA", date: "2026.03" },
        { label: "2nd QA", date: "2026.04" },
      ],
    },
  },
  blog: {
    meta: {
      title: "Stories",
      description:
        "Dev logs, event recaps, and behind-the-scenes notes from the team building Cops and Robbers.",
    },
    title: "Stories",
    lead: "Footprints we left while building Cops and Robbers.\nDev logs, event recaps, and the stories behind them.",
    empty: {
      title: "Our first story is on the way",
      description:
        "We'll be sharing tips for playing, recaps from the events we run, and notes from building the game. Check back soon.",
    },
    related: "You might also like",
    view: {
      label: "View mode",
      card: "Card view",
      list: "List view",
      count: "{count} stories",
    },
  },
  online: {
    meta: {
      title: "Cops and Robbers Online - Play in your browser",
      description: "Play Cops and Robbers online with friends, no install. Try the shrinking area and Zombie Mode too. Up to 8 players, 3 minutes a round.",
    },
    title: ["Cops and Robbers", "Online"],
    lead: "Play with friends online, right in your browser.",
    play: "Play with friends",
    stats: [
      ["Players", "Up to 8"],
      ["Round", "3 min"],
      ["Install", "Not needed"],
    ],
    note: { soon: "Still in the works", pauseUntil: "Come back around {t} (KST)", pause: "Down for maintenance. Come back in a bit" },
    features: [
      { title: "Pick your side", body: "In the lobby, walk into the cops' zone or the robbers' zone." },
      { title: "Hide or seek", body: "In a bush, you can't be seen from afar. Step out and you're spotted." },
      { title: "Robbers get revealed now and then", body: "Each robber's spot flashes on the cops' map for a moment." },
      { title: "Free your teammates", body: "Get caught and you go to jail. A teammate standing at the door for a moment sets you free." },
    ],
    modes: {
      title: "Got the hang of it? Switch things up",
      items: [
        { id: "classic", name: "Cops and Robbers", line: "Hide, seek, and free your team" },
        { id: "shrink", name: "Shrinking area", line: "Less room to hide as the round goes on" },
        { id: "zombie", name: "Zombie Mode", line: "Get bitten and you turn. Catch the van to escape" },
      ],
    },
    classic: { title: "Three minutes of hide and seek", lead: "Pick a side. Robbers hide and cops seek. Start here if you're new." },
    shrink: {
      title: "The area shrinks over time",
      lead: "Turn it on as host and the zone shrinks four times in a round, pulling cops and robbers closer together.",
      points: [
        { title: "The white line is the next zone", body: "You see where it's heading ahead of time, with one more heads-up just before it moves." },
        { title: "Stay outside and you're found", body: "You can barely see outside the zone, and a robber who stays out soon shows up for the cops." },
        { title: "Cops play inside the same line", body: "Cops can't see outside the zone either, so both sides gather inside." },
      ],
    },
    zombie: {
      title: "Get bitten and you turn. Catch the van to escape",
      lead: "One player is drawn as the zombie at the start. Everyone else is a survivor, dodging zombies until the rescue van comes.",
      steps: [
        { title: "Get bitten and you turn", body: "A bitten survivor staggers for a moment, then rises as a zombie. When a zombie you can't see gets close, the edges of your screen start to pound." },
        { title: "Follow the radio to the van", body: "The rescue van arrives as the round nears its end. Survivors hear where it stops over the radio first, then hold on beside it for a moment to climb aboard." },
      ],
      win: "If even one survivor boards the van, the survivors win. If everyone gets bitten or nobody makes it, the zombies win.",
      balance: { label: "Balance", note: "The host picks one in room settings", options: ["Survivor side", "Even", "Zombie side"] },
    },
    again: "Grab your friends and play",
    app: {
      iconAlt: "Cops and Robbers app icon",
      title: "Play it for real, outside",
      body: "Run around a park or a field with your friends.",
      link: "See how it works",
    },
  },
  legal: {
    effectiveDate: "Effective date",
    history: "Previous versions",
    historyLead: "You can view previous versions below.",
    period: "In effect from {from} to {until}",
    archivedNotice: "This is a previous version, in effect from {from} to {until}.",
    viewCurrent: "View the current version",
    archivedTitle: "{title} (previous version, effective {from})",
    upcomingTitle: "{title} (upcoming, effective {from})",
    upcomingBanner: "Changes to this document take effect on {from}.",
    viewUpcoming: "Preview the changes",
    upcomingNotice: "This version takes effect on {from}. Until then, the current version applies.",
    upcomingChanges: "What's changing",
  },
  accountDeletion: {
    metaTitle: "Delete Your Account",
    metaDescription:
      "Delete your Cops and Robbers account on the web, and see which data is deleted and which is kept.",
    homeLabel: "Home",
    title: "Delete your account",
    lead: "You can delete your Cops and Robbers account here. No need to reinstall the app.",
    web: {
      title: "Delete on the web",
      body: "Sign in the same way you signed up. We'll confirm the account, then delete it right away.",
    },
    flow: {
      signIn: { GOOGLE: "Sign in with Google", APPLE: "Sign in with Apple" },
      signingIn: "Signing in",
      inAppBrowser:
        "Sign-in may not work in this browser. Please open this page in Safari or Chrome.",
      confirm: {
        title: "Delete the account {nickname}?",
        body: "This can't be undone.",
        cancel: "Cancel",
        delete: "Delete",
        deleting: "Deleting",
      },
      done: {
        title: "Your account has been deleted",
        body: "Thanks for playing with us.",
        home: "Back to home",
      },
      errors: {
        session: "Your sign-in has expired. Please sign in again.",
        notFound:
          "We couldn't find an account for this sign-in. Make sure you're using the method you signed up with.",
        activeGame:
          "You're still in a game, so the account can't be deleted yet. Finish or leave the game, then try again.",
        browser:
          "We couldn't open the sign-in window. Allow pop-ups, or open this page in Safari or Chrome.",
        otherProvider:
          "This email is registered with a different sign-in method. Please use the one you signed up with.",
        failed: "We couldn't delete the account. Please try again in a moment. If it keeps failing, email us at",
      },
    },
    app: {
      title: "Delete in the app",
      body: "Still have the app? It only takes three taps. Pick a step to see the screen.",
      steps: [
        {
          label: "My Page",
          title: "Go to My Page",
          body: "Open the app and tap My Page, the last tab at the bottom.",
        },
        {
          label: "Delete account",
          title: "Tap Delete account at the bottom",
          body: "Scroll to the end of Settings. You'll find it under Others.",
        },
        {
          label: "Enter delete",
          title: "Enter delete, then tap Delete",
          body: "Type delete in the box and tap Delete. Your account is deleted right away.",
        },
      ],
      note: "You can't delete your account while you're in a game. Finish or leave the game first.",
      dialog: {
        title: "Delete account",
        message: "Deleting your account will erase all data\nand cannot be undone\n\nTo continue, enter \"delete\"",
        confirm: "Delete",
      },
    },
    data: {
      title: "What's deleted and what's kept",
      groups: [
        {
          label: "Deleted right away",
          body: "Your account details (social login ID, email, nickname), device information, and sign-in tokens.",
        },
        {
          label: "Made anonymous",
          body: "Game records lose your member number and your nickname becomes \"알수없음\" (\"unknown\"). Community posts, comments, and chats stay, but the author is shown as anonymous. If you want a post gone, delete it in the app first.",
        },
        {
          label: "Kept as required by law",
          body: "Access logs are kept for 3 months, and consumer complaint and dispute records for 3 years. They are destroyed after that.",
        },
      ],
      privacyLink: "Read the Privacy Policy",
    },
    help: {
      title: "Can't sign in?",
      body: "Email us the sign-in method you used and your nickname. We'll verify it's you and delete the account.",
    },
  },
};

const ja: Messages = {
  home: {
    stories: {
      title1: "遊んで、つくって、",
      title2: "書きとめたストーリー",
      sub: "ルールや遊び方のコツ、チームの活動を紹介します。",
      more: "ストーリー一覧",
    },
    meta: {
      title: "ケイドロ - GPSリアル鬼ごっこ",
      description:
        "子どもの頃に遊んだケイドロが、リアルタイムGPSで進化。スマホひとつで友達を集めて、最大50人でワイワイ遊ぼう。",
    },
    hero: {
      title1: "ケイドロが、",
      title2: "帰ってきた。",
      lead: "スマホひとつで準備OK。",
      leadExtra: "進行はアプリにおまかせ。",
      free: "無料",
      players: "最大50人で一緒にプレイ",
      timeLeft: "残り時間",
    },
    characters: {
      title: "警察か、泥棒か。",
      sub: "カードをタップしてチームを選ぼう。",
      selected: "選択中",
      pick: "チーム選択",
      pickAria: "{name}チームを選択",
      // 팀을 고르면 뜨는 역할 배너 - 앱 4.0.1 게임 시작 장면 문구(l10n) 그대로
      banner: {
        label: "あなたの役割",
        police: {
          title: "泥棒を見つけて\n全員逮捕しよう!",
          titleAccent: "全員逮捕しよう!",
          sentence: "このラウンドは警察です",
          role: "警察",
        },
        robber: {
          title: "警察をかわして\n最後まで逃げ切ろう!",
          titleAccent: "最後まで逃げ切ろう!",
          sentence: "このラウンドは泥棒です",
          role: "泥棒",
        },
      },
      cop: {
        name: "警察",
        summary: "残された足跡を追って、泥棒を全員捕まえろ。",
      },
      robber: {
        name: "泥棒",
        summary: "捕まらずに、制限時間まで逃げ切れ。",
      },
    },
    how: {
      title1: "アプリを開いて、",
      title2: "公園に出るだけ",
      sub: "友達にコードを送って、地図にエリアを描けばすぐスタート。",
      steps: [
        {
          title: "ルームを作る",
          description:
            "モードを選んでルームを作れば、6桁の招待コードとQRがすぐに発行される。",
        },
        {
          title: "エリアを描く",
          description: "地図に円を描くか、ピンを立ててエリアを決める。警察と泥棒では、牢屋の場所も決める。",
        },
        {
          title: "チームを決める",
          description: "待機室でチームを変更できる。ゾンビモードでは、ゲーム開始時にアプリが最初のゾンビをランダムに選ぶ。",
        },
        {
          title: "あとは走るだけ",
          description:
            "制限時間内に全員捕まえれば追う側の勝ち。一人でも逃げ切れば逃げる側の勝ち。",
        },
      ],
    },
    features: {
      title1: "面倒なことはアプリに任せて、",
      title2: "遊ぶだけ",
      sub: "位置やエリアの確認も、仲間とのやりとりもアプリでできる。",
      items: [
        {
          title: "選べる3つのモード",
          description:
            "警察と泥棒、かくれんぼ、ゾンビから選べる。",
        },
        {
          title: "一定間隔で残る足跡",
          description:
            "設定した間隔で、泥棒の位置が足跡として残る。警察にとって唯一の手がかり。",
        },
        {
          title: "だんだん狭まるエリア",
          description:
            "ホストがオンにすると時間とともにエリアが狭まり、終盤になるほど隠れる場所が減っていく。",
        },
        {
          title: "仲間だけで話せる",
          description:
            "警察と泥棒・かくれんぼではチームチャットが使える。追う側は無線も使える。",
        },
      ],
    },
    finalCta: {
      title: "さあ、公園で会おう",
      lead1: "一緒に走る仲間がいない？コミュニティで集めればOK。",
      lead2: "持ち物はスマホひとつ。それで準備完了。",
      demoCta: "インストール前に1プレイ",
    },
    minigame: {
      badge: "🧀 ミニゲーム",
      title: "チーズ銀行が襲われた！",
      description: "警察に協力して、街に隠れたチーズ泥棒を全員捕まえよう。",
      button: "捕まえに行く",
      wantedName: "チーズ泥棒",
      bounty: "賞金 🧀 たっぷり",
    },
    updateNotice: {
      badge: "アプリの新機能",
      tag: "4.3アップデート",
      title: "モードを選んで遊べるようになりました",
      highlights: [
        {
          title: "ゾンビモード",
          description: "捕まるとゾンビになって一緒に追いかけます。1人でも最後まで生き残れば生存者の勝ちです。",
        },
        {
          title: "かくれんぼ",
          description: "牢屋も脱獄もありません。捕まった人はその時点で脱落です。",
        },
        {
          title: "無線（ベータ版）",
          description: "追う側だけが使えます。ボタンを押しながら仲間と話せます。",
        },
      ],
      demoCta: "まずウェブで体験する",
      close: "閉じる",
    },
  },
  demo: {
    meta: {
      title: "インストール不要で1プレイ体験",
      description:
        "ブラウザでケイドロを体験できます。実際のアプリ画面で、足跡を追ったり、QRコードを読み取って逮捕したりできます。ゾンビモードも試せます。",
    },
  },
  game: {
    meta: {
      title: "ケイドロ（警泥）の遊び方 - ルールとゲーム紹介",
      description:
        "ケイドロのルールをチーム分けから牢屋・脱獄、勝敗まで整理。ゾンビモードや無線、狭まるエリア、QR逮捕など、アプリの機能も実際の画面で紹介します。",
    },
    hero: {
      title1: "ケイドロは、",
      title2: "こうやって遊ぶ",
      lead: "子どものころのケイドロと同じように走るだけです。判定はアプリがサポートします。",
    },
    rules: {
      heading: "ケイドロの遊び方",
      sub: "昔ながらのルールそのままです。進行はアプリがサポートします。",
      appLabel: "アプリでは",
      more: { label: "ルールとコツを詳しく読む", href: "/ja/blog/keidoro-rules" },
      steps: [
        {
          title: "チームに分かれる",
          play: "警察と泥棒、ふたつのチームに分かれます。泥棒を少し多めにすると追いかけっこが盛り上がります。",
          app: "招待コードを送ると、友達が同じルームに入れます。チームは待機室で変えられます。",
        },
        {
          title: "エリアを決める",
          play: "どこまで逃げていいか範囲を決めて、捕まった泥棒が入る牢屋の場所をひとつ選びます。",
          app: "ホストが地図に円を描くか、ピンを立ててエリアを決めます。エリアの外に出ると画面がロックされます。",
        },
        {
          title: "泥棒が先に逃げる",
          play: "警察が10まで数える間に、泥棒はできるだけ遠くへ散らばります。",
          app: "警察は決めた時間だけ待機し、サイレンが鳴ったら出動します。",
        },
        {
          title: "追いかけて、捕まえる",
          play: "泥棒を見つけたら走って追いかけ、タッチします。",
          app: "タッチしたあと、泥棒のQRコードをスキャンすると逮捕になります。「捕まえた」「捕まっていない」でもめることはありません。泥棒の位置は決まった間隔で足跡として表示されます。",
        },
        {
          title: "牢屋と脱獄",
          play: "捕まった泥棒は牢屋で待ちます。まだ捕まっていない仲間がこっそり近づいてタッチすれば、また逃げられます。",
          app: "仲間にタッチしてもらって牢屋の外に出ると、3秒後にアプリが脱獄として処理します。",
        },
        {
          title: "勝負が決まる",
          play: "泥棒を全員捕まえたら警察の勝ち。時間切れまでひとりでも逃げ切れば泥棒の勝ちです。",
          app: "残り時間と残りの泥棒の数は、アプリの画面とロック画面に常に表示されます。",
        },
      ],
    },
    features: [
      {
        title: "3つのモードから選ぶ",
        description:
          "ルームを作るときにモードを選びます。捕まったあとにどうなるかは、モードによって違います。",
        checks: [
          "警察と泥棒：牢屋に入っても、仲間に助けてもらえる",
          "かくれんぼ：牢屋はなく、捕まったら脱落",
          "ゾンビ：捕まるとゾンビになり、生存者を追いかける",
        ],
      },
      {
        title: "ゾンビモードでは視界の外が霧に覆われる",
        description:
          "ゾンビモードでは、仲間の位置はいつでも見えます。相手は視界に入ったときだけ見え、視界の外では霧に隠れます。",
        checks: [
          "最初のゾンビはアプリがランダムに選ぶ",
          "感染が広がるほど生存者の視界は広く、ゾンビの視界は狭くなる",
          "一人でも最後まで生き残れば生存者の勝ち",
        ],
      },
      {
        title: "地図にエリアを描く",
        description:
          "ホストが地図に円を描くか、ピンを立ててエリアを決めます。警察と泥棒では、エリア内に牢屋を置く場所も決めます。",
        checks: [
          "円かピンでエリアを設定",
          "エリア内に牢屋を指定",
          "エリアを出ると画面がロック",
        ],
      },
      {
        title: "エリアがだんだん狭まる",
        description:
          "ホストがエリア縮小をオンにすると、円形のエリアがゲーム中に4回にわたって狭まり、終盤ほど隠れる場所が減っていきます。",
        checks: [
          "オン・オフはホストが選ぶ",
          "次の縮小までの残り時間を表示",
          "エリアの外に長くいる泥棒は自動で逮捕",
        ],
      },
      {
        title: "一定間隔で足跡が残る",
        description:
          "ホストが決めた間隔で、泥棒の位置が足跡として公開されます。公開前に移動しないと、そのまま捕まることもあります。",
        checks: [
          "公開間隔は0〜30分から選択",
          "次の公開までの残り時間を表示",
        ],
      },
      {
        title: "タッチしてQRで逮捕",
        description:
          "泥棒にタッチしてQRコードをスキャンすれば、その場で逮捕です。QRコードは30秒で期限が切れるので、前もって撮ったスクショは使えません。",
        checks: ["スキャン一回ですぐ逮捕", "泥棒はメニューからマイQRを開く"],
      },
      {
        title: "走りながら無線で話す",
        description:
          "ホストが無線をオンにすると、追う側だけが仲間と話せます。ボタンを押している間だけ声が届きます。",
        checks: [
          "警察、鬼、ゾンビはそれぞれ自分のチーム内でのみ使える",
          "話せるのは一度にひとり",
          "現在はベータ版",
        ],
      },
      {
        title: "仲間だけで作戦会議",
        description:
          "警察は警察同士、泥棒は泥棒同士で話した内容は、相手チームには見えません。",
        checks: [
          "チームチャットと全体チャットを分けて表示",
          "地図を長押しして、仲間にピンで知らせる",
          "メッセージをリアルタイムで共有",
        ],
      },
      {
        title: "終わったらチームごとにMVP",
        description:
          "ゲームが終わるとチームごとにMVPをひとり選び、走った距離と通ったルートも地図に残してくれます。",
        checks: [
          "警察はいちばん多く逮捕した人、泥棒は捕まった回数がいちばん少ない人",
          "移動距離とルートの地図",
          "結果を画像で保存・シェア",
        ],
      },
      {
        title: "近所で一緒に走る仲間を探そう",
        description:
          "人数が足りないときは、近くの募集をのぞいてみてください。気になるゲームに参加すると、チャットルームで待ち合わせの場所や時間を決められます。",
        checks: [
          "場所・時間・人数をひと目で確認",
          "コメントで先に質問できる",
          "参加したらすぐチャットルームに入れる",
        ],
      },
    ],
    faqHeading: "よくある質問",
    faq: [
      {
        question: "何人で遊べますか？",
        answer:
          "2人から最大50人まで遊べます。両チームに1人以上いればスタートできます。",
      },
      {
        question: "どんなゲームモードがありますか？",
        answer:
          "警察と泥棒、かくれんぼ、ゾンビの3つです。捕まると、警察と泥棒では牢屋に入り、かくれんぼでは脱落します。ゾンビモードでは、ゾンビになって生存者を追いかけます。",
      },
      {
        question: "1試合どれくらいかかりますか？",
        answer: "ホストが5分から60分の間で決められます。はじめてなら30分がおすすめです。",
      },
      {
        question: "泥棒の位置はどうやって警察に公開されますか？",
        answer:
          "ずっと見えているわけではなく、ホストが設定した間隔で警察の地図に足跡として表示されます。ゾンビモードでは、仲間の位置は常に見えますが、相手の位置は視界に入ったときだけ見えます。",
      },
      {
        question: "警察は泥棒をどうやって捕まえますか？",
        answer:
          "泥棒に追いついてタッチしたあと、泥棒の画面のQRをスキャンすると逮捕できます。",
      },
      {
        question: "牢屋に入ったら終わりですか？",
        answer: "いいえ。仲間にタッチしてもらえば、牢屋の外に出てまた逃げられます。牢屋があるのは警察と泥棒モードだけです。",
      },
      {
        question: "エリアが狭くなることもありますか？",
        answer:
          "ホストがエリア縮小をオンにすると、円形のエリアがゲーム中に4回にわたって狭まります。ピンで決めたエリアでは使えません。",
      },
      {
        question: "MVPはどうやって決まりますか？",
        answer:
          "追う側はいちばん多く捕まえた人、逃げる側は捕まった回数がいちばん少ない人がMVPになります。ゾンビモードでは、最後まで生き残った人か、最後に感染した人が選ばれます。",
      },
      {
        question: "味方同士だけでチャットできますか？",
        answer:
          "チームチャットは自分のチームだけが見られて、みんなと話したいときは全体チャットを使えます。ゾンビモードにはチャットがありません。",
      },
      {
        question: "無線はどう使いますか？",
        answer:
          "ホストがルーム設定で無線をオンにすると、追う側の画面にだけ無線ボタンが出ます。ボタンを押しながら話すと、仲間に声が届きます。追う側が2人以上いるときに使えて、一度に話せるのは1人だけです。",
      },
      {
        question: "iPhoneとAndroidは一緒に遊べますか？",
        answer: "はい、機種に関係なく一緒にプレイできます。",
      },
      {
        question: "位置情報は安全に扱われますか？",
        answer:
          "位置情報はゲーム中だけ取得し、ゲームが終わるとすぐに取得を止めます。詳しくは位置情報利用規約をご覧ください。",
      },
      {
        question: "無料ですか？",
        answer: "はい、無料でダウンロードして遊べます。",
      },
    ],
  },
  team: {
    meta: {
      title: "チーム・トンシムについて",
      description:
        "チーム・トンシムは、遊びで人と人をつなぐチーム。位置情報を使って外で遊ぶゲーム「ケイドロ」を企画・開発しています。",
    },
    hero: {
      eyebrow: "チーム・トンシム",
      title1: "遊びで人と人を",
      title2: "つなぐ",
      para1:
        "チーム・トンシムは、誰もが一緒に笑い、走り回り、新しい思い出をつくれる遊びを生み出すチームです。遊びを通じて人と人をつなぐことを目指しています。",
      para2:
        "主なサービス「ケイドロ」は、リアルタイムの位置情報を使って、実際に外を走りながら追いかけたり逃げたりするゲームです。画面の中だけでは味わえない臨場感を届けます。",
    },
    company: {
      label: "会社情報",
      rows: [
        { label: "設立", value: "2026年4月" },
        { label: "代表", value: "チョン・サンヒ" },
        { label: "チーム規模", value: "8名" },
        { label: "事業分野", value: "位置情報を使って外で遊ぶゲーム" },
        { label: "主なサービス", value: "ケイドロ" },
        {
          label: "お問い合わせ",
          value: "help@copsandrobbers.app",
          href: "mailto:help@copsandrobbers.app",
        },
      ],
    },
    preview: {
      eyebrow: "つくる人たち",
      heading: "8人で一緒につくっています",
      origin:
        "サンヒの「ケイドロ、一緒につくらない？」という一言から始まったチームです。",
      membersButton: "メンバーを見る",
    },
    records: {
      historyHeading: "これまでの歩み",
      awardsHeading: "受賞・採択歴",
    },
    moments: {
      eyebrow: "実際のフィールドで",
      heading: "自分たちで走って、つくって、確かめる",
      sub: "ユーザーと何度もテストプレイを重ね、遊びやすさを磨いてきました。",
      captions: [
        { label: "第1回テストプレイ", date: "2026.03" },
        { label: "第2回テストプレイ", date: "2026.04" },
      ],
    },
  },
  blog: {
    meta: {
      title: "ストーリー",
      description:
        "ケイドロを作るチーム・トンシムが綴る開発の裏側、イベントレポート、遊び方のヒント。",
    },
    title: "ストーリー",
    lead: "ケイドロを作りながら残してきた足跡。\n開発の裏側やイベントのレポートを綴っていきます。",
    empty: {
      title: "最初のストーリーを準備しています",
      description:
        "ケイドロをもっと楽しむコツ、開催したイベントのレポート、開発の裏側などをお届けする予定です。",
    },
    related: "こちらもどうぞ",
    view: {
      label: "表示方法",
      card: "カード表示",
      list: "リスト表示",
      count: "記事 {count}本",
    },
  },
  online: {
    meta: {
      title: "ケイドロ オンライン - ブラウザですぐ遊べる",
      description: "外に出なくても、友達とオンラインでケイドロ。インストールも不要。エリア縮小やゾンビモードも。最大8人、1ゲーム3分。",
    },
    title: ["ケイドロ", "オンライン"],
    lead: "外に出なくても、オンラインで遊べます。",
    play: "友達と遊ぶ",
    stats: [
      ["人数", "最大8人"],
      ["1ゲーム", "3分"],
      ["インストール", "不要"],
    ],
    note: { soon: "まだ準備中です", pauseUntil: "{t}ごろにもう一度開いてください", pause: "メンテナンス中です。しばらくしてからもう一度開いてください" },
    features: [
      { title: "チームを選ぼう", body: "ロビーで警察エリアか泥棒エリアに入ります。" },
      { title: "隠れる？ 探す？", body: "茂みに入ると遠くからは見えません。外に出るとばれます。" },
      { title: "泥棒の位置がときどき公開", body: "泥棒の位置が警察の地図に少しの間表示されます。" },
      { title: "仲間を助けよう", body: "捕まると牢屋へ。仲間が扉の前に少しの間立っていると出られます。" },
    ],
    modes: {
      title: "慣れてきたら、遊び方を変えてみよう",
      items: [
        { id: "classic", name: "ケイドロ", line: "隠れて、探して、仲間を助ける" },
        { id: "shrink", name: "エリア縮小", line: "終盤になるほど隠れる場所が減っていく" },
        { id: "zombie", name: "ゾンビモード", line: "かまれたらゾンビ、救助車に乗れば脱出" },
      ],
    },
    classic: { title: "3分間、隠れて探す", lead: "チームを選んだら、泥棒は隠れて警察は探します。はじめてならここから。" },
    shrink: {
      title: "エリアが少しずつ狭まります",
      lead: "ホストがオンにすると、ゲーム中にエリアが4回狭くなり、終盤になるほど警察と泥棒の距離が縮まります。",
      points: [
        { title: "白い線が次のエリア", body: "次のエリアがあらかじめ表示され、狭くなる直前にもう一度お知らせします。" },
        { title: "外にいると見つかる", body: "エリアの外では周りがよく見えません。外に居続けると、泥棒の位置はすぐ警察に知られてしまいます。" },
        { title: "警察も同じ線の中で動く", body: "警察もエリアの外は見えないので、両チームとも中に集まります。" },
      ],
    },
    zombie: {
      title: "かまれたらゾンビ、救助車に乗れば脱出",
      lead: "始まるとひとりがゾンビに選ばれます。残りは生存者になって、ゾンビから逃げながら救助車を待ちます。",
      steps: [
        { title: "かまれるとゾンビになります", body: "かまれた人は少しふらついたあと、ゾンビになって起き上がります。見えないゾンビが近づくと、画面のふちがドキドキと脈打ちます。" },
        { title: "無線を聞いて救助車へ", body: "終わりが近づくと救助車が着きます。生存者には無線で停まる場所が先に知らされます。車のそばで少しの間持ちこたえると乗り込めます。" },
      ],
      win: "生存者がひとりでも救助車に乗れば生存者の勝ち。全員かまれるか、だれも乗れなければゾンビの勝ちです。",
      balance: { label: "バランス", note: "ホストが部屋の設定で選びます", options: ["生存者寄り", "五分五分", "ゾンビ寄り"] },
    },
    again: "友達と遊んでみよう",
    app: {
      iconAlt: "ケイドロアプリのアイコン",
      title: "外でも遊んでみよう",
      body: "公園やグラウンドで、友達と走り回って遊べます。",
      link: "遊び方を見る",
    },
  },
  legal: {
    effectiveDate: "施行日",
    history: "過去のバージョン",
    historyLead: "過去のバージョンは以下からご確認いただけます。",
    period: "{from}から{until}まで適用",
    archivedNotice: "{from}から{until}まで適用されていた過去のバージョンです。",
    viewCurrent: "現在のバージョンを見る",
    archivedTitle: "{title}（過去のバージョン、{from}施行）",
    upcomingTitle: "{title}（施行予定、{from}）",
    upcomingBanner: "{from}から内容が変わります。",
    viewUpcoming: "変更内容を確認する",
    upcomingNotice: "{from}から適用される文書です。それまでは現在のバージョンが適用されます。",
    upcomingChanges: "変更点",
  },
  accountDeletion: {
    metaTitle: "アカウントの削除",
    metaDescription:
      "ケイドロのアカウントをWebから削除できます。削除される情報と残る情報もご確認いただけます。",
    homeLabel: "ホーム",
    title: "アカウントの削除",
    lead: "ケイドロのアカウントを削除できます。アプリを入れ直す必要はありません。",
    web: {
      title: "Webで削除する",
      body: "登録時と同じ方法でログインしてください。アカウントを確認したうえで、すぐに削除します。",
    },
    flow: {
      signIn: { GOOGLE: "Googleでログイン", APPLE: "Appleでログイン" },
      signingIn: "ログイン中",
      inAppBrowser:
        "このブラウザではログインできない場合があります。SafariまたはChromeでこのページを開いてください。",
      confirm: {
        title: "{nickname} のアカウントを削除しますか？",
        body: "削除すると元に戻せません。",
        cancel: "キャンセル",
        delete: "削除する",
        deleting: "削除中",
      },
      done: {
        title: "アカウントを削除しました",
        body: "これまで一緒に走ってくれて、ありがとうございました。",
        home: "ホームへ",
      },
      errors: {
        session: "ログインの有効期限が切れました。もう一度ログインしてください。",
        notFound:
          "このアカウントの登録が見つかりません。登録時と同じ方法でログインしているかご確認ください。",
        activeGame:
          "参加中のゲームがあるため、まだ削除できません。ゲームを終了するか退出してから、もう一度お試しください。",
        browser:
          "ログイン画面を開けませんでした。ポップアップを許可するか、SafariまたはChromeでこのページを開いてください。",
        otherProvider:
          "このメールアドレスは別の方法で登録されています。登録時の方法でログインしてください。",
        failed: "削除を完了できませんでした。少し時間をおいてお試しください。解決しない場合はメールでご連絡ください。",
      },
    },
    app: {
      title: "アプリで削除する",
      body: "アプリが入っていれば、3回タップするだけです。ステップを押すと画面が切り替わります。",
      steps: [
        {
          label: "マイページ",
          title: "マイページを開く",
          body: "アプリを開き、画面下のいちばん右にあるマイページをタップしてください。",
        },
        {
          label: "退会",
          title: "いちばん下の退会をタップ",
          body: "設定画面を最後までスクロールすると、その他の項目に退会があります。",
        },
        {
          label: "deleteを入力",
          title: "deleteと入力して退会をタップ",
          body: "入力欄にdeleteと入力して退会をタップすると、すぐに削除されます。",
        },
      ],
      note: "参加中のゲームがあると退会できません。ゲームを終了するか退出してから行ってください。",
      dialog: {
        title: "退会",
        message: "退会するとすべてのデータが削除され\n元に戻すことはできません\n\n続けるには「delete」と入力してください",
        confirm: "退会",
      },
    },
    data: {
      title: "削除される情報と残る情報",
      groups: [
        {
          label: "すぐに削除されます",
          body: "ソーシャルアカウントの識別子、メールアドレス、ニックネームなどの会員情報、端末情報、ログイントークンを削除します。",
        },
        {
          label: "匿名化されます",
          body: "ゲーム記録は会員番号を削除し、ニックネームを「알수없음」（「不明」の意）に変更します。コミュニティの投稿、コメント、チャットは残り、投稿者は匿名で表示されます。消したい投稿は、アカウントを削除する前にアプリで消してください。",
        },
        {
          label: "法令に基づき保管します",
          body: "アクセス記録は3か月、消費者の苦情や紛争処理に関する記録は3年間保管し、その後破棄します。",
        },
      ],
      privacyLink: "プライバシーポリシーを見る",
    },
    help: {
      title: "ログインできない場合",
      body: "登録時のログイン方法とニックネームをメールでお送りください。ご本人であることを確認のうえ、削除します。",
    },
  },
};

const MESSAGES: Record<Locale, Messages> = { ko, en, ja };

export function getMessages(locale: Locale): Messages {
  return MESSAGES[locale];
}
