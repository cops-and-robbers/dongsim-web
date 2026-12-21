/* eslint-disable @next/next/no-img-element */
import Image from "next/image";
import Container from "@/components/ui/Container";
import MembersTown from "@/components/team/MembersTown";
import PatrolLane from "@/components/team/PatrolLane";
import { FOUNDER, TEAM_MEMBERS, type TeamMember } from "@/lib/constants";

const ROLE_LABEL: Record<TeamMember["role"], string> = {
  Frontend: "프론트엔드",
  Backend: "백엔드",
  Design: "디자인",
  Marketing: "마케팅",
  Video: "영상",
};

const MEMBERS: TeamMember[] = [FOUNDER, ...TEAM_MEMBERS];

function MemberTile({ member }: { member: TeamMember }) {
  const links = [
    { label: "GitHub", href: member.github },
    { label: "Instagram", href: member.instagram },
    { label: "블로그", href: member.blog },
    { label: "아카이브", href: member.archive },
  ].filter((link) => link.href);

  return (
    <li className="group min-w-0 text-center">
      <div data-patrol-stop className="origin-bottom">
        <div className="relative aspect-6/7 overflow-hidden rounded-xl bg-slate-100 shadow-[0_0_0_3px_var(--town-floor),0_10px_24px_rgba(15,26,51,0.16)] transition-transform duration-500 ease-out group-hover:-translate-y-1.5 dark:bg-app-black-800">
          <Image
            src={member.photo}
            alt={`${member.name} 프로필 사진`}
            fill
            loading="eager"
            sizes="(min-width: 1024px) 112px, 33vw"
            className="object-cover"
            style={{ objectPosition: member.photoFocus }}
          />
        </div>
      </div>
      <h2 className="font-scdream mt-2.5 text-[15px] leading-none text-slate-900 md:mt-3.5 md:text-[17px] dark:text-white">
        {/* 앱 대기실에서 방장 이름 왼쪽에 붙는 왕관 */}
        {member === FOUNDER && (
          <img src="/team/crown.svg" alt="창립자" width={12} height={12} className="mr-[3px] inline-block size-[1.05em] align-[-0.12em]" />
        )}
        {member.name}
      </h2>
      <p className="mt-1.5 text-xs font-semibold text-slate-600 md:text-[13px] dark:text-slate-300">{ROLE_LABEL[member.role]}</p>
      {links.length > 0 && (
        <ul className="mt-2 flex flex-col items-center gap-1.5">
          {links.map((link) => (
            <li key={link.label} className="flex">
              <a
                href={link.href}
                target="_blank"
                rel="noreferrer"
                aria-label={`${member.name} ${link.label}`}
                className="text-xs font-semibold text-brand-blue underline-offset-[3px] hover:underline dark:text-brand-green"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

/** 구성원 페이지 첫 화면. 제목부터 경찰차가 지나는 길까지 한 화면에 담고, 큰 화면에서는 하늘이 너무 비지 않게 높이를 멈춘다 */
export default function MembersHero() {
  return (
    <section
      data-patrol-stage
      className="members-town relative flex min-h-[min(calc(100svh-4rem),760px)] flex-col overflow-hidden pt-14 md:pt-[clamp(32px,7svh,72px)]"
    >
      <Container>
        <h1 className="font-scdream text-[52px] leading-none text-slate-900 md:text-[clamp(48px,8.5svh,72px)] dark:text-white">구성원</h1>
        <p className="mt-4 text-[15px] leading-relaxed break-keep text-slate-600 md:text-lg dark:text-slate-300">
          경찰과 도둑을 함께 만드는 아홉 명과 곁에서 도와주신 분들이에요.
        </p>
      </Container>
      <div className="relative mt-auto pt-12 md:pt-9">
        <MembersTown />
        <Container className="relative">
          <ul className="mx-auto grid max-w-[440px] grid-cols-3 items-start gap-x-3.5 gap-y-6 lg:max-w-none lg:grid-cols-9">
            {MEMBERS.map((member) => (
              <MemberTile key={member.name} member={member} />
            ))}
          </ul>
        </Container>
        <PatrolLane />
      </div>
    </section>
  );
}
