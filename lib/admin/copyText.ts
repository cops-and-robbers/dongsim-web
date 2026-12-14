/**
 * 글자를 클립보드에 넣는다 (행사 링크 복사, #394).
 *
 * - navigator.clipboard 를 먼저 쓴다. http 주소, 권한 거부, 오래된 브라우저에서는 없거나 막힌다
 * - 막히면 숨긴 입력칸을 골라 document.execCommand("copy") 로 한 번 더 시도한다
 * - 둘 다 안 되면 false. 화면은 이때 주소를 보여 주고 직접 복사하게 한다
 */

type ClipboardLike = {
  writeText?: (text: string) => Promise<void>;
  // 브라우저의 write 는 ClipboardItem[] 을 받는다. 테스트는 아무 값이나 넘기게 any
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  write?: (items: any[]) => Promise<void>;
};

export type CopyDeps = {
  clipboard?: ClipboardLike;
  /** 숨긴 입력칸으로 복사한다. 됐으면 true */
  legacyCopy?: (text: string) => boolean;
  /** 브라우저의 ClipboardItem. 없으면 copyLater 가 글자가 정해진 뒤에 복사한다 */
  makeItem?: (blob: Promise<Blob>) => unknown;
};

function legacyCopy(text: string): boolean {
  if (typeof document === "undefined") return false;
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.top = "0";
  area.style.left = "0";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  area.remove();
  return ok;
}

function browserDeps(): CopyDeps {
  const nav = typeof navigator === "undefined" ? undefined : navigator;
  const Item = typeof ClipboardItem === "undefined" ? undefined : ClipboardItem;
  return {
    clipboard: nav?.clipboard,
    legacyCopy,
    makeItem: Item ? (blob) => new Item({ "text/plain": blob }) : undefined,
  };
}

/** 정해진 글자를 복사한다. 됐으면 true */
export async function copyText(text: string, deps: CopyDeps = browserDeps()): Promise<boolean> {
  if (deps.clipboard?.writeText) {
    try {
      await deps.clipboard.writeText(text);
      return true;
    } catch {
      // 권한이 막혔거나 창에 초점이 없다. 아래 방법으로 한 번 더
    }
  }
  return deps.legacyCopy?.(text) ?? false;
}

/**
 * 아직 정해지지 않은 글자를 복사한다. 링크를 저장한 뒤에야 주소 코드가 확정되는 "만들고 링크 복사하기" 에 쓴다.
 *
 * 사파리는 버튼을 누른 순간이 아니면(서버 응답을 기다린 뒤면) 클립보드 쓰기를 막는다.
 * 그래서 누른 순간에 ClipboardItem 으로 자리를 먼저 잡고, 글자는 나중에 채운다. 이 방법이 없거나 실패하면 글자가 정해진 뒤 copyText 로 복사한다.
 * 글자가 끝내 정해지지 않으면(저장 실패) false.
 */
export function copyLater(text: Promise<string>, deps: CopyDeps = browserDeps()): Promise<boolean> {
  const fallback = () => text.then((t) => copyText(t, deps)).catch(() => false);
  if (!deps.makeItem || !deps.clipboard?.write) return fallback();
  const blob = text.then((t) => new Blob([t], { type: "text/plain" }));
  // 저장이 실패하면 blob 도 실패한다. 처리하지 않은 실패로 남지 않게 한다
  blob.catch(() => undefined);
  try {
    return deps.clipboard.write([deps.makeItem(blob)]).then(
      () => true,
      () => fallback(),
    );
  } catch {
    return fallback();
  }
}
