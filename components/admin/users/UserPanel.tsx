"use client";

import Link from "next/link";
import { useEffect, useMemo, useReducer, useState } from "react";
import { fetchQuery, useLazyLoadQuery, useRelayEnvironment } from "react-relay";
import type { AdminUser } from "@/__generated__/AdminUser.graphql";
import type { AdminUserGameHistories, AdminUserGameHistories$data } from "@/__generated__/AdminUserGameHistories.graphql";
import type { AdminUserGameCount } from "@/__generated__/AdminUserGameCount.graphql";
import type { AdminUserRadio } from "@/__generated__/AdminUserRadio.graphql";
import type { AdminUserPlayCountries } from "@/__generated__/AdminUserPlayCountries.graphql";
import type { AdminRoomMode } from "@/__generated__/AdminRoomMode.graphql";
import { AdminRoomModeQuery } from "@/lib/admin/gql/AdminRoomMode";
import { AdminUserQuery } from "@/lib/admin/gql/AdminUser";
import { AdminUserGameHistoriesQuery } from "@/lib/admin/gql/AdminUserGameHistories";
import { AdminUserGameCountQuery } from "@/lib/admin/gql/AdminUserGameCount";
import { AdminUserRadioQuery } from "@/lib/admin/gql/AdminUserRadio";
import { AdminUserPlayCountriesQuery } from "@/lib/admin/gql/AdminUserPlayCountries";
import { CountryFlag, CountryTag } from "@/components/admin/CountryFlag";
import { countryName, summarizeCountries } from "@/lib/admin/country";
import { useRecordRecent } from "@/components/admin/RecentViewed";
import { DEVICE_LABEL, SOCIAL_LABEL, labelOf } from "@/lib/admin/format";
import { assignsTeamsAtStart, catchWords, endReasonLabel, teamName } from "@/lib/admin/gameMode";
import { ModeTag } from "@/components/admin/games/ModeTag";
import { formatRadio } from "@/lib/admin/gameExtras";
import { isFieldNotDeployed } from "@/lib/admin/notDeployed";
import { ago, dayName, durationText, groupInOrder, kstClock, kstDay, kstTimeOfDay, sinceDay } from "@/lib/admin/people";
import { fetchStaffIds, setStaff } from "@/lib/admin/staffClient";
import { participationKey, userInterval } from "@/lib/admin/refreshPlan";
import { useLiveRefresh } from "@/lib/admin/useLiveRefresh";
import { useOptionalQuery } from "@/lib/admin/useOptionalQuery";
import { finishedGamesReducer, gameOutcome, initialFinishedGames, limitFor, recordCounted, shownGames } from "@/lib/admin/userGames";
import { ChevronIcon, CopyText, DetailHead, DetailState, ExpandIcon, IconButton, KV, LiveDot, Panel, PersonAvatar, Stats, Tag } from "@/components/admin/split/SplitParts";

type Game = NonNullable<AdminUserGameHistories$data["adminUser"]>["gameHistories"][number];

/**
 * 유저 상세 칸 (#315, 시안 "경도 어드민 유저와 게임").
 * 위에서부터 운영진이 묻는 순서다. 지금 게임 중인가(있을 때만), 했나, 얼마나 했나, 최근에도 하나(숫자 세 칸),
 * 어떤 판을 했나(게임 기록), 자주 보지 않는 계정 정보와 운영진 스위치는 맨 아래
 */
