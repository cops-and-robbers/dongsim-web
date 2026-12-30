// 시행 예정 약관 페이지를 만드는 팩토리(#430). history-page.tsx 와 같은 방식이다.
//
// 이용자에게 중요한 변경은 30일 전에 알려야 하는데, 개정판을 현재 문서에 넣으면
// 머지하는 순간 현재 약관으로 보인다. 그래서 시행일 전까지는 보관본만 넣고 여기서 보여 준다.
// 시행일이 지나 현재 문서가 바뀌면 현재 문서로 보낸다. 앱 공지에 건 주소가 계속 열린다.

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import PolicyRenderer from "@/components/policy/PolicyRenderer";
import { SITE_URL } from "@/lib/constants";
import type { Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { currentPath, getUpcoming, upcomingPath, type HistoryDoc } from "@/lib/legal/history";

export function createLegalUpcomingPage(doc: HistoryDoc, locale: Locale) {
  function generateMetadata(): Metadata {
    const upcoming = getUpcoming(doc, locale);
    if (!upcoming) return {};
    const title = getMessages(locale)
      .legal.upcomingTitle.replace("{title}", upcoming.data.title)
      .replace("{from}", upcoming.from);
    return {
      title: locale === "ko" ? title : { absolute: title },
      robots: { index: false, follow: true },
      alternates: { canonical: `${SITE_URL}${upcomingPath(doc, locale)}` },
    };
  }

  function Page() {
    const upcoming = getUpcoming(doc, locale);
    const currentHref = currentPath(doc, locale);
    if (!upcoming) redirect(currentHref);
    return (
      <PolicyRenderer
        data={upcoming.data}
        locale={locale}
        upcoming={{ version: upcoming, currentHref }}
      />
    );
  }

  return { generateMetadata, Page };
}
