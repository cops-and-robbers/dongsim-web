// 시행 예정 약관의 "바뀌는 점" 요약(#430).
//
// 약관 3조 3항은 바뀌는 내용과 적용일을 함께 알리라고 한다. 전문만 올리면 무엇이
// 달라지는지 찾기 어려워서, 시행일마다 문서별 요약을 적는다. {from} 은 시행일로 바뀐다.
// 시행 예정 보관본을 넣으면 여기에도 세 언어를 모두 적어야 한다(history.test.mjs).
//
// node 테스트에서 바로 읽도록 경로 별칭(@/)을 쓰지 않는다.

import type { HistoryLocale } from "./history-periods";

export const UPCOMING_CHANGES: Record<string, Record<HistoryLocale, Record<string, string[]>>> = {
  "2027-01-31": {
    ko: {
      terms: [
        "게임을 시작할 때 티켓을 써요. 광고 1개를 끝까지 보면 1장 받는 광고 티켓, 구매하는 프리미엄 티켓, 계정마다 한 번 드리는 맛보기 티켓이 있어요. 맛보기 티켓으로는 최대 10분 동안 게임할 수 있어요.",
        "광고 티켓과 맛보기 티켓은 참가자마다 1장씩 쓰고, 프리미엄 티켓은 방장만 1장 써요. 쓸 수 있는 티켓은 나라마다 달라요.",
        "티켓은 {from} 이후에 시작하고, 정확한 날은 앱에서 미리 알려 드려요. 그 전까지는 지금처럼 티켓 없이 할 수 있어요.",
        "프리미엄 티켓 환불과 미성년자 결제 기준을 더했어요. 티켓 판매를 중단하거나 서비스를 종료할 때의 기준도 더했어요.",
        "이용자가 약관 변경에 동의한 것으로 보는 경우와 회사와 이용자의 책임 범위를 더 분명하게 적었어요.",
      ],
      privacy: [
        "결제와 티켓에 어떤 정보를 쓰는지 더했어요. 구매 내역, 광고를 봤는지 확인하는 정보, 티켓 사용 기록이 있어요.",
        "구매 기록과 프리미엄 티켓 기록은 5년, 광고 티켓과 맛보기 티켓 기록은 탈퇴할 때까지 보관해요.",
        "구매와 광고 시청을 확인하는 데 필요한 정보가 Apple과 Google에 전달돼요.",
      ],
      location: [
        "게임을 시작할 때 티켓을 쓰게 되어 이용요금 조항을 바꿨어요. 티켓은 {from} 이후에 시작하고, 정확한 날은 앱에서 미리 알려 드려요.",
        "분쟁을 다루는 기관의 이름과 신청할 수 있는 사람을 바로잡았어요. 재정은 회사가, 조정은 회사와 이용자 모두 신청할 수 있어요.",
      ],
    },
    ja: {
      terms: [
        "ゲームの開始時にチケットを使うようになります。広告を1本最後まで見ると1枚もらえる広告チケット、有料のプレミアムチケット、1アカウントにつき1回だけもらえるお試しチケットがあります。お試しチケットで遊べる時間は最長10分です。",
        "広告チケットとお試しチケットは参加者全員が1枚ずつ使い、プレミアムチケットはホストだけが1枚使います。使えるチケットは国によって異なり、日本ではプレミアムチケットを販売しません。",
        "チケットの利用は{from}以降に始まり、正確な日はアプリで事前にお知らせします。それまでは、これまでどおりチケットなしで遊べます。",
        "プレミアムチケットの返金と未成年者による購入のルールを追加しました。チケットの販売を中止する場合やサービスを終了する場合の対応も定めました。",
        "利用者が規約の変更に同意したものとみなす場合と、当社と利用者の責任の範囲をより明確にしました。",
      ],
      privacy: [
        "決済とチケットのために取り扱う情報の説明を追加しました。購入履歴、広告の視聴を確認するための情報、チケットの使用記録が含まれます。",
        "購入とプレミアムチケットの記録は5年間、広告チケットとお試しチケットの記録は退会するまで保管します。",
        "購入と広告の視聴を確認するために必要な情報は、Apple と Google に送信されます。",
      ],
      location: [
        "ゲームの開始時にチケットを使うようになるため、利用料金の条項を変更しました。チケットの利用は{from}以降に始まり、正確な日はアプリで事前にお知らせします。",
        "紛争を扱う機関の名称と、申請できる人の記載を修正しました。裁定は当社が、調停は当社と利用者のどちらも申請できます。",
      ],
    },
    en: {
      terms: [
        "You'll use tickets to start a game. You get one ad ticket for each ad you watch to the end. You can buy premium tickets, and each account gets one trial ticket. With trial tickets, you can play for up to 10 minutes.",
        "With ad or trial tickets, each player uses one. With a premium ticket, only the host uses one. The tickets you can use depend on the country.",
        "Tickets will start on or after {from}, and we'll announce the exact date in the app beforehand. Until then, you can keep playing without tickets.",
        "We've added rules on premium ticket refunds and purchases by minors, and on what happens if we stop selling tickets or close the service.",
        "We've made it clearer when users are treated as having agreed to changes to the terms, and what the company and users are each responsible for.",
      ],
      privacy: [
        "We've added details about the data we process for payments and tickets: purchase history, information used to verify ad views, and ticket usage records.",
        "Purchase and premium ticket records are kept for five years. Ad ticket and trial ticket records are kept until you delete your account.",
        "The data needed to verify purchases and ad views is sent to Apple and Google.",
      ],
      location: [
        "We've updated the section on fees to cover the use of tickets to start a game. Tickets will start on or after {from}, and we'll announce the exact date in the app beforehand.",
        "We've corrected the name of the dispute resolution body and who can apply. The company can request adjudication, and either the company or the user can request mediation.",
      ],
    },
  },
};