export function UserPanel({ id, page = false, gamesHref }: { id: string; page?: boolean; gamesHref: (gameResultId: string) => string }) {
  const environment = useRelayEnvironment();
  const data = useLazyLoadQuery<AdminUser>(AdminUserQuery, { id }, { fetchPolicy: "store-and-network" });
  // 지금 들어가 있는 방은 앱에서 바뀌어 뒤에서 다시 읽는다. 방에 있으면 30초, 없으면 5분마다(lib/admin/refreshPlan.ts). 실패해도 보던 화면은 그대로 둔다
  const live = useLiveRefresh(userInterval(!!data.adminUser?.participations[0]));
  useEffect(() => {
    if (live === 0) return;
    fetchQuery<AdminUser>(environment, AdminUserQuery, { id }, { fetchPolicy: "network-only" }).toPromise().catch(() => {});
  }, [environment, id, live]);
  const user = data.adminUser;
  useRecordRecent("user", id, user ? { title: user.nickname, detail: `유저 ID ${user.id}` } : null);
  // 게임 기록, 플레이 국가, 무전 시간은 판이 끝날 때만 바뀐다. 열 때 한 번 읽고, 이 사람의 방이나 방 상태가 바뀌었을 때만 다시 읽는다(#381)
  const roomKey = participationKey(data.adminUser?.participations[0]);
  const games = useUserGames(id, roomKey);
  // 총 판수(BE #287). 운영에 아직 없거나 못 받으면 예전처럼 받은 줄 수로 적는다("20+")
  const count = useOptionalQuery<AdminUserGameCount>(AdminUserGameCountQuery, { id }, "gameCount", roomKey);
  // 모드는 대기 중에만 방장이 바꿀 수 있어, 대기 중일 때만 방 정보와 같은 차례로 다시 읽는다
  const roomMode = useRoomMode(data.adminUser?.participations[0]?.gameId ?? null, data.adminUser?.participations[0]?.status === "WAITING" ? live : roomKey);

  if (!user) return <DetailState title="유저를 찾을 수 없어요" body="탈퇴했거나 잘못된 주소일 수 있어요." art="robber" />;

  const room = user.participations[0];
  const view = games.view;
  // 좀비 대기실은 팀이 아직 없다(시작할 때 서버가 뽑는다). 모드를 모르는 동안에는 팀을 적지 않는다(틀린 이름보다 비어 있는 게 낫다)
  const roomTeam = room?.team && roomMode && !(room.status === "WAITING" && assignsTeamsAtStart(roomMode)) ? teamName(roomMode, room.team) : null;
  const last = view?.rows[0];
  const listed = view ? (view.hasMore || view.capped ? `${view.rows.length}+` : view.rows.length) : games.failure === "not-deployed" ? "-" : "…";
  const total = count.data?.adminUser?.gameCount ?? (count.status === "loading" ? "…" : listed);
  return (
    <>
      <DetailHead
        lead={<PersonAvatar id={user.id} size={56} />}
        title={
          <>
            {user.nickname}
            {user.role === "ADMIN" && <Tag tone="acc">운영자</Tag>}
          </>
        }
        sub={<CopyText text={user.id}>유저 ID {user.id}</CopyText>}
        actions={!page && <IconButton label="이 유저만 크게 보기" href={`/admin/users/${user.id}`}><ExpandIcon /></IconButton>}
      />

      {room && (
        // 지금 들어가 있는 방이 있을 때만. 누르면 그 방으로 간다
        <Link href={`/admin/games?room=${room.gameId}`} className="flex w-full items-center gap-3 rounded-[14px] bg-sd-surface px-[18px] py-3.5 shadow-[0_1px_2px_rgba(2,32,71,0.04)] transition-colors hover:bg-sd-fill">
          <LiveDot live={room.status !== "WAITING"} />
          <span className="flex-1 text-[14px] text-sd-fg">
            <b className="font-bold">{room.inviteCode}</b> 방에서 {room.status !== "WAITING" ? "게임 중" : "대기 중"}이에요
            {roomTeam ? ` · ${roomTeam}` : ""}
            {room.isHost ? " · 방장" : ""}
          </span>
          <ModeTag mode={roomMode} />
          <span className="text-sd-fg-subtle">
            <ChevronIcon />
          </span>
        </Link>
      )}

      <Panel>
        <Stats
          items={[
            { label: "가입", value: sinceDay(user.createdAt) },
            { label: "끝난 게임", value: total, unit: "판" },
            { label: "마지막 게임", value: last?.endedAt ? ago(last.endedAt) : view ? "아직 안 함" : "…" },
          ]}
        />
        <PlayCountryRow userId={user.id} roomKey={roomKey} />
      </Panel>

      <GamesCard games={games} gamesHref={gamesHref} />

      <AccountCard user={user} roomKey={roomKey} />
    </>
  );
}

