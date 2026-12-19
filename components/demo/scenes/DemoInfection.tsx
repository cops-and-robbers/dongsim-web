"use client";

import { appColors } from "@/lib/app-tokens";
import { useDemoCopy } from "../demo-copy";

// 좀비 모드의 감염 경보 (infection_alarm.dart). 좀비로 뽑힌 사람의 역할 공개와,
// 게임 도중 감염되는 순간 화면 위에 같은 사이렌과 경고 띠를 얹는다.
// 시간표(ms): 0 경보 시작, 350/550 경고 띠 들어옴, 800~1800 좀비 화면이 스며듦,
// 1800~2300 띠가 빠지고 사이렌이 꺼짐.

export const INFECTION_MS = 2300;
const SEEP_START = 800;
const SEEP_END = 1800;
const LEAVE_START = 1800;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** 좀비 화면이 스며든 정도 0~1 */
const seepAt = (ms: number) => clamp01((ms - SEEP_START) / (SEEP_END - SEEP_START)) ** 1.3;

/** 칸마다 고정된 0~1 값. 이 값이 스며든 정도보다 작은 칸부터 좀비 화면이 된다 */
function grainValue(column: number, row: number) {
  let h = (Math.imul(column, 374761393) + Math.imul(row, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h & 0xffff) / 0x10000;
}

// 앱은 8px 알갱이다. 웹은 잘라내는 길이 매 프레임 문자열이라 한 칸을 조금 키운다
const GRAIN = 12;

/** [ms] 시점에 좀비 화면이 보이는 영역 (clip-path). 다 스며들면 undefined */
export function infectionReach(ms: number, width: number, height: number): string | undefined {
  const seep = seepAt(ms);
  if (seep <= 0) return "inset(100%)";
  if (seep >= 1) return undefined;
  // 절반을 넘으면 아직 안 섞인 칸을 뚫는 쪽이 사각형이 적다
  const invert = seep > 0.5;
  let path = invert ? `M0 0H${width}V${height}H0Z` : "";
  for (let c = 0; c * GRAIN < width; c++) {
    for (let r = 0; r * GRAIN < height; r++) {
      if (grainValue(c, r) < seep !== invert) {
        path += `M${c * GRAIN} ${r * GRAIN}h${GRAIN}v${GRAIN}h-${GRAIN}z`;
      }
    }
  }
  return `path(evenodd, "${path}")`;
}

/** 다 스며들면 화면이 한 번 덜컹하고 멈춘다 */
export function infectionJolt(ms: number) {
  const settle = clamp01((ms - LEAVE_START) / 300);
  return ms >= LEAVE_START && settle < 1 ? Math.sin(ms / 10) * 5 * (1 - settle) : 0;
}

function Tape({ text, top, angle, dx, scroll }: { text: string; top: string; angle: number; dx: number; scroll: number }) {
  // 문구 칸 폭 단위로 되감아 흘러가도 이어져 보인다
  const slot = 160;
  const shift = (((scroll * 1.6) % slot) + slot) % slot;
  return (
    <div
      className="absolute flex items-center overflow-hidden"
      style={{
        left: "-50%",
        width: "200%",
        top,
        height: 60,
        marginTop: -30,
        transform: `translateX(${dx}px) rotate(${angle}rad)`,
        backgroundColor: appColors.yellow,
        backgroundImage: `repeating-linear-gradient(115deg, ${appColors.black900} 0 25px, transparent 25px 60px)`,
        backgroundPositionX: scroll,
      }}
    >
      <div className="h-[34px] w-full overflow-hidden" style={{ backgroundColor: appColors.black900 }}>
        <div className="flex h-full items-center" style={{ transform: `translateX(${shift - slot}px)` }}>
          {Array.from({ length: 7 }, (_, i) => (
            <span
              key={i}
              className="shrink-0 whitespace-nowrap text-center text-[16px] font-semibold leading-none"
              style={{ width: slot, color: appColors.yellow }}
            >
              {text}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/** 경보의 겉옷: 사이렌과 경고 띠. [reduce] 면 번쩍임과 움직임 없이 띠만 보인다 */
export function InfectionOverlay({ ms, reduce = false }: { ms: number; reduce?: boolean }) {
  const { app } = useDemoCopy();
  if (ms <= 0 || ms >= INFECTION_MS) return null;

  const leave = clamp01((ms - LEAVE_START) / (INFECTION_MS - LEAVE_START));
  const beat = (at: number) => Math.exp(-(((ms - at) / 50) ** 2));
  const flash = reduce ? 0 : Math.min(1, 0.55 * (beat(80) + beat(260)));
  const edge = (reduce ? 0.4 : 0.25 + 0.4 * (0.5 + 0.5 * Math.sin(ms / 95))) * (1 - leave);
  const travel = 393 * 1.4;
  const enterTop = reduce ? 1 : clamp01((ms - 350) / 250);
  const enterBottom = reduce ? 1 : clamp01((ms - 550) / 250);
  const outTop = reduce ? 0 : clamp01(leave / 0.8) ** 2.2;
  const outBottom = reduce ? 0 : clamp01((leave - 0.2) / 0.8) ** 2.2;
  const scroll = reduce ? 0 : ms * 0.175;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0" style={{ backgroundColor: appColors.red, opacity: flash }} />
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at center, transparent 25%, ${appColors.red} 130%)`,
          opacity: Math.min(1, edge * 1.6),
        }}
      />
      {(reduce || ms > 350) && (
        <>
          <Tape
            text={app.tapeTop}
            top="30%"
            angle={-0.16}
            dx={(enterTop - 1) * travel + outTop * travel}
            scroll={scroll}
          />
          <Tape
            text={app.tapeBottom}
            top="64%"
            angle={0.12}
            dx={(1 - enterBottom) * travel - outBottom * travel}
            scroll={-scroll}
          />
        </>
      )}
    </div>
  );
}
