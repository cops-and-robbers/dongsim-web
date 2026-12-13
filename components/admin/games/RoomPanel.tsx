"use client";

import Link from "next/link";
import { memo, useEffect } from "react";
import { fetchQuery, graphql, useFragment, useLazyLoadQuery, useRelayEnvironment } from "react-relay";
import type { AdminGame } from "@/__generated__/AdminGame.graphql";
import type { AdminGamePlaceName } from "@/__generated__/AdminGamePlaceName.graphql";
import type { RoomPanel_area$key } from "@/__generated__/RoomPanel_area.graphql";
import type { RoomPanel_live$data, RoomPanel_live$key } from "@/__generated__/RoomPanel_live.graphql";
import type { RoomPanel_settings$key } from "@/__generated__/RoomPanel_settings.graphql";
import { AdminGameQuery } from "@/lib/admin/gql/AdminGame";
import { AdminGamePlaceNameQuery } from "@/lib/admin/gql/AdminGamePlaceName";
import { useRecordRecent } from "@/components/admin/RecentViewed";
import { AreaCard } from "@/components/admin/games/AreaCard";
import { FieldOpsCard } from "@/components/admin/games/FieldOpsCard";
import { DetailHead, DetailState, ExpandIcon, IconButton, KV, LiveDot, Panel, Stats, Tag } from "@/components/admin/split/SplitParts";
import { isActive } from "@/lib/admin/eventGame";
import { assignsTeamsAtStart, caughtLabel, modeLabel, teamName } from "@/lib/admin/gameMode";
import { ModeTag } from "@/components/admin/games/ModeTag";
import { kstTimeOfDay } from "@/lib/admin/people";
import { areaKey, roomInterval } from "@/lib/admin/refreshPlan";
import { useLiveRefresh } from "@/lib/admin/useLiveRefresh";
import { useOptionalQuery } from "@/lib/admin/useOptionalQuery";

type Person = RoomPanel_live$data["participants"][number];

// 방 상세는 화면 조각마다 자기가 쓰는 칸을 프래그먼트로 적는다(#390). 다시 읽은 값이 스토어를 바꾸면
// 값이 바뀐 조각만 다시 그린다. 예전에는 조회 하나로 다 받아 화면에 안 쓰는 칸(판 결과, 시작 시각 등)까지 받았다

// 머리, 숫자, 현장 운영, 명단, 라운드. 방에서 자주 바뀌는 칸이다
const liveFragment = graphql`
  fragment RoomPanel_live on AdminGame {
    id
    inviteCode
    status
    gameMode
    isEventGame
    createdAt
    maxParticipants
    participants {
      userId
      nickname
      team
      status
      isHost
    }
    results {
      roundNumber
      winnerTeam
    }
  }
`;

// 구역. 대기 중에 방장이 바꿀 수 있고 게임 중에는 그대로다. 이 칸이 바뀔 때만 지도를 다시 그린다
const areaFragment = graphql`
  fragment RoomPanel_area on AdminGame {
    id
    area {
      areaType
      playgroundCenterLat
      playgroundCenterLng
      playgroundRadiusInMeters
      jailCenterLat
      jailCenterLng
      jailRadiusInMeters
      playgroundPolygon {
        latitude
        longitude
      }
      jailPolygon {
        latitude
        longitude
      }
    }
  }
`;

// 설정. 바꿀 수 없고 확인만 하는 값이다
const settingsFragment = graphql`
  fragment RoomPanel_settings on AdminGame {
    gameMode
    isEventGame
    maxParticipants
    roundDurationMinutes
    locationRevealIntervalMinutes
    chaserWaitMinutes
  }
`;

/**
 * 지금 열린 방 상세 (#315, 시안 "경도 어드민 유저와 게임").
 * 방에서 가장 궁금한 건 지금 몇 명이 어떤 상태인지다. 행사 부스에서는 이 숫자를 보며 운영진 도둑을 더 넣을지 정한다.
 * 그다음 부스에서 하는 일(현장 운영), 명단, 라운드 흐름, 바꿀 수 없는 설정 순서.
 * 팀 이름과 숫자는 모드를 따른다(#379). 좀비는 시작할 때 서버가 좀비를 뽑아 대기 중에는 팀을 나누지 않는다
 * 두 칸 화면은 왼쪽 방 목록을 받을 때마다 다시 그려진다. 받는 값이 같으면 따라 그리지 않게 memo 로 감싼다(#392)
 */
