// 어드민 행사 모달 규칙 테스트. 앱(FE #730)이 읽는 규칙과 같은지 본다. 실행: pnpm test
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildEventModal,
  checkEventImage,
  emptyEventModalForm,
  EVENT_EXAMPLE_IMAGE,
  EVENT_EXAMPLE_TEXT,
  eventModalError,
  EXAMPLE_LEFT,
  exampleEventModalForm,
  isExampleText,
  previewEventModal,
  isActiveAt,
  isAllowedLink,
  isOurEventModalUrl,
  newEventId,
  parseEventModal,
  ratioFor,
  readForApp,
  resolveText,
  showsButton,
  showsText,
  textKeysFor,
  validateEventModal,
} from "./eventModal.ts";
import { describeForHistory, describeChanges, validateChanges } from "./appConfig.ts";

const IMAGE = "https://firebasestorage.googleapis.com/v0/b/bucket/o/event-modals%2Fa.png?alt=media&token=t";

/** 다 채운 카드형 */
const card = (over = {}) => {
  const form = emptyEventModalForm();
  return {
    ...form,
    on: true,
    imageUrl: IMAGE,
    text: {
      badge: { ko: "12.20 ~ 12.25", en: "", ja: "" },
      title: { ko: "크리스마스 술래잡기", en: "Christmas tag", ja: "" },
      body: { ko: "친구와 함께 뛰어요", en: "", ja: "" },
      button: { ko: "보러 가기", en: "", ja: "" },
    },
    destination: "community",
    ...over,
  };
};

test("꺼져 있으면 빈 값을 저장한다", () => {
  assert.equal(buildEventModal({ ...card(), on: false }, "ev-1"), "");
});

test("앱이 받는 모양 그대로 만들고 빈 칸은 뺀다", () => {
  const json = JSON.parse(buildEventModal(card({ from: { date: "2026-12-20", time: "00:00" }, until: { date: "2026-12-26", time: "00:00" } }), "xmas-2026"));
  assert.deepEqual(json, {
    id: "xmas-2026",
    style: "card",
    position: "center",
    image: { url: IMAGE, ratio: "16:9" },
    badge: { ko: "12.20 ~ 12.25" },
    title: { ko: "크리스마스 술래잡기", en: "Christmas tag" },
    body: { ko: "친구와 함께 뛰어요" },
    button: { label: { ko: "보러 가기" }, link: "/community" },
    dismiss: "forever",
    from: "2026-12-20T00:00:00+09:00",
    until: "2026-12-26T00:00:00+09:00",
  });
});

test("저장한 값을 다시 읽으면 같은 칸으로 돌아온다", () => {
  const forms = [
    card({ id: "ev-1" }),
    card({ id: "ev-1", style: "full", destination: "post", postId: "42", text: { ...card().text, badge: { ko: "", en: "", ja: "" }, title: { ko: "", en: "", ja: "" }, body: { ko: "", en: "", ja: "" } } }),
    card({ id: "ev-1", destination: "web", webUrl: "https://copsandrobbers.app/event", position: "bottom", dismiss: "today", cardRatio: "1:1" }),
  ];
  for (const form of forms) {
    const raw = buildEventModal(form, form.id);
    const { form: back, readable } = parseEventModal(raw);
    assert.ok(readable);
    assert.equal(buildEventModal(back, back.id), raw);
  }
});

test("모양마다 비율이 정해진다", () => {
  assert.equal(ratioFor("card", "1:1"), "1:1");
  assert.equal(ratioFor("poster", "16:9"), "4:5");
  assert.equal(ratioFor("full", "16:9"), "4:5");
  const poster = JSON.parse(buildEventModal(card({ style: "poster" }), "ev-1"));
  assert.equal(poster.image.ratio, "4:5");
  // 그림형은 글을 그리지 않아 저장하지 않는다. 그림을 누르면 이동해서 버튼 글자도 없다
  assert.equal(poster.title, undefined);
  assert.deepEqual(poster.button, { link: "/community" });
});

test("빈 값과 JSON 이 아닌 값을 가린다", () => {
  assert.deepEqual(parseEventModal(""), { form: emptyEventModalForm(), readable: true });
  assert.equal(parseEventModal("{깨진").readable, false);
  assert.equal(parseEventModal("[1]").readable, false);
});

test("모르는 값은 앱처럼 기본값으로 읽는다", () => {
  const { form } = parseEventModal(JSON.stringify({ id: "a", style: "wide", position: "top", dismiss: "never", image: { url: IMAGE, ratio: "3:2" } }));
  assert.equal(form.style, "card");
  assert.equal(form.position, "center");
  assert.equal(form.dismiss, "forever");
  assert.equal(form.cardRatio, "16:9");
});

