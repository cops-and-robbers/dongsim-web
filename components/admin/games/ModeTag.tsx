import { Tag } from "@/components/admin/split/SplitParts";
import { modeLabel, showModeTag } from "@/lib/admin/gameMode";

/**
 * 게임 모드 꼬리표(#379). 술래잡기, 좀비에만 단다. 경찰과 도둑은 기본 모드라 달지 않는다(docs/admin-ui.md "게임 모드").
 * always 를 주면 경찰과 도둑에도 단다(상세 머리처럼 한 판만 보는 곳)
 */
export function ModeTag({ mode, always = false }: { mode: string | null | undefined; always?: boolean }) {
  if (!always && !showModeTag(mode)) return null;
  return <Tag>{modeLabel(mode)}</Tag>;
}
