/**
 * 최근 판 칸의 글자 (#406). 지난 게임 참가자 줄과 유저 목록이 같은 규칙을 쓴다.
 * 칸 폭이 정해져 있어 글자는 여섯 자 안팎으로 묶고, 길게 풀어 쓴 말은 마우스를 올리면 보이게 title 로 둔다.
 */
import { dayName, kstTimeOfDay } from "./people.ts";

export interface RecentGameValue {
  readonly gameResultId: string;
  readonly endedAt: string | null | undefined;
}

export type RecentKind = "this" | "ago" | "none" | "unknown";

export interface RecentText {
  /** "최근" 칸 머리 아래에 쓰는 짧은 글자 */
  text: string;
  /** 칸 머리 없이 혼자 쓸 때(유저 목록, 좁은 패널의 둘째 줄). 무엇의 날짜인지는 게임패드 아이콘이 알린다 */
  label: string;
  title: string;
  kind: RecentKind;
}

/**
 * - 끝난 판이 없으면 "기록 없음"
 * - 보고 있는 판이 그 사람의 마지막 판이면 "이 판"
 * - 그 밖에는 날짜("오늘", "어제", "12월 17일"). "며칠 전"보다 다른 기록(가입일, 행사 날짜)과 견주기 쉽다.
 *   해가 다르면 해를 빼서 칸을 넘지 않게 하고, 해와 시각까지 쓴 날짜는 title 에 둔다
 */
export function recentText(
  recent: RecentGameValue | null,
  { viewingId, now = Date.now() }: { viewingId?: string; now?: number } = {},
): RecentText {
  if (recent == null) return { text: "기록 없음", label: "기록 없음", title: "아직 끝난 게임이 없어요", kind: "none" };
  if (viewingId != null && recent.gameResultId === viewingId) {
    return { text: "이 판", label: "이 판이 최근 게임", title: "이 판이 이 사람의 최근 게임이에요", kind: "this" };
  }
  if (!recent.endedAt) return { text: "-", label: "-", title: "종료 시각을 알 수 없어요", kind: "unknown" };
  const text = dayName(recent.endedAt, now).replace(/^\d+년 /, "");
  return { text, label: text, title: `마지막 게임 ${dayName(recent.endedAt, now)} ${kstTimeOfDay(recent.endedAt)}`, kind: "ago" };
}
