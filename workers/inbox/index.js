// 문의 메일 Worker (#400, docs/admin-ui.md "문의").
//
// Cloudflare Email Routing 이 help@copsandrobbers.app 으로 온 메일을 여기로 보낸다.
// 1. 원본을 경도 Gmail(FORWARD_TO)로 그대로 넘긴다. 사람이 읽고 답장하는 곳이다
// 2. 본문을 읽어 사이트(INBOX_URL)로 보낸다. 어드민 문의함에 쌓인다
// 사이트가 실패해도 Gmail 로는 넘어가야 해서, 넘기기를 먼저 하고 저장 실패는 로그만 남긴다.
// 배포: workers/inbox 에서 `npx wrangler@4 deploy` (의존성 postal-mime 은 저장소 루트 package.json 에 있다)

import PostalMime from "postal-mime";

// 사이트로 보내는 본문 상한. 사이트도 같은 길이에서 자른다(lib/inbox/model.ts BODY_MAX)
const BODY_MAX = 20_000;

/** 글 본문이 없는 메일(HTML 만 보낸 메일)은 태그를 걷어 읽을 수 있게 한다 */
function textOf(email) {
  if (email.text && email.text.trim()) return email.text;
  if (!email.html) return "";
  return email.html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|tr|h[1-6])>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

async function save(raw, message, env) {
  const email = await PostalMime.parse(raw);
  const mail = {
    // 같은 메일이 두 번 와도 사이트가 하나만 남기도록 메일 고유 번호를 쓴다
    messageId: email.messageId || `${message.from}-${Date.now()}`,
    fromAddress: email.from?.address || message.from,
    fromName: email.from?.name || "",
    toAddress: message.to,
    subject: email.subject || "",
    body: textOf(email).slice(0, BODY_MAX),
    attachments: (email.attachments || []).map((a) => ({ name: a.filename || "", type: a.mimeType || "", size: a.content?.byteLength ?? 0 })),
    receivedAt: new Date().toISOString(),
  };
  const res = await fetch(env.INBOX_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${env.INBOX_SECRET}`, "Content-Type": "application/json" },
    body: JSON.stringify(mail),
  });
  if (!res.ok) throw new Error(`사이트 저장 실패 ${res.status}`);
}

const worker = {
  async email(message, env, ctx) {
    // message.raw 는 한 번만 읽을 수 있어서 먼저 통째로 받아 둔다
    const raw = await new Response(message.raw).arrayBuffer();
    const saving = save(raw, message, env).catch((e) => console.error("[inbox]", e instanceof Error ? e.message : e));
    ctx.waitUntil(saving);
    await message.forward(env.FORWARD_TO);
  },
};

export default worker;