export const RoomPanel = memo(function RoomPanel({ id, page = false, userHref }: { id: string; page?: boolean; userHref: (userId: string) => string }) {
  const data = useLazyLoadQuery<AdminGame>(AdminGameQuery, { id }, { fetchPolicy: "store-and-network" });
  const game = data.adminGame;
  useRecordRecent("game", id, game ? { title: game.inviteCode, detail: `게임 ID ${game.id}` } : null);

  if (!game)
    return (
      <DetailState
        title="이 방은 이제 없어요"
        body="방은 모두 나가면 사라져요. 끝난 판은 게임 목록의 끝난 게임에서 볼 수 있어요."
        art="robber"
        action={
          <Link href="/admin/games" className="rounded-[10px] bg-sd-gray-200 px-3.5 py-2 text-[14px] font-semibold text-sd-fg hover:bg-sd-gray-300">
            게임 목록으로
          </Link>
        }
      />
    );

  return (
    <>
      <RoomRefresh id={id} status={game.status} />
      <RoomHead game={game} page={page} />
      <RoomArea game={game} />
      <RoomBody game={game} userHref={userHref} />
      <RoomSettings game={game} />
    </>
  );
});

/**
 * 방을 다시 읽는 곳. 아무것도 그리지 않는다.
 * 방 상태는 앱에서 바뀐다. 이 방을 다시 읽는 곳은 여기 하나다(#381). 예전에는 현장 운영 카드가 같은 조회를 15초마다 따로 읽었다.
 * 대기 중에는 곧 시작해서 15초, 게임 중에는 30초마다 읽고, 게임 중에는 입력이 없어도 멈추지 않는다(lib/admin/refreshPlan.ts).
 * 타이머가 돌 때마다 이 컴포넌트만 다시 그려진다. 예전처럼 방 상세 맨 위에 두면 값이 그대로여도 지도까지 전부 다시 그렸다(#390).
 * 받은 값이 스토어를 바꾸면 값이 바뀐 조각만 다시 그린다. 실패해도 보던 화면은 그대로 둔다
 */
function RoomRefresh({ id, status }: { id: string; status: string }) {
  const environment = useRelayEnvironment();
  const live = useLiveRefresh(roomInterval(status), { always: status === "IN_PROGRESS" });
  useEffect(() => {
    if (live === 0) return;
    fetchQuery<AdminGame>(environment, AdminGameQuery, { id }, { fetchPolicy: "network-only" }).toPromise().catch(() => {});
  }, [environment, id, live]);
  return null;
}

function derive(game: RoomPanel_live$data) {
  const playing = game.status === "IN_PROGRESS";
  const mode = game.gameMode;
  const chaser = teamName(mode, "CHASER");
  const runner = teamName(mode, "RUNNER");
  const caught = caughtLabel(mode);
  // 좀비 대기실은 팀이 정해지지 않았다. 팀 값이 와도 시작 때 다시 뽑으니 한 묶음으로 본다
  const oneGroup = !playing && assignsTeamsAtStart(mode);
  const host = game.participants.find((p) => p.isHost);
  const police = oneGroup ? [] : game.participants.filter((p) => p.team === "CHASER");
  const robbers = oneGroup ? [] : game.participants.filter((p) => p.team === "RUNNER");
  const undecided = game.participants.filter((p) => !police.includes(p) && !robbers.includes(p));
  const jailed = robbers.filter((p) => p.status === "JAILED").length;
  const round = game.results.length + (playing ? 1 : 0);
  const sub = [host ? `방장 ${host.nickname}` : null, `${kstTimeOfDay(game.createdAt)}에 만듦`, playing && round > 0 ? `${round}라운드째` : null].filter(Boolean).join(" · ");

  return { playing, mode, chaser, runner, caught, oneGroup, police, robbers, undecided, jailed, round, sub };
}