test("시각은 다른 시간대로 적혀 있어도 한국 시간으로 읽는다", () => {
  const { form } = parseEventModal(JSON.stringify({ id: "a", title: { ko: "t" }, from: "2026-12-19T15:00:00Z" }));
  assert.deepEqual(form.from, { date: "2026-12-20", time: "00:00" });
});

test("앱이 버튼으로 여는 곳만 받는다", () => {
  for (const ok of ["/home", "/home/notices", "/home/create-session", "/community", "/community/create", "/community/42", "/mypage", "/mypage/credits", "https://copsandrobbers.app"]) {
    assert.ok(isAllowedLink(ok), ok);
  }
  for (const bad of ["", "/game", "/community/0", "/community/-1", "/community/abc", "community", "http://a.com", "javascript:alert(1)", "/mypage/settings", "intent://x"]) {
    assert.ok(!isAllowedLink(bad), bad);
  }
});

test("앱이 띄우지 않는 값은 null 이다", () => {
  assert.equal(readForApp(""), null);
  assert.equal(readForApp("{"), null);
  assert.equal(readForApp(JSON.stringify({ title: { ko: "t" } })), null, "id 없음");
  assert.equal(readForApp(JSON.stringify({ id: " ", title: { ko: "t" } })), null, "빈 id");
  assert.equal(readForApp(JSON.stringify({ id: "a", style: "poster", title: { ko: "t" } })), null, "그림 없는 그림형");
  assert.equal(readForApp(JSON.stringify({ id: "a", style: "full", image: { url: "http://a.com/a.png" } })), null, "http 그림");
  assert.equal(readForApp(JSON.stringify({ id: "a", body: { ko: "설명만" } })), null, "그림도 제목도 없음");
  assert.ok(readForApp(JSON.stringify({ id: "a", title: { ko: "글만" } })));
});

test("버튼은 허용한 곳이고 글자가 있을 때만 보인다", () => {
  const withLink = (link, extra = {}) => readForApp(JSON.stringify({ id: "a", title: { ko: "t" }, button: { label: { ko: "가기" }, link }, ...extra }));
  assert.ok(showsButton(withLink("/community"), "ko"));
  assert.equal(withLink("/game").button, null);
  assert.ok(!showsButton(readForApp(JSON.stringify({ id: "a", title: { ko: "t" }, button: { link: "/home" } })), "ko"), "글자 없음");
  assert.ok(!showsButton(withLink("/home", { style: "poster", image: { url: IMAGE } }), "ko"), "그림형은 그림이 버튼");
});

test("문구는 사용자 언어, 영어, 한국어 순으로 찾는다", () => {
  assert.equal(resolveText({ ko: "가", en: "A", ja: "ア" }, "ja"), "ア");
  assert.equal(resolveText({ ko: "가", en: "A" }, "ja"), "A");
  assert.equal(resolveText({ ko: "가" }, "ja"), "가");
  assert.equal(resolveText({}, "ko"), "");
});

test("카드 글 칸은 제목이나 설명이 있을 때만 그린다", () => {
  const m = readForApp(JSON.stringify({ id: "a", image: { url: IMAGE }, badge: { ko: "칩" } }));
  assert.ok(!showsText(m, "ko"));
  assert.ok(showsText(readForApp(JSON.stringify({ id: "a", image: { url: IMAGE }, body: { ko: "설명" } })), "ko"));
});

test("기간은 시작을 넣고 끝을 뺀다", () => {
  const m = { from: Date.parse("2026-12-20T00:00:00+09:00"), until: Date.parse("2026-12-26T00:00:00+09:00") };
  assert.ok(!isActiveAt(m, m.from - 1));
  assert.ok(isActiveAt(m, m.from));
  assert.ok(!isActiveAt(m, m.until));
  assert.ok(isActiveAt({ from: null, until: null }, 0));
});

test("다 채운 카드는 오류가 없다", () => {
  assert.deepEqual(validateEventModal(card()), {});
  assert.deepEqual(validateEventModal({ ...emptyEventModalForm() }), {}, "꺼져 있으면 보지 않는다");
});

