"use client";

import { useEffect, useState } from "react";
import { getAccessToken } from "@/lib/admin/auth/tokens";
import { reissue } from "@/lib/admin/auth/session";
import type { Gallery } from "@/lib/metrics/instagram/api";
import type { InstagramAccount } from "@/lib/metrics/instagram/accounts";

// 인스타 이미지 주소는 며칠이면 만료돼 저장하지 않는다. 탭을 오가는 동안만 다시 쓰고 30분 뒤 새로 받는다
const KEEP = 30 * 60_000;
const cache = new Map<InstagramAccount, { at: number; data: Promise<Gallery | null> }>();

async function load(account: InstagramAccount): Promise<Gallery | null> {
  const send = () => fetch(`/api/admin/metrics/instagram-gallery?account=${account}`, { headers: { Authorization: `Bearer ${getAccessToken() ?? ""}` } });
  let res = await send();
  if (res.status === 401 && (await reissue())) res = await send();
  return res.ok ? ((await res.json()) as Gallery) : null;
}

function gallery(account: InstagramAccount): Promise<Gallery | null> {
  const hit = cache.get(account);
  if (hit && Date.now() - hit.at < KEEP) return hit.data;
  const data = load(account)
    .catch(() => null)
    .then((g) => {
      // 못 받았으면 다음에 탭을 열 때 다시 묻는다
      if (!g) cache.delete(account);
      return g;
    });
  cache.set(account, { at: Date.now(), data });
  return data;
}

/** 계정별 프로필 사진과 표지 그림. undefined 는 받는 중, null 은 못 받음 */
export function useGalleries(accounts: InstagramAccount[]): Partial<Record<InstagramAccount, Gallery | null>> {
  const [got, setGot] = useState<Partial<Record<InstagramAccount, Gallery | null>>>({});
  const key = accounts.join(",");
  useEffect(() => {
    let alive = true;
    for (const a of key.split(",") as InstagramAccount[]) void gallery(a).then((g) => alive && setGot((prev) => ({ ...prev, [a]: g })));
    return () => {
      alive = false;
    };
  }, [key]);
  return got;
}
