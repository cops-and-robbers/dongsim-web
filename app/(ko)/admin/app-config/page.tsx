"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { PageHeader, SectionCard, ScrollPage, ErrorBlock } from "@/components/admin/Parts";
import { Button } from "@/components/admin/Button";
import { Callout } from "@/components/admin/Callout";
import { ChangeDialog } from "@/components/admin/ChangeDialog";
import { SegmentedControl } from "@/components/admin/SegmentedControl";
import { useToast } from "@/components/admin/Toast";
import { AppPreview, type PreviewScene } from "@/components/admin/appConfig/AppPreview";
import { PreviewPane } from "@/components/admin/ops/PreviewPane";
import { WorldClock } from "@/components/admin/ops/WorldClock";
import { BannerImagePicker } from "@/components/admin/appConfig/BannerImagePicker";
import { EvidenceImagePicker } from "@/components/admin/appConfig/EvidenceImagePicker";
import { EventModalImagePicker } from "@/components/admin/appConfig/EventModalImagePicker";
import { CountedTextInput, HttpsUrlInput, VersionInput } from "@/components/admin/appConfig/fields";
import { Checkbox } from "@/components/admin/Checkbox";
import { Dropdown } from "@/components/admin/Dropdown";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { SingleDatePicker } from "@/components/admin/metrics/DateRangePicker";
import { TimeSelect } from "@/components/admin/metrics/TimeSelect";
import {
  describeChanges,
  diffAppConfig,
  EVIDENCE_KEYS,
  evidenceUrls,
  formatMaintenanceEnd,
  isFutureEnd,
  isSameEvidenceRatio,
  kstToday,
  maintenanceEndAt,
  parseMaintenanceEnd,
  presetMaintenanceEnd,
  storeWarning,
  validateAppConfig,
  warningsFor,
  type AppConfigChanges,
  type AppConfigKey,
  type AppConfigState,
  type AppConfigValues,
} from "@/lib/admin/appConfig";
import {
  buildEventModal,
  EVENT_DESTINATIONS,
  EXAMPLE_LEFT,
  exampleEventModalForm,
  type EventModalField,
  previewEventModal,
  EVENT_LANGS,
  EVENT_TEXT,
  EVENT_TEXT_KEYS,
  newEventId,
  parseEventModal,
  ratioFor,
  textKeysFor,
  validateEventModal,
  type EventDestination,
  type EventDismiss,
  type EventLang,
  type EventModalForm,
  type EventPosition,
  type EventRatio,
  type EventStyle,
  type EventTextKey,
  type KstDateTime,
} from "@/lib/admin/eventModal";
import { AppConfigError, applyAppConfig, fetchAppConfig } from "@/lib/admin/appConfigClient";
import { formatDateTime } from "@/lib/admin/format";
import { useListParams } from "@/lib/admin/useListParams";
import { addDays } from "@/lib/metrics/dates";

// 앱 설정: 앱을 다시 배포하지 않고 바꾸는 Firebase Remote Config 값.
// 개발을 모르는 운영진도 쓰는 화면이라 값 이름 대신 하는 일로 나누고, 옆 폰에서 결과를 보면서 고친다.
// 설계와 근거는 docs/admin-ui.md "앱 설정"

// 새 버전 앱은 게시 신호를 앱 전역에서 받고, 옛 버전 앱은 캐시 때문에 늦을 수 있다(앱 FE #666). 근거는 docs/admin-ui.md "언제 적용되나요"
const VERSION_TIMING = "앱을 새로 열 때 적용돼요. 옛 버전 앱은 최대 1시간 늦을 수 있어요.";
const END_TIME_TIMING = "새 버전 앱의 점검 화면에는 바로 보여요. 옛 버전 앱은 다시 열 때 바뀌고, 최대 1시간 늦을 수 있어요.";
// 앱은 게임마다 한 번 사진을 고정하지만 메모리에만 둔다(앱 event_evidence_provider.dart)
const EVIDENCE_TIMING = "새 버전 앱은 다음 게임부터 새 사진이 나와요. 게임 중에 바꾸면 앱을 다시 켠 사람만 새 사진을 볼 수 있으니 행사 전에 바꿔 주세요. 이 기능이 없는 옛 버전 앱에는 앱에 든 사진이 나와요.";
const CONSOLE_HISTORY = `https://console.firebase.google.com/project/${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID}/config/env/firebase/history`;

const PARAMS = { tab: ["maintenance", "version", "ads", "banner", "evidence", "event-modal"] } as const;
type Tab = (typeof PARAMS.tab)[number];
type AdScene = "community-ad" | "game-end-ad";

/** 패널들이 함께 쓰는 값과 함수. */
type Shared = {
  values: AppConfigValues;
  appStoreVersion: string | null;
  /** 이 값들을 지금 바꿀 수 있나. 볼 수만 있는 환경이거나 콘솔에서 조건이 걸렸으면 false */
  canEdit: (keys: AppConfigKey[]) => boolean;
  /** 게시한다. 실패하면 던지고, 까닭은 확인창이 보여 준다 */
  apply: (changes: AppConfigChanges) => Promise<void>;
  /** 저장 전 값을 옆 폰에 보여 준다 */
  onDraft: (changes: AppConfigChanges) => void;
};

