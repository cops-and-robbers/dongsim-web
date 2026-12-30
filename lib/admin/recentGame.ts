/**
 * 최근 판 칸의 글자 (#406). 지난 게임 참가자 줄(최근 다른 판)과 유저 목록(최근 판)이 같은 날짜 규칙을 쓴다.
 * 칸 폭이 정해져 있어 글자는 여섯 자 안팎으로 묶고, 길게 풀어 쓴 말은 마우스를 올리면 보이게 title 로 둔다.
 */
import { dayName, kstTimeOfDay } from "./people.ts";

export interface RecentGameValue {
  readonly gameResultId: string;
  readonly endedAt: string | null | undefined;
}

export type RecentKind = "ago" | "none" | "unknown";

export interface RecentText {
  /** 칸 머리 아래에 쓰는 짧은 글자 */
  text: string;
  /** 칸 머리 없이 혼자 쓸 때(유저 목록, 좁은 패널의 둘째 줄). 무엇의 날짜인지는 게임패드 아이콘이 알린다 */
  label: string;
  title: string;
  kind: RecentKind;
}

/** 칸에 쓰는 날짜. 해는 빼고, 해와 시각까지 쓴 날짜는 title 에 둔다 */
const shortDay = (iso: string, now: number) => dayName(iso, now).replace(/^\d+년 /, "");

/**
 * 유저 목록의 최근 판. games(총 판수)를 받으면 날짜 뒤에 붙인다. 운영에 아직 없으면 날짜만 쓴다
 * - 끝난 판이 없으면 "기록 없음"
 * - 그 밖에는 날짜("오늘", "어제", "12월 17일"). "며칠 전"보다 다른 기록(가입일, 행사 날짜)과 견주기 쉽다.
 *   해가 다르면 해를 빼서 칸을 넘지 않게 하고, 해와 시각까지 쓴 날짜는 title 에 둔다
 */
export function recentText(
  recent: RecentGameValue | null,
  { games, now = Date.now() }: { games?: number; now?: number } = {},
): RecentText {
  if (recent == null) return { text: "기록 없음", label: "기록 없음", title: "아직 끝난 게임이 없어요", kind: "none" };
  const count = games ? ` · ${games.toLocaleString("ko-KR")}판` : "";
  if (!recent.endedAt) return { text: "-", label: `-${count}`, title: "종료 시각을 알 수 없어요", kind: "unknown" };
  const text = shortDay(recent.endedAt, now);
  return { text, label: `${text}${count}`, title: `마지막 게임 ${dayName(recent.endedAt, now)} ${kstTimeOfDay(recent.endedAt)}`, kind: "ago" };
}

/**
 * 지난 게임 참가자 줄의 "최근 다른 게임" (BE #287). 보고 있는 판은 서버가 이미 뺐다.
 * 이 판 말고도 하는 사람인지를 보는 칸이라, 없으면 흐리게 "없음"으로 두어 다른 판도 한 사람이 먼저 눈에 들어오게 한다.
 * label 은 칸을 못 늘어놓는 좁은 패널의 둘째 줄이라 무슨 날짜인지까지 말로 쓴다
 */
export function otherRecentText(other: RecentGameValue | null, games: number, now: number = Date.now()): RecentText {
  if (other == null) return { text: "없음", label: "다른 게임 없음", title: "8월 14일 밤 이후 기록에는 이 판만 있어요", kind: "none" };
  const total = `총 ${games.toLocaleString("ko-KR")}판`;
  if (!other.endedAt) return { text: "-", label: total, title: "종료 시각을 알 수 없어요", kind: "unknown" };
  const text = shortDay(other.endedAt, now);
  const also = text === "오늘" || text === "어제" ? "도" : "에도";
  return { text, label: `${text}${also} 함 · ${total}`, title: `이 판 말고 가장 최근에 한 게임, ${dayName(other.endedAt, now)} ${kstTimeOfDay(other.endedAt)}`, kind: "ago" };
}
