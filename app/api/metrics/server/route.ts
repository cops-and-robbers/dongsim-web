import { NextResponse } from "next/server";
import { authorizedCron } from "@/lib/metrics/cron";
import { runServer } from "@/lib/metrics/server/run";

/**
 * 서버 이용과 상태 수집. 매일 GitHub Actions(metrics-collect.yml)가 부른다.
 * 구조와 시크릿은 /api/metrics/daangn 과 같다. 그라파나 토큰은 서버 화면과 같은 GRAFANA_TOKEN 이다.
 *
 * ?dry=1 - 받아서 세기만 하고 저장하지 않는다
 * ?from=YYYY-MM-DD 또는 all - 그날부터 다시 채운다 (기본은 최근 3일, all 은 Prometheus 가 가진 가장 오래된 날부터)
 */

export const maxDuration = 300;

const FROM = /^(\d{4}-\d{2}-\d{2}|all)$/;

export async function POST(req: Request) {
  if (!authorizedCron(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const q = new URL(req.url).searchParams;
  const from = q.get("from") ?? undefined;
  if (from && !FROM.test(from)) return NextResponse.json({ error: "from 형식이 달라요" }, { status: 400 });
  try {
    return NextResponse.json(await runServer({ dry: q.get("dry") === "1", from }));
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