export default function AppConfigPage() {
  const { current, set } = useListParams(PARAMS);
  const [state, setState] = useState<AppConfigState | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Partial<Record<Tab, AppConfigChanges>>>({});
  const [adScene, setAdScene] = useState<AdScene>("community-ad");
  const toast = useToast();

  const load = useCallback(() => {
    fetchAppConfig()
      .then((next) => {
        setState(next);
        setLoadError(null);
      })
      .catch((e: unknown) => setLoadError(e instanceof Error ? e.message : "잠시 뒤 다시 시도해 주세요."));
  }, []);

  // 다른 탭이나 콘솔에서 바꿨을 수 있으니 돌아올 때마다 다시 읽는다
  useEffect(() => {
    load();
    const onVisible = () => {
      if (document.visibilityState === "visible") load();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [load]);

  const apply = async (changes: AppConfigChanges) => {
    if (!state) return;
    try {
      setState(await applyAppConfig(state.etag, changes));
      toast("앱 설정을 적용했어요");
    } catch (e) {
      // 다른 사람이 먼저 바꿨다. 최신 값을 불러오면 패널이 새로 그려져 확인창이 닫히니 까닭은 토스트로 알린다
      if (e instanceof AppConfigError && e.status === 409) {
        toast(e.message);
        load();
      }
      throw e;
    }
  };

  const draftFor = useCallback((tab: Tab) => (changes: AppConfigChanges) => setDrafts((d) => ({ ...d, [tab]: changes })), []);
  const [onDrafts] = useState(() => ({
    maintenance: draftFor("maintenance"),
    version: draftFor("version"),
    ads: draftFor("ads"),
    banner: draftFor("banner"),
    evidence: draftFor("evidence"),
    "event-modal": draftFor("event-modal"),
  }));

  const tab = current.tab;
  const scene: PreviewScene = tab === "ads" ? adScene : tab;

  return (
    <ScrollPage>
      <PageHeader title="앱 설정" description="앱을 다시 배포하지 않고 설정을 바꿀 수 있어요. 적용하면 실제 사용자에게 반영돼요." />

      {!state && !loadError && <p className="py-14 text-center text-[14px] text-sd-fg-subtle">불러오는 중이에요</p>}
      {!state && loadError && <ErrorBlock message={loadError} onRetry={load} />}

      {state && (
        <div className="space-y-5">
          {state.source === "mock" && <Callout>로컬 개발 환경의 테스트 값이에요. 여기서 바꿔도 실제 앱에는 적용되지 않아요.</Callout>}
          {!state.writable && <Callout variant="warning">이 환경에서는 볼 수만 있어요. 운영 어드민에서 바꿔 주세요.</Callout>}
          {state.conditioned.length > 0 && <Callout variant="warning">콘솔에서 조건을 건 값이 있어요. 그 값은 Firebase 콘솔에서 바꿔 주세요.</Callout>}

          <SegmentedControl<Tab>
            value={tab}
            onChange={(v) => set({ tab: v })}
            options={[
              { label: state.values.maintenance === "true" ? "점검 중" : "점검", value: "maintenance" },
              { label: "앱 버전", value: "version" },
              { label: "광고", value: "ads" },
              { label: "홈 배너", value: "banner" },
              { label: "이벤트 게임", value: "evidence" },
              { label: "행사 모달", value: "event-modal" },
            ]}
          />

          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="min-w-0 space-y-5">
              <Panels key={state.etag} state={state} tab={tab} apply={apply} onDrafts={onDrafts} adScene={adScene} onAdScene={setAdScene} />
              <History state={state} />
            </div>
            <PreviewPane>
              <AppPreview
                scene={scene}
                values={{ ...state.values, ...drafts.maintenance, ...drafts.version, ...drafts.ads, ...drafts.banner, ...drafts.evidence, ...drafts["event-modal"] }}
              />
            </PreviewPane>
          </div>
        </div>
      )}
    </ScrollPage>
  );
}

// 값이 바뀌면(적용, 다른 사람의 변경) 쓰던 입력을 버리고 새 값에서 다시 시작한다. 낡은 값 위에 고치지 않게.
// 탭을 옮겨도 쓰던 입력이 남도록 패널을 모두 그려 두고 보이는 것만 고른다
function Panels({
  state,
  tab,
  apply,
  onDrafts,
  adScene,
  onAdScene,
}: {
  state: AppConfigState;
  tab: Tab;
  apply: Shared["apply"];
  onDrafts: Record<Tab, Shared["onDraft"]>;
  adScene: AdScene;
  onAdScene: (scene: AdScene) => void;
}) {
  const shared = {
    values: state.values,
    appStoreVersion: state.appStoreVersion,
    canEdit: (keys: AppConfigKey[]) => state.writable && !keys.some((k) => state.conditioned.includes(k)),
    apply,
  };
  return (
    <>
      <div hidden={tab !== "maintenance"}>
        <MaintenancePanel {...shared} onDraft={onDrafts.maintenance} />
      </div>
      <div hidden={tab !== "version"}>
        <VersionPanel {...shared} onDraft={onDrafts.version} />
      </div>
      <div hidden={tab !== "ads"}>
        <AdsPanel {...shared} onDraft={onDrafts.ads} adScene={adScene} onAdScene={onAdScene} />
      </div>
      <div hidden={tab !== "banner"}>
        <BannerPanel {...shared} onDraft={onDrafts.banner} />
      </div>
      <div hidden={tab !== "evidence"}>
        <EvidencePanel {...shared} onDraft={onDrafts.evidence} />
      </div>
      <div hidden={tab !== "event-modal"}>
        <EventModalPanel {...shared} onDraft={onDrafts["event-modal"]} />
      </div>
    </>
  );
}

// ── 공용 부품 ────────────────────────────────────────────────

/** 이 값이 언제 쓰는 것인지 한 문장으로 먼저 알려 준다. */
function Intro({ children }: { children: ReactNode }) {
  return <p className="text-[14px] leading-relaxed text-sd-fg-muted">{children}</p>;
}

function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: ReactNode; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-semibold text-sd-fg-subtle">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-[13px] leading-relaxed text-sd-critical">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-[13px] leading-relaxed text-sd-fg-subtle">{hint}</p>
      )}
    </div>
  );
}

const messageOf = (e: unknown) => (e instanceof Error ? e.message : "적용하지 못했어요. 잠시 뒤 다시 시도해 주세요.");

/** 확인창을 열고 적용하는 흐름. 실패하면 창을 닫지 않고 까닭을 보여 준다. */
function useApply(apply: Shared["apply"]) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const run = async (changes: AppConfigChanges, onDone: () => void) => {
    setPending(true);
    setError(undefined);
    try {
      await apply(changes);
      onDone();
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setPending(false);
    }
  };
  return { pending, error, run, clear: () => setError(undefined) };
}

/** 패널 아래 "되돌리기, 변경 내용 확인". 고친 게 있을 때만 보인다. */
function SaveBar({ dirty, disabled, onReset, onReview }: { dirty: boolean; disabled: boolean; onReset: () => void; onReview: () => void }) {
  if (!dirty) return null;
  return (
    <div className="flex justify-end gap-2 border-t border-sd-hairline pt-4">
      <Button variant="neutral" size="sm" onClick={onReset}>
        되돌리기
      </Button>
      <Button size="sm" onClick={onReview} disabled={disabled}>
        변경 내용 확인
      </Button>
    </div>
  );
}

// ── 점검 ─────────────────────────────────────────────────────

type EndMode = "none" | "plus1" | "plus2" | "custom";
type EndForm = { mode: EndMode; date: string; time: string };

const PRESET_MINUTES: Partial<Record<EndMode, number>> = { plus1: 60, plus2: 120 };
const MAX_END_DAYS = 30;

/** 고른 값에서 앱에 나갈 문구를 만든다. 다 고르지 않았거나 지난 시각이면 ready 가 false 다. */
function readEnd(form: EndForm, now: number) {
  if (form.mode === "none") return { text: "", ready: true };
  const minutes = PRESET_MINUTES[form.mode];
  if (minutes) return { text: formatMaintenanceEnd(presetMaintenanceEnd(now, minutes)), ready: true };
  if (!form.time) return { text: "", ready: false };
  const end = { date: form.date, time: form.time };
  if (!isFutureEnd(end, now)) return { text: "", ready: false, error: "지금보다 뒤의 시각을 골라 주세요." };
  return { text: formatMaintenanceEnd(end), ready: true };
}

/** 고른 끝나는 시각이 가리키는 순간. 아직 다 고르지 않았으면 null */
function endAt(form: EndForm, now: number): number | null {
  if (form.mode === "none") return null;
  const minutes = PRESET_MINUTES[form.mode];
  const at = minutes ? maintenanceEndAt(presetMaintenanceEnd(now, minutes)) : form.time ? maintenanceEndAt({ date: form.date, time: form.time }) : NaN;
  return Number.isNaN(at) ? null : at;
}