function RoomHead({ game: ref, page }: { game: RoomPanel_live$key; page: boolean }) {
  const game = useFragment(liveFragment, ref);
  const { playing, mode, sub } = derive(game);
  return (
    <DetailHead
      title={
        <>
          <span className="tracking-[0.06em] tabular-nums">{game.inviteCode}</span>
          <span className={`inline-flex items-center gap-1.5 text-[13px] font-semibold tracking-normal ${playing ? "text-sd-positive" : "text-sd-fg-subtle"}`}>
            <LiveDot live={playing} />
            {playing ? "게임 중" : "대기 중"}
          </span>
          <ModeTag mode={mode} always />
          {game.isEventGame && <Tag>이벤트</Tag>}
        </>
      }
      sub={sub}
      actions={!page && <IconButton label="이 방만 크게 보기" href={`/admin/games/${game.id}`}><ExpandIcon /></IconButton>}
    />
  );
}

// 동네 이름(BE #241)은 운영에 아직 없을 수 있어 따로 읽는다. 대기 중인 방은 구역이 바뀔 수 있는데, 구역이 바뀌었을 때만 다시 묻는다
function RoomArea({ game: ref }: { game: RoomPanel_area$key }) {
  const game = useFragment(areaFragment, ref);
  const place = useOptionalQuery<AdminGamePlaceName>(AdminGamePlaceNameQuery, { id: game.id }, "placeName", areaKey(game.area), {
    retryWhile: (d) => d.adminGame?.area != null && d.adminGame.area.placeName == null,
  });
  return (
    <AreaCard
      area={game.area}
      placeName={place.data?.adminGame?.area?.placeName ?? null}
      countryCode={place.data?.adminGame?.area?.countryCode ?? null}
      emptyText="방장이 아직 구역을 정하지 않았어요."
    />
  );
}