/* ─── 주로 플레이하는 국가 ─── */

// 해외 유저 문의가 오면 어느 나라에서 플레이하는 사람인지가 먼저 필요하다(#319). 국가는 플레이 구역에서 나온 값이라 국적이 아니다.
// 운영에 아직 없으면(BE #241) 이 줄만 빠지고, 판이 끝날 때만 바뀌어 방 상태가 바뀔 때만 다시 읽는다
function PlayCountryRow({ userId, roomKey }: { userId: string; roomKey: string }) {
  const { data, status } = useOptionalQuery<AdminUserPlayCountries>(AdminUserPlayCountriesQuery, { id: userId }, "playCountries", roomKey);
  if (status === "not-deployed" || (status === "error" && !data)) return null;
  const list = data?.adminUser?.playCountries;
  const s = list ? summarizeCountries(list) : null;
  return (
    <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-t border-sd-hairline pt-3.5">
      <span className="text-[12.5px] text-sd-fg-subtle">주로 플레이하는 국가</span>
      {!s ? (
        <span aria-busy className="inline-block h-4 w-28 animate-pulse rounded bg-sd-gray-200 align-middle" />
      ) : s.main ? (
        <>
          <span className="inline-flex items-center gap-1.5 text-[15px] font-bold text-sd-fg">
            <CountryFlag code={s.main.countryCode} size={14} />
            {countryName(s.main.countryCode)}
          </span>
          <span className="text-[13px] tabular-nums text-sd-fg-subtle">
            {s.known === s.main.games ? `${s.main.games}판 모두` : `${s.known}판 중 ${s.main.games}판`}
          </span>
          {(s.others.length > 0 || s.pending > 0) && (
            <span className="flex w-full flex-wrap items-center gap-x-2.5 gap-y-1 text-[12.5px] text-sd-fg-subtle">
              {s.others.length > 0 && <span>그 외</span>}
              {s.others.slice(0, 2).map((c) => (
                <span key={c.countryCode} className="inline-flex items-center gap-1 tabular-nums">
                  <CountryTag code={c.countryCode} variant="inline" /> {c.games}판
                </span>
              ))}
              {s.others.length > 2 && <span>외 {s.others.length - 2}개국</span>}
              {s.pending > 0 && <span className="tabular-nums" title="처음 보는 구역은 나라를 찾는 데 시간이 걸려요. 다시 열면 채워져요">확인 중 {s.pending}판</span>}
            </span>
          )}
        </>
      ) : s.pending > 0 ? (
        <span className="text-[13.5px] text-sd-fg-muted">확인 중이에요 ({s.pending}판)</span>
      ) : (
        <span className="text-[13.5px] text-sd-fg-subtle">아직 끝난 게임이 없어요</span>
      )}
    </div>
  );
}

/* ─── 게임 기록 ─── */

