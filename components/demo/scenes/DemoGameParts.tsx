"use client";

import { appColors } from "@/lib/app-tokens";

/** 마스크로 색을 입히는 앱 아이콘 (flutter_svg colorFilter 대응). */
export function TintIcon({ src, size, color }: { src: string; size: number; color: string }) {
  const mask = `url(${src}) center / contain no-repeat`;
  return (
    <span
      className="block shrink-0"
      style={{ width: size, height: size, backgroundColor: color, WebkitMask: mask, mask }}
    />
  );
}

/** 앱 공용 토글 (segmented_toggle.dart: 높이 40, 안쪽 5, 알약, 14). */
export function SegmentedToggle({
  labels,
  selected,
  onSelect,
  dark,
}: {
  labels: readonly string[];
  selected: number;
  onSelect: (index: number) => void;
  dark: boolean;
}) {
  return (
    <div
      className="flex h-[40px] rounded-full p-[5px]"
      style={{ backgroundColor: dark ? appColors.black800 : appColors.black100 }}
    >
      {labels.map((label, i) => (
        <button
          key={label}
          type="button"
          onClick={() => onSelect(i)}
          className="flex-1 rounded-full text-[14px] transition-colors"
          style={{
            backgroundColor: i === selected ? (dark ? appColors.black200 : appColors.white) : "transparent",
            color: i === selected ? appColors.black800 : dark ? appColors.black300 : appColors.black400,
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

/** 게임 화면의 밝고 어두운 두 벌 색 (game_page.dart 의 isDarkMode 분기) */
export const gameTone = (dark: boolean) =>
  dark
    ? {
        bar: appColors.black900,
        title: appColors.white,
        barIcon: appColors.black200,
        countdown: appColors.black400,
        surface: appColors.black,
        accent: appColors.green,
        accentSoft: appColors.green500,
        onAccent: appColors.black,
        shadow: "1px 1px 8px rgba(8,10,12,0.4)",
      }
    : {
        bar: appColors.white,
        title: appColors.black,
        barIcon: appColors.black500,
        countdown: appColors.red,
        surface: appColors.white,
        accent: appColors.blue,
        accentSoft: appColors.blue500,
        onAccent: appColors.white,
        shadow: "1px 1px 8px rgba(8,10,12,0.1)",
      };

/** 지도 위 정사각 버튼 (svg_icon_button.dart: 56, radius 16, 아이콘 32) */
export function MapButton({
  icon,
  label,
  dark,
  active = true,
  onClick,
}: {
  icon: string;
  label?: string;
  dark: boolean;
  active?: boolean;
  onClick: () => void;
}) {
  const tone = gameTone(dark);
  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={onClick}
      className="flex size-[56px] items-center justify-center rounded-[16px] transition-transform active:scale-95"
      style={{ backgroundColor: tone.surface, boxShadow: tone.shadow }}
    >
      <TintIcon src={icon} size={32} color={active ? tone.accent : tone.accentSoft} />
    </button>
  );
}
