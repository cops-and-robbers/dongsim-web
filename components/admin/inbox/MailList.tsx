"use client";

import { useMemo } from "react";
import { RefreshIcon } from "@/components/admin/icons";
import { EmptyRow, GroupHead, ListHead, ListRow, Segmented, Tag } from "@/components/admin/split/SplitParts";
import { ago, dayName, groupInOrder, kstDay } from "@/lib/admin/people";
import { isDone, isLate, splitQuoted, type Mail, type Tab } from "@/lib/inbox/model";

/**
 * 문의 목록 칸 (docs/admin-ui.md "문의"). 메일 앱처럼 한 줄에 보낸 사람, 제목, 본문 첫 줄을 보여 주고
 * 하루 넘게 기다린 문의는 받은 시간을 주의 색으로 올린다. 처리 대기는 먼저 온 것부터, 나머지는 최근 것부터
 */
export function MailList({
  tab,
  onTab,
  list,
  counts,
  selectedId,
  hrefFor,
  writable,
  loading,
  failed,
  onRefresh,
}: {
  tab: Tab;
  onTab: (t: Tab) => void;
  list: Mail[] | null;
  counts: { waiting: number; done: number };
  selectedId: number | null;
  hrefFor: (id: number) => string;
  writable: boolean;
  loading: boolean;
  failed: string | null;
  onRefresh: () => void;
}) {
  const groups = useMemo(() => groupInOrder(list ?? [], (m) => kstDay(m.receivedAt)), [list]);

  return (
    <>
      <ListHead
        title="문의"
        right={
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            aria-label="문의 새로고침"
            title="문의 새로고침"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[9px] text-sd-fg-subtle transition-colors hover:bg-sd-gray-200 hover:text-sd-fg disabled:opacity-60"
          >
            <RefreshIcon className={`size-[17px] ${loading ? "animate-spin" : ""}`} />
          </button>
        }
      >
        <Segmented<Tab>
          group="inbox-tab"
          label="처리 상태별 문의"
          value={tab}
          onChange={onTab}
          options={[
            { value: "waiting", label: <TabLabel text="처리 대기" n={counts.waiting} strong /> },
            { value: "done", label: <TabLabel text="끝남" n={counts.done} /> },
            { value: "all", label: "전체" },
          ]}
        />
        {!writable && <p className="text-[12.5px] text-sd-fg-subtle">운영 어드민에서만 처리 상태를 바꿀 수 있어요.</p>}
      </ListHead>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-4">
        {!list ? (
          failed ? (
            <div className="px-3 py-6 text-[13.5px] text-sd-fg-subtle">
              {failed}{" "}
              <button type="button" onClick={onRefresh} className="font-semibold text-accent hover:underline">
                다시 불러오기
              </button>
            </div>
          ) : (
            <RowsSkeleton />
          )
        ) : list.length === 0 ? (
          <EmptyRow>{tab === "waiting" ? "처리할 문의가 없어요." : tab === "done" ? "아직 처리한 문의가 없어요." : "아직 들어온 문의가 없어요."}</EmptyRow>
        ) : (
          groups.map((g, gi) => (
            <div key={`${g.key}-${gi}`}>
              <GroupHead right={`${g.items.length}개`}>{dayName(g.items[0].receivedAt)}</GroupHead>
              {g.items.map((m) => (
                <MailRow key={m.id} mail={m} href={hrefFor(m.id)} current={m.id === selectedId} showDone={tab === "all"} />
              ))}
            </div>
          ))
        )}
      </div>
    </>
  );
}

function TabLabel({ text, n, strong }: { text: string; n: number; strong?: boolean }) {
  return (
    <>
      {text}
      <span className={`tabular-nums ${strong && n > 0 ? "text-accent" : "text-sd-fg-subtle"}`}>{n}</span>
    </>
  );
}

function MailRow({ mail: m, href, current, showDone }: { mail: Mail; href: string; current: boolean; showDone: boolean }) {
  const done = isDone(m);
  const late = isLate(m);
  // 줄에는 새로 쓴 부분만. 답장 메일의 인용까지 이어 붙이면 모든 줄이 같은 문장으로 끝난다
  const preview = splitQuoted(m.body).main.replace(/\s+/g, " ") || "본문이 없는 메일이에요.";
  return (
    <ListRow href={href} current={current}>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2">
          <b className={`min-w-0 flex-1 truncate text-[14.5px] ${done && showDone ? "font-medium text-sd-fg-muted" : "font-semibold text-sd-fg"}`}>{m.fromName || m.fromAddress}</b>
          <time dateTime={m.receivedAt} className={`shrink-0 text-[12px] tabular-nums ${late ? "font-semibold text-sd-warning" : "text-sd-fg-subtle"}`}>
            {ago(m.receivedAt)}
          </time>
        </span>
        <span className="mt-0.5 flex items-center gap-1.5">
          <span className={`min-w-0 flex-1 truncate text-[13.5px] ${m.subject ? "font-medium text-sd-fg" : "text-sd-fg-subtle"}`}>{m.subject || "제목 없음"}</span>
          {m.attachments.length > 0 && <ClipIcon label={`첨부파일 ${m.attachments.length}개`} />}
          {showDone && done && <Tag>끝남</Tag>}
        </span>
        <span className="mt-0.5 block truncate text-[12.5px] text-sd-fg-subtle">{preview}</span>
      </span>
    </ListRow>
  );
}

export function ClipIcon({ label }: { label?: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0 text-sd-fg-subtle" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <path d="M21.4 11.1l-8.5 8.5a5.5 5.5 0 0 1-7.8-7.8l8.5-8.5a3.7 3.7 0 0 1 5.2 5.2l-8.5 8.5a1.8 1.8 0 0 1-2.6-2.6l7.8-7.8" />
    </svg>
  );
}

function RowsSkeleton() {
  return (
    <div aria-busy className="space-y-1 px-3 pt-4">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="space-y-1.5 py-2.5">
          <span className="block h-3.5 w-28 animate-pulse rounded bg-sd-gray-200" />
          <span className="block h-3 w-48 animate-pulse rounded bg-sd-gray-200" />
          <span className="block h-3 w-40 animate-pulse rounded bg-sd-gray-200" />
        </div>
      ))}
    </div>
  );
}
