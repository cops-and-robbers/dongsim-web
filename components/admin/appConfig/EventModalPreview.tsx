"use client";

import { useState } from "react";
import { appColors } from "@/lib/app-tokens";
import {
  EVENT_DESTINATIONS,
  EVENT_EXAMPLE_IMAGE,
  RATIO_VALUE,
  resolveText,
  showsButton,
  showsText,
  type AppEventModal,
  type EventLang,
} from "@/lib/admin/eventModal";

// 앱 설정 옆 폰의 행사 모달. 앱 home_event_modal_view.dart 를 옮겼다(FE #730).
// 카드 틀: 화면 좌우 36, 모서리 24, 흰 배경, 그림은 카드 끝까지. 글 칸은 안쪽 24(아래 8), 아래 띠 52.
// 앱 문구나 크기가 바뀌면 같이 고친다.

// 앱의 다시 보지 않기, 오늘은 다시 보지 않기, 닫기(app_*.arb)
const FOOTER: Record<EventLang, { forever: string; today: string; close: string }> = {
  ko: { forever: "다시 보지 않기", today: "오늘은 다시 보지 않기", close: "닫기" },
  en: { forever: "Do not show again", today: "Do not show again today", close: "Close" },
  ja: { forever: "今後表示しない", today: "今日はもう表示しない", close: "閉じる" },
};

/** 버튼을 누르면 생기는 일. 폰 아래 설명에 쓴다 */
function openNote(link: string) {
  if (link.startsWith("https://")) {
    try {
      return `사용자는 외부 브라우저에서 ${new URL(link).hostname} 주소를 열어요.`;
    } catch {
      return "사용자는 외부 브라우저로 이동해요.";
    }
  }
  const known = EVENT_DESTINATIONS.find((d) => "path" in d && d.path === link);
  if (known) return `사용자는 ${known.label} 화면으로 이동해요.`;
  return `사용자는 ${link.split("/")[2]}번 모집글로 이동해요.`;
}

const DISMISS_NOTE = {
  forever: "다시 보지 않기를 누른 사람에게는 이 행사가 다시 뜨지 않아요.",
  today: "오늘은 다시 뜨지 않고, 다음 날 다시 떠요.",
};

