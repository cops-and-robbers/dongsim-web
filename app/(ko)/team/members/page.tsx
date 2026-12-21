import type { Metadata } from "next";
import MembersHero from "@/components/team/MembersHero";
import ThanksCredits from "@/components/team/ThanksCredits";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import { companyHelpers } from "@/lib/company/server";

export const metadata: Metadata = {
  title: "구성원",
  description:
    "동심지키미를 함께 만드는 사람들. 경찰과 도둑을 기획·개발·운영하는 아홉 명의 구성원과 도움 주신 분들을 소개합니다.",
  alternates: { canonical: "/team/members" },
  openGraph: {
    title: "구성원 | 경찰과 도둑",
    description: "동심지키미를 함께 만드는 아홉 명의 구성원을 소개합니다.",
    url: "/team/members",
    type: "profile",
    locale: "ko_KR",
  },
};

// 어드민이 저장하면 바로 버리고(#250), 놓쳐도 1시간 안에 새로 그린다(#335)
export const revalidate = 3600;

export default async function TeamMembersPage() {
  const helpers = await companyHelpers();

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "홈", path: "/" },
          { name: "팀 소개", path: "/team" },
          { name: "구성원", path: "/team/members" },
        ]}
      />
      <MembersHero />
      <ThanksCredits helpers={helpers} />
    </>
  );
}
