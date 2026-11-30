"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { PageHeader, SectionCard, ScrollPage, ErrorBlock, EmptyBlock } from "@/components/admin/Parts";
import { Callout } from "@/components/admin/Callout";
import { ExternalLinkIcon, RefreshIcon } from "@/components/admin/icons";
import { ServerSummary } from "@/components/admin/server/ServerSummary";
import { ServerTiles, TILE_KEYS } from "@/components/admin/server/ServerTiles";
import { ServerPanel } from "@/components/admin/server/ServerPanel";
import { AlertLog } from "@/components/admin/server/AlertLog";
import { UsagePattern } from "@/components/admin/server/UsagePattern";
import { fetchServerStatus } from "@/lib/admin/serverClient";
import { useLiveRefresh } from "@/lib/admin/useLiveRefresh";
import { countsOf, daysOf, EXAMPLE_SCENARIOS, headlineOf, healthOf, HISTORY_DAYS, historyOf, isRangeKey, type Health, type HostKey, type RangeKey, type ServerStatus } from "@/lib/admin/serverStatus";

// 어드민 "서버". 그라파나를 열지 않아도 되게 짰다.
// 위에서 아래로 "괜찮나?(한 줄 답) → 서버 세 칸(누르면 아래가 그 서버로) → 고른 서버의 지금 값, 여유, 기간 그래프, 경로별 요청 → 경고 기록".
// 먼저 답을 보고, 궁금한 서버를 골라 내려가며 근거를 본다(온라인 게임 모니터링과 같은 순서). 고른 서버와 기간은 주소에 남겨
// 새로 고치거나 링크를 보내도 같은 화면이 열린다. 설계와 근거는 docs/admin-ui.md "서버"

const KST = 9 * 3_600_000;
const secondsKst = (t: number) => new Date(t + KST).toISOString().slice(11, 19);
const isDev = process.env.NODE_ENV !== "production";
const RANK: Record<Health, number> = { firing: 0, down: 1, pending: 2, unknown: 3, ok: 4 };
const isHostKey = (v: string | null): v is HostKey => !!v && (TILE_KEYS as string[]).includes(v);

