"use client";

import { useEffect, useRef, useState } from "react";
import { appColors } from "@/lib/app-tokens";
import { TintIcon, gameTone } from "./DemoGameParts";
import { useDemoCopy } from "../demo-copy";

// 무전 (radio_ptt_button.dart, radio_speaker_pill.dart). 쫓는 팀끼리만 쓰고, 누르는 동안 말한다.
// 한 번에 한 사람만 말할 수 있어 팀원이 말하는 동안은 버튼이 흐려진다.
// 데모는 마이크를 켜지 않는다. 눌렀을 때의 모양과 팀원의 무전만 보여 준다.

// 팀원이 무전하는 시점과 길이(초)
const SPEAK_AT = 4;
const SPEAK_SECONDS = 4;
// 이만큼 누르고 있으면 해본 것으로 친다(ms)
const HOLD_MS = 500;

export function useDemoRadio({
  enabled,
  elapsed,
  teammate,
  onTalk,
}: {
  enabled: boolean;
  elapsed: number;
  /** 무전할 팀원. 아직 혼자면 null */
  teammate: string | null;
  onTalk: () => void;
}) {
  const [talking, setTalking] = useState(false);
  const timer = useRef<number | null>(null);
  const speaker =
    enabled && !talking && elapsed >= SPEAK_AT && elapsed < SPEAK_AT + SPEAK_SECONDS ? teammate : null;

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  const press = () => {
    if (speaker || talking) return;
    setTalking(true);
    timer.current = window.setTimeout(onTalk, HOLD_MS);
  };
  const release = () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
    setTalking(false);
  };
  return { talking, speaker, press, release };
}

type DemoRadio = ReturnType<typeof useDemoRadio>;

export function RadioButton({ radio, dark }: { radio: DemoRadio; dark: boolean }) {
  const { app } = useDemoCopy();
  const tone = gameTone(dark);
  const icon = radio.speaker
    ? dark
      ? appColors.black700
      : appColors.black200
    : radio.talking
      ? tone.onAccent
      : tone.accent;
  return (
    <button
      type="button"
      aria-label={app.radio}
      aria-pressed={radio.talking}
      onPointerDown={(e) => {
        e.stopPropagation();
        e.currentTarget.setPointerCapture(e.pointerId);
        radio.press();
      }}
      onPointerUp={radio.release}
      onPointerCancel={radio.release}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) radio.press();
      }}
      onKeyUp={radio.release}
      onBlur={radio.release}
      className="flex size-[56px] touch-none items-center justify-center rounded-[16px]"
      style={{
        backgroundColor: radio.talking ? tone.accent : tone.surface,
        boxShadow: tone.shadow,
        transform: radio.talking ? "scale(1.08)" : undefined,
        transition: "transform 80ms, background-color 80ms",
      }}
    >
      <TintIcon src="/demo/icon_mic.svg" size={32} color={icon} />
    </button>
  );
}

/** 팀원이 무전 중일 때 버튼 바로 위에 뜨는 알약 */
export function RadioPill({ radio, dark }: { radio: DemoRadio; dark: boolean }) {
  const { app } = useDemoCopy();
  const tone = gameTone(dark);
  if (!radio.speaker) return null;
  return (
    <div
      className="demo-fade-in pointer-events-none absolute bottom-[136px] right-[20px] flex max-w-[300px] items-center gap-[6px] rounded-full px-[14px] py-[10px]"
      style={{ backgroundColor: tone.accent, color: tone.onAccent }}
    >
      <span
        className="size-[8px] shrink-0 animate-pulse rounded-full motion-reduce:animate-none"
        style={{ backgroundColor: tone.onAccent, animationDuration: "1s" }}
      />
      <TintIcon src="/demo/icon_mic.svg" size={16} color={tone.onAccent} />
      <span className="truncate text-[14px] font-semibold leading-none">{app.radioSpeaking(radio.speaker)}</span>
    </div>
  );
}
