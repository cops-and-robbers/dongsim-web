"use client";

import type { ReactNode } from "react";
import { Callout } from "@/components/admin/Callout";
import { SegmentedControl } from "@/components/admin/SegmentedControl";
import { AlertIcon } from "@/components/admin/icons";
import {
  COMPONENTS,
  healthOf,
  LOW_REQUESTS,
  pctLabel,
  RANGE_KEYS,
  RANGES,
  resourcesOf,
  RULES,
  VOICE_RELEASE,
  type Day,
  type HostKey,
  type RangeKey,
  type RuleId,
  type ServerStatus,
} from "@/lib/admin/serverStatus";
import { BreakdownTable } from "./BreakdownTable";
import { DayLegend, DayStrip } from "./DayStrip";
import { RequestBars, requestSummary } from "./RequestBars";
import { TimeChart } from "./TimeChart";
import { Block, Fact, Gauge, HealthPill } from "./parts";

// 고른 서버 하나의 상세. 위에서 아래로 "지금 숫자 → 자원 여유 → 기간 그래프 → 경로별 요청 → 날짜 막대".
// 지금 숫자와 여유는 기간과 상관없이 지금 값이고, 그래프와 경로별 표만 기간을 따른다. 그래서 기간 고르기를 그래프 묶음 바로 위에 둔다.
// 운영 서버 값은 SRE 책의 네 가지 신호(트래픽, 오류, 지연, 포화) 순서로 놓는다

export type Strip = { days: Day[]; totals: { alerts: number; nearMisses: number } } | null;

const n1 = new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 1 });
const ruleState = (s: ServerStatus, id: RuleId | null) => (id ? (s.rules?.find((r) => r.rule === id)?.state ?? "ok") : "ok");

function Resources({ s, k }: { s: ServerStatus; k: HostKey }) {
  const list = resourcesOf(s.metrics, k);
  return (
    <div className={`grid gap-x-8 gap-y-5 ${k === "prod" ? "grid-cols-2 md:grid-cols-3 xl:grid-cols-5" : "grid-cols-1 sm:grid-cols-3"}`}>
      {list.map((r) => (
        <Gauge key={r.key} label={r.label} value={r.value} threshold={r.threshold} state={ruleState(s, r.rule)} lineName={k === "voice" && r.key === "cpu" ? "새 참여 제한 기준" : "경고 기준"}
          plain={k === "voice" && r.key === "cpu"} />
      ))}
    </div>
  );
}

function RangePicker({ range, onRange }: { range: RangeKey; onRange: (r: RangeKey) => void }) {
  return <SegmentedControl<RangeKey> value={range} onChange={onRange} options={RANGE_KEYS.map((k) => ({ value: k, label: RANGES[k].label }))} />;
}

function Trends({ s, range, onRange, children }: { s: ServerStatus; range: RangeKey; onRange: (r: RangeKey) => void; children: ReactNode }) {
  return (
    <section className="min-w-0">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-[13px] font-bold text-sd-fg">기간별 그래프</h3>
        <RangePicker range={range} onRange={onRange} />
      </div>
      {!s.trends ? <p className="py-6 text-[13px] text-sd-fg-subtle">{s.errors.trends ?? "불러오지 못했어요."}</p> : children}
    </section>
  );
}

function History({ strip, events }: { strip: Strip; events: string | undefined }) {
  return (
    <Block title="최근 30일 상태" right={<DayLegend />}>
      {strip ? <DayStrip days={strip.days} totals={strip.totals} /> : <p className="text-[13px] text-sd-fg-subtle">{events ?? "경고 기록을 불러오지 못했어요."}</p>}
    </Block>
  );
}

