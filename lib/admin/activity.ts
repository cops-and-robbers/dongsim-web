"use client";

import { isIdle } from "@/lib/admin/refreshPlan";

/*
  운영진이 화면 앞에 있는지 (#381). 마우스, 키보드, 터치가 한동안 없으면 자리를 비운 것으로 본다.
  탭을 띄워 둔 채 자리를 비우면 "화면이 보이는 동안"이 계속 참이라 밤새 요청이 나갔다.
  돌아와서 처음 움직이는 순간 듣고 있던 곳을 깨워 바로 한 번 읽게 한다.
  행사 부스처럼 손대지 않고 띄워 두는 화면은 holdAwake 로 멈추지 않게 한다.
*/
const EVENTS = ["pointerdown", "pointermove", "keydown", "wheel", "touchstart"] as const;

let lastInputAt = Date.now();
let holds = 0;
let attached = false;
const wakers = new Set<() => void>();

function onInput() {
  const now = Date.now();
  const wasIdle = isIdle(lastInputAt, now);
  lastInputAt = now;
  if (wasIdle) wakers.forEach((wake) => wake());
}

function attach() {
  if (attached || typeof window === "undefined") return;
  attached = true;
  lastInputAt = Date.now();
  for (const name of EVENTS) window.addEventListener(name, onInput, { passive: true, capture: true });
}

/** 한동안 입력이 없었나. 깨워 둔 화면(holdAwake)이 있으면 늘 아니다 */
export const userIdle = () => holds === 0 && isIdle(lastInputAt, Date.now());

/** 다른 탭에서 돌아온 것도 화면 앞에 있다는 뜻이다 */
export const noteReturn = () => {
  lastInputAt = Date.now();
};

/** 쉬다가 다시 움직이는 순간 불린다. 돌려주는 함수로 그만 듣는다 */
export function onWake(wake: () => void): () => void {
  attach();
  wakers.add(wake);
  return () => {
    wakers.delete(wake);
  };
}

/** 손대지 않고 띄워 두는 화면이 켜져 있는 동안 멈추지 않게 한다. 돌려주는 함수로 푼다 */
export function holdAwake(): () => void {
  holds += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    holds -= 1;
  };
}