// 장애 중에도 빨리 고르게 자주 쓰는 길이를 먼저 두고, 달력은 예고된 점검에만 연다
function EndField({ form, onChange, now, error, disabled }: { form: EndForm; onChange: (f: EndForm) => void; now: number; error?: string; disabled: boolean }) {
  const today = kstToday(now);
  const at = endAt(form, now);
  return (
    <div className={disabled ? "pointer-events-none opacity-50" : ""}>
      <p className="mb-1.5 text-[13px] font-semibold text-sd-fg-subtle">끝나는 시각 (선택)</p>
      <SegmentedControl<EndMode>
        value={form.mode}
        onChange={(mode) => onChange({ ...form, mode })}
        options={[
          { label: "안 적기", value: "none" },
          { label: "1시간 뒤", value: "plus1" },
          { label: "2시간 뒤", value: "plus2" },
          { label: "직접", value: "custom" },
        ]}
      />
      {form.mode === "custom" && (
        <div className="mt-2 flex items-start gap-2">
          <SingleDatePicker value={form.date} min={today} max={addDays(today, MAX_END_DAYS)} onChange={(date) => onChange({ ...form, date })} />
          <TimeSelect value={form.time} onChange={(time) => onChange({ ...form, time })} label="점검이 끝나는 시간" placeholder="시간" allDay />
        </div>
      )}
      {error ? (
        <p role="alert" className="mt-1.5 text-[13px] leading-relaxed text-sd-critical">
          {error}
        </p>
      ) : (
        <p className="mt-1.5 text-[13px] leading-relaxed text-sd-fg-subtle">한국 시간 기준이에요. 영어, 일본어 사용자에게도 같은 형식으로 보여요.</p>
      )}
      {/* 사용자 절반이 해외라, 한국 시간만 보고 고르면 해외에서 한창 쓸 때 막을 수 있다 */}
      {at !== null && !error && (
        <div className="mt-3">
          <WorldClock at={at} from={now} />
        </div>
      )}
    </div>
  );
}

function MaintenancePanel({ values, canEdit, apply, onDraft }: Shared) {
  const on = values.maintenance === "true";
  const editable = canEdit(["maintenance", "maintenance_message"]);
  const [dialog, setDialog] = useState<"start" | "end" | "message" | "clear" | null>(null);
  // 화면을 연 시각을 기준으로 "1시간 뒤"를 정한다
  const [now] = useState(() => Date.now());
  // 시작할 때는 비워 둔다. 지난 점검의 날짜가 그대로 나가는 일을 막으려고 예전 값을 채워 두지 않는다
  const [end, setEnd] = useState<EndForm>(() => {
    const saved = on ? parseMaintenanceEnd(values.maintenance_message) : null;
    return { mode: saved ? "custom" : "none", date: saved?.date ?? kstToday(now), time: saved?.time ?? "" };
  });
  const { pending, error, run, clear } = useApply(apply);

  const { text, ready, error: endError } = readEnd(end, now);
  const close = () => setDialog(null);
  const open = (kind: "start" | "end" | "message" | "clear") => {
    clear();
    setDialog(kind);
  };

  useEffect(() => onDraft({ maintenance_message: text }), [onDraft, text]);

  return (
    <SectionCard title="점검">
      <div className="space-y-4">
        <Intro>서버 작업처럼 앱을 잠시 막아야 할 때 써요. 오른쪽 화면이 사용자에게 보여요.</Intro>

        {on ? (
          <Callout variant="danger" title="지금 점검 모드가 켜져 있어요">
            새 버전 앱을 쓰던 사용자는 바로 점검 화면으로 넘어가요. 게임 중이거나 글을 쓰는 중이면 그 화면에서 나올 때 막혀요. 옛 버전 앱은 다시 열 때 막히고, 최대 1시간 늦을 수 있어요. 시간이 돼도 저절로 풀리지 않으니 점검이 끝나면 꼭 꺼 주세요.
          </Callout>
        ) : (
          <Callout title="시작하면 이렇게 돼요">
            <ul className="mt-1 list-disc space-y-0.5 pl-4">
              <li>새 버전 앱을 쓰던 사용자는 바로 오른쪽 화면으로 넘어가요.</li>
              <li>다만 게임 중이거나 글을 쓰는 중이면 그 화면에서 나올 때 막혀요.</li>
              <li>옛 버전 앱은 다시 열 때 막히고, 최대 1시간 늦을 수 있어요.</li>
              <li>끝나는 시각이 돼도 저절로 풀리지 않아요. 작업이 끝나면 여기로 돌아와 점검 끝내기를 눌러 주세요.</li>
            </ul>
          </Callout>
        )}

        {/* 콘솔로 점검하던 때의 날짜가 남아 있으면 치울 수 있게 한다. 점검이 꺼져 있어 사용자에게는 보이지 않는다 */}
        {!on && values.maintenance_message && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-sd-fg-subtle">
            <span>
              지난 점검 때 적어 둔 시각이 남아 있어요: <span className="tabular-nums text-sd-fg-muted">{values.maintenance_message}</span>. 앱에는 보이지 않아요.
            </span>
            <Button variant="neutral" size="sm" onClick={() => open("clear")} disabled={!editable}>
              지우기
            </Button>
          </div>
        )}

        <EndField form={end} onChange={setEnd} now={now} error={endError} disabled={!editable} />

        <div className="flex flex-wrap justify-end gap-2 border-t border-sd-hairline pt-4">
          {on ? (
            <>
              <Button variant="neutral" size="sm" onClick={() => open("message")} disabled={!editable || !ready || text === values.maintenance_message}>
                끝나는 시각 바꾸기
              </Button>
              <Button size="sm" onClick={() => open("end")} disabled={!editable}>
                점검 끝내기
              </Button>
            </>
          ) : (
            <Button variant="danger" size="sm" onClick={() => open("start")} disabled={!editable || !ready}>
              점검 시작
            </Button>
          )}
        </div>
      </div>

      {dialog === "start" && (
        <ChangeDialog
          title="점검을 시작할까요?"
          warnings={["새 버전 앱을 쓰던 사용자는 바로 막혀요. 게임 중이거나 글을 쓰는 중이면 그 화면에서 나올 때 막혀요. 옛 버전 앱은 다시 열 때 막히고, 최대 1시간 늦을 수 있어요."]}
          items={[{ key: "end", label: "끝나는 시각", before: "없음", after: text || "안 적기" }]}
          danger
          confirmText="점검 시작"
          pending={pending}
          error={error}
          onClose={close}
          onConfirm={() => run({ maintenance: "true", maintenance_message: text }, close)}
        />
      )}
      {dialog === "message" && (
        <ChangeDialog
          title="이대로 적용할까요?"
          items={describeChanges(values, { maintenance_message: text })}
          note={END_TIME_TIMING}
          pending={pending}
          error={error}
          onClose={close}
          onConfirm={() => run({ maintenance_message: text }, close)}
        />
      )}
      {dialog === "clear" && (
        <ChangeDialog
          title="이대로 적용할까요?"
          items={describeChanges(values, { maintenance_message: "" })}
          note="점검이 꺼져 있어 사용자에게 보이는 변화는 없어요."
          pending={pending}
          error={error}
          onClose={close}
          onConfirm={() => run({ maintenance_message: "" }, close)}
        />
      )}
      {dialog === "end" && (
        <ChangeDialog
          title="점검을 끝낼까요?"
          note="새 버전 앱은 다시 열지 않아도 바로 돌아와요. 옛 버전 앱은 다시 열 때 풀리고, 최대 1시간 늦을 수 있어요. 끝나는 시각도 함께 지워요."
          confirmText="점검 끝내기"
          pending={pending}
          error={error}
          onClose={close}
          onConfirm={() => run({ maintenance: "false", maintenance_message: "" }, close)}
        />
      )}
    </SectionCard>
  );
}

// ── 앱 버전 ──────────────────────────────────────────────────

type VersionForm = Pick<AppConfigValues, "latest_version" | "minimum_version" | "force_update">;

