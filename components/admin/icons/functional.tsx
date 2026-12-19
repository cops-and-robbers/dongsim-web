import type { SVGProps } from "react";

// 어드민 기능 아이콘. 전부 같은 선 스타일(1.8 stroke, round). currentColor 상속.
// 브랜드 마크(소셜·기기)는 색이 의미라 별도 파일(brand.tsx)에 둔다.

type IconProps = { className?: string };

function Line(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    />
  );
}

export function OverviewIcon({ className }: IconProps) {
  // Lucide 'activity'. 실시간 운영 현황(진행중 게임 등)을 살아있게 표현. 원본 path 그대로.
  return (
    <Line className={className}>
      <path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2" />
    </Line>
  );
}

export function UsersIcon({ className }: IconProps) {
  return (
    <Line className={className}>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 19.5a5.5 5.5 0 0111 0" />
      <path d="M15.5 5.2a3 3 0 010 5.6M21 19.5a5.5 5.5 0 00-3.8-5.2" />
    </Line>
  );
}

export function GamesIcon({ className }: IconProps) {
  // Lucide 'gamepad-2'. 원본 path 그대로.
  return (
    <Line className={className}>
      <line x1="6" x2="10" y1="11" y2="11" />
      <line x1="8" x2="8" y1="9" y2="13" />
      <line x1="15" x2="15.01" y1="12" y2="12" />
      <line x1="18" x2="18.01" y1="10" y2="10" />
      <path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z" />
    </Line>
  );
}

export function WebgameIcon({ className }: IconProps) {
  // Lucide 'globe'. 브라우저로 하는 온라인 게임. 앱 게임 기록(gamepad)과 헷갈리지 않게 따로 둔다. 원본 path 그대로.
  return (
    <Line className={className}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
      <path d="M2 12h20" />
    </Line>
  );
}

export function LayoutGridIcon({ className }: IconProps) {
  // Lucide 'layout-grid'. 폰 하단 탭의 "전체". 원본 path 그대로.
  return (
    <Line className={className}>
      <rect width="7" height="7" x="3" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="14" rx="1" />
      <rect width="7" height="7" x="3" y="14" rx="1" />
    </Line>
  );
}

export function RefreshIcon({ className }: IconProps) {
  // Lucide 'rotate-cw'. 지금 다시 불러오기. 원본 path 그대로.
  return (
    <Line className={className}>
      <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
    </Line>
  );
}

export function AlertIcon({ className }: IconProps) {
  // Lucide 'triangle-alert'. 살펴볼 것이 있다는 표시. 원본 path 그대로.
  return (
    <Line className={className}>
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </Line>
  );
}

export function SearchIcon({ className }: IconProps) {
  return (
    <Line className={className}>
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4-4" />
    </Line>
  );
}

export function ChevronLeftIcon({ className }: IconProps) {
  return (
    <Line className={className}>
      <path d="M15 5l-7 7 7 7" />
    </Line>
  );
}

export function ChevronRightIcon({ className }: IconProps) {
  return (
    <Line className={className}>
      <path d="M9 5l7 7-7 7" />
    </Line>
  );
}

export function ArrowRightIcon({ className }: IconProps) {
  return (
    <Line className={className}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Line>
  );
}

export function ChevronDownIcon({ className }: IconProps) {
  return (
    <Line className={className}>
      <path d="M5 9l7 7 7-7" />
    </Line>
  );
}

export function CheckIcon({ className }: IconProps) {
  return (
    <Line className={className}>
      <path d="M5 12.5l4.5 4.5L19 7" />
    </Line>
  );
}

export function ClipboardCheckIcon({ className }: IconProps) {
  return (
    <Line className={className}>
      <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <path d="m9 14 2 2 4-4" />
    </Line>
  );
}

export function MailIcon({ className }: IconProps) {
  return (
    <Line className={className}>
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </Line>
  );
}

export function StarIcon({ className }: IconProps) {
  return (
    <Line className={className}>
      <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />
    </Line>
  );
}

export function StoreIcon({ className }: IconProps) {
  return (
    <Line className={className}>
      <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" />
      <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
      <path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4" />
      <path d="M2 7h20" />
      <path d="M22 7v3a2 2 0 0 1-2 2 2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 6 12H4a2 2 0 0 1-2-2V7" />
    </Line>
  );
}

export function InfoIcon({ className }: IconProps) {
  return (
    <Line className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5" />
      <path d="M12 7.5h.01" />
    </Line>
  );
}

