// 로컬에서 문의함을 보는 가짜 값. Supabase 와 Gmail 에 닿지 않는다.
import { waitingCount, type Inbox, type Mail } from "@/lib/inbox/model";

const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();
const base: Pick<Mail, "toAddress" | "attachments" | "doneBy" | "doneAt"> = { toAddress: "help@copsandrobbers.app", attachments: [], doneBy: null, doneAt: null };

let mails: Mail[] = [
  { ...base, id: 1, messageId: "<m1@mail.gmail.com>", fromAddress: "minseo.k@naver.com", fromName: "김민서", subject: "학교 축제 부스로 쓰고 싶어요", body: "안녕하세요. 다음 달 학교 축제에서 경찰과 도둑으로 부스를 열고 싶은데, 한 판에 몇 명까지 들어갈 수 있는지 궁금해요.\n\n운동장이 꽤 넓은데 구역을 크게 잡아도 괜찮을까요?", receivedAt: hoursAgo(30) },
  { ...base, id: 2, messageId: "<m2@mail.gmail.com>", fromAddress: "dad.of.two@gmail.com", fromName: "", subject: "Re: 위치가 자꾸 끊겨요", body: "말씀하신 대로 위치 권한을 항상 허용으로 바꿨더니 괜찮아졌어요. 고마워요!\n\nOn Wed, Dec 17, 2026 at 9:12 AM 경찰과 도둑 <help@copsandrobbers.app> wrote:\n> 불편을 드려 죄송해요.\n> 설정에서 위치 권한을 항상 허용으로 바꿔 주세요.", receivedAt: hoursAgo(3) },
  { ...base, id: 3, messageId: "<m3@mail.gmail.com>", fromAddress: "partnership@example-festival.kr", fromName: "청춘대로 운영사무국", subject: "행사 협업 제안드립니다", body: "경찰과 도둑 운영팀께,\n\n".concat("내년 봄 행사에서 함께할 수 있는 방법을 제안드리고 싶어 연락드립니다. ".repeat(14), "\n\n자세한 내용은 첨부한 제안서를 봐 주세요."), attachments: [{ name: "2027_봄_행사_협업_제안서_최종.pdf", type: "application/pdf", size: 2_456_000 }, { name: "부스_배치도.png", type: "image/png", size: 384_000 }], receivedAt: hoursAgo(0.4) },
  { ...base, id: 4, messageId: "<m4@mail.gmail.com>", fromAddress: "yuna@icloud.com", fromName: "Yuna", subject: "", body: "Can I play with friends who live in Japan?", receivedAt: hoursAgo(80), doneBy: "찬빈", doneAt: hoursAgo(70) },
];

export const mockMailInbox = (): Inbox => ({ mails, writable: true });
export const mockMailWaiting = () => ({ waiting: waitingCount(mails) });

export function mockPatchMail(body: { id: number; action: string }): { mail: Mail } {
  const values = body.action === "done" ? { doneBy: "로컬 관리자", doneAt: new Date().toISOString() } : { doneBy: null, doneAt: null };
  mails = mails.map((m) => (m.id === body.id ? { ...m, ...values } : m));
  return { mail: mails.find((m) => m.id === body.id)! };
}