function VersionPanel({ values, appStoreVersion, canEdit, apply, onDraft }: Shared) {
  const saved: VersionForm = {
    latest_version: values.latest_version,
    minimum_version: values.minimum_version,
    force_update: values.force_update,
  };
  const [form, setForm] = useState(saved);
  const [reviewing, setReviewing] = useState(false);
  const { pending, error, run, clear } = useApply(apply);
  const editable = canEdit(["latest_version", "minimum_version", "force_update"]);

  const changes = diffAppConfig(values, form);
  const dirty = Object.keys(changes).length > 0;
  const errors = dirty ? validateAppConfig({ ...values, ...form }) : {};
  const hasError = Boolean(errors.latest_version || errors.minimum_version);
  const store = storeWarning({ ...values, ...form }, changes, appStoreVersion);
  const warnings = [...warningsFor(values, changes), ...(store ? [store] : [])];

  // 틀린 값으로는 앱이 어떻게 될지 보여 줄 수 없어 고칠 때까지 저장된 값으로 그린다
  const previewForm = hasError ? "" : JSON.stringify(form);
  useEffect(() => onDraft(previewForm ? (JSON.parse(previewForm) as VersionForm) : {}), [onDraft, previewForm]);

  return (
    <SectionCard title="앱 버전">
      <div className="space-y-4">
        <Intro>새 버전을 스토어에 올린 뒤에 써요. 옛날 앱을 쓰는 사람에게 업데이트를 권하거나, 업데이트 전까지 막을 수 있어요.</Intro>

        <Field
          id="latest-version"
          label="최신 버전"
          hint={`이 버전보다 낮은 앱에는 새 버전 안내가 떠요. 앱스토어와 플레이 스토어에 모두 올라간 뒤에 바꿔 주세요.${appStoreVersion ? ` 지금 앱스토어는 ${appStoreVersion}이에요.` : ""}`}
          error={errors.latest_version}
        >
          <VersionInput
            id="latest-version"
            label="최신 버전"
            value={form.latest_version}
            disabled={!editable}
            invalid={Boolean(errors.latest_version)}
            onChange={(v) => setForm({ ...form, latest_version: v })}
          />
        </Field>

        <Field id="minimum-version" label="최소 버전" hint="이 버전보다 낮은 앱은 아래에서 고른 대로 처리해요." error={errors.minimum_version}>
          <VersionInput
            id="minimum-version"
            label="최소 버전"
            value={form.minimum_version}
            disabled={!editable}
            invalid={Boolean(errors.minimum_version)}
            onChange={(v) => setForm({ ...form, minimum_version: v })}
          />
        </Field>

        <div className={editable ? "" : "pointer-events-none opacity-50"}>
          <p className="mb-1.5 text-[13px] font-semibold text-sd-fg-subtle">최소 버전보다 낮은 앱은</p>
          <SegmentedControl<string>
            value={form.force_update}
            onChange={(v) => setForm({ ...form, force_update: v })}
            options={[
              { label: "업데이트해야 써요", value: "true" },
              { label: "나중에 해도 돼요", value: "false" },
            ]}
          />
        </div>

        <SaveBar
          dirty={dirty}
          disabled={hasError || !editable}
          onReset={() => setForm(saved)}
          onReview={() => {
            clear();
            setReviewing(true);
          }}
        />
      </div>

      {reviewing && (
        <ChangeDialog
          title="이대로 적용할까요?"
          items={describeChanges(values, changes)}
          warnings={warnings}
          danger={warnings.length > 0}
          note={VERSION_TIMING}
          pending={pending}
          error={error}
          onClose={() => setReviewing(false)}
          onConfirm={() => run(changes, () => setReviewing(false))}
        />
      )}
    </SectionCard>
  );
}

// ── 광고 ─────────────────────────────────────────────────────

const AD_ROWS = [
  { key: "ads_enabled", label: "전체 광고", hint: "끄면 모든 광고가 사라져요.", scene: null },
  { key: "community_ads_enabled", label: "커뮤니티 광고", hint: "모집 글 목록에 5개마다 나와요.", scene: "community-ad" },
  { key: "game_end_ads_enabled", label: "게임 종료 광고", hint: "게임을 마치고 나갈 때 전면으로 나와요.", scene: "game-end-ad" },
] as const;

