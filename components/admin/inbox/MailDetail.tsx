"use client";

import { useState } from "react";
import { CopyText, DetailHead, Panel, PersonAvatar, Tag } from "@/components/admin/split/SplitParts";
import { ClipIcon } from "@/components/admin/inbox/MailList";
import { ago } from "@/lib/admin/people";
import { gmailLink, isDone, isLate, sizeText, splitQuoted, type Mail } from "@/lib/inbox/model";

/**
 * 문의 한 통 (docs/admin-ui.md "문의"). 본문은 여기서 읽고 답장은 경도 Gmail 에서 쓴다.
 * 할 일 버튼은 머리 바로 아래에 두고, 폰에서는 화면 아래에 붙여 엄지로 바로 누르게 한다
 */

// 이보다 길면 접어 두고 펼쳐 읽는다
const FOLD_AT = 1200;

export function fullDate(iso: string) {
  const d = new Date(iso);
  const sameYear = d.getFullYear() === new Date().getFullYear();
  return new Intl.DateTimeFormat("ko-KR", { ...(sameYear ? {} : { year: "numeric" }), month: "long", day: "numeric", weekday: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Seoul" }).format(d);
}

export function MailDetail({ mail: m, writable, pending, onDone, onReopen }: { mail: Mail; writable: boolean; pending: boolean; onDone: () => void; onReopen: () => void }) {
  const [open, setOpen] = useState(false);
  const [showQuoted, setShowQuoted] = useState(false);
  const done = isDone(m);
  const late = isLate(m);
  const { main, quoted } = splitQuoted(m.body);
  const long = main.length > FOLD_AT;

  const actions = (
    <>
      <a
        href={gmailLink(m)}
        target="_blank"
        rel="noreferrer"
        // 버튼과 같은 모양이지만 새 탭으로 여는 링크라 a 로 둔다
        className={`inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl px-4 text-[14px] font-semibold transition active:scale-[0.98] sm:flex-none ${
          done ? "bg-sd-gray-200 text-sd-fg-muted hover:bg-sd-gray-300" : "bg-accent text-accent-fg hover:bg-accent-hover active:bg-accent-pressed"
        }`}
      >
        Gmail 에서 답장
        <OutIcon />
      </a>
      <button
        type="button"
        disabled={!writable || pending}
        onClick={done ? onReopen : onDone}
        title={writable ? undefined : "운영 어드민에서만 처리 상태를 바꿀 수 있어요."}
        className="inline-flex h-10 flex-1 items-center justify-center rounded-xl bg-sd-gray-200 px-4 text-[14px] font-semibold text-sd-fg-muted transition hover:bg-sd-gray-300 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 sm:flex-none"
      >
        {done ? "다시 대기로" : "처리 완료"}
      </button>
    </>
  );

  return (
    <>
      <DetailHead
        title={<span className={`break-words ${m.subject ? "" : "text-sd-fg-subtle"}`}>{m.subject || "제목 없음"}</span>}
        sub={
          <>
            {done ? <Tag tone="rob">끝남</Tag> : late ? <Tag tone="warn">하루 넘게 대기 중</Tag> : <Tag tone="acc">처리 대기</Tag>}
            <time dateTime={m.receivedAt} className="ml-1 tabular-nums">
              {fullDate(m.receivedAt)} · {ago(m.receivedAt)}
            </time>
          </>
        }
      />

      {/* 넓은 화면: 머리 아래 한 줄 */}
      <div className="hidden gap-2 sm:flex">{actions}</div>

      <Panel>
        <div className="mb-4 flex items-center gap-3 border-b border-sd-hairline pb-4">
          {/* 메일에는 사진이 없어 유저 화면처럼 앱 프로필 그림을 꾸밈으로 쓴다. 같은 주소는 늘 같은 그림 */}
          <PersonAvatar id={m.fromAddress} size={40} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-semibold text-sd-fg">{m.fromName || m.fromAddress}</p>
            <p className="truncate text-[13px] text-sd-fg-subtle">
              <CopyText text={m.fromAddress}>{m.fromAddress}</CopyText>
            </p>
          </div>
        </div>

        <p className={`whitespace-pre-line break-words text-[15px] leading-[1.75] text-sd-fg ${long && !open ? "line-clamp-[18]" : ""}`}>{main || <span className="text-sd-fg-subtle">본문이 없는 메일이에요.</span>}</p>

        {(long || quoted) && (
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px] font-semibold">
            {long && (
              <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="text-accent hover:underline">
                {open ? "접기" : "전체 보기"}
              </button>
            )}
            {quoted && (
              <button type="button" aria-expanded={showQuoted} onClick={() => setShowQuoted((v) => !v)} className="text-sd-fg-subtle hover:text-sd-fg-muted hover:underline">
                {showQuoted ? "이전 메일 접기" : "이전 메일 보기"}
              </button>
            )}
          </div>
        )}
        {quoted && showQuoted && <p className="mt-3 whitespace-pre-line break-words border-l-2 border-sd-line pl-3 text-[13.5px] leading-relaxed text-sd-fg-muted">{quoted}</p>}
      </Panel>

      {m.attachments.length > 0 && (
        <Panel title="첨부파일" sub={`${m.attachments.length}개`} right="Gmail 에서 열 수 있어요">
          <ul className="-my-1">
            {m.attachments.map((a, i) => (
              <li key={i} className="flex items-center gap-2.5 py-2 text-[14px] [&+&]:shadow-[inset_0_1px_0_var(--sd-hairline)]">
                <ClipIcon />
                <span className="min-w-0 flex-1 truncate text-sd-fg">{a.name || "이름 없는 파일"}</span>
                <span className="shrink-0 text-[13px] tabular-nums text-sd-fg-subtle">{sizeText(a.size)}</span>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {done && (
        <p className="px-1 text-[13px] text-sd-fg-subtle">
          {m.doneBy ? `${m.doneBy}님이 처리했어요` : "처리했어요"} · {fullDate(m.doneAt!)}
        </p>
      )}

      {/* 폰: 화면 아래에 붙여 엄지로 누른다 */}
      <div className="sticky bottom-0 -mx-4 -mb-16 mt-auto flex gap-2 border-t border-sd-hairline bg-sd-surface/95 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur sm:hidden">{actions}</div>
    </>
  );
}

function OutIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </svg>
  );
}
