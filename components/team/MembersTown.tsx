// 앱 대기 화면(start_wait_day, night)의 마을을 넓은 화면용으로 다시 그린 배경.
// 원본은 세로 폰 한 장이라 옆으로 이으면 나무와 바닥 선이 겹친 티가 난다. 그래서 한 장으로 길게 그린다.
// x 는 화면 가운데가 0, y 는 원본의 아래쪽 422px 과 같다. 색은 globals.css 의 --town-* (낮, 밤)
const HALF = 1920;
const GRASS = 305; // 풀밭 윗선
const FLOOR = 344; // 보도 윗선
const END = 422;

// [x, 크기]. 이름이 놓이는 가운데(±580)에는 칸 사이에 작은 나무만 둔다
const TREES: [number, number][] = [
  [-1790, 0.9],
  [-1560, 0.55],
  [-1330, 1.05],
  [-1130, 0.6],
  [-930, 0.82],
  [-612, 0.9],
  [-419, 0.5],
  [-140, 0.6],
  [279, 0.54],
  [612, 0.8],
  [742, 0.56],
  [1010, 1.06],
  [1240, 0.58],
  [1480, 0.92],
  [1720, 0.6],
];

// [x, 폭, 높이, 창문 줄]. 이름 뒤에 오는 건물은 밤에 창문 불빛이 글자를 가려 창문을 뺀다
const BUILDINGS: [number, number, number, number][] = [
  [-1700, 34, 92, 3],
  [-1450, 30, 60, 0],
  [-1230, 36, 78, 2],
  [-1040, 30, 52, 0],
  [-820, 34, 88, 3],
  [-780, 32, 58, 0],
  [-560, 28, 64, 0],
  [-296, 34, 84, 3],
  [-258, 30, 54, 0],
  [20, 30, 62, 0],
  [56, 34, 90, 0],
  [196, 28, 54, 0],
  [402, 34, 80, 2],
  [440, 30, 56, 0],
  [850, 34, 90, 3],
  [888, 30, 60, 2],
  [1130, 30, 56, 0],
  [1340, 36, 84, 3],
  [1600, 32, 62, 2],
  [1830, 34, 86, 3],
];

// 덤불 [x, 크기]
const BUSHES: [number, number][] = [
  [-1800, 1.1],
  [-1600, 0.8],
  [-1320, 1.2],
  [-1120, 0.8],
  [-940, 1],
  [-625, 1.1],
  [-434, 0.8],
  [-155, 0.9],
  [125, 0.65],
  [290, 0.85],
  [628, 1.1],
  [1000, 1.2],
  [1250, 0.8],
  [1490, 1.05],
  [1740, 0.85],
];

// 꽃도 글자를 피해 칸 사이에 [x, y, 크기]
const FLOWERS: [number, number, number][] = [
  [-1690, 320, 1],
  [-1480, 316, 0.8],
  [-1210, 322, 1],
  [-1020, 317, 0.8],
  [-850, 321, 1],
  [-760, 316, 0.75],
  [-600, 322, 1],
  [-279, 321, 0.9],
  [-6, 322, 1],
  [140, 317, 0.75],
  [419, 322, 0.95],
  [596, 317, 0.8],
  [700, 322, 1],
  [905, 317, 0.8],
  [1100, 322, 1],
  [1370, 317, 0.85],
  [1570, 321, 1],
  [1800, 317, 0.8],
];

// 구름 [x, y, 크기]
const CLOUDS: [number, number, number][] = [
  [-1500, 70, 0.9],
  [-980, 104, 0.75],
  [-640, 46, 0.95],
  [330, 34, 0.8],
  [760, 74, 1],
  [1260, 48, 0.8],
  [1700, 96, 0.9],
];

// 보도 줄눈은 화면 가운데 위쪽 한 점으로만 모인다
const VANISH = -90;
const SEAMS = Array.from({ length: 53 }, (_, index) => (index - 26) * 74 + 37);
const atBottom = (x: number) => (x * (END - VANISH)) / (FLOOR - VANISH);

