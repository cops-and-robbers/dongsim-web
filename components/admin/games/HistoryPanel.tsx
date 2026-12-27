"use client";

import Link from "next/link";
import { memo } from "react";
import { useLazyLoadQuery } from "react-relay";
import type { AdminGameHistory } from "@/__generated__/AdminGameHistory.graphql";
import type { AdminGameHistoryPlaceName } from "@/__generated__/AdminGameHistoryPlaceName.graphql";
import type { AdminGameHistoryRadio } from "@/__generated__/AdminGameHistoryRadio.graphql";
import type { AdminGameHistoryMvp } from "@/__generated__/AdminGameHistoryMvp.graphql";
import type { AdminGameHistoryRecent } from "@/__generated__/AdminGameHistoryRecent.graphql";
import { AdminGameHistoryQuery } from "@/lib/admin/gql/AdminGameHistory";
import { AdminGameHistoryPlaceNameQuery } from "@/lib/admin/gql/AdminGameHistoryPlaceName";
import { AdminGameHistoryRadioQuery } from "@/lib/admin/gql/AdminGameHistoryRadio";
import { AdminGameHistoryMvpQuery } from "@/lib/admin/gql/AdminGameHistoryMvp";
import { AdminGameHistoryRecentQuery } from "@/lib/admin/gql/AdminGameHistoryRecent";
import { readRecentGame, RecentGameText } from "@/components/admin/RecentGame";
import { otherRecentText, type RecentText } from "@/lib/admin/recentGame";
import { useRecordRecent } from "@/components/admin/RecentViewed";
import { AreaCard } from "@/components/admin/games/AreaCard";
import { DetailHead, ExpandIcon, IconButton, Panel, Stats, Tag } from "@/components/admin/split/SplitParts";
import { gameEndedAt } from "@/lib/admin/format";
import { catchSummary, catchWords, endReasonLabel, startSide, teamName, teamsText } from "@/lib/admin/gameMode";
import { ModeTag } from "@/components/admin/games/ModeTag";
import { attachMvp, attachRadio, formatRadio, radioSummary } from "@/lib/admin/gameExtras";
import { dayName, durationText, kstClock, kstTimeOfDay } from "@/lib/admin/people";
import { useOptionalQuery } from "@/lib/admin/useOptionalQuery";

type History = AdminGameHistory["response"]["adminGameHistory"];
type Row = History["participants"][number] & { radioSeconds: number | null; isMvp: boolean };

/**
 * 끝난 판 상세 (#315, 시안 "경도 어드민 유저와 게임").
 * 누가 이겼는지와 끝난 이유를 글자와 팀 색으로만 보여 준다(캐릭터 그림은 정보를 더하지 않아 뺐다).
 * 위치, 결과 숫자 세 개, 팀별 기록, 경기 흐름 순서.
 * 팀 이름과 잡기 말은 모드를 따른다(#379, lib/admin/gameMode.ts). 좀비 판은 감염되면 팀이 바뀌어서 처음 편으로 나눈다
 */
