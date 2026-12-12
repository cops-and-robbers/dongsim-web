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
