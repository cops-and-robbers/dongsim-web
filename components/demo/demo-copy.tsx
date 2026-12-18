"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { DEMO_COPY, type DemoCopy } from "@/lib/demo/copy";
import type { DemoMode } from "@/lib/demo/scenes";
import type { Locale } from "@/lib/i18n/config";

// 데모 트리 전체에 로케일 문구를 내려보내는 컨텍스트.
// 장면 컴포넌트가 깊어서 prop으로 일일이 흘리는 대신 여기서 받는다.
const DemoCopyContext = createContext<DemoCopy>(DEMO_COPY.ko);

// 지금 판의 게임 모드. 앱의 byMode 처럼 술래잡기와 좀비에서 달라지는 문구를 app 에 덮어쓴다.
const DemoModeContext = createContext<DemoMode>("classic");

export function DemoCopyProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  return (
    <DemoCopyContext.Provider value={DEMO_COPY[locale]}>
      {children}
    </DemoCopyContext.Provider>
  );
}

export function DemoModeProvider({ mode, children }: { mode: DemoMode; children: ReactNode }) {
  return <DemoModeContext.Provider value={mode}>{children}</DemoModeContext.Provider>;
}

export function useDemoMode() {
  return useContext(DemoModeContext);
}

export function useDemoCopy() {
  const copy = useContext(DemoCopyContext);
  const mode = useContext(DemoModeContext);
  return useMemo(
    () => (mode === "classic" ? copy : { ...copy, app: { ...copy.app, ...copy.modes[mode] } }),
    [copy, mode],
  );
}