// 두 칸 화면이 방 목록을 받을 때마다 따라 그리지 않게 memo 로 감싼다(#392)
export const HistoryPanel = memo(function HistoryPanel({ id, page = false, userHref }: { id: string; page?: boolean; userHref: (userId: string) => string }) {
  const data = useLazyLoadQuery<AdminGameHistory>(AdminGameHistoryQuery, { id });
  const h = data.adminGameHistory;
  const mode = h.gameMode;
  const zombie = mode === "ZOMBIE";
  const endedAt = gameEndedAt(h);
  useRecordRecent("history", id, { title: `${teamName(mode, h.winnerTeam)} 승`, detail: `지난 게임 · ${dayName(endedAt)} ${kstClock(endedAt)}` });

  // 무전 시간(BE #239)과 동네 이름(BE #241)은 운영에 아직 없을 수 있어 따로 읽는다. 없으면 그 칸만 빠진다
  const radio = useOptionalQuery<AdminGameHistoryRadio>(AdminGameHistoryRadioQuery, { id }, "radioSeconds");
  const place = useOptionalQuery<AdminGameHistoryPlaceName>(AdminGameHistoryPlaceNameQuery, { id }, "placeName", 0, {
    // 처음 보는 곳은 이름을 찾는 데 몇 초 걸려 첫 응답엔 비어 있을 수 있다
    retryWhile: (d) => d.adminGameHistory?.area != null && d.adminGameHistory.area.placeName == null,
  });
  // MVP 는 서버가 정한 값만 쓴다(BE #243). 운영에 아직 없으면 MVP 표시만 빠진다
  const mvp = useOptionalQuery<AdminGameHistoryMvp>(AdminGameHistoryMvpQuery, { id }, "isMvp");
  const rows = attachMvp(attachRadio(h.participants, radio.data?.adminGameHistory?.participants ?? null), mvp.data?.adminGameHistory?.participants ?? null) as Row[];
  // 참가자마다 이 판을 뺀 최근 판과 총 판수(BE #287). 이 판 말고도 하는 사람인지 유저 상세에 안 들어가고 본다. 운영에 아직 없으면 그 칸만 빠진다
  const recent = useOptionalQuery<AdminGameHistoryRecent>(AdminGameHistoryRecentQuery, { id }, "otherRecentGame");
  const othersBy = othersByUser(recent.data?.adminGameHistory?.participants);
  const returning = othersBy ? [...othersBy.values()].filter((o) => o.recent.kind !== "none").length : 0;
  const showRadio = radio.status === "ready" && rows.some((p) => p.team === "CHASER") && h.isEventGame !== true;

  const host = h.hostUserId ? h.participants.find((p) => p.userId === h.hostUserId)?.nickname : null;
  const cop = h.winnerTeam === "CHASER";
  // 인원은 명단(중도 퇴장자 포함) 기준. BE 집계는 종료 시점 잔존 인원만이라 퇴장자가 있으면 명단과 어긋나 보인다.
  // 몰수패처럼 명단이 비어 있는 옛 기록만 BE 집계로 돌아간다. 좀비 판은 처음 편으로 센다(감염되면 팀이 바뀐다)
  const count = (team: "CHASER" | "RUNNER") => rows.filter((p) => startSide(p) === team).length || (team === "CHASER" ? h.totalChaserCount : h.totalRunnerCount);
  const caught = catchSummary(h);

  return (
    <>
      <DetailHead
        title={
          <>
            <span className={cop ? "text-sd-info" : "text-sd-positive"}>{teamName(mode, h.winnerTeam)} 승</span>
            <span className="text-[17px] font-semibold tracking-normal text-sd-fg-subtle">{endReasonLabel(mode, h.endReason)}</span>
            <ModeTag mode={mode} always />
            {h.isEventGame && <Tag>이벤트</Tag>}
          </>
        }
        sub={[`${dayName(endedAt)} ${kstTimeOfDay(endedAt)}에 끝남`, host ? `${host} 님의 방` : null].filter(Boolean).join(" · ")}
        actions={!page && <IconButton label="이 판만 크게 보기" href={`/admin/games/history/${h.id}`}><ExpandIcon /></IconButton>}
      />

      <AreaCard
        area={h.area}
        placeName={place.data?.adminGameHistory?.area?.placeName ?? null}
        countryCode={place.data?.adminGameHistory?.area?.countryCode ?? null}
        shrinkTo={h.shrinkFinalRadiusInMeters}
        emptyText="좌표를 남기지 않던 때의 기록이라 위치가 없어요."
      />

      {/* 결과를 숫자 세 개로 줄였다. 잡힌 수는 잡힌(좀비는 감염된) 사람 수와 쫓기던 사람 수 */}
      <Panel>
        <Stats
          items={[
            { label: caught.label, value: caught.value, unit: caught.total == null ? "명" : `/ ${caught.total}명` },
            { label: "진행 시간", value: durationText(h.durationSeconds, true) },
            {
              label: zombie ? "처음 인원" : "인원",
              value: count("CHASER") + count("RUNNER"),
              unit: `명 (${teamsText(mode, count("CHASER"), count("RUNNER"))})`,
            },
          ]}
        />
      </Panel>

      <Panel title="기록" right={othersBy?.size ? `다른 게임도 한 사람 ${returning > 0 ? `${returning}명` : "없음"}` : undefined}>
        {rows.length === 0 ? (
          <p className="text-[13.5px] text-sd-fg-subtle">
            {h.endReason === "CHASER_FORFEITED" || h.endReason === "RUNNER_FORFEITED" ? "모두 게임을 떠나서 남은 참가자 기록이 없어요." : "참가자 기록이 없어요."}
          </p>
        ) : (
          <>
            <TeamRecord team="CHASER" mode={mode} rows={rows} showRadio={showRadio} others={othersBy} userHref={userHref} />
            <TeamRecord team="RUNNER" mode={mode} rows={rows} showRadio={showRadio} others={othersBy} userHref={userHref} />
            {showRadio && (
              <p className="mt-3 text-[12.5px] text-sd-fg-subtle">
                {radioSummary(rows).used > 0 ? `${teamName(mode, "CHASER")} 무전 합계 ${formatRadio(radioSummary(rows).totalSeconds)}. ` : ""}무전은 2분마다 세서 실제보다 한 번 접속에 최대 2분 적게 나와요.
              </p>
            )}
          </>
        )}
      </Panel>

      <FlowCard h={h} rows={rows} />
    </>
  );
});