function RoomBody({ game: ref, userHref }: { game: RoomPanel_live$key; userHref: (userId: string) => string }) {
  const game = useFragment(liveFragment, ref);
  const { playing, mode, chaser, runner, caught, oneGroup, police, robbers, undecided, jailed, round } = derive(game);
  return (
    <>
      <Panel>
        <Stats
          items={
            playing
              ? mode === "ZOMBIE"
                ? // 좀비는 감염되면 팀을 옮겨서 갇힌 사람이 없다. 지금 좀비와 남은 생존자를 센다
                  [
                    { label: chaser, value: police.length, unit: "명", tone: "cop" },
                    { label: `${runner} 남음`, value: robbers.length, unit: "명", tone: "rob" },
                    { label: "인원", value: game.participants.length, unit: "명" },
                  ]
                : [
                    { label: chaser, value: police.length, unit: "명", tone: "cop" },
                    { label: `${runner} 생존`, value: robbers.length - jailed, unit: "명", tone: "rob" },
                    { label: caught, value: jailed, unit: "명", tone: jailed > 0 ? "crit" : undefined },
                  ]
              : oneGroup
                ? // 팀이 아직 없어서 인원만 센다. 모드는 머리의 꼬리표에 있다
                  [{ label: "인원", value: game.participants.length, unit: `/ ${game.maxParticipants}명` }]
                : [
                    { label: "인원", value: game.participants.length, unit: game.isEventGame ? "명" : `/ ${game.maxParticipants}명` },
                    { label: chaser, value: police.length, unit: "명", tone: "cop" },
                    { label: runner, value: robbers.length, unit: "명", tone: "rob" },
                  ]
          }
        />
      </Panel>

      {isActive(game.status) && <FieldOpsCard game={game} />}

      <Panel title="명단" sub={`${game.participants.length}명`}>
        {game.participants.length === 0 ? (
          <p className="text-[13.5px] text-sd-fg-subtle">지금 방에 아무도 없어요.</p>
        ) : (
          <>
            {police.length > 0 && <Team label={chaser} tone="cop" people={police} caught={caught} userHref={userHref} />}
            {robbers.length > 0 && <Team label={runner} tone="rob" people={robbers} caught={caught} userHref={userHref} right={playing && jailed > 0 ? `${caught} ${jailed}명` : undefined} />}
            {undecided.length > 0 && <Team label={oneGroup ? "참가자" : "팀 고르는 중"} people={undecided} caught={caught} userHref={userHref} />}
          </>
        )}
        {/* 방 상세는 지금 방에 있는 사람만 준다(백엔드가 나가는 순간 참가자 행을 지운다) */}
        <p className="mt-3 text-[12.5px] leading-relaxed text-sd-fg-subtle">
          {oneGroup ? "게임이 시작되면 좀비가 무작위로 정해져요. " : ""}
          {playing && mode === "ZOMBIE" ? "감염되면 좀비 팀으로 옮겨요. " : ""}
          나간 사람은 바로 빠져요. 게임 중에 나간 사람은 그 판이 끝나면 끝난 게임 기록에 중도 퇴장으로 남아요.
        </p>
      </Panel>

      {(game.results.length > 0 || playing) && (
        // 한 방에서 여러 판을 이어서 한다. 라운드마다 이긴 팀을 칸으로 보여 줘 흐름이 보인다.
        // 라운드 결과에는 모드가 없어 지금 방의 모드로 이름을 붙인다. 대기 중에 방장이 모드를 바꾸면 지난 라운드 이름이 함께 바뀐다
        <Panel title="라운드" sub={`${round}라운드`}>
          <div className="flex flex-wrap gap-1.5">
            {game.results.map((r, i) => {
              const cop = r.winnerTeam === "CHASER";
              return (
                <span key={r.roundNumber ?? i} className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-semibold ${cop ? "bg-sd-info-weak text-sd-info" : "bg-sd-positive-weak text-sd-positive"}`}>
                  <i className="not-italic text-[11.5px] opacity-70 tabular-nums">{r.roundNumber ?? i + 1}</i>
                  {teamName(mode, r.winnerTeam)} 승
                </span>
              );
            })}
            {playing && (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-sd-gray-200 px-2.5 py-1.5 text-[13px] font-semibold text-sd-fg-muted">
                <i className="not-italic text-[11.5px] opacity-70 tabular-nums">{round}</i>
                진행 중
              </span>
            )}
          </div>
        </Panel>
      )}
    </>
  );
}

function RoomSettings({ game: ref }: { game: RoomPanel_settings$key }) {
  const game = useFragment(settingsFragment, ref);
  const mode = game.gameMode;
  const chaser = teamName(mode, "CHASER");
  // 설정은 바꿀 수 없고 확인만 하는 값이라 아래에 뒀다
  return (
    <Panel title="설정">
      <KV label="모드">{modeLabel(mode)}</KV>
      <KV label="라운드 시간">{game.roundDurationMinutes}분</KV>
      <KV label="위치 공개 주기">{game.locationRevealIntervalMinutes}분</KV>
      <KV label={`${chaser} 대기 시간`}>{game.chaserWaitMinutes}분</KV>
      <KV label="최대 인원">{game.isEventGame ? "제한 없음" : `${game.maxParticipants}명`}</KV>
    </Panel>
  );
}

// 팀은 묶음 제목과 색으로 나눈다. 이름 앞 그림은 팀을 말하지 않아 뺐다. 감옥에 있는 도둑(술래잡기는 잡힌 도망자)은 이름 옆에 빨갛게
function Team({ label, tone, people, caught, userHref, right }: { label: string; tone?: "cop" | "rob"; people: readonly Person[]; caught: string; userHref: (id: string) => string; right?: string }) {
  return (
    <div className="[&+&]:mt-4 [&+&]:pt-3.5 [&+&]:shadow-[inset_0_1px_0_var(--sd-hairline)]">
      <div className="mb-1 flex items-baseline gap-2 text-[13.5px] font-bold">
        <span className={tone === "cop" ? "text-sd-info" : tone === "rob" ? "text-sd-positive" : "text-sd-fg"}>{label}</span>
        <small className="text-[12.5px] font-medium tabular-nums text-sd-fg-subtle">{people.length}명</small>
        {right && <small className="ml-auto text-[12.5px] font-semibold text-sd-critical">{right}</small>}
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-x-3 gap-y-0.5">
        {people.map((p) => (
          <Link key={p.userId} href={userHref(p.userId)} className="-mx-2 flex min-w-0 items-center gap-1.5 rounded-[9px] px-2 py-1.5 text-[14px] font-medium text-sd-fg hover:bg-sd-pressed">
            <span className="truncate">{p.nickname}</span>
            {p.isHost && <span className="shrink-0 text-[11px] font-bold text-accent">방장</span>}
            {p.team === "RUNNER" && p.status === "JAILED" && <span className="shrink-0 text-[11px] font-bold text-sd-critical">{caught}</span>}
          </Link>
        ))}
      </div>
    </div>
  );
}
