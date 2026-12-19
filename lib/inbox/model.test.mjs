import assert from "node:assert/strict";
import { test } from "node:test";
import { BODY_MAX, gmailLink, isLate, listFor, readIncoming, splitQuoted, waitingCount } from "./model.ts";

const m = (over) => ({ id: 1, messageId: "<a@mail.gmail.com>", fromAddress: "a@b.c", fromName: "", toAddress: "help@copsandrobbers.app", subject: "", body: "", attachments: [], receivedAt: "2026-12-01T00:00:00Z", doneBy: null, doneAt: null, ...over });

test("Worker 가 보낸 값은 빠진 칸이 있으면 받지 않는다", () => {
  assert.equal(readIncoming(null), null);
  assert.equal(readIncoming({ messageId: "x", fromAddress: "nope", toAddress: "help@copsandrobbers.app" }), null);
  assert.equal(readIncoming({ fromAddress: "a@b.c", toAddress: "help@copsandrobbers.app" }), null);
});

test("주소는 소문자로, 본문은 상한에서 자르고, 첨부는 이름과 크기만 남긴다", () => {
  const got = readIncoming({ messageId: "x", fromAddress: " A@B.C ", toAddress: "Help@CopsAndRobbers.app", subject: " 문의 ", body: "가".repeat(BODY_MAX + 10), attachments: [{ name: "a.png", type: "image/png", size: 1234.4, content: "무시" }], receivedAt: "nope" });
  assert.equal(got.fromAddress, "a@b.c");
  assert.equal(got.toAddress, "help@copsandrobbers.app");
  assert.equal(got.subject, "문의");
  assert.equal(got.body.length, BODY_MAX);
  assert.deepEqual(got.attachments, [{ name: "a.png", type: "image/png", size: 1234 }]);
  assert.ok(!Number.isNaN(new Date(got.receivedAt).getTime()));
});

test("처리 대기는 먼저 온 것부터, 끝남은 최근 것부터", () => {
  const list = [m({ id: 1, receivedAt: "2026-12-01T00:00:00Z" }), m({ id: 2, receivedAt: "2026-12-03T00:00:00Z" }), m({ id: 3, receivedAt: "2026-12-02T00:00:00Z", doneAt: "2026-12-04T00:00:00Z" }), m({ id: 4, receivedAt: "2026-12-05T00:00:00Z", doneAt: "2026-12-05T01:00:00Z" })];
  assert.deepEqual(listFor("waiting", list).map((x) => x.id), [1, 2]);
  assert.deepEqual(listFor("done", list).map((x) => x.id), [4, 3]);
  assert.deepEqual(listFor("all", list).map((x) => x.id), [4, 2, 3, 1]);
  assert.equal(waitingCount(list), 2);
});

test("Gmail 링크는 경도 계정으로 그 메일을 찾는다", () => {
  const url = gmailLink({ messageId: "<CA+x=y@mail.gmail.com>" });
  assert.match(url, /authuser=copsnro66ers%40gmail\.com/);
  assert.ok(url.endsWith(encodeURIComponent("rfc822msgid:CA+x=y@mail.gmail.com")));
});

test("답장 메일의 이전 메일 인용은 따로 나눈다", () => {
  const gmail = "확인했어요. 고마워요.\n\nOn Fri, Dec 19, 2026 at 2:31 PM 경찰과 도둑 <help@copsandrobbers.app> wrote:\n> 안녕하세요";
  assert.deepEqual(splitQuoted(gmail), { main: "확인했어요. 고마워요.", quoted: "On Fri, Dec 19, 2026 at 2:31 PM 경찰과 도둑 <help@copsandrobbers.app> wrote:\n> 안녕하세요" });
  const naver = "네 알겠습니다\n\n-----Original Message-----\nFrom: help@copsandrobbers.app";
  assert.equal(splitQuoted(naver).main, "네 알겠습니다");
  assert.equal(splitQuoted("> 인용만\n> 있어요").quoted, "");
  assert.deepEqual(splitQuoted("그냥 문의예요"), { main: "그냥 문의예요", quoted: "" });
  assert.equal(splitQuoted("본문\n> 꼬리 인용").quoted, "> 꼬리 인용");
});

test("하루 넘게 기다린 문의", () => {
  const now = Date.parse("2026-12-19T12:00:00Z");
  assert.equal(isLate(m({ receivedAt: "2026-12-18T11:00:00Z" }), now), true);
  assert.equal(isLate(m({ receivedAt: "2026-12-18T13:00:00Z" }), now), false);
  assert.equal(isLate(m({ receivedAt: "2026-12-10T00:00:00Z", doneAt: "2026-12-11T00:00:00Z" }), now), false);
});