// 횟수는 오른쪽 정렬 숫자로 쓴다. 점은 세어야 읽히고, 0과 6 이상에서 표기가 바뀌어 한 칸에 모양이 섞였다.
// 0은 "없음"이 아니라 실제 결과라 지우지 않고 흐리게 둔다. 그래야 0이 아닌 사람이 먼저 눈에 들어온다.
// MVP는 서버가 팀마다 한 명 고른 값(isMvp)을 그대로 단다. 앱 결과 화면과 같다(lib/admin/gameExtras.ts attachMvp)
function Count({ value }: { value: number }) {
  return <span className={`text-right text-[14px] tabular-nums ${value ? "font-bold text-sd-fg" : "text-sd-fg-subtle"}`}>{value}</span>;
}

/**
 * 팀 하나의 기록. 경찰과 도둑, 술래잡기는 끝난 뒤의 팀으로 나눈다(팀이 바뀌지 않는다).
 * 좀비는 처음 편으로 나눈다. 처음엔 생존자였다가 감염된 사람은 생존자 묶음에 "몇 시에 감염"을 달고, 감염된 뒤 감염시킨 수도 센다.
 * 그래야 "누가 처음 좀비였고, 누가 언제 감염됐고, 누가 끝까지 살았나"가 한 번에 읽힌다
 */
type Others = { recent: RecentText; games: number };

// 최근 다른 판과 총 판수는 사람마다 하나라 userId 로 묶는다. 탈퇴해서 유저가 없는 줄은 빠진다
function othersByUser(participants: AdminGameHistoryRecent["response"]["adminGameHistory"]["participants"] | undefined): Map<string, Others> | null {
  if (!participants) return null;
  const by = new Map<string, Others>();
  for (const p of participants) {
    if (p.userId && p.user) by.set(p.userId, { recent: otherRecentText(readRecentGame(p.otherRecentGame), p.user.gameCount), games: p.user.gameCount });
  }
  return by;
}

// 칸을 늘어놓을 폭이 되는지는 화면이 아니라 이 패널의 폭으로 본다(목록 옆 좁은 패널과 크게 보기가 같은 화면 폭일 수 있다).
// 좁으면 총 판수와 최근 다른 판을 닉네임 아래 둘째 줄로 내려 숫자 칸이 밀리지 않게 한다
const COLS = {
  plain: "grid-cols-[minmax(0,1fr)_56px]",
  radio: "grid-cols-[minmax(0,1fr)_56px_64px]",
  others: "grid-cols-[minmax(0,1fr)_56px] @lg:grid-cols-[minmax(0,1fr)_56px_48px_76px]",
  radioOthers: "grid-cols-[minmax(0,1fr)_56px_64px] @lg:grid-cols-[minmax(0,1fr)_56px_64px_48px_76px]",
};