test("앱이 숨기는 조합을 저장 전에 막는다", () => {
  const blank = { ko: "", en: "", ja: "" };
  assert.ok(validateEventModal(card({ style: "poster", imageUrl: "" })).image, "그림 없는 그림형");
  assert.ok(validateEventModal(card({ imageUrl: "http://a.com/a.png" })).image, "http 그림");
  assert.ok(validateEventModal(card({ imageUrl: "", text: { ...card().text, title: blank } }))["title.ko"], "그림도 제목도 없음");
  assert.ok(validateEventModal(card({ text: { ...card().text, button: blank } }))["button.ko"], "버튼 글자 없음");
  assert.deepEqual(validateEventModal(card({ style: "poster", text: { ...card().text, button: blank } })), {}, "그림형은 글자가 필요 없다");
  assert.ok(validateEventModal(card({ text: { ...card().text, title: blank, body: blank } }))["title.ko"], "카드 버튼은 제목이나 설명 아래에만 붙는다");
  assert.ok(validateEventModal(card({ destination: "none", text: { ...card().text, title: blank, body: blank } }))["title.ko"], "칩만 있으면 칩도 사라진다");
});

test("한국어 없이 다른 언어만 적지 못한다", () => {
  const form = card({ text: { ...card().text, body: { ko: "", en: "Run", ja: "" } } });
  assert.ok(validateEventModal(form)["body.ko"]);
});

test("글자 수와 줄 수를 넘지 못한다", () => {
  assert.ok(validateEventModal(card({ text: { ...card().text, title: { ko: "가".repeat(25), en: "", ja: "" } } }))["title.ko"]);
  assert.ok(validateEventModal(card({ text: { ...card().text, badge: { ko: "가", en: "a".repeat(21), ja: "" } } }))["badge.en"]);
  assert.ok(validateEventModal(card({ text: { ...card().text, body: { ko: "a\nb\nc", en: "", ja: "" } } }))["body.ko"]);
  assert.deepEqual(validateEventModal(card({ text: { ...card().text, body: { ko: "a\nb", en: "", ja: "" } } })), {});
  assert.ok(validateEventModal(card({ text: { ...card().text, title: { ko: "a\nb", en: "", ja: "" } } }))["title.ko"]);
});

test("모집글 번호와 웹 주소를 검사한다", () => {
  assert.ok(validateEventModal(card({ destination: "post", postId: "" })).destination);
  assert.ok(validateEventModal(card({ destination: "post", postId: "0" })).destination);
  assert.ok(validateEventModal(card({ destination: "post", postId: "4a" })).destination);
  assert.deepEqual(validateEventModal(card({ destination: "post", postId: "42" })), {});
  assert.ok(validateEventModal(card({ destination: "web", webUrl: "http://a.com" })).destination);
  assert.ok(validateEventModal(card({ destination: "web", webUrl: "https://localhost" })).destination);
  assert.deepEqual(validateEventModal(card({ destination: "web", webUrl: "https://copsandrobbers.app" })), {});
});

test("기간은 끝이 시작보다 뒤여야 하고, 화면은 지난 끝도 막는다", () => {
  const from = { date: "2026-12-20", time: "00:00" };
  assert.ok(validateEventModal(card({ from, until: from })).period);
  assert.ok(validateEventModal(card({ from: { date: "2026-12-20", time: "" } })).period, "시각을 안 고름");
  const until = { date: "2026-12-01", time: "00:00" };
  assert.deepEqual(validateEventModal(card({ until })), {});
  assert.ok(validateEventModal(card({ until }), Date.parse("2026-12-02T00:00:00+09:00")).period);
});

test("새 id 는 한국 날짜와 짧은 글자로 만든다", () => {
  const id = newEventId(Date.parse("2026-11-30T16:00:00Z"), () => 0);
  assert.equal(id, "ev-20261201-aaaa");
  assert.match(newEventId(Date.now()), /^ev-\d{8}-[a-z2-9]{4}$/);
});

test("서버는 앱이 못 띄우거나 규칙에 어긋난 값을 받지 않는다", () => {
  assert.equal(eventModalError(""), null);
  assert.equal(eventModalError(buildEventModal(card(), "ev-1")), null);
  assert.ok(eventModalError("{깨진"));
  assert.ok(eventModalError(buildEventModal(card(), "")), "id 없음");
  assert.ok(eventModalError(JSON.stringify({ id: "a", style: "poster" })));
  assert.ok(eventModalError(JSON.stringify({ id: "a", title: { ko: "t" }, button: { link: "/home" } })), "버튼 글자 없음");
});

test("앱 설정 검사와 이력이 행사 모달을 다룬다", () => {
  const before = { home_event_modal: "" };
  assert.ok(validateChanges(before, { home_event_modal: "{깨진" }).home_event_modal);
  const raw = buildEventModal(card(), "ev-1");
  assert.deepEqual(validateChanges(before, { home_event_modal: raw }), {});
  // 이력과 확인창에 JSON 을 쏟지 않는다
  assert.equal(describeForHistory("찬빈", before, { home_event_modal: raw }), "찬빈: 행사 모달 변경");
  const [row] = describeChanges(before, { home_event_modal: raw });
  assert.deepEqual([row.before, row.after], ["꺼짐", "새 모달"]);
});

