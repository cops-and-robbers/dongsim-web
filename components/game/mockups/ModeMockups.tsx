"use client";

import { useEffect, useState } from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { useTheme } from "@/components/ThemeProvider";
import { DemoCopyProvider, DemoModeProvider, useDemoCopy } from "@/components/demo/demo-copy";
import { EventBanner, GameBar } from "@/components/demo/scenes/DemoGameHud";
import { gameTone } from "@/components/demo/scenes/DemoGameParts";
import { DemoModeSelect } from "@/components/demo/scenes/DemoModeSelect";
import { RadioButton, RadioPill } from "@/components/demo/scenes/DemoRadio";
import { RoleMarker, VisionFog } from "@/components/demo/scenes/DemoVision";
import { useReducedMotion } from "@/components/demo/scenes/DemoGameStart";
import { appColors } from "@/lib/app-tokens";
import type { DemoMode } from "@/lib/demo/scenes";
import { AppScreen, STATUS_BAR_INSET } from "./AppScreen";
import { FakeMap, MapBottomBar, ZoneCircle } from "./parts";
import { useInView } from "./ScenePlayer";
import { MOCKUP_TEXT } from "./text";

// 앱 4.1~4.3 에서 더해진 화면 - 모드 고르기, 좀비 모드의 시야, 쫓는 팀 무전.
// 체험하기와 같은 장면 부품을 그대로 쓴다. 보여 주기만 하므로 안의 버튼은 눌리지 않게(inert) 둔다.

const noop = () => {};

/** [active] 인 동안 [ms] 마다 1씩 늘어난다. 벗어나면 멈춘 자리에 남는다 */
function useStep(active: boolean, ms: number) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!active) return;
    const t = window.setInterval(() => setStep((n) => n + 1), ms);
    return () => window.clearInterval(t);
  }, [active, ms]);
  return step;
}

const MODES: DemoMode[] = ["classic", "tag", "zombie"];

/** 방 만들기 첫 단계. 세 모드가 차례로 골라진다 */
export function ModeMockup() {
  const locale = useLocale();
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduce = useReducedMotion();
  const step = useStep(inView && !reduce, 1800);
  return (
    <DemoCopyProvider locale={locale}>
      <AppScreen playing={inView} scrollRef={ref} statusBar={appColors.white} className="bg-white">
        <div inert className="flex min-h-0 flex-1 flex-col pb-[34px]">
          <DemoModeSelect
            selected={MODES[step % MODES.length]}
            onSelect={noop}
            onBack={noop}
            onNext={noop}
          />
        </div>
      </AppScreen>
    </DemoCopyProvider>
  );
}

const ZONE = { size: 430, left: 50, top: 46 };
const ME_AT = { left: "50%", top: "56%" } as const;
/** 시야가 좁을 때와 넓을 때의 반경(px) */
const VISION = { narrow: 84, wide: 168 };
// 좀비와 생존자의 자리. 넓어진 시야 안에 상대가 하나 들어온다
const OTHERS = [
  { team: "police", left: "66%", top: "40%" },
  { team: "robber", left: "32%", top: "49%" },
] as const;

function ZombieScreen({ dark, infected, banner }: { dark: boolean; infected: boolean; banner: string }) {
  const { app } = useDemoCopy();
  const tone = gameTone(dark);
  // 누가 감염되면 생존자의 시야는 넓어지고 좀비의 시야는 좁아진다
  const wide = infected !== dark;
  return (
    <>
      <div className="shrink-0" style={{ height: STATUS_BAR_INSET, backgroundColor: tone.bar }} />
      <GameBar dark={dark} remaining={18 * 60 + 42} countdown={app.revealCountdown("02:41")} onLeave={noop} />
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <FakeMap night={dark} />
        <ZoneCircle size={ZONE.size} top={`${ZONE.top}%`} filled={false} />
        <VisionFog zone={ZONE} me={ME_AT} radius={wide ? VISION.wide : VISION.narrow} dark={dark} />
        {/* 같은 편은 안개 속에서도 보이고, 상대는 시야에 들어와야 보인다 */}
        {OTHERS.map((other) => {
          const mate = (other.team === "police") === dark;
          return mate || wide ? (
            <RoleMarker key={other.team} team={other.team} left={other.left} top={other.top} />
          ) : null;
        })}
        <span
          className="absolute size-[18px] -translate-x-1/2 -translate-y-1/2 rounded-full ring-4 ring-white"
          style={{ left: ME_AT.left, top: ME_AT.top, backgroundColor: tone.accent }}
        />
        {infected && <EventBanner text={banner} />}
        <MapBottomBar dark={dark} right="none" />
      </div>
    </>
  );
}