export default function ServerPage() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  // 로컬 예시 상황(lib/admin-mock/server.ts). 운영에서는 읽지 않는다
  const scenario = isDev ? params.get("예시") : null;
  const rangeParam = params.get("기간");
  const range: RangeKey = isRangeKey(rangeParam) ? rangeParam : "24h";
  const serverParam = params.get("서버");
  const [data, setData] = useState<ServerStatus | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const tick = useLiveRefresh(60_000);
  const [manual, setManual] = useState(0);
  const freshRef = useRef(false);
  // 마지막에 보낸 요청만 화면에 반영한다. 7일을 누르고 곧바로 1시간을 누르면 늦게 온 7일 응답이 1시간 화면을 덮어썼다
  const seq = useRef(0);

  const load = useCallback(
    (fresh: boolean) => {
      const id = ++seq.current;
      fetchServerStatus({ fresh, scenario, range })
        .then((next) => {
          if (id !== seq.current) return;
          setData(next);
          setLoadError(null);
        })
        .catch((e: unknown) => {
          if (id === seq.current) setLoadError(e instanceof Error ? e.message : "잠시 뒤 다시 시도해 주세요.");
        })
        .finally(() => {
          if (id === seq.current) setLoading(false);
        });
    },
    [scenario, range],
  );

  // 버튼으로 부를 때만 캐시를 건너뛴다. 1분마다 다시 읽기와 기간 바꾸기는 서버 캐시를 나눠 쓴다
  useEffect(() => {
    load(freshRef.current);
    freshRef.current = false;
  }, [load, tick, manual]);

  const reload = () => {
    freshRef.current = true;
    setLoading(true);
    setManual((x) => x + 1);
  };

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (value === null) next.delete(key);
    else next.set(key, value);
    const q = next.toString();
    router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false });
  };

  const now = data?.readAt ?? 0;
  const history = useMemo(() => (data?.events ? historyOf(data.events) : null), [data]);
  const headline = useMemo(() => (data ? headlineOf(data, now) : null), [data, now]);
  // 주소에 고른 서버가 없으면 가장 나쁜 서버부터 연다. 경고가 울리면 열자마자 그 서버가 보인다
  const worst = data ? [...TILE_KEYS].sort((a, b) => RANK[healthOf(data, a)] - RANK[healthOf(data, b)])[0] : "prod";
  const selected: HostKey = isHostKey(serverParam) ? serverParam : worst;
  const strip =
    history && data && selected !== "dev"
      ? { days: daysOf(history, selected, now, data.historyFrom), totals: countsOf(history, selected, now - HISTORY_DAYS * 86_400_000, now) }
      : null;
  const offline = !!data && data.connected && !data.rules && !data.metrics;

  return (
    <ScrollPage>
      <PageHeader
        title="서버"
        actions={
          data && (
            <div className="flex items-center gap-2">
              {data.connected && (
                <span className="text-[12px] tabular-nums text-sd-fg-subtle">
                  {secondsKst(data.readAt)} 기준
                </span>
              )}
              <button
                type="button"
                onClick={reload}
                disabled={loading}
                aria-label="서버 상태 새로고침"
                className="rounded-lg p-2 text-sd-fg-muted outline-none ring-1 ring-sd-line transition hover:bg-sd-pressed focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-60"
              >
                <RefreshIcon className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              </button>
              <a
                href={`${data.grafanaUrl}/alerting/list`}
                target="_blank"
                rel="noreferrer"
                aria-label="그라파나에서 보기"
                className="inline-flex items-center gap-1.5 rounded-lg p-2 text-[13px] font-semibold text-sd-fg-muted outline-none ring-1 ring-sd-line transition hover:bg-sd-pressed hover:text-sd-fg focus-visible:ring-2 focus-visible:ring-accent sm:px-3"
              >
                {/* 폰에서는 머리 줄이 좁아 아이콘만 */}
                <span className="hidden sm:inline">그라파나에서 보기</span>
                <ExternalLinkIcon className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
              </a>
            </div>
          )
        }
      />

      {isDev && (
        <div className="mb-5">
          <Callout>
            <span>로컬 개발 환경의 예시 값이에요. 다른 상황 보기:</span>
            <span className="ml-1 inline-flex flex-wrap gap-1.5 align-middle">
              {EXAMPLE_SCENARIOS.map((x) => (
                <Link
                  key={x}
                  href={x === "평소" ? "/admin/server" : `/admin/server?예시=${encodeURIComponent(x)}`}
                  className={`rounded-md px-1.5 py-0.5 text-[12px] font-semibold ring-1 ring-sd-line transition hover:text-sd-fg ${(scenario ?? "평소") === x ? "bg-sd-surface text-sd-fg" : "text-sd-fg-subtle"}`}
                >
                  {x}
                </Link>
              ))}
            </span>
          </Callout>
        </div>
      )}

      {!data && !loadError && <p className="py-14 text-center text-[14px] text-sd-fg-subtle">불러오는 중이에요</p>}
      {!data && loadError && <ErrorBlock message={loadError} onRetry={reload} />}

      {data && !data.connected && (
        <div className="rounded-2xl border border-sd-line bg-sd-surface">
          <EmptyBlock title="그라파나를 연결하면 서버 상태를 볼 수 있어요" description="Vercel 환경 변수 GRAFANA_TOKEN에 그라파나 서비스 계정 토큰을 넣어 주세요." />
        </div>
      )}

      {/* 그라파나에 아예 닿지 않으면 맨 위 한 줄만 둔다. 칸마다 같은 실패 문구를 되풀이하지 않는다 */}
      {offline && headline && <ServerSummary headline={headline} />}

      {data && data.connected && headline && !offline && (
        // 아주 넓은 모니터에서 그래프가 끝없이 늘어나지 않게 폭을 묶는다. 1360px 이면 노트북 전체 폭에서는 묶이지 않는다
        <div className="mx-auto max-w-[1360px] space-y-5">
          {loadError && <Callout variant="warning">최신 상태를 불러오지 못했어요. {secondsKst(data.readAt)} 기준 값이에요.</Callout>}

          <ServerSummary headline={headline} />
          <ServerTiles s={data} selected={selected} onSelect={(k) => setParam("서버", k)} />
          <ServerPanel s={data} k={selected} range={range} onRange={(r) => setParam("기간", r === "24h" ? null : r)} onSelect={(k) => setParam("서버", k)} strip={strip} />

          {/* 고른 서버와 상관없이 서비스 전체의 이용 흐름. 기간 그래프보다 긴 4주를 접어 "언제"를 본다 */}
          <SectionCard title="언제 많이 쓰나" right={<span className="text-[12px] text-sd-fg-subtle">최근 4주, 한국 시간</span>}>
            {data.usage ? <UsagePattern usage={data.usage} now={now} /> : <p className="text-[13px] text-sd-fg-subtle">{data.errors.usage ?? "불러오지 못했어요."}</p>}
          </SectionCard>

          <SectionCard title="경고 기록" flush right={<span className="text-[12px] text-sd-fg-subtle">모든 서버, 최근 {HISTORY_DAYS}일</span>}>
            {history ? (
              <AlertLog incidents={history.incidents} nearMisses={history.nearMisses} now={now} grafanaUrl={data.grafanaUrl} historyFrom={data.historyFrom} />
            ) : (
              <div className="p-5">
                <ErrorBlock message={data.errors.events ?? "경고 기록을 불러오지 못했어요."} onRetry={reload} />
              </div>
            )}
          </SectionCard>
        </div>
      )}
    </ScrollPage>
  );
}
