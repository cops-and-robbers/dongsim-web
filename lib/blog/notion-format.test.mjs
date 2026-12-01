// 노션 서식이 블로그 화면에서 노션과 같게 나오는지 (#365). 실행: pnpm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { htmlToMarkdown } from "./sync/html-to-markdown.ts";
import { HEADING_BREAK } from "./heading-break.ts";
import { remarkHeadingBreaks, remarkParagraphs, separateBlocks } from "../../components/blog/markdown/remark-paragraphs.ts";
import { extractHeadings } from "../../components/blog/markdown/headings.ts";

// 동기화(노션 마크다운 → 저장 본문) 다음 Markdown.tsx 와 같은 순서로 그린다
const render = (notion) => {
  const { markdown } = htmlToMarkdown(notion);
  return renderToStaticMarkup(
    h(ReactMarkdown, { remarkPlugins: [remarkGfm, remarkParagraphs, remarkHeadingBreaks] },
      separateBlocks(markdown.replace(/<br\s*\/?>\n?/gi, "  \n"))),
  );
};

test("줄바꿈 하나에만 걸린 취소선은 기호 없이 줄바꿈만 남는다", () => {
  const html = render("갔다 온 것 같다.)~~<br>~~차마 외면할 수 없었다.");
  assert.ok(!html.includes("~~"), html);
  assert.match(html, /같다\.\)<br\/>\n차마/);
});

test("줄바꿈만 감싼 굵게·기울임·형광펜도 기호를 남기지 않는다", () => {
  for (const mark of ["**", "*", "***", "=="]) {
    const html = render(`앞 문장${mark}<br>${mark}뒤 문장`);
    assert.ok(!html.includes(mark), `${mark}: ${html}`);
  }
});

test("글자를 감싼 취소선은 그대로 취소선이다", () => {
  assert.match(render("~~지운 말~~ 남은 말"), /<del>지운 말<\/del>/);
});

test("제목 안 줄바꿈은 제목 안에서 줄바꿈으로 그린다", () => {
  const { markdown } = htmlToMarkdown("### 그럼에도… 이번에는 그 관성을 거슬러<br>도전해보고 싶었다.");
  assert.ok(markdown.includes(HEADING_BREAK));
  const html = render("### 그럼에도… 이번에는 그 관성을 거슬러<br>도전해보고 싶었다.");
  assert.match(html, /<h3>그럼에도… 이번에는 그 관성을 거슬러<br\/>\n?도전해보고 싶었다\.<\/h3>/);
});

test("콜아웃 안 굵은 제목의 줄바꿈도 제목 안에 남는다", () => {
  const html = render("<callout>\n\t\t### **1. 명확한 초기 타깃 설정<br>+ 페인 포인트 재정의**\n\t</callout>");
  assert.match(html, /<h3><strong>1\. 명확한 초기 타깃 설정<br\/>\n?\+ 페인 포인트 재정의<\/strong><\/h3>/);
});

test("토글 제목은 접는 줄 하나라 띄어쓰기로 잇는다", () => {
  const { markdown } = htmlToMarkdown('### 앞<br>뒤 {toggle="true"}\n\t내용');
  assert.ok(!markdown.includes(HEADING_BREAK), markdown);
  assert.match(markdown, /앞 뒤/);
});

test("목차는 줄바꿈 든 제목을 끝까지 띄어 읽는다", () => {
  const { markdown } = htmlToMarkdown("## 첫 줄<br>둘째 줄\n본문");
  assert.deepEqual(extractHeadings(markdown).map((x) => x.text), ["첫 줄 둘째 줄"]);
});