/** 지금 방의 모드. refreshKey 가 바뀌면 다시 읽는다. 못 읽으면 null */
function useRoomMode(gameId: string | null, refreshKey: number | string): string | null {
  const environment = useRelayEnvironment();
  const [mode, setMode] = useState<{ gameId: string; mode: string } | null>(null);
  useEffect(() => {
    if (!gameId) return;
    let active = true;
    fetchQuery<AdminRoomMode>(environment, AdminRoomModeQuery, { id: gameId }, { fetchPolicy: "network-only" })
      .toPromise()
      .then((d) => active && d?.adminGame && setMode({ gameId, mode: d.adminGame.gameMode }))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [environment, gameId, refreshKey]);
  return gameId && mode?.gameId === gameId ? mode.mode : null;
}

function useUserGames(userId: string, roomKey: string) {
  const environment = useRelayEnvironment();
  const [state, dispatch] = useReducer(finishedGamesReducer<Game>, initialFinishedGames);
  const { expanded, attempt, loaded, failure } = state;
  // 판이 끝날 때만 늘어나서, 이 사람의 방 상태가 바뀌었을 때(roomKey)만 다시 읽는다
  useEffect(() => {
    let active = true;
    fetchQuery<AdminUserGameHistories>(environment, AdminUserGameHistoriesQuery, { id: userId, limit: limitFor(expanded) }, { fetchPolicy: "network-only" })
      .toPromise()
      .then((data) => active && dispatch({ type: "loaded", games: data?.adminUser?.gameHistories ?? [], expanded }))
      .catch((error: Error) => active && dispatch({ type: "failed", notDeployed: isFieldNotDeployed(error.message, "gameHistories"), expanded }));
    return () => {
      active = false;
    };
  }, [environment, userId, expanded, attempt, roomKey]);
  const view = loaded ? shownGames(loaded.games, loaded.expanded) : null;
  return { view, failure, expanded, expand: () => dispatch({ type: "expand" }), retry: () => dispatch({ type: "retry" }) };
}

function GamesCard({ games, gamesHref }: { games: ReturnType<typeof useUserGames>; gamesHref: (id: string) => string }) {
  const { view, failure } = games;
  const wins = view ? view.rows.filter((g) => gameOutcome(g) === "win").length : 0;
  const days = useMemo(() => (view ? groupInOrder(view.rows, (g) => (g.endedAt ? kstDay(g.endedAt) : "-")) : []), [view]);

  return (
    <Panel
      title="게임 기록"
      sub={view && view.rows.length > 0 ? view.countLabel : undefined}
      right={view && view.rows.length > 0 ? `${view.rows.length === 1 ? "1판" : `최근 ${view.rows.length}판`} 중 ${wins}승` : undefined}
    >
      {failure === "not-deployed" ? (
        <p className="py-6 text-center text-[13.5px] text-sd-fg-subtle">서버 업데이트가 끝나면 게임 기록을 볼 수 있어요. 따로 할 일은 없어요.</p>
      ) : !view ? (
        failure === "other" ? (
          <div className="py-6 text-center text-[13.5px] text-sd-fg-subtle">
            불러오지 못했어요.{" "}
            <button type="button" onClick={games.retry} className="font-semibold text-accent hover:underline">
              다시 불러오기
            </button>
          </div>
        ) : (
          <div aria-busy className="space-y-2.5 py-1">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="h-5 animate-pulse rounded bg-sd-gray-200" />
            ))}
          </div>
        )
      ) : view.rows.length === 0 ? (
        <DetailState title="아직 끝난 게임이 없어요" body="8월 14일 밤 이후 게임만 볼 수 있어요." art="robber" />
      ) : (
        <>
          {days.map((d) => (
            <div key={d.key}>
              <p className="pt-3 pb-1 text-[12.5px] font-semibold text-sd-fg-subtle first:pt-0">{d.items[0].endedAt ? dayName(d.items[0].endedAt) : "시각 기록 없음"}</p>
              {d.items.map((g) => (
                <GameLine key={g.gameResultId} game={g} href={gamesHref(g.gameResultId)} />
              ))}
            </div>
          ))}
          {view.hasMore && (
            <div className="mt-3">
              {failure === "more" && (
                <p role="alert" className="mb-2 text-center text-[13px] text-sd-critical">
                  더 불러오지 못했어요. 다시 눌러 주세요.
                </p>
              )}
              <button
                type="button"
                onClick={games.expand}
                disabled={games.expanded}
                className="w-full rounded-[10px] bg-sd-gray-200 px-3.5 py-2.5 text-[14px] font-semibold text-sd-fg transition-colors hover:bg-sd-gray-300 disabled:opacity-60"
              >
                {games.expanded ? "불러오는 중이에요" : "100판까지 더 보기"}
              </button>
            </div>
          )}
          <p className="mt-3 text-[12.5px] text-sd-fg-subtle">{view.capped ? "최근 100판까지만 볼 수 있어요. " : ""}8월 14일 밤 이후 게임만 볼 수 있어요.</p>
        </>
      )}
    </Panel>
  );
}

