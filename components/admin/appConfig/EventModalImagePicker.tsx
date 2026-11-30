"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/admin/Button";
import { useToast } from "@/components/admin/Toast";
import { BANNER_IMAGE_TYPES } from "@/lib/admin/appConfig";
import { EVENT_IMAGE_SIZE, MAX_EVENT_MODAL_BYTES, RATIO_VALUE, checkEventImage, type EventRatio } from "@/lib/admin/eventModal";
import { uploadEventModalImage } from "@/lib/admin/appConfigClient";

// 행사 모달 그림. 배너처럼 주소를 치지 않고 파일을 올린다. 틀린 주소면 앱은 그림 없이 띄우거나(카드) 아예 띄우지 않는다(그림형).
// 비율은 모양이 정하고, 앱은 그 비율로 잘라 채운다(BoxFit.cover). 그래서 미리보기 칸도 같은 비율로 잘라 보여 주고,
// 올린 그림이나 이미 있던 그림의 실제 크기를 재서 잘리는 쪽을 알려 준다.

export function EventModalImagePicker({
  value,
  ratio,
  onChange,
  error,
  disabled,
}: {
  value: string;
  ratio: EventRatio;
  onChange: (url: string) => void;
  error?: string;
  disabled?: boolean;
}) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string>();
  // 그림마다 잰 크기. 모양을 바꿔 비율이 달라져도 다시 올리지 않고 경고를 고친다
  const [sizes, setSizes] = useState<Record<string, { width: number; height: number }>>({});
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const toast = useToast();

  const size = sizes[value];
  const sizeWarning = size ? checkEventImage(size.width, size.height, ratio) : null;
  const recommended = EVENT_IMAGE_SIZE[ratio];

  const onFile = async (file: File) => {
    setUploadError(undefined);
    if (!(BANNER_IMAGE_TYPES as readonly string[]).includes(file.type)) {
      setUploadError("PNG, JPG, WEBP 파일만 올릴 수 있어요.");
      return;
    }
    if (file.size > MAX_EVENT_MODAL_BYTES) {
      setUploadError("2MB까지 올릴 수 있어요.");
      return;
    }
    setUploading(true);
    try {
      const image = await uploadEventModalImage(file);
      onChange(image.url);
      toast("그림을 올렸어요. 적용하기 전까지 앱에는 보이지 않아요.");
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : "올리지 못했어요. 잠시 뒤 다시 시도해 주세요.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-wrap gap-4">
      <div
        className="relative shrink-0 overflow-hidden rounded-xl bg-sd-fill"
        style={{ width: ratio === "16:9" ? 240 : 160, aspectRatio: RATIO_VALUE[ratio] }}
      >
        {value && failedUrl !== value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={value}
            alt="지금 고른 행사 모달 그림"
            onError={() => setFailedUrl(value)}
            onLoad={(e) => {
              const { naturalWidth: width, naturalHeight: height } = e.currentTarget;
              setSizes((s) => (s[value]?.width === width && s[value]?.height === height ? s : { ...s, [value]: { width, height } }));
            }}
            className="h-full w-full object-cover"
          />
        ) : (
          <p className="flex h-full items-center justify-center px-2 text-center text-[13px] text-sd-fg-subtle">
            {value ? "그림을 불러오지 못했어요" : "아직 그림이 없어요"}
          </p>
        )}
      </div>

      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap gap-2">
          <Button variant="neutral" size="sm" disabled={disabled || uploading} onClick={() => fileRef.current?.click()}>
            {uploading ? "올리는 중..." : value ? "다른 그림 올리기" : "그림 올리기"}
          </Button>
          {value && (
            <Button variant="neutral" size="sm" disabled={disabled || uploading} onClick={() => onChange("")}>
              그림 빼기
            </Button>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept={BANNER_IMAGE_TYPES.join(",")}
          aria-label="행사 모달 그림 파일"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void onFile(file);
          }}
        />
        {(uploadError || error) && (
          <p role="alert" className="text-[13px] leading-relaxed text-sd-critical">
            {uploadError ?? error}
          </p>
        )}
        {sizeWarning && <p className="text-[13px] font-medium leading-relaxed text-sd-warning">{sizeWarning}</p>}
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-xl bg-sd-fill px-4 py-3 text-[13px]">
          <dt className="font-semibold text-sd-fg-subtle">권장 크기</dt>
          <dd className="font-semibold tabular-nums text-sd-fg">
            {recommended.width} × {recommended.height}px ({ratio})
          </dd>
          <dt className="font-semibold text-sd-fg-subtle">파일</dt>
          <dd className="text-sd-fg-muted">PNG, JPG, WEBP, 2MB까지</dd>
        </dl>
      </div>
    </div>
  );
}
