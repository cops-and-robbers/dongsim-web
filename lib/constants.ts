export const SITE_URL = "https://copsandrobbers.app";

export const APP_LINKS = {
  googlePlay:
    "https://play.google.com/store/apps/details?id=com.elipair.copsandrobbers",
  // 국가 코드 없는 정식 링크 - 애플이 사용자의 실제 지역 스토어로 자동 연결한다.
  appStore: "https://apps.apple.com/app/id6756843948",
};

/**
 * App Store 캠페인 링크의 공급자 토큰(pt). 팀 계정 번호라 비밀이 아니다 - 캠페인 링크마다
 * 그대로 드러난다. App Store Connect > 앱 > 분석 > 캠페인 > 캠페인 링크 생성에서 확인 (#144).
 */
export const APP_STORE_PROVIDER_TOKEN = "128766908";

export const BRAND = {
  fullName: "동심지키미",
  tagline: "추억의 게임에서 가치를 찾습니다",
  email: "help@copsandrobbers.app",
  game: "경찰과 도둑",
  instagram: "https://www.instagram.com/dongsim_protector",
  github: "https://github.com/cops-and-robbers",
  youtube: "https://www.youtube.com/channel/UCUmCD4Lg4jc95ShNBPxSdDA",
  tiktok: "https://www.tiktok.com/@cops._.robbers",
};

export const NAV_ITEMS = [
  { href: "/game", label: "게임 소개" },
  { href: "/blog", label: "이야기" },
  { href: "/team", label: "팀 소개" },
] as const;

export type TeamMember = {
  name: string;
  role: "Frontend" | "Backend" | "Design" | "Marketing" | "Video";
  bio: string;
  photo: string;
  /** 사진을 좁게 자를 때 얼굴이 남는 자리(object-position). 없으면 가운데 */
  photoFocus?: string;
  github?: string;
  instagram?: string;
  /** 개인 블로그 주소 */
  blog?: string;
  /** 작업물을 모아 둔 사이트 주소 */
  archive?: string;
};

export const FOUNDER: TeamMember = {
  name: "정상희",
  role: "Backend",
  bio: "프로필 준비 중이에요.",
  photo: "/team/jeong.jpeg",
  photoFocus: "62% 38%",
  github: "https://github.com/SANGHEEJEONG",
};

export const TEAM_MEMBERS: TeamMember[] = [
  {
    name: "홍의민",
    role: "Frontend",
    bio: "프로필 준비 중이에요.",
    photo: "/team/hong.jpeg",
    photoFocus: "50% 35%",
    github: "https://github.com/EM-H20",
  },
  {
    name: "박찬빈",
    role: "Frontend",
    bio: "프로필 준비 중이에요.",
    photo: "/team/park.jpeg",
    photoFocus: "90% 40%",
    github: "https://github.com/INSANE-P",
    blog: "https://chanbin.dev",
  },
  {
    name: "이창희",
    role: "Backend",
    bio: "프로필 준비 중이에요.",
    photo: "/team/lee.jpeg",
    photoFocus: "50% 58%",
    github: "https://github.com/chxghee",
  },
  {
    name: "황혜림",
    role: "Backend",
    bio: "프로필 준비 중이에요.",
    photo: "/team/hwang.jpg",
    photoFocus: "55% 52%",
    github: "https://github.com/HyerimH",
  },
  {
    name: "윤지희",
    role: "Design",
    bio: "프로필 준비 중이에요.",
    photo: "/team/yoon.jpeg",
    photoFocus: "45% 42%",
    github: "https://github.com/jihee127",
  },
  {
    name: "김다임",
    role: "Design",
    bio: "프로필 준비 중이에요.",
    photo: "/team/kim.jpeg",
    photoFocus: "42% 70%",
    github: "https://github.com/muchaim811",
  },
  {
    name: "최유정",
    role: "Marketing",
    bio: "프로필 준비 중이에요.",
    photo: "/team/choi.jpeg",
    photoFocus: "50% 62%",
  },
  {
    name: "노진주",
    role: "Video",
    bio: "프로필 준비 중이에요.",
    photo: "/team/noh.jpg",
    instagram: "https://www.instagram.com/p_ear1/",
    archive: "https://sites.google.com/view/jinjucreativestudio",
  },
];

export type GameMockup =
  | "mode"
  | "zombie"
  | "zone"
  | "shrink"
  | "location"
  | "qr"
  | "radio"
  | "chat"
  | "result"
  | "mvp"
  | "communityList"
  | "communityChat";

// 게임 기능 블록의 목업 순서(언어 무관). 카피는 messages.ts의 game.features와 같은 순서로 대응.
// 앱 4.3.8 기준: 모드 고르기와 좀비 모드의 시야, 쫓는 팀 무전이 더해졌다.
export const GAME_FEATURE_MOCKUPS: GameMockup[] = [
  "mode",
  "zombie",
  "zone",
  "shrink",
  "location",
  "qr",
  "radio",
  "chat",
  "mvp",
  "communityList",
];