export function NoticeIcon({ className }: IconProps) {
  // 바탕화면 icon_notice.svg 기반. 색은 빼고 currentColor로, 원본 3색은 명암(불투명도)으로
  // 매핑해 레이어 구분을 살린다(듀오톤). 라이트·다크 모두 대응.
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path opacity="0.32" d="M15.1054 24.0004H18.5507C19.0386 24.0004 19.4319 23.5761 19.4319 23.0499L20.5098 13.263C20.5098 12.7368 20.1164 12.3125 19.6286 12.3125H16.1833C15.6954 12.3125 15.3021 12.7368 15.3021 13.263L14.2242 23.0499C14.2242 23.5761 14.6175 24.0004 15.1054 24.0004Z" />
      <path opacity="0.32" d="M19.4957 6.8125H23.3041C23.6884 6.8125 24 7.14857 24 7.56314V13.3439C24 13.7584 23.6884 14.0945 23.3041 14.0945H19.4957C19.1114 14.0945 18.7999 13.7584 18.7999 13.3439V7.56314C18.7999 7.14857 19.1114 6.8125 19.4957 6.8125Z" />
      <path d="M2.587 12.5613C1.15834 12.5613 0.000175476 11.312 0.000175476 9.77088C0.000175476 8.22978 1.15834 6.98047 2.587 6.98047C4.01567 6.98047 5.17383 8.22978 5.17383 9.77088C5.17383 11.312 4.01567 12.5613 2.587 12.5613Z" />
      <path opacity="0.32" d="M15.7402 6.11683V6.6023V14.1127V14.8348L5.15845 18.1801V14.1127V6.6023V2.53906L15.7402 6.11683Z" />
      <path opacity="0.68" d="M2.30356 3.04335C2.30356 1.36255 3.56585 0 5.12297 0C6.68009 0 7.94238 1.36255 7.94238 3.04335V17.2443C7.94238 18.9251 6.68009 20.2876 5.12297 20.2876C3.56585 20.2876 2.30356 18.9251 2.30356 17.2443V3.04335Z" />
      <path opacity="0.68" d="M15.4792 4.8125H20.165C20.706 4.8125 21.1445 5.28556 21.1445 5.8691V15.044C21.1445 15.6276 20.706 16.1006 20.165 16.1006H15.4792C14.9383 16.1006 14.4997 15.6276 14.4997 15.044V5.8691C14.4997 5.28556 14.9383 4.8125 15.4792 4.8125Z" />
    </svg>
  );
}

export function ReportIcon({ className }: IconProps) {
  // Lucide 'siren'. 경찰과 도둑 테마에 맞는 신고 = 사이렌. 원본 path 그대로.
  return (
    <Line className={className}>
      <path d="M7 18v-6a5 5 0 1 1 10 0v6" />
      <path d="M5 21a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2z" />
      <path d="M21 12h1" />
      <path d="M18.5 4.5 18 5" />
      <path d="M2 12h1" />
      <path d="M12 2v1" />
      <path d="m4.929 4.929.707.707" />
      <path d="M12 12v6" />
    </Line>
  );
}

export function BugIcon({ className }: IconProps) {
  // Lucide 'bug'. 원본 path 그대로.
  return (
    <Line className={className}>
      <path d="M12 20v-9" />
      <path d="M14 7a4 4 0 0 1 4 4v3a6 6 0 0 1-12 0v-3a4 4 0 0 1 4-4z" />
      <path d="M14.12 3.88 16 2" />
      <path d="M21 21a4 4 0 0 0-3.81-4" />
      <path d="M21 5a4 4 0 0 1-3.55 3.97" />
      <path d="M22 13h-4" />
      <path d="M3 21a4 4 0 0 1 3.81-4" />
      <path d="M3 5a4 4 0 0 0 3.55 3.97" />
      <path d="M6 13H2" />
      <path d="m8 2 1.88 1.88" />
      <path d="M9 7.13V6a3 3 0 1 1 6 0v1.13" />
    </Line>
  );
}

export function TermsIcon({ className }: IconProps) {
  // 문서 + 체크. 다른 기능 아이콘과 같은 듀오톤(불투명도) 방식.
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path opacity="0.32" d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" />
      <path d="M15 2v5h5l-5-5Z" />
      <path d="M8.6 14.6a1 1 0 0 1 1.4-1.4l1.3 1.3 3.1-3.1a1 1 0 1 1 1.4 1.4l-3.8 3.8a1 1 0 0 1-1.4 0l-2-2Z" />
    </svg>
  );
}