function Tree() {
  return (
    <>
      <path
        d="M-7 2V-34L-18 -43M7 2V-34L18 -43"
        fill="none"
        stroke="var(--town-trunk)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="M-8 4V-40H8V4Z" fill="var(--town-trunk)" />
      <path
        d="M-46 -62C-60 -54 -58 -22 -34 -22H34C58 -22 60 -54 46 -62Z"
        fill="var(--town-tree-low)"
      />
      <path
        d="M0 -127C17 -127 22 -113 30 -98C37 -85 50 -80 50 -68C50 -59 45 -55 39 -53Q32 -49 26 -54Q18 -48 10 -54Q0 -49 -10 -54Q-18 -48 -26 -54Q-32 -49 -39 -53C-45 -55 -50 -59 -50 -68C-50 -80 -37 -85 -30 -98C-22 -113 -17 -127 0 -127Z"
        fill="var(--town-tree-mid)"
      />
      <path
        d="M0 -127C17 -127 22 -113 30 -98C36 -87 46 -82 49 -74Q40 -66 32 -72Q24 -64 14 -71Q6 -65 0 -74Q-6 -65 -14 -71Q-24 -64 -32 -72Q-40 -66 -49 -74C-46 -82 -36 -87 -30 -98C-22 -113 -17 -127 0 -127Z"
        fill="var(--town-tree-top)"
      />
    </>
  );
}

export default function MembersTown() {
  return (
    <svg
      className="pointer-events-none absolute bottom-0 left-1/2 max-w-none -translate-x-1/2"
      viewBox={`${-HALF} 0 ${HALF * 2} ${END}`}
      width={HALF * 2}
      height={END}
      aria-hidden="true"
    >
      {CLOUDS.map(([x, y, scale]) => (
        <path
          key={x}
          transform={`translate(${x} ${y}) scale(${scale})`}
          d="M-74 26C-84 26 -82 18 -70 15C-62 4 -50 0 -36 2C-30 -14 -18 -25 0 -25C18 -25 30 -14 36 2C50 0 62 4 70 15C82 18 84 26 74 26Z"
          fill="var(--town-cloud)"
        />
      ))}
      {BUILDINGS.map(([x, width, height, rows]) => (
        <g key={x} transform={`translate(${x} ${GRASS - height})`}>
          <rect width={width} height={height + 4} rx="4" fill="var(--town-building)" />
          {Array.from({ length: rows * 2 }, (_, index) => (
            <rect
              key={index}
              x={width / 2 - 9 + (index % 2) * 12}
              y={8 + Math.floor(index / 2) * 14}
              width="6"
              height="9"
              rx="1.5"
              fill="var(--town-window)"
            />
          ))}
        </g>
      ))}
      {TREES.map(([x, scale]) => (
        <g key={x} transform={`translate(${x} ${GRASS - 4}) scale(${scale})`}>
          <Tree />
        </g>
      ))}
      {BUSHES.map(([x, scale], index) => (
        <path
          key={x}
          transform={`translate(${x} ${GRASS + 1}) scale(${index % 2 ? -scale : scale} ${scale * 0.62})`}
          d="M-78 0C-80 -8 -68 -13 -60 -10C-56 -20 -42 -22 -35 -15C-30 -29 -8 -30 -3 -18C6 -28 26 -25 29 -13C38 -19 50 -15 52 -7C62 -10 74 -6 74 0Z"
          fill={index % 3 === 1 ? "var(--town-bush2)" : "var(--town-bush)"}
        />
      ))}
      <rect
        x={-HALF}
        y={GRASS}
        width={HALF * 2}
        height="28"
        fill="var(--town-grass)"
      />
      {FLOWERS.map(([x, y, scale]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${scale})`}>
          {[0, 72, 144, 216, 288].map((angle) => (
            <ellipse
              key={angle}
              cy="-3.6"
              rx="2.3"
              ry="3"
              transform={`rotate(${angle})`}
              fill="var(--town-petal)"
            />
          ))}
          <circle r="2" fill="#f3c98b" />
        </g>
      ))}
      <rect
        x={-HALF}
        y="332"
        width={HALF * 2}
        height="6"
        fill="var(--town-curb)"
      />
      <rect
        x={-HALF}
        y="338"
        width={HALF * 2}
        height="6"
        fill="var(--town-curb2)"
      />
      <rect
        x={-HALF}
        y={FLOOR}
        width={HALF * 2}
        height={END - FLOOR}
        fill="var(--town-floor)"
      />
      <g stroke="var(--town-line)" strokeWidth="1.2">
        <path d={`M${-HALF} 362H${HALF}M${-HALF} 390H${HALF}`} />
        {SEAMS.map((x) => (
          <line key={x} x1={x} y1={FLOOR} x2={atBottom(x)} y2={END} />
        ))}
      </g>
    </svg>
  );
}