function TeamRecord({ team, mode, rows, showRadio, others, userHref }: { team: "CHASER" | "RUNNER"; mode: string; rows: readonly Row[]; showRadio: boolean; others: Map<string, Others> | null; userHref: (id: string) => string }) {
  const cop = team === "CHASER";
  const zombie = mode === "ZOMBIE";
  const words = catchWords(mode);
  const members = rows.filter((p) => startSide(p) === team);
  if (members.length === 0) return null;
  // 좀비 판은 두 묶음 모두 감염시킨 수를 센다(감염된 생존자도 좀비가 돼 감염시킨다). 다른 모드는 쫓는 팀은 잡은 수, 쫓기는 팀은 잡힌 수
  const val = (p: Row) => (cop || zombie ? p.arrestCount : p.arrestedCount);
  const infectedAt = (p: Row) => (p.infectedAt ? Date.parse(p.infectedAt) : null);
  // 쫓는 팀은 잘한 순서(많이 잡을수록), 쫓기는 팀도 잘한 순서(덜 잡힐수록).
  // 좀비 판 생존자는 끝까지 산 사람 먼저, 그다음 늦게 감염된 사람 먼저(오래 버틴 순서)
  const sorted = [...members].sort((a, b) => {
    if (zombie && !cop) {
      const ia = infectedAt(a) ?? Infinity;
      const ib = infectedAt(b) ?? Infinity;
      if (ia !== ib) return ib - ia;
      return val(b) - val(a);
    }
    return cop || zombie ? val(b) - val(a) : val(a) - val(b);
  });
  // 무전은 쫓는 팀만 쓴다. 좀비 판은 감염된 생존자도 좀비가 돼 쓸 수 있어 두 묶음에 칸을 둔다
  const radioCol = showRadio && (cop || zombie);
  // 무전 칸이 있으면 쫓기는 팀에도 빈 칸을 두어 숫자가 같은 세로줄에 선다
  const cols = COLS[others ? (showRadio ? "radioOthers" : "others") : showRadio ? "radio" : "plain"];
  const survived = zombie && !cop ? members.filter((p) => !p.infectedAt && p.leftAt == null).length : null;
  const title = zombie ? (cop ? "처음 좀비" : "처음 생존자") : teamName(mode, team);
  return (
    <div className="@container [&+&]:mt-4 [&+&]:pt-3.5 [&+&]:shadow-[inset_0_1px_0_var(--sd-hairline)]">
      {/* 팀 이름과 칸 이름. 무엇을 세는지 칸 위에 적어 둔다 */}
      <div className={`-mx-2.5 mb-0.5 grid items-baseline gap-3 px-2.5 ${cols}`}>
        <span className="text-[13.5px] font-bold">
          <span className={cop ? "text-sd-info" : "text-sd-positive"}>{title}</span>
          <small className="ml-2 text-[12.5px] font-medium tabular-nums text-sd-fg-subtle">
            {members.length}명{survived != null ? ` 중 ${survived}명 생존` : ""}
          </small>
        </span>
        <span className="text-right text-[11.5px] font-semibold text-sd-fg-subtle">{cop || zombie ? words.did : words.got}</span>
        {showRadio && <span className="text-right text-[11.5px] font-semibold text-sd-fg-subtle">{radioCol ? "무전" : ""}</span>}
        {others && (
          <>
            <span className="hidden text-right text-[11.5px] font-semibold text-sd-fg-subtle @lg:block">총 판수</span>
            <span className="hidden whitespace-nowrap text-right text-[11.5px] font-semibold text-sd-fg-subtle @lg:block">최근 다른 게임</span>
          </>
        )}
      </div>
      {sorted.map((p, i) => {
        const v = val(p);
        const other = p.userId ? others?.get(p.userId) : undefined;
        const cells = (
          <>
            <span className="block min-w-0">
              <b className="flex min-w-0 items-center gap-1.5 font-semibold">
                <span className={`truncate ${p.userId ? "text-sd-fg" : "text-sd-fg-muted"}`}>{p.nickname}</span>
                {p.isMvp && <Tag tone="warn">MVP</Tag>}
                {p.userId == null && <Tag>탈퇴</Tag>}
                {p.infectedAt && <Tag tone="crit">{kstClock(p.infectedAt)} 감염</Tag>}
                {p.leftAt != null && <Tag tone="warn">중도 퇴장</Tag>}
              </b>
              {other && <RecentGameText value={other.recent} className="mt-0.5 flex w-fit text-[12.5px] font-normal @lg:hidden" label />}
            </span>
            <Count value={v} />
            {showRadio && !radioCol && <span aria-hidden />}
            {radioCol &&
              // 무전 0초는 "안 씀"(실제 결과), 값을 못 받았으면 "-"(모름). 좀비 판에서 끝까지 산 생존자는 쓸 수 없어 비운다
              (zombie && p.team === "RUNNER" ? (
                <span aria-hidden />
              ) : (
                <span className={`text-right text-[13px] tabular-nums ${p.radioSeconds ? "text-sd-fg" : "text-sd-fg-subtle"}`}>
                  {p.radioSeconds == null ? "-" : formatRadio(p.radioSeconds)}
                </span>
              ))}
            {others &&
              (other ? (
                <>
                  <span className={`hidden text-right text-[13px] tabular-nums @lg:block ${other.games > 1 ? "text-sd-fg" : "text-sd-fg-subtle"}`}>{other.games.toLocaleString("ko-KR")}</span>
                  <RecentGameText value={other.recent} className="hidden text-right text-[13px] @lg:block" />
                </>
              ) : (
                <span aria-hidden className="hidden @lg:col-span-2 @lg:block" />
              ))}
          </>
        );
        const cls = `-mx-2.5 grid items-center gap-3 rounded-[10px] px-2.5 py-[7px] text-[14px] ${cols}`;
        // 이벤트 게임은 나갔다 다시 들어올 수 있어 같은 사람이 두 줄이 된다. 회원 번호만으로는 열쇠가 겹친다
        return p.userId ? (
          <Link key={`${p.userId}-${i}`} href={userHref(p.userId)} className={`${cls} hover:bg-sd-pressed`}>
            {cells}
          </Link>
        ) : (
          // 탈퇴하면 회원 번호가 지워져(BE #223) 갈 회원 화면이 없다
          <div key={`left-${i}`} className={cls}>
            {cells}
          </div>
        );
      })}
    </div>
  );
}

