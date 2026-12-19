"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { MailDetail } from "@/components/admin/inbox/MailDetail";
import { MailList } from "@/components/admin/inbox/MailList";
import { DetailState, setSameScreenUrl } from "@/components/admin/split/SplitParts";
import { SplitView } from "@/components/admin/split/SplitView";
import { useToast } from "@/components/admin/Toast";
import { fetchInbox, markDone, reopen } from "@/lib/admin/inboxClient";
import { refreshPendingCounts } from "@/lib/admin/usePendingCounts";
import { FORWARD_ACCOUNT, isDone, listFor, waitingCount, type Inbox, type Mail, type Tab } from "@/lib/inbox/model";

// 어드민 문의함 (docs/admin-ui.md "문의"). 유저, 게임처럼 왼쪽에서 고르고 오른쪽에서 읽는다.
// 나눈 칸과 고른 메일을 주소(?tab=, ?m=)에 남겨 새로 고치거나 링크로 보내도 같은 화면이 열린다.

const TABS: Tab[] = ["waiting", "done", "all"];

export default function InboxPage() {
  const pathname = usePathname();
  const params = useSearchParams();
  const tab: Tab = TABS.find((t) => t === params.get("tab")) ?? "waiting";
  const selectedRaw = Number(params.get("m"));
  const selectedId = Number.isInteger(selectedRaw) && selectedRaw > 0 ? selectedRaw : null;

  const hrefWith = useCallback(
    (patch: Record<string, string | null>) => {
      const next = new URLSearchParams(params.toString());
      for (const [k, v] of Object.entries(patch)) {
        if (v === null || v === "") next.delete(k);
        else next.set(k, v);
      }
      const q = next.toString();
      return q ? `${pathname}?${q}` : pathname;
    },
    [params, pathname],
  );

  const toast = useToast();
  const [data, setData] = useState<Inbox | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [pending, setPending] = useState(false);
  const seq = useRef(0);

  const load = useCallback(() => {
    const id = ++seq.current;
    fetchInbox()
      .then((d) => {
        if (id !== seq.current) return;
        setData(d);
        setError(null);
      })
      .catch((e: Error) => id === seq.current && setError(e.message))
      .finally(() => id === seq.current && setLoading(false));
  }, []);
  useEffect(() => load(), [load]);
  // 다른 탭에서 Gmail 로 답장하고 돌아오면 그사이 온 문의까지 다시 읽는다
  useEffect(() => {
    const onVisible = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [load]);

  const mails = useMemo(() => data?.mails ?? [], [data]);
  const list = useMemo(() => (data ? listFor(tab, mails) : null), [data, tab, mails]);
  const counts = { waiting: waitingCount(mails), done: mails.filter(isDone).length };
  // 처리해서 지금 칸에서 빠진 메일도 고른 채로 둔다(바로 "다시 대기로"를 누를 수 있게)
  const selected = selectedId === null ? null : (mails.find((m) => m.id === selectedId) ?? null);

  const act = (m: Mail, work: Promise<Mail>, message: string) => {
    // 처리 대기에서 하나를 끝내면 다음 문의로 넘어간다. 차례로 처리하는 일이 대부분이다
    const at = list?.findIndex((x) => x.id === m.id) ?? -1;
    const after = tab === "waiting" && list && at >= 0 ? (list[at + 1] ?? list[at - 1] ?? null) : undefined;
    setPending(true);
    work
      .then((next) => {
        setData((d) => d && { ...d, mails: d.mails.map((x) => (x.id === next.id ? next : x)) });
        refreshPendingCounts();
        toast(message);
        if (after !== undefined && isDone(next)) setSameScreenUrl(hrefWith({ m: after ? String(after.id) : null }));
      })
      .catch((e: Error) => toast(e.message))
      .finally(() => setPending(false));
  };

  return (
    <SplitView
      listLabel="문의 목록"
      detailLabel="문의 내용"
      selectionKey={selected ? String(selected.id) : null}
      closeHref={hrefWith({ m: null })}
      list={
        <MailList
          tab={tab}
          onTab={(t) => setSameScreenUrl(hrefWith({ tab: t === "waiting" ? null : t }))}
          list={list}
          counts={counts}
          selectedId={selected?.id ?? null}
          hrefFor={(id) => hrefWith({ m: String(id) })}
          writable={data?.writable ?? true}
          loading={loading}
          failed={error}
          onRefresh={() => {
            setLoading(true);
            load();
          }}
        />
      }
      detail={
        selected ? (
          <MailDetail
            key={selected.id}
            mail={selected}
            writable={data?.writable ?? false}
            pending={pending}
            onDone={() => act(selected, markDone(selected.id), "끝남으로 옮겼어요.")}
            onReopen={() => act(selected, reopen(selected.id), "처리 대기로 옮겼어요.")}
          />
        ) : selectedId !== null && data ? (
          <DetailState title="문의를 찾을 수 없어요" body="왼쪽 목록에서 다른 문의를 골라 주세요." art="robber" />
        ) : (
          <DetailState
            title={counts.waiting > 0 ? "왼쪽에서 문의를 골라 주세요" : "처리할 문의가 없어요"}
            body={
              <>
                help@copsandrobbers.app 으로 온 문의예요.
                <br />
                경도 Gmail({FORWARD_ACCOUNT})에서 답장한 뒤 &lsquo;처리 완료&rsquo;를 눌러 주세요.
              </>
            }
            art={counts.waiting > 0 ? null : "jailed"}
          />
        )
      }
    />
  );
}