// 신고된 판을 찾을 때 시각과 팀이 먼저 필요해서 그 순서다. 기록 칸은 쫓는 팀이면 잡은 횟수, 쫓기는 팀이면 잡힌 횟수.
// 팀 이름과 잡기 말은 모드를 따른다(#379). 좀비 판의 팀은 끝날 때의 팀이라 감염된 생존자는 좀비로 온다.
// 잡힌 횟수가 있는 좀비는 처음엔 생존자였다가 감염된 사람이라 "감염" 꼬리표를 단다
function GameLine({ game, href }: { game: Game; href: string }) {
  const outcome = gameOutcome(game);
  const mode = game.gameMode;
  const zombie = mode === "ZOMBIE";
  const cop = game.team === "CHASER";
  const infected = zombie && cop && game.arrestedCount > 0;
  const words = catchWords(mode);
  const record = !recordCounted(game.endedAt)
    ? null
    : cop
      ? `${words.did} ${game.arrestCount}회`
      : zombie
        ? null // 끝까지 산 생존자는 잡은 수도 잡힌 수도 없다
        : `${words.got} ${game.arrestedCount}회`;
  const meta = [record, endReasonLabel(mode, game.endReason), game.durationSeconds != null ? durationText(game.durationSeconds) : null].filter(Boolean).join(" · ");
  // 넓으면 한 줄, 폰처럼 좁으면 설명을 둘째 줄로 내려 잘리지 않게 한다
  return (
    <Link
      href={href}
      className="-mx-2.5 grid w-[calc(100%+20px)] grid-cols-[44px_44px_minmax(0,1fr)_auto] items-center gap-x-2.5 gap-y-0.5 rounded-[10px] px-2.5 py-2 transition-colors hover:bg-sd-pressed sm:grid-cols-[44px_44px_64px_minmax(0,1fr)_auto]"
    >
      <time className="text-[13px] tabular-nums text-sd-fg-subtle">{game.endedAt ? kstClock(game.endedAt) : "-"}</time>
      <span className={`whitespace-nowrap text-[13px] font-bold ${cop ? "text-sd-info" : "text-sd-positive"}`}>{teamName(mode, game.team)}</span>
      <span className={"whitespace-nowrap " + (outcome === "win" ? "font-bold text-sd-fg" : outcome === "left" ? "font-semibold text-sd-warning" : "font-medium text-sd-fg-subtle")}>
        {outcome === "win" ? "승리" : outcome === "lose" ? "패배" : outcome === "left" ? "중도 퇴장" : "-"}
      </span>
      <span className="flex justify-end gap-1 sm:col-start-5 sm:row-start-1">
        {infected && <Tag tone="crit">감염</Tag>}
        {game.isMvp && <Tag tone="warn">MVP</Tag>}
        <ModeTag mode={mode} />
        {game.isHost && <Tag>방장</Tag>}
        {game.isEventGame && <Tag>이벤트</Tag>}
      </span>
      <span className="col-span-2 col-start-3 truncate text-[13.5px] tabular-nums text-sd-fg-muted sm:col-span-1 sm:col-start-4 sm:row-start-1">{meta}</span>
    </Link>
  );
}

/* ─── 계정 ─── */

type UserData = NonNullable<AdminUser["response"]["adminUser"]>;

