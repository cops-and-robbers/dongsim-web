"use client";

import { AnimatePresence, MotionConfig } from "motion/react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { ErrorBlock, PageHeader, ScrollPage, SectionCard } from "@/components/admin/Parts";
import { RefreshIcon } from "@/components/admin/icons";
import { WorldClock } from "@/components/admin/ops/WorldClock";
import { Stagger, StaggerItem } from "@/components/admin/motion";
import { ActionDialog } from "@/components/admin/release/ActionDialog";
import { NotesDialog } from "@/components/admin/release/NotesDialog";
import { ActionLogList, HistoryList, Notes, StoreCard, type ActControl } from "@/components/admin/release/Board";
import { useToast } from "@/components/admin/Toast";
import { userIdle } from "@/lib/admin/activity";
import type { Option } from "@/lib/release/options";
import { fetchReleaseBoard } from "@/lib/admin/releaseClient";
import { copula, type ReleaseBoard, type Track } from "@/lib/release/board";
import { ago } from "@/lib/release/time";

// 어드민 "출시" (#229, docs/admin-ui.md "출시").
// 두 스토어는 출시하는 방식이 달라서 같은 크기의 카드 두 장에 각자의 흐름으로 그린다. 읽기만 하고 스토어에 아무것도 바꾸지 않는다.
// 열어 둔 동안 1분마다 다시 읽는다(서버도 1분 캐시라 스토어 API 를 더 부르지 않는다).

const DevScenario = process.env.NODE_ENV === "development" ? dynamic(() => import("@/components/admin/release/DevScenario")) : () => null;

const REFRESH_MS = 60_000;