function AdsPanel({ values, canEdit, apply, onDraft, adScene, onAdScene }: Shared & { adScene: AdScene; onAdScene: (s: AdScene) => void }) {
  const [target, setTarget] = useState<AppConfigChanges | null>(null);
  const { pending, error, run, clear } = useApply(apply);
  const editable = canEdit(AD_ROWS.map((r) => r.key));
  const globalOn = values.ads_enabled === "true";

  const targetJson = target ? JSON.stringify(target) : "";
  useEffect(() => onDraft(targetJson ? (JSON.parse(targetJson) as AppConfigChanges) : {}), [onDraft, targetJson]);

  return (
    <SectionCard title="광고" flush>
      <div className="px-5 pt-4">
        <Intro>광고에 문제가 생겼을 때 급히 끄거나 다시 켤 수 있어요. 줄을 누르면 오른쪽에서 어디에 나오는지 볼 수 있어요.</Intro>
      </div>
      <div className="mt-2 divide-y divide-sd-hairline">
        {AD_ROWS.map((row) => {
          const on = values[row.key] === "true";
          const hiddenByGlobal = row.key !== "ads_enabled" && !globalOn;
          const shown = row.scene === adScene;
          return (
            <div key={row.key} className={`flex items-start justify-between gap-4 px-5 py-4 ${shown ? "bg-sd-fill" : ""}`}>
              <button
                type="button"
                disabled={!row.scene}
                aria-pressed={row.scene ? shown : undefined}
                onClick={() => {
                  if (row.scene) onAdScene(row.scene);
                }}
                className="min-w-0 flex-1 rounded text-left outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span id={`${row.key}-label`} className="block text-[14px] font-semibold text-sd-fg">
                  {row.label}
                </span>
                <span className="mt-1 block text-[13px] leading-relaxed text-sd-fg-subtle">
                  {hiddenByGlobal ? "전체 광고가 꺼져 있어 지금은 안 보여요." : row.hint}
                </span>
              </button>
              {/* 스위치는 누르면 바로 바뀌는 부품이라, 저장 버튼 대신 눌렀을 때 확인창을 연다 */}
              <button
                type="button"
                role="switch"
                aria-checked={on}
                aria-labelledby={`${row.key}-label`}
                disabled={!editable}
                onClick={() => {
                  clear();
                  if (row.scene) onAdScene(row.scene);
                  setTarget({ [row.key]: on ? "false" : "true" });
                }}
                className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-40 ${on ? "bg-accent" : "bg-sd-gray-400"}`}
              >
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-sd-surface shadow transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
              </button>
            </div>
          );
        })}
      </div>

      {target && (
        <ChangeDialog
          title="이대로 적용할까요?"
          items={describeChanges(values, target)}
          warnings={warningsFor(values, target)}
          danger={warningsFor(values, target).length > 0}
          note="새 버전 앱은 앱을 쓰던 사용자에게도 바로 반영돼요. 옛 버전 앱은 최대 1시간 걸릴 수 있어요."
          pending={pending}
          error={error}
          onClose={() => setTarget(null)}
          onConfirm={() => run(target, () => setTarget(null))}
        />
      )}
    </SectionCard>
  );
}

// ── 배너 ─────────────────────────────────────────────────────

type BannerForm = Pick<AppConfigValues, "banner_enabled" | "banner_image_url" | "banner_link_url">;

function BannerPanel({ values, canEdit, apply, onDraft }: Shared) {
  const saved: BannerForm = {
    banner_enabled: values.banner_enabled,
    banner_image_url: values.banner_image_url,
    banner_link_url: values.banner_link_url,
  };
  const savedLinkMode = values.banner_link_url ? "url" : "none";
  const [form, setForm] = useState(saved);
  const [linkMode, setLinkMode] = useState<"none" | "url">(savedLinkMode);
  const [reviewing, setReviewing] = useState(false);
  const { pending, error, run, clear } = useApply(apply);
  const editable = canEdit(["banner_enabled", "banner_image_url", "banner_link_url"]);

  const after = { ...form, banner_link_url: linkMode === "url" ? form.banner_link_url : "" };
  const changes = diffAppConfig(values, after);
  const dirty = Object.keys(changes).length > 0 || linkMode !== savedLinkMode;
  const errors = dirty ? validateAppConfig({ ...values, ...after }) : {};
  // 고른 직후의 빈칸은 틀린 게 아니라 아직 안 쓴 것이라 빨갛게 하지 않고 적용만 막는다
  const linkEmpty = linkMode === "url" && !form.banner_link_url;
  const linkError = linkMode === "url" && !linkEmpty ? errors.banner_link_url : undefined;
  const hasError = Boolean(errors.banner_image_url || linkError || linkEmpty);

  const afterJson = JSON.stringify(after);
  useEffect(() => onDraft(JSON.parse(afterJson) as BannerForm), [onDraft, afterJson]);

  return (
    <SectionCard title="홈 배너">
      <div className="space-y-4">
        <Intro>홈 화면에 띄우는 이벤트 이미지를 바꿔요. 이미지를 올리면 오른쪽에서 바로 볼 수 있어요.</Intro>

        <div className={editable ? "" : "pointer-events-none opacity-50"}>
          <SegmentedControl<string>
            value={form.banner_enabled}
            onChange={(v) => setForm({ ...form, banner_enabled: v })}
            options={[
              { label: "표시하기", value: "true" },
              { label: "숨기기", value: "false" },
            ]}
          />
        </div>

        <div>
          <p className="mb-1.5 text-[13px] font-semibold text-sd-fg-subtle">이미지</p>
          <BannerImagePicker value={form.banner_image_url} onChange={(url) => setForm({ ...form, banner_image_url: url })} disabled={!editable} />
          {errors.banner_image_url && (
            <p role="alert" className="mt-1.5 text-[13px] leading-relaxed text-sd-critical">
              {errors.banner_image_url}
            </p>
          )}
        </div>

        <div>
          <p className="mb-1.5 text-[13px] font-semibold text-sd-fg-subtle">눌렀을 때</p>
          <div className={editable ? "" : "pointer-events-none opacity-50"}>
            <SegmentedControl<"none" | "url">
              value={linkMode}
              onChange={setLinkMode}
              options={[
                { label: "이동 안 함", value: "none" },
                { label: "주소로 이동", value: "url" },
              ]}
            />
          </div>
          {linkMode === "url" && (
            <div className="mt-2">
              <label htmlFor="banner-link" className="sr-only">
                이동할 주소
              </label>
              <div className="flex items-center gap-2">
                <div className="min-w-0 flex-1">
                  <HttpsUrlInput
                    id="banner-link"
                    value={form.banner_link_url}
                    onChange={(url) => setForm({ ...form, banner_link_url: url })}
                    disabled={!editable}
                    invalid={Boolean(linkError)}
                  />
                </div>
                {form.banner_link_url && !linkError && (
                  <a href={form.banner_link_url} target="_blank" rel="noreferrer" className="shrink-0 text-[13px] font-semibold text-accent hover:underline">
                    열어 보기
                  </a>
                )}
              </div>
              {linkError && (
                <p role="alert" className="mt-1.5 text-[13px] leading-relaxed text-sd-critical">
                  {linkError}
                </p>
              )}
            </div>
          )}
        </div>

        <SaveBar
          dirty={dirty}
          disabled={hasError || !editable || Object.keys(changes).length === 0}
          onReset={() => {
            setForm(saved);
            setLinkMode(savedLinkMode);
          }}
          onReview={() => {
            clear();
            setReviewing(true);
          }}
        />
      </div>

      {reviewing && (
        <ChangeDialog
          title="이대로 적용할까요?"
          items={describeChanges(values, changes)}
          note="홈 화면을 열어 둔 사용자에게도 바로 반영돼요."
          pending={pending}
          error={error}
          onClose={() => setReviewing(false)}
          onConfirm={() => run(changes, () => setReviewing(false))}
        />
      )}
    </SectionCard>
  );
}

// ── 이벤트 증거 사진 ─────────────────────────────────────

type EvidenceForm = Pick<AppConfigValues, (typeof EVIDENCE_KEYS)[number]>;

function EvidencePanel({ values, canEdit, apply, onDraft }: Shared) {
  const saved: EvidenceForm = {
    event_evidence_image_1_url: values.event_evidence_image_1_url,
    event_evidence_image_2_url: values.event_evidence_image_2_url,
    event_evidence_image_3_url: values.event_evidence_image_3_url,
  };
  const savedCount = evidenceUrls(saved).length;
  const [form, setForm] = useState(saved);
  const [count, setCount] = useState(savedCount);
  const [ratios, setRatios] = useState<Record<string, number>>({});
  const [reviewing, setReviewing] = useState(false);
  const { pending, error, run, clear } = useApply(apply);
  const editable = canEdit([...EVIDENCE_KEYS]);

  // 줄인 칸의 사진은 저장할 때 지운다. 다시 늘려도 고르던 사진은 남아 있다
  const after = Object.fromEntries(EVIDENCE_KEYS.map((key, i) => [key, i < count ? form[key] : ""])) as EvidenceForm;
  const changes = diffAppConfig(values, after);
  const dirty = Object.keys(changes).length > 0 || count !== savedCount;
  const missing = EVIDENCE_KEYS.slice(0, count).some((key) => !form[key]);
  const baseRatio = ratios[form.event_evidence_image_1_url];
  const mismatch = (key: (typeof EVIDENCE_KEYS)[number]) => {
    const ratio = ratios[form[key]];
    return baseRatio !== undefined && ratio !== undefined && !isSameEvidenceRatio(baseRatio, ratio);
  };
  const hasMismatch = EVIDENCE_KEYS.slice(1, count).some(mismatch);
  // 불러와서 비율을 확인한 사진만 적용할 수 있다. 깨진 사진은 앱에서 말없이 앱 사진으로 바뀐다
  const unverified = EVIDENCE_KEYS.slice(0, count).some((key) => form[key] && ratios[form[key]] === undefined);

  const afterJson = JSON.stringify(after);
  useEffect(() => onDraft(JSON.parse(afterJson) as EvidenceForm), [onDraft, afterJson]);

  return (
    <SectionCard title="이벤트 증거 사진">
      <div className="space-y-4">
        <Intro>이벤트 게임에서 운영진을 잡으면 공개되는 사진을 바꿔요. 행사 전에 올려 두고 오른쪽 미리보기에서 확인해 주세요.</Intro>

        <div>
          <p className="mb-1.5 text-[13px] font-semibold text-sd-fg-subtle">사용할 사진</p>
          <div className={editable ? "" : "pointer-events-none opacity-50"}>
            <SegmentedControl<string>
              value={String(count)}
              onChange={(v) => setCount(Number(v))}
              options={[
                { label: "앱 기본 사진", value: "0" },
                { label: "1장", value: "1" },
                { label: "2장", value: "2" },
                { label: "3장", value: "3" },
              ]}
            />
          </div>
        </div>

        {count === 0 ? (
          <p className="text-[13px] leading-relaxed text-sd-fg-subtle">앱에 들어 있는 사진 2장을 그대로 보여 줘요.</p>
        ) : (
          <>
            <div className="space-y-3">
              {EVIDENCE_KEYS.slice(0, count).map((key, i) => (
                <EvidenceImagePicker
                  key={key}
                  label={`${i + 1}번 사진`}
                  value={form[key]}
                  onChange={(url) => setForm((f) => ({ ...f, [key]: url }))}
                  onRatio={(url, ratio) => setRatios((r) => (r[url] === ratio ? r : { ...r, [url]: ratio }))}
                  error={i > 0 && mismatch(key) ? "1번 사진과 비율이 달라요. 같은 비율로 올려 주세요." : undefined}
                  disabled={!editable}
                />
              ))}
            </div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-xl bg-sd-fill px-4 py-3 text-[13px]">
              <dt className="font-semibold text-sd-fg-subtle">권장 크기</dt>
              <dd className="tabular-nums text-sd-fg-muted">세로 1080 × 1920px, 가로 1920 × 1080px</dd>
              <dt className="font-semibold text-sd-fg-subtle">비율</dt>
              <dd className="text-sd-fg-muted">9:16에서 16:9 사이, 모든 사진을 같은 비율로</dd>
              <dt className="font-semibold text-sd-fg-subtle">파일</dt>
              <dd className="text-sd-fg-muted">PNG, JPG, WEBP, 1MB까지</dd>
            </dl>
          </>
        )}

        <p className="text-[13px] leading-relaxed text-sd-fg-subtle">{EVIDENCE_TIMING}</p>

        <SaveBar
          dirty={dirty}
          disabled={missing || hasMismatch || unverified || !editable || Object.keys(changes).length === 0}
          onReset={() => {
            setForm(saved);
            setCount(savedCount);
          }}
          onReview={() => {
            clear();
            setReviewing(true);
          }}
        />
      </div>

      {reviewing && (
        <ChangeDialog
          title="이대로 적용할까요?"
          items={describeChanges(values, changes)}
          note={EVIDENCE_TIMING}
          pending={pending}
          error={error}
          onClose={() => setReviewing(false)}
          onConfirm={() => run(changes, () => setReviewing(false))}
        />
      )}
    </SectionCard>
  );
}

// ── 행사 모달 ─────────────────────────────────────────────
// 앱은 값 하나(JSON)를 읽는다. 사람이 JSON, 경로, 비율, id 를 몰라도 되게 고르기로만 만들고, 앱이 숨기는 조합은 저장 전에 막는다.
// 규칙은 lib/admin/eventModal.ts, 근거는 docs/admin-ui.md "앱 설정 > 행사 모달"

const STYLE_OPTIONS: { value: EventStyle; label: string; hint: string }[] = [
  { value: "card", label: "카드", hint: "그림 아래에 제목, 설명, 버튼이 나와요" },
  { value: "poster", label: "그림만", hint: "그림을 누르면 이동해요" },
  { value: "full", label: "꽉 찬 그림과 버튼", hint: "그림 위에 버튼이 나와요" },
];

const CARD_RATIOS: { value: EventRatio; label: string }[] = [
  { value: "16:9", label: "가로 16:9" },
  { value: "1:1", label: "정사각형 1:1" },
  { value: "4:5", label: "세로 4:5" },
];

const DISMISS_OPTIONS: { value: EventDismiss; label: string; hint: string }[] = [
  { value: "forever", label: "다시 보지 않기", hint: "누른 사람에게는 이 행사가 다시 뜨지 않아요." },
  { value: "today", label: "오늘은 다시 보지 않기", hint: "누른 날만 안 뜨고, 다음 날 다시 떠요." },
  { value: "none", label: "닫기만", hint: "앱을 켤 때마다 한 번씩 떠요." },
];

const LANG_LABELS: Record<EventLang, string> = { ko: "한국어", en: "English", ja: "日本語" };
// 앱은 사용자 언어 → 영어 → 한국어 순서로 문구를 찾는다. 탭마다 비웠을 때 무엇이 나오는지 알려 준다
const LANG_HINT: Record<EventLang, string> = {
  ko: "칸을 비워 두면 앱에 그 줄이 나오지 않아요.",
  en: "영어 문구를 비워 두면 한국어 문구가 나와요. 한국어 문구도 비어 있으면 그 줄이 나오지 않아요.",
  ja: "일본어 문구를 비워 두면 영어 문구가 나와요. 영어 문구도 비어 있으면 한국어 문구가 나와요.",
};

const TEXT_PLACEHOLDER: Record<EventTextKey, string> = {
  badge: "예: 12.20 (토) ~ 12.25 (목)",
  title: "예: 크리스마스 술래잡기",
  body: "예: 친구와 함께 산타를 잡아요",
  button: "예: 보러 가기",
};

/** 모양 고르기 카드 안의 작은 그림. 고르기 전에 결과 모양이 보이게 한다 */
function StyleSketch({ style }: { style: EventStyle }) {
  const bar = "rounded-full bg-sd-gray-400";
  return (
    <span aria-hidden className="flex h-[76px] w-[52px] flex-col overflow-hidden rounded-[8px] border border-sd-line bg-sd-surface">
      {style === "card" && (
        <>
          <span className="h-[26px] bg-accent-weak" />
          <span className="flex flex-1 flex-col items-center gap-[4px] pt-[6px]">
            <span className={`h-[4px] w-[28px] ${bar}`} />
            <span className={`h-[3px] w-[20px] ${bar} opacity-60`} />
            <span className="mt-[2px] h-[8px] w-[36px] rounded-[3px] bg-accent" />
          </span>
        </>
      )}
      {style === "poster" && <span className="flex-1 bg-accent-weak" />}
      {style === "full" && (
        <span className="relative flex-1 bg-accent-weak">
          <span className="absolute inset-x-[6px] bottom-[6px] h-[8px] rounded-[3px] bg-sd-surface" />
        </span>
      )}
      <span className="h-[10px] border-t border-sd-hairline" />
    </span>
  );
}

function ChoiceCards<T extends string>({
  label,
  value,
  options,
  onChange,
  disabled,
  sketch,
}: {
  label: string;
  value: T;
  options: { value: T; label: string; hint: string }[];
  onChange: (v: T) => void;
  disabled: boolean;
  sketch?: (v: T) => ReactNode;
}) {
  return (
    <div role="radiogroup" aria-label={label} className={`grid gap-2 sm:grid-cols-3 ${disabled ? "pointer-events-none opacity-50" : ""}`}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left outline-none transition focus-visible:ring-2 focus-visible:ring-accent ${
              active ? "border-accent bg-accent-weak" : "border-sd-line bg-sd-surface hover:bg-sd-pressed"
            }`}
          >
            {sketch?.(o.value)}
            <span className="min-w-0">
              <span className={`block text-[14px] ${active ? "font-semibold text-sd-fg" : "font-medium text-sd-fg-muted"}`}>{o.label}</span>
              <span className="mt-0.5 block text-[12px] leading-snug text-sd-fg-subtle">{o.hint}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** 시작이나 끝 한쪽. 비워 두면 그쪽이 열려 있다 */
function PeriodEdge({
  label,
  openLabel,
  value,
  onChange,
  minDate,
  disabled,
}: {
  label: string;
  openLabel: string;
  value: KstDateTime | null;
  onChange: (v: KstDateTime | null) => void;
  minDate: string;
  disabled: boolean;
}) {
  return (
    <div className={disabled ? "pointer-events-none opacity-50" : ""}>
      <p className="mb-1.5 text-[13px] font-semibold text-sd-fg-subtle">{label}</p>
      <div className="flex flex-wrap items-start gap-2">
        <SegmentedControl<"open" | "pick">
          value={value ? "pick" : "open"}
          onChange={(v) => onChange(v === "open" ? null : { date: minDate, time: "" })}
          options={[
            { label: openLabel, value: "open" },
            { label: "날짜 고르기", value: "pick" },
          ]}
        />
        {value && (
          <>
            <SingleDatePicker value={value.date} min={value.date < minDate ? value.date : minDate} max={addDays(minDate, 365)} onChange={(date) => onChange({ ...value, date })} />
            <TimeSelect value={value.time} onChange={(time) => onChange({ ...value, time })} label={label} placeholder="시각" allDay />
          </>
        )}
      </div>
    </div>
  );
}

function EventModalPanel({ values, canEdit, apply, onDraft }: Shared) {
  const raw = values.home_event_modal;
  // 화면을 연 시각. 새 id 와 "이미 지난 기간" 검사가 이 값을 쓴다
  const [now] = useState(() => Date.now());
  const [{ form: saved, readable }] = useState(() => parseEventModal(raw));
  const [freshId] = useState(() => newEventId(now));
  const [form, setForm] = useState<EventModalForm>(saved);
  const [renew, setRenew] = useState(false);
  const [lang, setLang] = useState<EventLang>("ko");
  const [reviewing, setReviewing] = useState(false);
  const { pending, error, run, clear } = useApply(apply);
  const editable = canEdit(["home_event_modal"]);
  const today = kstToday(now);

  // id 는 칸으로 두지 않는다. 처음 만드는 행사거나 "새 행사로"를 고르면 새로 짓고, 고치기만 하면 그대로 둔다
  const isNew = !saved.id || !saved.on;
  const id = isNew || renew ? freshId : saved.id;
  const next = buildEventModal(form, id);
  // 콘솔에서 적은 값은 칸 순서가 달라도 같은 내용이면 고친 게 아니다
  const edited = next !== buildEventModal(saved, saved.id) || !readable;
  const changes = edited ? diffAppConfig(values, { home_event_modal: next }) : {};
  const dirty = edited || renew;
  const errors = validateEventModal(form, now);
  const hasError = Object.keys(errors).length > 0;
  const keys = textKeysFor(form.style, form.destination);
  const ratio = ratioFor(form.style, form.cardRatio);

  // 옆 폰은 그림을 아직 안 올렸어도 그림 자리를 보여 준다. 저장 값(next)과는 따로 만든다
  const preview = previewEventModal(form, id);
  useEffect(() => onDraft({ home_event_modal: preview }), [onDraft, preview]);

  const set = (patch: Partial<EventModalForm>) => setForm((f) => ({ ...f, ...patch }));
  const [refilling, setRefilling] = useState(false);
  // 예시로 다시 채워도 올린 그림은 남긴다. 다시 올리는 수고가 크고, 그림은 예시가 없다
  const fillExample = () => setForm((f) => ({ ...exampleEventModalForm(now), imageUrl: f.imageUrl, style: f.style, position: f.position, cardRatio: f.cardRatio }));
  const turnOn = () => {
    // 처음 띄우는데 아무것도 안 적었으면 예시로 채워, 빈 칸 대신 결과를 보면서 고치게 한다
    const blank = !form.imageUrl && EVENT_TEXT_KEYS.every((key) => EVENT_LANGS.every((l) => !form.text[key][l].trim()));
    if (isNew && blank) fillExample();
    else set({ on: true });
  };
  const setText = (key: EventTextKey, value: string) => setForm((f) => ({ ...f, text: { ...f.text, [key]: { ...f.text[key], [lang]: value } } }));
  // 예시 문구가 남은 칸은 틀린 게 아니라 아직 안 고친 것이다. 처음 띄우자마자 칸이 전부 빨개지지 않게 흐린 안내로 두고, 저장만 막는다
  const realError = (field: EventModalField) => (errors[field] === EXAMPLE_LEFT ? undefined : errors[field]);
  const langsWithError = EVENT_LANGS.filter((l) => l !== lang && keys.some((k) => realError(`${k}.${l}`)));
  const langsWithExample = EVENT_LANGS.filter((l) => l !== lang && keys.some((k) => errors[`${k}.${l}`] === EXAMPLE_LEFT));

  return (
    <SectionCard title="행사 모달">
      <div className="space-y-5">
        <Intro>앱 홈을 열면 뜨는 행사 안내예요. 모양을 고르고 그림과 문구를 넣어 주세요. 앱에 어떻게 뜨는지 오른쪽에서 볼 수 있어요.</Intro>

        {!readable && <Callout variant="warning">저장된 설정으로는 앱에 모달이 뜨지 않아요. 새로 만들거나 &quot;안 띄우기&quot;로 적용해 주세요.</Callout>}

        <div className={editable ? "" : "pointer-events-none opacity-50"}>
          <SegmentedControl<string>
            value={form.on ? "on" : "off"}
            onChange={(v) => (v === "on" ? turnOn() : set({ on: false }))}
            options={[
              { label: "띄우기", value: "on" },
              { label: "안 띄우기", value: "off" },
            ]}
          />
        </div>

        {form.on && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-sd-fill px-4 py-3">
              <p className="text-[13px] leading-relaxed text-sd-fg-muted">예시 문구가 남은 칸은 행사에 맞게 바꿔야 저장할 수 있어요.</p>
              <Button variant="neutral" size="sm" onClick={() => setRefilling(true)} disabled={!editable}>
                예시로 다시 채우기
              </Button>
            </div>

            <div>
              <p className="mb-1.5 text-[13px] font-semibold text-sd-fg-subtle">모양</p>
              <ChoiceCards<EventStyle>
                label="모양"
                value={form.style}
                options={STYLE_OPTIONS}
                onChange={(style) => set({ style })}
                disabled={!editable}
                sketch={(v) => <StyleSketch style={v} />}
              />
            </div>

            <div className={editable ? "" : "pointer-events-none opacity-50"}>
              <p className="mb-1.5 text-[13px] font-semibold text-sd-fg-subtle">뜨는 자리</p>
              <SegmentedControl<EventPosition>
                value={form.position}
                onChange={(position) => set({ position })}
                options={[
                  { label: "가운데", value: "center" },
                  { label: "아래에서 올라오기", value: "bottom" },
                ]}
              />
            </div>

            <div>
              <p className="mb-1.5 text-[13px] font-semibold text-sd-fg-subtle">그림{form.style === "card" ? " (선택)" : ""}</p>
              {form.style === "card" && (
                <div className={`mb-3 ${editable ? "" : "pointer-events-none opacity-50"}`}>
                  <SegmentedControl<EventRatio> value={form.cardRatio} onChange={(cardRatio) => set({ cardRatio })} options={CARD_RATIOS} />
                </div>
              )}
              <EventModalImagePicker value={form.imageUrl} ratio={ratio} onChange={(imageUrl) => set({ imageUrl })} error={errors.image} disabled={!editable} />
              <p className="mt-1.5 text-[13px] leading-relaxed text-sd-fg-subtle">
                {form.style === "card" ? "그림 없이 글만 띄울 수도 있어요." : "세로 4:5 그림 한 장을 띄워요. 문구는 그림 안에 넣어 주세요."}
              </p>
            </div>

            {keys.length > 0 && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[13px] font-semibold text-sd-fg-subtle">문구</p>
                  <SegmentedControl<EventLang> value={lang} onChange={setLang} options={EVENT_LANGS.map((l) => ({ label: LANG_LABELS[l], value: l }))} />
                </div>
                {langsWithError.length > 0 ? (
                  <p role="alert" className="text-[13px] leading-relaxed text-sd-critical">
                    문구에서 {langsWithError.map((l) => LANG_LABELS[l]).join(", ")} 탭을 확인해 주세요.
                  </p>
                ) : (
                  langsWithExample.length > 0 && (
                    <p className="text-[13px] leading-relaxed text-sd-fg-subtle">저장하려면 {langsWithExample.map((l) => LANG_LABELS[l]).join(", ")} 탭의 예시 문구도 바꿔 주세요.</p>
                  )
                )}
                {keys.map((key) => {
                  const def = EVENT_TEXT[key];
                  const fieldId = `event-${key}-${lang}`;
                  const fieldError = realError(`${key}.${lang}`);
                  const exampleLeft = errors[`${key}.${lang}`] === EXAMPLE_LEFT;
                  return (
                    <Field
                      key={key}
                      id={fieldId}
                      label={`${def.label}${key === "button" || (key === "title" && !form.imageUrl) ? "" : " (선택)"}`}
                      error={fieldError}
                      hint={exampleLeft ? EXAMPLE_LEFT : undefined}
                    >
                      <CountedTextInput
                        id={fieldId}
                        value={form.text[key][lang]}
                        max={def.max}
                        lines={def.lines}
                        placeholder={lang === "ko" ? TEXT_PLACEHOLDER[key] : form.text[key].ko || undefined}
                        onChange={(v) => setText(key, v)}
                        disabled={!editable}
                        invalid={Boolean(fieldError)}
                      />
                    </Field>
                  );
                })}
                <p className="text-[13px] leading-relaxed text-sd-fg-subtle">
                  {LANG_HINT[lang]}
                </p>
              </div>
            )}

            <Field
              id="event-destination"
              label={form.style === "poster" ? "그림을 눌렀을 때" : "버튼을 눌렀을 때"}
              error={errors.destination}
              hint={form.destination === "none" ? "버튼 없이 떠요." : undefined}
            >
              <div className={`flex flex-wrap items-center gap-2 ${editable ? "" : "pointer-events-none opacity-50"}`}>
                <Dropdown<EventDestination>
                  value={form.destination}
                  onChange={(destination) => set({ destination })}
                  options={EVENT_DESTINATIONS.map((d) => ({ label: d.label, value: d.value }))}
                />
                {form.destination === "post" && (
                  <div className="flex items-center gap-2">
                    <input
                      id="event-destination"
                      aria-label="모집글 번호"
                      value={form.postId}
                      inputMode="numeric"
                      autoComplete="off"
                      placeholder="모집글 번호"
                      onChange={(e) => set({ postId: e.target.value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 10) })}
                      className={`h-10 w-28 rounded-xl border bg-sd-surface px-3.5 text-[14px] tabular-nums text-sd-fg outline-none transition placeholder:text-sd-placeholder focus:border-accent ${
                        errors.destination ? "border-sd-critical" : "border-sd-line"
                      }`}
                    />
                  </div>
                )}
                {form.destination === "web" && (
                  <div className="min-w-[220px] flex-1">
                    <HttpsUrlInput id="event-destination" value={form.webUrl} onChange={(webUrl) => set({ webUrl })} invalid={Boolean(errors.destination)} />
                  </div>
                )}
              </div>
            </Field>

            <div>
              <p className="mb-1.5 text-[13px] font-semibold text-sd-fg-subtle">닫는 방법</p>
              <ChoiceCards<EventDismiss> label="닫는 방법" value={form.dismiss} options={DISMISS_OPTIONS} onChange={(dismiss) => set({ dismiss })} disabled={!editable} />
            </div>

            <div className="space-y-3">
              <PeriodEdge label="시작" openLabel="바로" value={form.from} onChange={(from) => set({ from })} minDate={today} disabled={!editable} />
              <PeriodEdge label="끝" openLabel="끌 때까지" value={form.until} onChange={(until) => set({ until })} minDate={form.from?.date && form.from.date > today ? form.from.date : today} disabled={!editable} />
              {errors.period ? (
                <p role="alert" className="text-[13px] leading-relaxed text-sd-critical">
                  {errors.period}
                </p>
              ) : (
                <p className="text-[13px] leading-relaxed text-sd-fg-subtle">한국 시간 기준이에요. 끝나는 시각이 되면 더 이상 뜨지 않아요.</p>
              )}
            </div>

            {!isNew && (
              <Checkbox checked={renew} onChange={setRenew} disabled={!editable}>
                새 행사로 저장 (이미 닫은 사람에게도 다시 띄우기)
              </Checkbox>
            )}
          </>
        )}

        <SaveBar
          dirty={dirty}
          disabled={(form.on && hasError) || !editable || Object.keys(changes).length === 0}
          onReset={() => {
            setForm(saved);
            setRenew(false);
          }}
          onReview={() => {
            clear();
            setReviewing(true);
          }}
        />
      </div>

      <ConfirmDialog
        open={refilling}
        title="예시로 다시 채울까요?"
        message="지금 설정한 문구와 버튼, 기간이 예시로 바뀌어요. 올린 그림과 모양은 그대로예요."
        confirmText="예시로 채우기"
        onConfirm={() => {
          fillExample();
          setRefilling(false);
        }}
        onClose={() => setRefilling(false)}
      />

      {reviewing && (
        <ChangeDialog
          title="이대로 적용할까요?"
          items={describeChanges(values, changes)}
          note={
            !form.on
              ? "앱을 새로 켜면 모달이 뜨지 않아요."
              : isNew || renew
                ? "앱을 새로 켜면 새 행사가 떠요. 전에 닫은 사람에게도 다시 떠요."
                : "앱을 새로 켜면 고친 내용이 보여요. 이미 닫은 사람에게는 다시 뜨지 않아요."
          }
          pending={pending}
          error={error}
          onClose={() => setReviewing(false)}
          onConfirm={() => run(changes, () => setReviewing(false))}
        />
      )}
    </SectionCard>
  );
}

// ── 변경 이력 ────────────────────────────────────────────────

function History({ state }: { state: AppConfigState }) {
  if (state.history.length === 0) return null;
  return (
    <SectionCard
      title="변경 이력"
      flush
      right={
        <a href={CONSOLE_HISTORY} target="_blank" rel="noreferrer" className="text-[13px] font-semibold text-accent hover:underline">
          콘솔에서 되돌리기
        </a>
      }
    >
      <ul className="divide-y divide-sd-hairline">
        {state.history.map((v) => (
          <li key={v.number} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 px-5 py-3">
            <p className="min-w-0 break-words text-[14px] text-sd-fg-muted">{v.description || "Firebase 콘솔에서 바꿨어요"}</p>
            <p className="shrink-0 text-[12px] tabular-nums text-sd-fg-subtle">
              버전 {v.number} · {formatDateTime(v.updateTime)}
            </p>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}
