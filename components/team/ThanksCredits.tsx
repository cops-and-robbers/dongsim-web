import type { ReactNode } from "react";
import Footprint from "@/components/icons/Footprint";
import Container from "@/components/ui/Container";
import type { PublicHelper } from "@/lib/company/model";

// 구성원 페이지의 도와주신 분들. 어드민 미리보기도 이 명단을 그대로 그린다(#250).
// data-spot-id 는 미리보기가 방금 고친 분을 짚는 자리다.

const MAX_FOOTPRINTS = 5;

function HelperNames({ helpers }: { helpers: readonly PublicHelper[] }) {
  return (
    <ul className="flex flex-wrap gap-x-[22px] gap-y-1.5">
      {helpers.map((helper) => (
        <li key={helper.id} data-spot-id={helper.id} className="font-semibold whitespace-nowrap">
          {helper.github ? (
            <a
              href={helper.github}
              target="_blank"
              rel="noreferrer"
              aria-label={`${helper.name} GitHub`}
              className="text-brand-blue decoration-1 underline-offset-[5px] hover:underline dark:text-brand-green"
            >
              {helper.name}
            </a>
          ) : (
            helper.name
          )}
        </li>
      ))}
    </ul>
  );
}

function HelperGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold text-slate-600 dark:text-slate-300">{label}</h3>
      <div className="flex flex-col gap-2.5 text-[17px] leading-[1.8]">{children}</div>
    </div>
  );
}

export default function ThanksCredits({ helpers }: { helpers: readonly PublicHelper[] }) {
  if (helpers.length === 0) return null;

  const backers = helpers.filter((helper) => helper.role === "infrastructure");
  const playtesters = helpers.filter((helper) => helper.role === "qa");
  // 발자국은 이름마다 찍지 않고 참여 횟수가 같은 분들 앞에 한 번만 찍는다. 명단은 이미 횟수가 많은 순이다
  const participationCounts = [...new Set(playtesters.map((helper) => helper.participationCount))];

  return (
    <section className="members-town-floor pt-16 pb-28 text-slate-900 md:pt-24 dark:text-white">
      <Container className="grid gap-5 md:grid-cols-[minmax(0,300px)_1fr] md:gap-10">
        <h2 className="font-scdream text-[34px] leading-tight">도와주신 분들</h2>
        <div className="flex flex-col gap-9">
          {backers.length > 0 && (
            <HelperGroup label="인프라 제공">
              <HelperNames helpers={backers} />
            </HelperGroup>
          )}
          {playtesters.length > 0 && (
            <HelperGroup label="함께 뛰어 주신 분들">
              {participationCounts.map((count) => (
                <div key={count} className="flex gap-3">
                  <span role="img" aria-label={`${count}회 참여`} className="flex h-[1.8em] min-w-[34px] shrink-0 items-center gap-0.5 opacity-55">
                    {Array.from({ length: Math.min(count, MAX_FOOTPRINTS) }, (_, index) => (
                      <Footprint key={index} size={14} rotate={index % 2 === 0 ? -12 : 12} />
                    ))}
                  </span>
                  <HelperNames helpers={playtesters.filter((helper) => helper.participationCount === count)} />
                </div>
              ))}
            </HelperGroup>
          )}
        </div>
      </Container>
    </section>
  );
}