export function EventModalOverlay({ modal, lang, onTap, spot }: { modal: AppEventModal; lang: EventLang; onTap: (note: string) => void; spot: string }) {
  const [closed, setClosed] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  if (closed) return null;

  const close = (note: string) => {
    setClosed(true);
    onTap(note);
  };
  const open = () => {
    if (modal.button) onTap(openNote(modal.button.link));
  };

  const inSheet = modal.position === "bottom";
  // 앱은 홈이 그림을 받은 뒤에만 그림 칸을 그린다. 못 받으면 그림 없이 뜬다
  const hasImage = Boolean(modal.imageUrl) && !imageFailed;
  const text = showsText(modal, lang);
  const button = showsButton(modal, lang);
  const label = modal.button ? resolveText(modal.button.label, lang) : "";
  const footer = FOOTER[lang];
  const dismissLabel = modal.dismiss === "none" ? null : footer[modal.dismiss];
  const closeNote = modal.dismiss === "none" ? "앱을 켤 때마다 한 번씩 떠요." : "닫기만 누르면 다음에 앱을 켤 때 다시 떠요.";

  const example = modal.imageUrl === EVENT_EXAMPLE_IMAGE;
  const picture = hasImage && (
    <div className="relative w-full" style={{ aspectRatio: RATIO_VALUE[modal.ratio] }}>
      {example ? (
        // 그림을 아직 안 올렸을 때의 예시 자리. 앱에는 나가지 않는다
        <div
          onClick={modal.style === "poster" && modal.button ? open : undefined}
          className={`flex h-full w-full flex-col items-center justify-center gap-[8px] ${modal.style === "poster" && modal.button ? "cursor-pointer" : ""}`}
          style={{ backgroundColor: appColors.blueVer2_50 }}
        >
          <span className="flex items-end gap-[6px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/online/police-front.svg" alt="" className="h-[64px] w-auto" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/online/robber-front.svg" alt="" className="h-[64px] w-auto" />
          </span>
          <span className="rounded-full bg-white/80 px-[10px] py-[4px] text-[12px] font-semibold" style={{ color: appColors.black600 }}>
            그림을 올리면 여기에 나와요
          </span>
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
        src={modal.imageUrl ?? ""}
        alt=""
        onError={() => setImageFailed(true)}
        onClick={modal.style === "poster" && modal.button ? open : undefined}
        className={`h-full w-full object-cover ${modal.style === "poster" && modal.button ? "cursor-pointer" : ""}`}
        />
      )}
      {modal.style === "full" && button && (
        <div className="absolute inset-x-[16px] bottom-[16px]">
          <AppButton label={label} onClick={open} background={appColors.white} color={appColors.blue} />
        </div>
      )}
    </div>
  );

  const badge = resolveText(modal.badge, lang);
  const title = resolveText(modal.title, lang);
  const body = resolveText(modal.body, lang);

  const card = (
    <div className={`w-full overflow-hidden bg-white ${inSheet ? "rounded-t-[24px] pb-[34px]" : "rounded-[24px]"} ${spot}`}>
      {picture}
      {text && (
        <div className="flex flex-col px-[24px] pb-[8px] pt-[24px]">
          {badge && (
            <span className="self-center rounded-full px-[10px] py-[4px] text-[12px] font-semibold leading-none" style={{ backgroundColor: appColors.blueVer2_50, color: appColors.blue }}>
              {badge}
            </span>
          )}
          {title && (
            <p className={`text-center text-[18px] font-bold leading-[1.3] ${badge ? "mt-[10px]" : ""}`} style={{ color: appColors.black }}>
              {title}
            </p>
          )}
          {body && (
            <p className={`whitespace-pre-line text-center text-[14px] leading-[1.4] ${badge || title ? "mt-[8px]" : ""}`} style={{ color: appColors.black600 }}>
              {body}
            </p>
          )}
          {button && (
            <div className="mt-[24px]">
              <AppButton label={label} onClick={open} background={appColors.blue} color={appColors.white} />
            </div>
          )}
        </div>
      )}
      <div className="flex h-[52px] items-center">
        {dismissLabel && (
          <>
            <button type="button" onClick={() => close(DISMISS_NOTE[modal.dismiss as "forever" | "today"])} className="h-full flex-1 text-[14px]" style={{ color: appColors.black600 }}>
              {dismissLabel}
            </button>
            <span aria-hidden className="h-[16px] w-px" style={{ backgroundColor: appColors.black100 }} />
          </>
        )}
        <button type="button" onClick={() => close(closeNote)} className="h-full flex-1 text-[16px] font-semibold" style={{ color: appColors.black800 }}>
          {footer.close}
        </button>
      </div>
    </div>
  );

  return (
    <div className={`absolute inset-0 z-30 flex bg-black/50 ${inSheet ? "items-end" : "items-center overflow-y-auto px-[36px] py-[24px]"}`}>
      {/* 바깥을 누르면 앱도 닫기와 같다 */}
      <button type="button" aria-label="바깥 누르기" onClick={() => close(closeNote)} className="absolute inset-0 cursor-default" />
      <div className={`relative w-full ${inSheet ? "mt-auto" : "m-auto"}`}>{card}</div>
    </div>
  );
}

// app_button.dart: 높이 52, 모서리 12, 16 semibold
function AppButton({ label, onClick, background, color }: { label: string; onClick: () => void; background: string; color: string }) {
  return (
    <button type="button" onClick={onClick} className="h-[52px] w-full rounded-[12px] text-[16px] font-semibold" style={{ backgroundColor: background, color }}>
      {label}
    </button>
  );
}
