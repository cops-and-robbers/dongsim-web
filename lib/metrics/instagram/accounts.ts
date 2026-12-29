/**
 * 우리가 숫자를 모으는 인스타 계정. 토큰은 계정마다 따로라 저장 이름(provider)과 환경변수도 따로 둔다.
 *
 * 디스코드 리포트, 주간 리포트, 지표 챗봇, 요약 탭은 첫 계정(ko)만 쓴다. 이미 쌓인 흐름에 다른 계정을 섞으면
 * 늘어난 것처럼 보이기 때문이다. 두 번째 계정은 지표 화면의 인스타그램 탭에서만 본다.
 */

import type { SupabaseClient } from "@supabase/supabase-js";

export type InstagramAccount = "ko" | "en";

export type InstagramAccountInfo = {
  key: InstagramAccount;
  /** 인스타 계정 이름. 화면에서 계정을 고를 때도 이 이름을 쓴다 */
  handle: string;
  /** metrics_tokens 의 provider */
  provider: string;
  /** 처음 받은 토큰을 넣어 두는 환경변수 이름 */
  env: string;
};

export const INSTAGRAM_ACCOUNTS: readonly InstagramAccountInfo[] = [
  { key: "ko", handle: "dongsim_protector", provider: "instagram", env: "INSTAGRAM_ACCESS_TOKEN" },
  { key: "en", handle: "cops_and_ro66ers", provider: "instagram_en", env: "INSTAGRAM_ACCESS_TOKEN_EN" },
];

export const MAIN_ACCOUNT = INSTAGRAM_ACCOUNTS[0];

export const accountOf = (key: string | null): InstagramAccountInfo | null => INSTAGRAM_ACCOUNTS.find((a) => a.key === key) ?? null;

/**
 * 계정 칸(0036 마이그레이션)이 있는지. 없으면 쌓인 줄이 모두 첫 계정 것이라 거르지 않고 읽어도 된다.
 * 칸이 없다는 오류(42703)일 때만 없다고 본다. 잠깐 끊긴 걸 없다고 보면 두 계정이 섞인다
 */
export async function hasAccountColumn(client: SupabaseClient): Promise<boolean> {
  const { error } = await client.from("instagram_media").select("account").limit(1);
  return error?.code !== "42703";
}

/** 함께 올린 게시물 칸(0037)이 있나 */
export async function hasCollabColumn(client: SupabaseClient): Promise<boolean> {
  const { error } = await client.from("instagram_media").select("collab").limit(1);
  if (error && error.code !== "42703") throw new Error(`게시물 읽기 실패: ${error.message}`);
  return !error;
}