export default function ReleasePage() {
  const [board, setBoard] = useState<ReleaseBoard | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [scenario, setScenario] = useState("real");
  // 1분마다 읽기와 "다시 읽기"가 겹치면 늦게 온 옛 응답이 새 응답을 덮을 수 있어 마지막 요청만 받는다
  const seq = useRef(0);
  // focus: 새로운 기능 창에서 처음 커서를 둘 언어
  const [picked, setPicked] = useState<{ option: Option; focus?: string } | null>(null);
  const toast = useToast();

  // 불러오는 동안 표시(loading)는 "다시 읽기"를 누를 때만 켠다. 처음에는 뼈대가, 1분마다는 조용히 바뀐다
  const load = useCallback(
    (fresh = false) => {
      const id = ++seq.current;
      fetchReleaseBoard({ fresh, scenario: process.env.NODE_ENV === "development" ? scenario : undefined })
        .then((b) => {
          if (id !== seq.current) return;
          setBoard(b);
          setError(null);
        })
        .catch((e: Error) => id === seq.current && setError(e.message))
        .finally(() => {
          if (id !== seq.current) return;
          setLoading(false);
          setNow(Date.now());
        });
    },
    [scenario],
  );

  useEffect(() => load(), [load]);
  useEffect(() => {
    const tick = () => {
      setNow(Date.now());
      // 자리를 비운 동안에는 읽지 않는다(#381). 돌아와 움직이면 다음 차례에 읽는다
      if (document.visibilityState === "visible" && !userIdle()) load();
    };
    const id = window.setInterval(tick, REFRESH_MS);
    const onVisible = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [load]);

  const act = (b: ReleaseBoard): ActControl => ({ writable: !!b.writable, readOnlyReason: b.readOnlyReason, onPick: (option, focus) => setPicked({ option, focus }) });
  const notesOption = board?.ios.ok ? board.ios.options?.find((o) => o.id === "ios.whatsNew") : undefined;
  const closePicked = () => {
    setPicked(null);
    load(true);
  };
  const donePicked = (message: string) => {
    setPicked(null);
    toast(message);
    load(true);
  };

  return (
    // 움직임은 기기의 "동작 줄이기"를 따른다
    <MotionConfig reducedMotion="user">
    <ScrollPage>
      <AnimatePresence>
      {picked &&
        (picked.option.id === "ios.whatsNew" ? (
          <NotesDialog
            key={picked.option.id}
            option={picked.option}
            focus={picked.focus}
            suggestion={board?.ios.ok ? board.ios.notes?.suggestion : undefined}
            onClose={closePicked}
            onDone={donePicked}
          />
        ) : (
          <ActionDialog
            key={picked.option.id}
            option={picked.option}
            // 심사 내기 창에서 빈 언어를 보면 바로 새로운 기능 창으로 넘어간다
            onWriteNotes={notesOption ? (focus) => setPicked({ option: notesOption, focus }) : undefined}
            onClose={closePicked}
            onDone={donePicked}
          />
        ))}
      </AnimatePresence>
      <PageHeader
        title="출시"
        description={board ? liveLine(board.ios, board.android) : "두 스토어가 어디까지 왔는지, 지금 무엇을 할 수 있는지 보여 줘요."}
        actions={
          <div className="flex items-center gap-2.5">
            {board && <span className="text-[12.5px] text-sd-fg-subtle">{ago(board.readAt, now)} 확인</span>}
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                load(true);
              }}
              disabled={loading}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-sd-gray-200 px-3 text-[13px] font-semibold text-sd-fg-muted transition hover:bg-sd-gray-300 disabled:opacity-60"
            >
              <RefreshIcon className={`size-4 ${loading ? "animate-spin" : ""}`} />
              다시 확인
            </button>
          </div>
        }
      />
      <DevScenario value={scenario} onChange={setScenario} />

      {error && !board ? (
        <ErrorBlock message={error} onRetry={() => load(true)} />
      ) : !board ? (
        <div aria-busy className="animate-pulse space-y-4">
          <div className="h-36 rounded-2xl bg-sd-gray-200" />
          <div className="h-64 rounded-2xl bg-sd-gray-200" />
          <div className="h-48 rounded-2xl bg-sd-gray-200" />
        </div>
      ) : (
        <div className="space-y-5">
          {error && <p className="rounded-xl bg-sd-critical-weak px-4 py-2.5 text-[13px] text-sd-fg">새로 확인하지 못해서 {ago(board.readAt, now)}에 확인한 내용을 보여 줘요.</p>}
          <Notes notes={board.notes} />

          <Stagger className="grid items-stretch gap-5 lg:grid-cols-2" gap={0.08}>
            <StaggerItem className="flex">
              <StoreCard track={board.ios} reach={board.reach} now={now} act={act(board)} />
            </StaggerItem>
            <StaggerItem className="flex">
              <StoreCard track={board.android} reach={board.reach} now={now} act={act(board)} />
            </StaggerItem>
          </Stagger>

          <SectionCard title="지금 내면 나라별로 몇 시일까요">
            <WorldClock at={now} />
          </SectionCard>

          {board.actions && board.actions.length > 0 && (
            <SectionCard title="어드민에서 한 일" flush>
              <ActionLogList items={board.actions} now={now} />
            </SectionCard>
          )}

          {board.history.length > 0 && (
            <SectionCard title="최근 출시" flush>
              <HistoryList items={board.history} />
            </SectionCard>
          )}
        </div>
      )}
    </ScrollPage>
    </MotionConfig>
  );
}

/** 머리 아래 한 줄. 지금 사용자가 받는 버전 */
function liveLine(ios: Track, android: Track): string {
  const v = (t: Track) => (t.ok ? t.live?.version : undefined);
  if (!v(ios) && !v(android)) return "두 스토어가 어디까지 왔는지, 지금 무엇을 할 수 있는지 보여 줘요.";
  if (v(ios) === v(android)) return `두 스토어 모두 ${v(ios)} 버전이 나가 있어요.`;
  const parts = [v(ios) && `iOS ${v(ios)}`, v(android) && `Android ${v(android)}`].filter(Boolean);
  return `지금 나가 있는 버전은 ${copula(parts.join(", "))}.`;
}
