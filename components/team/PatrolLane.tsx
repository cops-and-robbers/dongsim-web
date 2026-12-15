"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef } from "react";

// 앱 대기 장면의 경찰차(police_car_drive.dart)가 구성원 앞을 지나가고, 차 앞코가 닿은 사진이 깜짝 놀라 뛴다.
// 뛰는 대상은 data-patrol-stop, 범위는 data-patrol-stage 로 찾는다. 그래서 사진과 이름은 서버에서 그린 그대로다.

const CROSS_MS = 7000;
const CAR_WIDTH = 120;
/** 차 그림 왼쪽 끝에서 앞코까지 */
const NOSE_OFFSET = CAR_WIDTH * 0.8;
/** 다른 탭에 다녀오면 시간이 크게 건너뛴다. 그만큼 순간 이동하지 않게 한 번에 움직일 시간을 묶는다 */
const MAX_STEP_MS = 50;
/** 움직임 줄이기를 켠 사람에게는 이 자리에 세워 둔다 */
const PARKED_RATIO = 0.4;

const HOP_KEYFRAMES: Keyframe[] = [
  { transform: "translateY(0) scale(1, 1)" },
  { transform: "translateY(0) scale(1.08, 0.9)", offset: 0.12 },
  { transform: "translateY(-26px) scale(0.95, 1.06)", offset: 0.42 },
  { transform: "translateY(0) scale(1.1, 0.9)", offset: 0.72 },
  { transform: "translateY(0) scale(1, 1)" },
];

export default function PatrolLane() {
  const carRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const car = carRef.current;
    const stage = car?.closest<HTMLElement>("[data-patrol-stage]");
    if (!car || !stage) return;

    const stops = [...stage.querySelectorAll<HTMLElement>("[data-patrol-stop]")];
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let stageWidth = 0;
    let stopCenters: number[] = [];
    let isVisible = false;
    let frameId = 0;
    let elapsed = 0;
    let lastTime: number | null = null;
    let lastNose = Infinity;

    const moveCar = (ratio: number) => {
      const left = ratio * (stageWidth + CAR_WIDTH) - CAR_WIDTH;
      car.style.transform = `translateX(${left}px)`;
      return left + NOSE_OFFSET;
    };

    const step = (now: number) => {
      elapsed += Math.min(now - (lastTime ?? now), MAX_STEP_MS);
      lastTime = now;
      const nose = moveCar((elapsed % CROSS_MS) / CROSS_MS);
      stopCenters.forEach((center, index) => {
        if (lastNose < center && nose >= center) {
          stops[index].animate(HOP_KEYFRAMES, { duration: 640, easing: "ease-in-out" });
        }
      });
      lastNose = nose;
      frameId = requestAnimationFrame(step);
    };

    // 화면에 보일 때만 돈다
    const sync = () => {
      cancelAnimationFrame(frameId);
      lastTime = null;
      if (reducedMotion.matches) moveCar(PARKED_RATIO);
      else if (isVisible) frameId = requestAnimationFrame(step);
    };

    const measure = () => {
      const stageRect = stage.getBoundingClientRect();
      stageWidth = stageRect.width;
      stopCenters = stops.map((stop) => {
        const rect = stop.getBoundingClientRect();
        return rect.left - stageRect.left + rect.width / 2;
      });
      if (reducedMotion.matches) moveCar(PARKED_RATIO);
    };

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(stage);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      sync();
    });
    visibilityObserver.observe(stage);
    reducedMotion.addEventListener("change", sync);

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      reducedMotion.removeEventListener("change", sync);
    };
  }, []);

  return (
    <div className="relative h-[92px]" aria-hidden="true">
      <div
        ref={carRef}
        className="absolute bottom-3 left-0 will-change-transform"
        style={{ width: CAR_WIDTH, transform: "translateX(-100%)" }}
      >
        <img src="/demo/icon_police_car.svg" alt="" width={192} height={141} className="demo-car-bounce block h-auto w-full" />
      </div>
    </div>
  );
}
