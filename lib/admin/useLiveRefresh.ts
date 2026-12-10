"use client";

import { useEffect, useState } from "react";
import { noteReturn, onWake, userIdle } from "@/lib/admin/activity";

/**
 * 화면을 보는 동안 주기적으로 올라가는 숫자.
 *
 * 방 상태(대기, 진행)와 참가자는 앱에서 바뀌는데 어드민은 한 번 받은 값을 계속 보여줬다.
 * 그래서 앱에서 게임을 시작해도 화면을 새로 고치기 전까지 방장이 "대기"로, 방이
 * 계속 "대기중"으로 보였다. 이 값을 useLazyLoadQuery 의 fetchKey 에 더하고 fetchPolicy 를
 * "store-and-network" 로 두면, 보여 주던 값은 그대로 둔 채 뒤에서 새로 받아 바꾼다.
 *
 * 올라가지 않는 때 (#381)
 * - 다른 탭을 보고 있을 때. 돌아오면 바로 한 번 올린다
 * - 5분 동안 입력이 없을 때(lib/admin/activity.ts). 다시 움직이면 바로 한 번 올린다.
 *   always 가 참이면 입력이 없어도 올린다(게임 중인 방처럼 손대지 않고 지켜보는 값)
 *
 * 주기는 값이 바뀌는 때에 맞춰 부르는 쪽이 정한다(lib/admin/refreshPlan.ts). 주기를 바꿔도 숫자는 이어진다
 */
export function useLiveRefresh(intervalMs = 30_000, { always = false }: { always?: boolean } = {}): number {
  const [key, setKey] = useState(0);

  useEffect(() => {
    const bump = () => setKey((k) => k + 1);
    const tick = () => {
      if (document.visibilityState === "visible" && (always || !userIdle())) bump();
    };
    const onVisible = () => {
      if (document.visibilityState !== "visible") return;
      noteReturn();
      bump();
    };
    const timer = window.setInterval(tick, intervalMs);
    document.addEventListener("visibilitychange", onVisible);
    const offWake = onWake(bump);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      offWake();
    };
  }, [intervalMs, always]);

  return key;
}
