import { AlertIcon, CheckIcon, InfoIcon } from "@/components/admin/icons";
import type { Headline } from "@/lib/admin/serverStatus";

// 화면 맨 위의 한 줄 답: "지금 서버 괜찮나?". 상태 페이지가 맨 위에 두는 "모든 시스템 정상" 띠와 같은 자리다.
// 숫자를 읽기 전에 답부터 보여 준다(NN/g 휴리스틱 1번, 대시보드 글). 색, 아이콘, 문장이 같은 말을 한다.
// 온라인 게임 모니터링의 한 줄 답(HealthSummary)과 같은 모양에, 알림이 울릴 때 쓰는 빨강을 더했다
const TONE = {
  good: { box: "border-sd-positive/30 bg-sd-positive-weak", icon: "text-sd-positive", Icon: CheckIcon },
  warn: { box: "border-sd-warning/40 bg-sd-warning-weak", icon: "text-sd-warning", Icon: AlertIcon },
  bad: { box: "border-sd-critical/40 bg-sd-critical-weak", icon: "text-sd-critical", Icon: AlertIcon },
  idle: { box: "border-sd-line bg-sd-surface", icon: "text-sd-fg-subtle", Icon: InfoIcon },
} as const;

export function ServerSummary({ headline }: { headline: Headline }) {
  const t = TONE[headline.tone];
  return (
    <div role="status" className={`flex items-start gap-3 rounded-2xl border px-5 py-4 ${t.box}`}>
      <t.Icon className={`mt-0.5 h-5 w-5 shrink-0 ${t.icon}`} />
      <div className="min-w-0">
        <p className="text-[15px] font-bold text-sd-fg">{headline.title}</p>
        {headline.detail && <p className="mt-0.5 text-[13px] text-sd-fg-muted">{headline.detail}</p>}
      </div>
    </div>
  );
}