function Prod({ s, range, onRange, strip }: { s: ServerStatus; range: RangeKey; onRange: (r: RangeKey) => void; strip: Strip }) {
  const m = s.metrics?.prod;
  const t = s.trends;
  const down = m?.slotsUp === 0;
  const few = (m?.req1h ?? 0) < LOW_REQUESTS;
  const errRate = m && m.req1h ? (m.err1h ?? 0) / m.req1h : null;
  const db = m?.db;
  return (
    <>
      <Block title="지금" right="게임 앱에서 온 요청만 세요">
        {!m ? (
          <p className="text-[13px] text-sd-fg-subtle">{s.errors.metrics ?? "지금 값을 불러오지 못했어요."}</p>
        ) : (
          <div className="grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-4">
            <Fact label="분당 요청 수" value={down || m.rpm === null ? "-" : n1.format(m.rpm)} unit="회" note="최근 5분 평균" />
            <Fact
              label="서버 오류"
              value={m.err1h === null ? "-" : Math.round(m.err1h)}
              unit="건"
              note={m.req1h === null ? "최근 1시간" : few ? `최근 1시간 요청 ${Math.round(m.req1h)}건 중` : `최근 1시간 오류율 ${pctLabel(errRate, 1)}`}
              dim={few}
            />
            <Fact label="응답 시간" value={m.avgMs === null ? "-" : Math.round(m.avgMs)} unit="ms" note={m.avgMs === null ? "요청이 없었어요" : "최근 5분 평균"} />
            <Fact
              label="데이터베이스 연결"
              value={db?.active === null || db?.active === undefined ? "-" : Math.round(db.active)}
              unit={db?.max ? `/ ${Math.round(db.max)}` : undefined}
              note={db?.pending ? `사용 중 / 최대, 기다리는 요청 ${Math.round(db.pending)}건` : "사용 중 / 최대"}
            />
          </div>
        )}
      </Block>
      {!!m?.oom24h && <Callout variant="danger" icon={<AlertIcon className="h-[18px] w-[18px]" />} title={`최근 24시간 동안 메모리가 모자라 프로그램이 ${Math.round(m.oom24h)}번 강제로 꺼졌어요`} />}
      <Block title="자원 사용률" right="스왑은 메모리의 데이터를 잠시 옮겨 두는 디스크 공간이에요">
        <Resources s={s} k="prod" />
      </Block>
      <Trends s={s} range={range} onRange={onRange}>
        {t && (
          <div className="space-y-8">
            <div>
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <p className="text-[13px] font-semibold text-sd-fg-muted">앱 요청과 오류</p>
                <p className="text-[12px] text-sd-fg-subtle">{requestSummary(t.requests, t.errors)}</p>
              </div>
              <RequestBars requests={t.requests} errors={t.errors} range={range} />
            </div>
            <div className="grid gap-x-8 gap-y-8 md:grid-cols-2">
              <TimeChart title="응답 시간" unit="ms" range={range} lines={[{ name: "평균", series: t.latencyAvg }, { name: "가장 느림", series: t.latencyMax }]} />
              <TimeChart title="데이터베이스 연결" unit="count" range={range} lines={[{ name: "사용 중", series: t.dbActive }]} threshold={db?.max ?? null} thresholdLabel={db?.max ? `최대 ${Math.round(db.max)}개` : undefined} now={db?.active ?? null} />
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:gap-x-8 md:grid-cols-3 xl:grid-cols-5">
              <TimeChart title="CPU" unit="pct" range={range} lines={[{ name: "CPU", series: t.hosts.prod.cpu }]} threshold={RULES["host-cpu"].threshold} height="h-24" />
              <TimeChart title="저장 공간" unit="pct" range={range} lines={[{ name: "저장 공간", series: t.hosts.prod.disk }]} threshold={RULES["host-disk"].threshold} height="h-24" />
              <TimeChart title="메모리" unit="pct" range={range} lines={[{ name: "메모리", series: t.hosts.prod.mem }]} height="h-24" />
              <TimeChart title="스왑 메모리" unit="pct" range={range} lines={[{ name: "스왑 메모리", series: t.swap }]} threshold={RULES["host-swap"].threshold} height="h-24" />
              <TimeChart title="자바 메모리" unit="pct" range={range} lines={[{ name: "자바 메모리", series: t.heap }]} threshold={RULES["api-heap"].threshold} height="h-24" />
            </div>
          </div>
        )}
      </Trends>
      <Block title={`최근 ${RANGES[range].label} 요청 내역`}>
        {s.breakdown ? <BreakdownTable data={s.breakdown} /> : <p className="text-[13px] text-sd-fg-subtle">{s.errors.breakdown ?? "불러오지 못했어요."}</p>}
      </Block>
      <History strip={strip} events={s.errors.events} />
    </>
  );
}