// 서버에는 시작, 끝, 중간에 나간 시각, 좀비 판의 감염 시각이 있다. 그래서 그 순간들을 시간 막대 위에 찍는다.
// 체포 시각은 기록되지 않는다(경찰과 도둑, 술래잡기). 감염은 빨강, 나감은 주황으로 나누고 아래 글에도 같은 순서로 적는다(색만으로 뜻을 전하지 않는다)
function FlowCard({ h, rows }: { h: History; rows: readonly Row[] }) {
  const mode = h.gameMode;
  const end = Date.parse(gameEndedAt(h));
  const start = h.startedAt ? Date.parse(h.startedAt) : end - h.durationSeconds * 1000;
  const span = Math.max(1, end - start);
  const marks = [
    ...rows.filter((p) => p.infectedAt != null).map((p) => ({ p, at: Date.parse(p.infectedAt as string), kind: "infect" as const })),
    ...rows.filter((p) => p.leftAt != null).map((p) => ({ p, at: Date.parse(p.leftAt as string), kind: "left" as const })),
  ].sort((a, b) => a.at - b.at);
  const infected = marks.filter((m) => m.kind === "infect").length;
  const sub = [h.roundNumber != null ? `${h.roundNumber}라운드` : null, h.locationRevealIntervalMinutes != null ? `위치 공개 ${h.locationRevealIntervalMinutes}분마다` : null].filter(Boolean).join(" · ");
  const say = (m: (typeof marks)[number]) =>
    m.kind === "infect"
      ? `${m.p.nickname} ${kstClock(m.p.infectedAt as string)}에 감염`
      : `${m.p.nickname}(${teamName(mode, startSide(m.p))}) ${kstClock(m.p.leftAt as string)}에 나감`;
  return (
    <Panel title="경기 흐름" right={sub || undefined}>
      <div className="relative mt-1 h-2 rounded-full bg-sd-gray-200">
        <span className={`absolute inset-y-0 left-0 right-0 rounded-full ${h.winnerTeam === "CHASER" ? "bg-sd-info/30" : "bg-sd-positive/30"}`} />
        {marks.map((m, i) => {
          const x = Math.min(100, Math.max(0, ((m.at - start) / span) * 100));
          return (
            <span
              key={i}
              title={say(m)}
              className={`absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-sd-surface ${m.kind === "infect" ? "bg-sd-critical" : "bg-sd-warning"}`}
              style={{ left: `${x}%` }}
            />
          );
        })}
      </div>
      <div className="mt-1.5 flex justify-between text-[12.5px] tabular-nums text-sd-fg-subtle">
        <span>{h.startedAt ? `${kstClock(h.startedAt)} 시작` : "시작"}</span>
        <span>{kstClock(gameEndedAt(h))} 끝</span>
      </div>
      {infected > 0 && (
        <p className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-sd-fg-subtle">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-sd-critical" aria-hidden />
            감염 {infected}명
          </span>
          {marks.length > infected && (
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-sd-warning" aria-hidden />
              나감 {marks.length - infected}명
            </span>
          )}
        </p>
      )}
      <p className="mt-3 text-[13px] leading-relaxed text-sd-fg-muted">
        {marks.length === 0 ? (mode === "ZOMBIE" ? "감염되거나 중간에 나간 사람이 없어요." : "중간에 나간 사람이 없어요.") : marks.map(say).join(", ")}
      </p>
    </Panel>
  );
}