export function BlogIcon({ className }: IconProps) {
  // 문서 + 펜. 다른 기능 아이콘과 같은 듀오톤(불투명도) 방식.
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path opacity="0.32" d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" />
      <path d="M15 2v5h5l-5-5Z" />
      <path d="M8.2 16.9l.5-2 4.5-4.5a1.2 1.2 0 0 1 1.7 0l.3.3a1.2 1.2 0 0 1 0 1.7l-4.5 4.5-2 .5a.4.4 0 0 1-.5-.5Z" />
    </svg>
  );
}

export function MetricsIcon({ className }: IconProps) {
  // Lucide 'trending-up'. 지표 화면(#145) - 날짜별 추이를 본다는 뜻. 원본 path 그대로.
  return (
    <Line className={className}>
      <path d="M16 7h6v6" />
      <path d="m22 7-8.5 8.5-5-5L2 17" />
    </Line>
  );
}

export function SlidersIcon({ className }: IconProps) {
  // Lucide 'sliders-horizontal'. 앱 설정. 원본 path 그대로.
  return (
    <Line className={className}>
      <path d="M10 5H3" />
      <path d="M12 19H3" />
      <path d="M14 3v4" />
      <path d="M16 17v4" />
      <path d="M21 12h-9" />
      <path d="M21 19h-5" />
      <path d="M21 5h-7" />
      <path d="M8 10v4" />
      <path d="M8 12H3" />
    </Line>
  );
}

export function HistoryIcon({ className }: IconProps) {
  // Lucide 'history'. 최근 본 게임, 유저, 메뉴 "변경 기록"(#313). 원본 path 그대로.
  return (
    <Line className={className}>
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M12 7v5l4 2" />
    </Line>
  );
}

export function CalendarIcon({ className }: IconProps) {
  // Lucide 'calendar'. 지표 화면(#145) 기간 직접 고르기, 메뉴 "일정"(#302). 원본 path 그대로.
  return (
    <Line className={className}>
      <path d="M8 2v4" />
      <path d="M16 2v4" />
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M3 10h18" />
    </Line>
  );
}

export function SunIcon({ className }: IconProps) {
  return (
    <Line className={className}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </Line>
  );
}

export function MoonIcon({ className }: IconProps) {
  return (
    <Line className={className}>
      <path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" />
    </Line>
  );
}

// 지표 챗봇 패널(#163). 모두 Lucide 원본 path 그대로.

export function XIcon({ className }: IconProps) {
  // Lucide 'x'. 패널 닫기
  return (
    <Line className={className}>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </Line>
  );
}

export function ArrowUpIcon({ className }: IconProps) {
  // Lucide 'arrow-up'. 질문 보내기
  return (
    <Line className={className}>
      <path d="m5 12 7-7 7 7" />
      <path d="M12 19V5" />
    </Line>
  );
}

export function SquarePenIcon({ className }: IconProps) {
  // Lucide 'square-pen'. 새로 묻기(대화 비우기)
  return (
    <Line className={className}>
      <path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z" />
    </Line>
  );
}

export function PackageIcon({ className }: IconProps) {
  // Lucide 'package'. 치즈를 보관함에 넣기
  return (
    <Line className={className}>
      <path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z" />
      <path d="M12 22V12" />
      <path d="m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7" />
      <path d="m7.5 4.27 9 5.15" />
    </Line>
  );
}

export function ThumbsUpIcon({ className }: IconProps) {
  // Lucide 'thumbs-up'. 답 평가
  return (
    <Line className={className}>
      <path d="M7 10v12" />
      <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
    </Line>
  );
}

export function ThumbsDownIcon({ className }: IconProps) {
  // Lucide 'thumbs-down'. 답 평가
  return (
    <Line className={className}>
      <path d="M17 14V2" />
      <path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z" />
    </Line>
  );
}

// 게임 상세 현장 운영 카드(방 참가 QR). 모두 Lucide 원본 path 그대로.

export function QrCodeIcon({ className }: IconProps) {
  // Lucide 'qr-code'. 참가 QR 보기
  return (
    <Line className={className}>
      <rect width="5" height="5" x="3" y="3" rx="1" />
      <rect width="5" height="5" x="16" y="3" rx="1" />
      <rect width="5" height="5" x="3" y="16" rx="1" />
      <path d="M21 16h-3a2 2 0 0 0-2 2v3" />
      <path d="M21 21v.01" />
      <path d="M12 7v3a2 2 0 0 1-2 2H7" />
      <path d="M3 12h.01" />
      <path d="M12 3h.01" />
      <path d="M12 16v.01" />
      <path d="M16 12h1" />
      <path d="M21 12v.01" />
      <path d="M12 21v-1" />
    </Line>
  );
}

