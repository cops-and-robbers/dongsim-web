"use client";

import Image from "next/image";
import { appColors } from "@/lib/app-tokens";
import type { DemoMode } from "@/lib/demo/scenes";
import { useDemoCopy } from "../demo-copy";
import { DemoStepBar, DemoCreateHeader } from "./DemoCreateParts";

// 방 만들기 첫 단계 - 모드 고르기 (mode_select_step.dart 실측).
// 카드는 여백 20, radius 20, 그림 칸 64, 카드 사이 12. 고른 카드는 blue100 바탕에
// 파란 2px 테두리다. 최종 확인의 "모드" 줄을 눌러도 이 화면으로 온다.
export function DemoModeSelect({
  selected,
  onSelect,
  onBack,
  onNext,
}: {
  selected: DemoMode;
  onSelect: (mode: DemoMode) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const { app } = useDemoCopy();
  const modes = [
    { id: "classic", image: "/characters/robber-jailed.svg", name: app.modeNameClassic, desc: app.modeDescClassic },
    { id: "tag", image: "/demo/start_chase_robber.svg", name: app.modeNameTag, desc: app.modeDescTag },
    { id: "zombie", image: "/demo/start_role_zombie.svg", name: app.modeNameZombie, desc: app.modeDescZombie },
  ] as const;

  return (
    <div className="flex min-h-0 flex-1 flex-col" style={{ backgroundColor: appColors.white }}>
      <DemoStepBar current={0} onBack={onBack} />
      <DemoCreateHeader title={app.modeTitle} hint={app.modeHint} />
      <div role="radiogroup" className="flex min-h-0 flex-1 flex-col gap-[12px] overflow-y-auto px-[20px]">
        {modes.map((mode) => {
          const on = mode.id === selected;
          return (
            <button
              key={mode.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onSelect(mode.id)}
              className="flex w-full items-center gap-[16px] rounded-[20px] p-[20px] text-left"
              style={{
                backgroundColor: on ? appColors.blue100 : appColors.white,
                // 테두리 두께가 바뀌어도 카드 크기가 흔들리지 않게 안쪽 그림자로 그린다
                boxShadow: `inset 0 0 0 ${on ? 2 : 1}px ${on ? appColors.blue : appColors.black100}`,
              }}
            >
              <span className="relative size-[64px] shrink-0">
                <Image src={mode.image} alt="" fill sizes="64px" className="object-contain" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[18px] font-semibold" style={{ color: appColors.black }}>
                  {mode.name}
                </span>
                <span
                  className="mt-[4px] block text-[14px] leading-[1.4]"
                  style={{ color: appColors.black600 }}
                >
                  {mode.desc}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="shrink-0 p-[20px]">
        <button
          type="button"
          onClick={onNext}
          className="flex h-[56px] w-full items-center justify-center rounded-[12px] text-[18px] font-semibold text-white transition-transform active:scale-95"
          style={{ backgroundColor: appColors.blue }}
        >
          {app.next}
        </button>
      </div>
    </div>
  );
}