// 자주 보지 않는 정보라 아래에 모았다. 약관은 위치 서비스에 동의하지 않으면 게임을 못 해서 그때만 빨갛다
function AccountCard({ user, roomKey }: { user: UserData; roomKey: string }) {
  const radio = useOptionalQuery<AdminUserRadio>(AdminUserRadioQuery, { id: user.id }, "radioSeconds", roomKey);
  const radioSeconds = radio.data?.adminUser?.radioSeconds;
  const year = new Date(Date.parse(user.createdAt) + 9 * 3600_000).getUTCFullYear();
  const [, m, d] = kstDay(user.createdAt).split("-").map(Number);
  const requiredOk = user.termsOfServiceAgreed && user.privacyPolicyAgreed && user.locationTermsAgreed;
  return (
    <Panel title="계정">
      <KV label="로그인">{labelOf(SOCIAL_LABEL, user.socialType)}</KV>
      <KV label="가입일">
        <span className="tabular-nums">
          {year}년 {m}월 {d}일 {kstTimeOfDay(user.createdAt)}
        </span>
      </KV>
      <KV label="기기">{user.device ? labelOf(DEVICE_LABEL, user.device.deviceType) : <span className="text-sd-fg-subtle">미등록</span>}</KV>
      <KV label="필수 약관">
        {requiredOk ? (
          "모두 동의"
        ) : (
          <span className="text-sd-critical">{!user.locationTermsAgreed ? "위치 서비스 동의 안 함" : "동의 안 한 약관 있음"}</span>
        )}
      </KV>
      <KV label="마케팅 수신">{user.allowMarketingPush ? "받음" : <span className="text-sd-fg-subtle">안 받음</span>}</KV>
      {radio.status !== "not-deployed" && (
        <KV label="무전 사용" hint="경찰일 때 쓴 시간을 모두 더해요. 2분마다 세서 조금 적게 나와요">
          {radioSeconds != null ? <span className="tabular-nums">{formatRadio(radioSeconds)}</span> : <span className="text-sd-fg-subtle">-</span>}
        </KV>
      )}
      <StaffRow userId={user.id} isAdmin={user.role === "ADMIN"} />
    </Panel>
  );
}

// 팀원 계정이나 시험 계정을 지표에서 뺄 때 쓴다. 누르는 즉시 바뀐다
function StaffRow({ userId, isAdmin }: { userId: string; isAdmin: boolean }) {
  const [on, setOn] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (isAdmin) return;
    let alive = true;
    fetchStaffIds().then(
      (ids) => alive && setOn(ids.has(userId)),
      () => alive && setOn(null),
    );
    return () => {
      alive = false;
    };
  }, [userId, isAdmin]);

  const toggle = async () => {
    if (on === null) return;
    const next = !on;
    setOn(next);
    setBusy(true);
    setError(null);
    try {
      await setStaff(userId, next);
    } catch (e) {
      setOn(!next);
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <KV
      label={<span className="font-semibold text-sd-fg">운영진 계정</span>}
      hint={
        error ? (
          <span className="text-sd-critical">{error}</span>
        ) : isAdmin ? (
          "관리자 권한이 있어 자동으로 지표에서 빠져요"
        ) : (
          "켜면 이 계정을 지표에서 빼요. 팀원이나 테스트 계정일 때 켜요"
        )
      }
    >
      {isAdmin ? (
        <span className="rounded-md bg-sd-gray-200 px-2 py-0.5 text-[12px] font-bold text-sd-fg-muted">자동</span>
      ) : (
        <button
          type="button"
          role="switch"
          aria-checked={on === true}
          aria-label="운영진 계정"
          disabled={on === null || busy}
          onClick={() => void toggle()}
          className={`relative h-[26px] w-11 shrink-0 rounded-full transition-colors disabled:opacity-40 ${on ? "bg-accent" : "bg-sd-gray-300"}`}
        >
          <span className={`absolute top-[3px] h-5 w-5 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.2)] transition-transform ${on ? "translate-x-[21px]" : "translate-x-[3px]"} left-0`} />
        </button>
      )}
    </KV>
  );
}
