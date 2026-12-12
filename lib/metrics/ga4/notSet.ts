/**
 * GA4 가 값을 모르는 축 (#383).
 *
 * GA4 는 값을 받지 못한 축에 "(not set)" 글자를 줬는데, 2027년 초부터 빈 문자열을 준다(2026-12 구글 안내).
 * 저장해 둔 지난 줄은 "(not set)" 이라, 받는 자리에서 빈 값을 "(not set)" 으로 맞춰 같은 키로 이어 쌓는다.
 * 그대로 두면 국가 미상이 "open|Android|(not set)" 과 "open|Android|" 두 줄로 갈린다.
 * 거르는 조건은 testDevices.ts 처럼 emptyFilter 를 쓴다(둘 다 잡는다)
 */
export const NOT_SET = "(not set)";

/** 축 값 하나. 빈 값이면 "(not set)" */
export const dimValue = (value: string) => (value === "" ? NOT_SET : value);

type Row = { day: string; breakdown: string; key: string; metric: string; value: number };

/**
 * 같은 날, 같은 키, 같은 지표의 줄을 하나로 더한다.
 *
 * GA4 는 지금도 한 축에 "(not set)" 과 빈 문자열을 따로 줄 때가 있다(2026-12-12 앱 수집에서 확인).
 * 둘을 "(not set)" 으로 맞추면 같은 키의 줄이 둘이 되고, 그대로 넣으면 기본 키가 겹쳐 저장이 통째로 실패한다.
 * 축 값은 줄을 겹치지 않게 나누므로 더한 값이 그 묶음의 값이다
 */
export function mergeSame<T extends Row>(rows: T[]): T[] {
  const byKey = new Map<string, T>();
  for (const r of rows) {
    const id = [r.day, r.breakdown, r.key, r.metric].join("\u0000");
    const had = byKey.get(id);
    if (had) had.value += r.value;
    else byKey.set(id, { ...r });
  }
  return [...byKey.values()];
}