function Voice({ s, range, onRange, strip }: { s: ServerStatus; range: RangeKey; onRange: (r: RangeKey) => void; strip: Strip }) {
  const m = s.metrics?.voice;
  const t = s.trends;
  const blocking = ruleState(s, "voice-overload") === "firing";
  return (
    <>
      {blocking && (
        // 맨 위 한 줄이 이미 "새로 참여할 수 없어요"라고 말해서, 여기서는 누가 괜찮고 언제 풀리는지만 말한다
        <Callout variant="warning" icon={<AlertIcon className="h-[18px] w-[18px]" />} title="이미 참여한 사람은 계속 무전할 수 있어요">
          CPU 사용률이 {pctLabel(VOICE_RELEASE)} 아래로 내려가면 새 참여가 다시 열려요.
        </Callout>
      )}
      <Block title="지금">
        {!m ? (
          <p className="text-[13px] text-sd-fg-subtle">{s.errors.metrics ?? "지금 값을 불러오지 못했어요."}</p>
        ) : (
          <div className="grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-4">
            <Fact label="열린 무전방" value={m.rooms === null ? "-" : Math.round(m.rooms)} unit="개" />
            <Fact label="무전 중인 사람" value={m.people === null ? "-" : Math.round(m.people)} unit="명" />
          </div>
        )}
      </Block>
      <Block title="자원 사용률" right={`CPU가 ${pctLabel(RULES["voice-overload"].threshold)}를 넘은 채 2분이 지나면 새 참여를 막고, ${pctLabel(VOICE_RELEASE)} 아래로 내려가면 다시 열어요`}>
        <Resources s={s} k="voice" />
      </Block>
      <Trends s={s} range={range} onRange={onRange}>
        {t && (
          <div className="grid gap-x-8 gap-y-8 md:grid-cols-2">
            <TimeChart title="참여자와 무전방" unit="count" range={range} lines={[{ name: "참여자", series: t.people }, { name: "무전방", series: t.rooms }]} now={m?.people ?? null} />
            <TimeChart
              title="CPU"
              unit="pct"
              range={range}
              lines={[{ name: "CPU", series: t.hosts.voice.cpu }]}
              threshold={RULES["voice-overload"].threshold}
              thresholdLabel={`새 참여 제한 ${pctLabel(RULES["voice-overload"].threshold)}`}
              floorLine={VOICE_RELEASE}
              floorLabel={`다시 열림 ${pctLabel(VOICE_RELEASE)}`}
            />
            <div className="grid grid-cols-2 gap-x-4 sm:gap-x-8 md:contents">
              <TimeChart title="메모리" unit="pct" range={range} lines={[{ name: "메모리", series: t.hosts.voice.mem }]} height="h-24" />
              <TimeChart title="저장 공간" unit="pct" range={range} lines={[{ name: "저장 공간", series: t.hosts.voice.disk }]} height="h-24" />
            </div>
          </div>
        )}
      </Trends>
      <History strip={strip} events={s.errors.events} />
    </>
  );
}