test("행사 모달 그림은 우리 event-modals 폴더 주소만 받는다", () => {
  assert.ok(isOurEventModalUrl(IMAGE, "bucket"));
  assert.ok(!isOurEventModalUrl(IMAGE.replace("event-modals", "banners"), "bucket"));
  assert.ok(!isOurEventModalUrl("https://example.com/a.png", "bucket"));
});

test("그림 비율이 다르면 어느 쪽이 잘리는지 알려 준다", () => {
  assert.equal(checkEventImage(1200, 675, "16:9"), null);
  assert.equal(checkEventImage(1200, 1500, "4:5"), null);
  assert.match(checkEventImage(1200, 1200, "16:9"), /위아래/);
  assert.match(checkEventImage(1200, 600, "1:1"), /좌우/);
  assert.match(checkEventImage(640, 360, "16:9"), /흐려/);
});

test("예시는 글자 수 안이고, 예시 문구가 남은 칸만 막는다", () => {
  const now = Date.parse("2026-11-30T16:00:00Z"); // 한국 12월 1일 1시
  const form = exampleEventModalForm(now);
  assert.deepEqual(form.from, { date: "2026-12-01", time: "00:00" });
  assert.deepEqual(form.until, { date: "2026-12-08", time: "00:00" });
  assert.equal(form.destination, "community");
  assert.equal(form.dismiss, "forever");
  const errors = validateEventModal(form, now);
  // 그림 없는 카드라도 제목이 있어 다른 규칙에는 걸리지 않고, 12칸 모두 예시라 막힌다
  assert.equal(Object.keys(errors).length, 12);
  assert.ok(Object.values(errors).every((e) => e === EXAMPLE_LEFT));
  // 한 언어만 고치면 그 칸만 풀린다
  const edited = { ...form, text: { ...form.text, title: { ...form.text.title, ja: "サンタ捕り" } } };
  const after = validateEventModal(edited, now);
  assert.equal(after["title.ja"], undefined);
  assert.equal(after["title.ko"], EXAMPLE_LEFT);
});

test("예시 문구는 앞뒤 빈칸이 달라도 예시로 본다", () => {
  assert.ok(isExampleText("button", "ko", " 참여하러 가기 "));
  assert.ok(!isExampleText("button", "ko", "참여하기"));
  assert.ok(!isExampleText("button", "ko", ""));
});

test("서버도 예시 그대로인 값을 받지 않는다", () => {
  const form = { ...exampleEventModalForm(Date.now()), imageUrl: IMAGE };
  assert.equal(eventModalError(buildEventModal(form, "ev-1")), EXAMPLE_LEFT);
});

test("예시 그림 자리는 폰에만 들어가고 저장 값에는 없다", () => {
  const form = card({ imageUrl: "", style: "poster" });
  assert.equal(readForApp(buildEventModal(form, "ev-1")), null, "저장 값은 그림이 없어 앱에 안 뜬다");
  assert.equal(readForApp(previewEventModal(form, "ev-1")).imageUrl, EVENT_EXAMPLE_IMAGE);
  // 그림을 올렸으면 그 그림을 쓴다
  assert.equal(readForApp(previewEventModal(card(), "ev-1")).imageUrl, IMAGE);
  assert.ok(!isOurEventModalUrl(EVENT_EXAMPLE_IMAGE, "bucket"));
});

test("갈 곳이 없으면 버튼 글자 칸을 보지도 저장하지도 않는다", () => {
  assert.deepEqual(textKeysFor("card", "none"), ["badge", "title", "body"]);
  assert.deepEqual(textKeysFor("full", "none"), []);
  // 예시 버튼 글자가 남아 있어도 보이지 않는 칸이라 저장을 막지 않는다
  const form = { ...card(), destination: "none", text: { ...card().text, button: { ...EVENT_EXAMPLE_TEXT.button } } };
  assert.equal(validateEventModal(form)["button.ko"], undefined);
  assert.equal(readForApp(buildEventModal(form, "ev-1")).button, null);
});

test("그림 없는 카드형은 옆 폰에도 그림 자리를 넣지 않는다", () => {
  const form = card({ imageUrl: "" });
  assert.equal(readForApp(previewEventModal(form, "ev-1")).imageUrl, null);
});