export function MaximizeIcon({ className }: IconProps) {
  // Lucide 'maximize'. 화면 가득 띄우기
  return (
    <Line className={className}>
      <path d="M8 3H5a2 2 0 0 0-2 2v3" />
      <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
      <path d="M3 16v3a2 2 0 0 0 2 2h3" />
      <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
    </Line>
  );
}

export function DownloadIcon({ className }: IconProps) {
  // Lucide 'download'. PNG 저장
  return (
    <Line className={className}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <path d="m7 10 5 5 5-5" />
      <path d="M12 15V3" />
    </Line>
  );
}

export function CopyIcon({ className }: IconProps) {
  // Lucide 'copy'. 주소 복사
  return (
    <Line className={className}>
      <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </Line>
  );
}

export function TicketIcon({ className }: IconProps) {
  // Lucide 'ticket'. 어드민 "행사"(부스, 팝업, 행사 페이지). 지표 일정 달력(calendar)과 헷갈리지 않게. 원본 path 그대로.
  return (
    <Line className={className}>
      <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
      <path d="M13 5v2" />
      <path d="M13 17v2" />
      <path d="M13 11v2" />
    </Line>
  );
}

export function ImageIcon({ className }: IconProps) {
  // Lucide 'image'. 어드민 "그림 보관함"(포토부스 프레임, 캐릭터). 원본 path 그대로.
  return (
    <Line className={className}>
      <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
      <circle cx="9" cy="9" r="2" />
      <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
    </Line>
  );
}

export function RocketIcon({ className }: IconProps) {
  // Lucide 'rocket'. 어드민 "출시"(두 스토어의 출시 단계). 원본 path 그대로.
  return (
    <Line className={className}>
      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
      <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
      <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
      <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
    </Line>
  );
}

export function ExternalLinkIcon({ className }: IconProps) {
  // Lucide 'external-link'. 어드민 밖(스토어 콘솔)으로 나가는 링크. 원본 path 그대로.
  return (
    <Line className={className}>
      <path d="M15 3h6v6" />
      <path d="M10 14 21 3" />
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </Line>
  );
}

export function ClockIcon({ className }: IconProps) {
  // Lucide 'clock'. 기다리는 중(심사). 원본 path 그대로.
  return (
    <Line className={className}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </Line>
  );
}

export function TeamIcon({ className }: IconProps) {
  // Lucide 'id-card'. 운영진. 유저(사람들)와 헷갈리지 않게 명찰로 둔다. 원본 path 그대로.
  return (
    <Line className={className}>
      <path d="M16 10h2" />
      <path d="M16 14h2" />
      <path d="M6.17 15a3 3 0 0 1 5.66 0" />
      <circle cx="9" cy="11" r="2" />
      <rect x="2" y="5" width="20" height="14" rx="2" />
    </Line>
  );
}

export function GlobeIcon({ className }: IconProps) {
  // Lucide 'globe'. 나라별 스토어 반영. 원본 path 그대로.
  return (
    <Line className={className}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
      <path d="M2 12h20" />
    </Line>
  );
}

export function SplitViewIcon({ className }: IconProps) {
  // Lucide 'panel-right'. 목록 옆에 상세가 붙는 두 칸 보기. 원본 path 그대로.
  return (
    <Line className={className}>
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M15 3v18" />
    </Line>
  );
}

export function TableViewIcon({ className }: IconProps) {
  // Lucide 'table'. 열이 있는 표 보기. 원본 path 그대로.
  return (
    <Line className={className}>
      <path d="M12 3v18" />
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M3 9h18" />
      <path d="M3 15h18" />
    </Line>
  );
}

export function ServerIcon({ className }: IconProps) {
  // Lucide 'server'. 원본 path 그대로
  return (
    <Line className={className}>
      <rect width="20" height="8" x="2" y="2" rx="2" ry="2" />
      <rect width="20" height="8" x="2" y="14" rx="2" ry="2" />
      <line x1="6" x2="6.01" y1="6" y2="6" />
      <line x1="6" x2="6.01" y1="18" y2="18" />
    </Line>
  );
}