/** 좀비 모드의 안개와 시야. 라이트 = 생존자, 다크 = 좀비 */
export function ZombieMockup() {
  const locale = useLocale();
  const { team } = useTheme();
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduce = useReducedMotion();
  const step = useStep(inView && !reduce, 3200);
  const dark = team === "robber";
  return (
    <DemoCopyProvider locale={locale}>
      <DemoModeProvider mode="zombie">
        <AppScreen playing={inView} scrollRef={ref} className={dark ? "bg-[#1E232A]" : "bg-white"}>
          <div inert className="flex min-h-0 flex-1 flex-col">
            <ZombieBody dark={dark} infected={reduce || step % 2 === 1} />
          </div>
        </AppScreen>
      </DemoModeProvider>
    </DemoCopyProvider>
  );
}

function ZombieBody({ dark, infected }: { dark: boolean; infected: boolean }) {
  const names = MOCKUP_TEXT[useLocale()].mvpNames;
  const { app } = useDemoCopy();
  return <ZombieScreen dark={dark} infected={infected} banner={app.arrestNotice(names.police, names.robber)} />;
}

/** 무전. 팀원이 말하는 동안 알약이 뜨고 버튼이 흐려졌다가, 내 차례에 버튼을 누른다 */
export function RadioMockup() {
  const locale = useLocale();
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduce = useReducedMotion();
  const step = useStep(inView && !reduce, 2200);
  const text = MOCKUP_TEXT[locale];
  const mine = step % 2 === 1;
  const radio = {
    talking: mine,
    speaker: mine ? null : text.mvpNames.police,
    press: noop,
    release: noop,
  };
  return (
    <DemoCopyProvider locale={locale}>
      {/* 무전은 쫓는 팀만 쓴다. 경찰 화면은 사이트 테마와 상관없이 밝다 */}
      <AppScreen playing={inView} scrollRef={ref} statusBar={appColors.white} className="bg-white">
        <div inert className="flex min-h-0 flex-1 flex-col">
          <RadioScreen radio={radio} />
        </div>
      </AppScreen>
    </DemoCopyProvider>
  );
}

function RadioScreen({ radio }: { radio: Parameters<typeof RadioButton>[0]["radio"] }) {
  const { app } = useDemoCopy();
  return (
    <>
      <GameBar dark={false} remaining={18 * 60 + 42} countdown={app.revealCountdown("02:41")} onLeave={noop} />
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <FakeMap />
        <ZoneCircle size={430} top="46%" filled={false} />
        <ZoneCircle size={90} left="38%" top="30%" filled={false} stroke={appColors.red500} />
        {[
          { left: "62%", top: "40%" },
          { left: "50%", top: "62%" },
        ].map((at, i) => (
          <span
            key={i}
            className="absolute size-[18px] -translate-x-1/2 -translate-y-1/2 rounded-full ring-4 ring-white"
            style={{ ...at, backgroundColor: appColors.blue }}
          />
        ))}
        <MapBottomBar dark={false} right="none" />
        <div className="absolute bottom-[72px] right-[20px]">
          <RadioButton radio={radio} dark={false} />
        </div>
        <RadioPill radio={radio} dark={false} />
      </div>
    </>
  );
}