function Dev({ s, range, onRange }: { s: ServerStatus; range: RangeKey; onRange: (r: RangeKey) => void }) {
  const t = s.trends;
  return (
    <>
      <Block title="자원 사용률">
        {s.metrics ? <Resources s={s} k="dev" /> : <p className="text-[13px] text-sd-fg-subtle">{s.errors.metrics ?? "지금 값을 불러오지 못했어요."}</p>}
      </Block>
      <Trends s={s} range={range} onRange={onRange}>
        {t && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 sm:gap-x-8">
            <TimeChart title="CPU" unit="pct" range={range} lines={[{ name: "CPU", series: t.hosts.dev.cpu }]} height="h-24" />
            <TimeChart title="메모리" unit="pct" range={range} lines={[{ name: "메모리", series: t.hosts.dev.mem }]} height="h-24" />
            <TimeChart title="저장 공간" unit="pct" range={range} lines={[{ name: "저장 공간", series: t.hosts.dev.disk }]} height="h-24" />
          </div>
        )}
      </Trends>
    </>
  );
}

const SHORT: Record<HostKey, string> = { prod: "운영", voice: "무전", dev: "개발" };
const DOT = { ok: "bg-sd-positive", pending: "bg-sd-warning", firing: "bg-sd-critical", down: "bg-sd-critical", unknown: "bg-sd-fg-subtle" } as const;

/**
 * 상세 머리. 내려가며 그래프를 보는 동안에도 화면 위에 붙어 있어서, 지금 어느 서버를 보는지 잊지 않고
 * 폰에서는 맨 위 칸까지 올라가지 않고 바로 다른 서버로 바꾼다(넓은 화면은 서버 칸이 늘 보여 이름과 상태만)
 */
function PanelHead({ s, k, onSelect }: { s: ServerStatus; k: HostKey; onSelect: (k: HostKey) => void }) {
  return (
    // 스크롤 상자(ScrollPage)의 위 여백만큼 올려 붙인다. top-0 이면 여백 틈으로 지나가는 내용이 비친다
    <div className="sticky -top-6 z-20 rounded-t-2xl border-b border-sd-hairline bg-sd-surface/95 px-4 py-3 backdrop-blur sm:px-5 sm:py-4 md:-top-8">
      <div className="flex items-center gap-x-2.5 gap-y-1 sm:flex-wrap">
        <h2 className="hidden text-[16px] font-bold text-sd-fg sm:block">{COMPONENTS[k].name}</h2>
        <span className="hidden sm:inline-flex">
          <HealthPill health={healthOf(s, k)} />
        </span>
        <p className="hidden text-[12px] text-sd-fg-subtle sm:ml-auto sm:block">{COMPONENTS[k].about}</p>
        {/* 폰: 세 서버를 한 줄로. 점 색과 이름으로 상태를 같이 보여 준다 */}
        <div className="flex w-full gap-1 rounded-xl bg-sd-gray-200 p-1 sm:hidden" role="group" aria-label="서버 바꾸기">
          {(["prod", "voice", "dev"] as const).map((key) => {
            const h = healthOf(s, key);
            const on = key === k;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onSelect(key)}
                aria-pressed={on}
                aria-label={`${COMPONENTS[key].name}, ${h === "ok" ? "정상" : h === "pending" ? "기준 넘음" : h === "unknown" ? "확인 못 함" : h === "down" ? "응답 없음" : "경고"}`}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-[13px] font-semibold transition ${on ? "bg-sd-surface text-sd-fg shadow-sm" : "text-sd-fg-subtle"}`}
              >
                <span className={`size-2 rounded-full ${DOT[h]}`} aria-hidden />
                {SHORT[key]}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ServerPanel({ s, k, range, onRange, onSelect, strip }: { s: ServerStatus; k: HostKey; range: RangeKey; onRange: (r: RangeKey) => void; onSelect: (k: HostKey) => void; strip: Strip }) {
  return (
    <div id="server-panel" role="tabpanel" aria-labelledby={`tile-${k}`} className="rounded-2xl border border-sd-line bg-sd-surface">
      <PanelHead s={s} k={k} onSelect={onSelect} />
      <div className="space-y-9 px-4 py-6 sm:px-5">
        {k === "prod" && <Prod s={s} range={range} onRange={onRange} strip={strip} />}
        {k === "voice" && <Voice s={s} range={range} onRange={onRange} strip={strip} />}
        {k === "dev" && <Dev s={s} range={range} onRange={onRange} />}
      </div>
    </div>
  );
}

