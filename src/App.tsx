import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Shuffle } from 'lucide-react';
import {
  BIKE_ASPECT,
  BIKES,
  CONFIG_TABS,
  createRandomBackdrop,
  DEFAULT_CONFIGS,
  type BagItem,
  type BikeConfigSelection,
  type ConfigTabId,
  type RandomBackdropConfig,
} from './data/bikes';
import { ArrowLeftIcon, ArrowRightIcon, PlusIcon, TabIcon } from './components/Icons';
import {
  AccentShapeSvg,
  BikeIllustration,
  WheelPreview,
} from './components/BikeIllustration';
import { BagDrawer, JournalModal } from './components/Overlays';

const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const inOut3 = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const out3 = (t: number) => 1 - Math.pow(1 - t, 3);
const out4 = (t: number) => 1 - Math.pow(1 - t, 4);
const in2 = (t: number) => t * t * (1.25 - 0.25 * t);

function wrapIndex(idx: number): number {
  return ((idx % BIKES.length) + BIKES.length) % BIKES.length;
}

function foldOffset(i: number, pos: number): number {
  let k = (((i - pos) % BIKES.length) + BIKES.length) % BIKES.length;
  if (k > BIKES.length / 2) k -= BIKES.length;
  return k;
}

interface LayoutMetrics {
  desktop: boolean;
  vw: number;
  vh: number;
  unit: number;
  X: (x: number) => number;
  Y: (y: number) => number;
  w0: number;
  w1: number;
  gap: number;
  d1: number;
  dStep: number;
  b0: number;
  b1: number;
  pill: {
    x: number;
    y: number;
    w: number;
    h: number;
  };
  open: {
    x: number;
    y: number;
    w: number;
    h: number;
    r: number;
  };
  openBike: {
    w: number;
    cx: number;
    bottom: number;
  };
}

function computeMetrics(vw: number, vh: number): LayoutMetrics {
  const safeVw = Math.max(vw, 320);
  const safeVh = Math.max(vh, 480);
  const desktop = safeVw >= 820 && safeVw / safeVh >= 0.9;

  if (desktop) {
    const u = Math.min(safeVw / 1440, safeVh / 956);
    const fx = (safeVw - 1440 * u) / 2;
    const fy = (safeVh - 956 * u) / 2;
    const X = (x: number) => fx + x * u;
    const Y = (y: number) => fy + y * u;
    const w0 = 420 * u;
    const w1 = 310 * u;
    const gap = 30 * u;
    return {
      desktop: true,
      vw: safeVw,
      vh: safeVh,
      unit: u,
      X,
      Y,
      w0,
      w1,
      gap,
      d1: w0 / 2 + gap + w1 / 2,
      dStep: w1 + gap,
      b0: Y(575),
      b1: Y(556),
      pill: {
        x: safeVw / 2 - 126.5 * u,
        y: Y(110),
        w: 253 * u,
        h: 629 * u,
      },
      open: {
        x: 0,
        y: 0,
        w: fx + 602 * u,
        h: safeVh,
        r: 80 * u,
      },
      openBike: {
        w: 640 * u,
        cx: X(87) + 320 * u,
        bottom: Y(718),
      },
    };
  }

  const m = Math.min(safeVw / 390, safeVh / 844);
  const X = (x: number) => (safeVw - 390 * m) / 2 + x * m;
  const Y = (y: number) => y * m;
  const w0 = 306 * m;
  const w1 = 204 * m;
  const gap = 14 * m;
  const openBikeW = Math.min(330 * m, safeVw * 0.84);
  return {
    desktop: false,
    vw: safeVw,
    vh: safeVh,
    unit: m,
    X,
    Y,
    w0,
    w1,
    gap,
    d1: w0 / 2 + gap + w1 / 2,
    dStep: w1 + gap,
    b0: Y(392),
    b1: Y(372),
    pill: {
      x: safeVw / 2 - 78 * m,
      y: Y(128),
      w: 156 * m,
      h: 384 * m,
    },
    open: {
      x: 0,
      y: 0,
      w: safeVw,
      h: Y(392),
      r: 40 * m,
    },
    openBike: {
      w: openBikeW,
      cx: safeVw / 2,
      bottom: Y(372),
    },
  };
}

export default function App() {
  const [viewport, setViewport] = useState(() => ({
    vw: typeof window !== 'undefined' ? window.innerWidth : 1440,
    vh: typeof window !== 'undefined' ? window.innerHeight : 956,
  }));

  // Start at index 1 ("Fold one")
  const [displayIdx, setDisplayIdx] = useState(1);
  const [titleWord, setTitleWord] = useState(BIKES[1].modelWord);
  const [isOpen, setIsOpen] = useState(false);
  const [navInverted, setNavInverted] = useState(false);
  const [activeTab, setActiveTab] = useState<ConfigTabId>('wheels');

  const [backdrop, setBackdrop] = useState<RandomBackdropConfig>(() =>
    createRandomBackdrop(1)
  );
  const backdropRef = useRef<RandomBackdropConfig>(backdrop);

  const [configs, setConfigs] = useState<Record<number, BikeConfigSelection>>(() => ({
    ...DEFAULT_CONFIGS,
  }));

  const [bagItems, setBagItems] = useState<BagItem[]>(() => [
    { id: 'init-1', bike: BIKES[1], config: { ...DEFAULT_CONFIGS[1] } },
    { id: 'init-2', bike: BIKES[0], config: { ...DEFAULT_CONFIGS[0] } },
  ]);
  const [drawer, setDrawer] = useState<'bag' | 'journal' | null>(null);

  // DOM Refs for imperative 60fps animations
  const stageRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const bagBtnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const accentsLayerRef = useRef<HTMLDivElement>(null);
  const selectRingRef = useRef<HTMLDivElement>(null);
  const pillTextRef = useRef<HTMLDivElement>(null);
  const pillPlusRef = useRef<HTMLButtonElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const titleWordRef = useRef<HTMLSpanElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const bikeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bikeInnerRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Open view item refs for staggered reveal
  const openFRef = useRef<HTMLDivElement>(null);
  const openNameRef = useRef<HTMLDivElement>(null);
  const openPriceLabelRef = useRef<HTMLDivElement>(null);
  const openPriceRef = useRef<HTMLDivElement>(null);
  const openPlusRef = useRef<HTMLButtonElement>(null);
  const backBtnRef = useRef<HTMLButtonElement>(null);
  const openHeadingRef = useRef<HTMLHeadingElement>(null);
  const tabsRowRef = useRef<HTMLDivElement>(null);
  const optionLabelRef = useRef<HTMLDivElement>(null);
  const tilesRowRef = useRef<HTMLDivElement>(null);

  const stateRef = useRef({
    pos: 1,
    activeIdx: 1,
    introP: 0,
    introDone: false,
    navShown: false,
    pillFade: 1,
    openP: 0,
    settleP: 1,
    isOpen: false,
    switching: false,
    queuedStep: 0,
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    dragPos0: 1,
    dragSamples: [] as { t: number; x: number }[],
    suppressPillClick: false,
    lastInputTime: 0,
    lastSwitchEnd: 0,
    lastWheelTime: 0,
    lastStepTime: 0,
    wheelArmed: true,
    wheelSmoothed: 0,
    reducedMotion: false,
    noAuto: false,
    still: false,
    flyingCounter: 0,
    openAnimPending: false,
  });

  const metricsRef = useRef<LayoutMetrics>(computeMetrics(viewport.vw, viewport.vh));
  metricsRef.current = computeMetrics(viewport.vw, viewport.vh);

  const applyBikePalette = useCallback((idx: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const bike = BIKES[wrapIndex(idx)];
    stage.style.setProperty('--cobalt', bike.panel);
    stage.style.setProperty('--cobalt-hi', bike.watermark);
    stage.style.setProperty('--plus', bike.plus);
    stage.style.setProperty('--tint', bike.tint);
    stage.style.setProperty('--on', bike.on);
    stage.style.setProperty('--accent', bike.accent);
  }, []);

  const renderFrame = useCallback(() => {
    const s = stateRef.current;
    const m = metricsRef.current;
    const bd = backdropRef.current;
    const { pos, introP, pillFade, openP, settleP, activeIdx } = s;

    // 1. Panel geometry (random shape -> open rect + overshoot)
    const panel = panelRef.current;
    const pMove = in2(openP);
    const overshootFactor = m.desktop ? 0.09 : 0.045;
    const overshoot =
      pMove * (1 - settleP) * overshootFactor * (m.desktop ? m.open.w : m.open.h);

    const closedW = m.pill.w * bd.wScale;
    const closedH = m.pill.h * bd.hScale;
    const closedX = m.vw / 2 - closedW / 2;
    const closedY = m.pill.y + (m.pill.h - closedH) / 2;

    const panelX = lerp(closedX, m.open.x, pMove);
    const panelY = lerp(closedY, m.open.y, pMove);
    const panelW = lerp(closedW, m.open.w, pMove) + (m.desktop ? overshoot : 0);
    const panelH = lerp(closedH, m.open.h, pMove) + (m.desktop ? 0 : overshoot);

    // Interpolate all 8 border-radius components from random shape to open panel
    const cTLx = bd.radii[0] * closedW;
    const cTRx = bd.radii[1] * closedW;
    const cBRx = bd.radii[2] * closedW;
    const cBLx = bd.radii[3] * closedW;
    const cTLy = bd.radii[4] * closedH;
    const cTRy = bd.radii[5] * closedH;
    const cBRy = bd.radii[6] * closedH;
    const cBLy = bd.radii[7] * closedH;

    const oTL = 0;
    const oTR = m.desktop ? m.open.r : 0;
    const oBR = m.open.r;
    const oBL = m.desktop ? 0 : m.open.r;

    const rTLx = lerp(cTLx, oTL, pMove);
    const rTRx = lerp(cTRx, oTR, pMove);
    const rBRx = lerp(cBRx, oBR, pMove);
    const rBLx = lerp(cBLx, oBL, pMove);
    const rTLy = lerp(cTLy, oTL, pMove);
    const rTRy = lerp(cTRy, oTR, pMove);
    const rBRy = lerp(cBRy, oBR, pMove);
    const rBLy = lerp(cBLy, oBL, pMove);

    const tilt = lerp(bd.tiltDeg, 0, pMove);

    const introPillT = clamp((introP - 0.2) / 0.8);
    const introPillEase = out4(introPillT);
    const introPillTy = (1 - introPillEase) * 40 * m.unit;

    if (panel) {
      panel.style.left = `${panelX}px`;
      panel.style.top = `${panelY}px`;
      panel.style.width = `${panelW}px`;
      panel.style.height = `${panelH}px`;
      panel.style.borderRadius = `${rTLx}px ${rTRx}px ${rBRx}px ${rBLx}px / ${rTLy}px ${rTRy}px ${rBRy}px ${rBLy}px`;
      panel.style.opacity = `${introPillEase * pillFade}`;
      panel.style.transform = `translate3d(0, ${introPillTy}px, 0) rotate(${tilt}deg)`;
    }

    // Floating random accent shapes behind the center bike
    const closedElementsOpacity =
      introPillEase * pillFade * Math.max(0, 1 - openP * 3.5);

    if (accentsLayerRef.current) {
      accentsLayerRef.current.style.opacity = `${closedElementsOpacity}`;
      accentsLayerRef.current.style.transform = `translate3d(0, ${introPillTy}px, 0) scale(${lerp(
        0.9,
        1,
        introPillEase
      )})`;
    }

    // Selection ring positioned around center bike
    if (selectRingRef.current) {
      const ringSize = m.w0 * 0.72;
      const ringCy = m.b0 - (m.w0 / BIKE_ASPECT) * 0.48;
      selectRingRef.current.style.left = `${m.vw / 2 - ringSize / 2}px`;
      selectRingRef.current.style.top = `${ringCy - ringSize / 2}px`;
      selectRingRef.current.style.width = `${ringSize}px`;
      selectRingRef.current.style.height = `${ringSize}px`;
    }

    // Pill closed text + pill '+' button
    if (pillTextRef.current) {
      pillTextRef.current.style.left = `${panelX}px`;
      pillTextRef.current.style.top = `${panelY}px`;
      pillTextRef.current.style.width = `${panelW}px`;
      pillTextRef.current.style.height = `${panelH}px`;
      pillTextRef.current.style.opacity = `${closedElementsOpacity}`;
      pillTextRef.current.style.transform = `translate3d(0, ${introPillTy}px, 0)`;
    }
    if (pillPlusRef.current) {
      const plusSize = m.desktop ? 45 * m.unit : 36 * m.unit;
      const plusCx = m.desktop
        ? panelX + panelW - 72 * m.unit
        : panelX + panelW - 38 * m.unit;
      const plusCy = m.desktop
        ? panelY + panelH - 91 * m.unit
        : panelY + panelH - 60 * m.unit;
      pillPlusRef.current.style.left = `${plusCx - plusSize / 2}px`;
      pillPlusRef.current.style.top = `${plusCy - plusSize / 2}px`;
      pillPlusRef.current.style.width = `${plusSize}px`;
      pillPlusRef.current.style.height = `${plusSize}px`;
      pillPlusRef.current.style.opacity = `${closedElementsOpacity}`;
      pillPlusRef.current.style.pointerEvents =
        closedElementsOpacity > 0.2 && openP === 0 ? 'auto' : 'none';
    }

    // 2. Bikes row
    const bikeFly = inOut3(openP);
    const otherBikesFade = Math.max(0, 1 - openP * 2.2);

    for (let i = 0; i < BIKES.length; i++) {
      const el = bikeRefs.current[i];
      if (!el) continue;

      const k = foldOffset(i, pos);
      const a = Math.abs(k);
      const xOff = a <= 1 ? m.d1 * a : m.d1 + m.dStep * (a - 1);
      let w = a < 1 ? lerp(m.w0, m.w1, a) : m.w1;
      let bottom = a < 1 ? lerp(m.b0, m.b1, a) : m.b1;
      let cx = m.vw / 2 + Math.sign(k) * xOff;

      const isCurrent = i === activeIdx;
      if (isCurrent && openP > 0) {
        w = lerp(w, m.openBike.w, bikeFly);
        cx = lerp(cx, m.openBike.cx, bikeFly);
        bottom = lerp(bottom, m.openBike.bottom, bikeFly);
      }

      const h = w / BIKE_ASPECT;
      const left = cx - w / 2;
      const top = bottom - h;

      const introBikeT = clamp(introP * 1.6 - ((k + 2.5) / 5) * 0.6);
      const introBikeEase = out4(introBikeT);
      const introBikeTx = (1 - introBikeEase) * 90 * m.unit;

      const opacity = introBikeEase * (isCurrent ? 1 : otherBikesFade);

      el.style.left = `${left}px`;
      el.style.top = `${top}px`;
      el.style.width = `${w}px`;
      el.style.height = `${h}px`;
      el.style.opacity = `${opacity}`;
      el.style.transform = `translate3d(${introBikeTx}px, 0, 0)`;
      el.style.zIndex = isCurrent ? '4' : '2';
      el.style.pointerEvents =
        !s.isOpen && opacity > 0.2 ? 'auto' : 'none';
    }

    // 3. Title & Controls fade out on open
    const introTitleT = clamp((introP - 0.45) / 0.55);
    const introTitleEase = out3(introTitleT);
    const stageControlsFade = Math.max(0, 1 - openP * 3);

    if (titleRef.current) {
      titleRef.current.style.opacity = `${introTitleEase * stageControlsFade}`;
    }
    if (controlsRef.current && s.navShown) {
      controlsRef.current.style.opacity = `${stageControlsFade}`;
      controlsRef.current.style.pointerEvents = stageControlsFade > 0.2 ? 'auto' : 'none';
    }
  }, []);

  const randomizeShapes = useCallback(
    (seedIdx?: number) => {
      const next = createRandomBackdrop(seedIdx);
      backdropRef.current = next;
      setBackdrop(next);
      requestAnimationFrame(() => renderFrame());
    },
    [renderFrame]
  );

  // Tactile "select product" spring pop + radial ring pulse
  const playSelectAnimation = useCallback((idx: number, withRing = true) => {
    const s = stateRef.current;
    if (s.reducedMotion) return;

    const inner = bikeInnerRefs.current[idx];
    if (inner) {
      inner.animate(
        [
          { transform: 'scale(1) translateY(0px)' },
          { transform: 'scale(1.075) translateY(-9px)', offset: 0.38 },
          { transform: 'scale(0.985) translateY(2px)', offset: 0.72 },
          { transform: 'scale(1) translateY(0px)' },
        ],
        {
          duration: 520,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        }
      );
    }

    if (withRing && selectRingRef.current) {
      selectRingRef.current.animate(
        [
          { transform: 'scale(0.62)', opacity: 0.55 },
          { transform: 'scale(1.22)', opacity: 0 },
        ],
        {
          duration: 560,
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
          fill: 'forwards',
        }
      );
    }
  }, []);

  useEffect(() => {
    const onResize = () => {
      setViewport({ vw: window.innerWidth, vh: window.innerHeight });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    renderFrame();
  }, [viewport, backdrop, renderFrame]);

  // Apply initial palette & boot sequence
  useEffect(() => {
    const s = stateRef.current;
    const params = new URLSearchParams(window.location.search);
    s.still = params.has('still');
    s.noAuto = params.has('noauto');
    s.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    applyBikePalette(1);

    let cancelled = false;
    let introRaf = 0;

    const showNavAndControls = () => {
      if (s.navShown) return;
      s.navShown = true;
      const els = [navRef.current, controlsRef.current];
      for (const el of els) {
        if (!el) continue;
        if (s.reducedMotion || s.still) {
          el.style.opacity = '1';
          el.style.transform = 'translate3d(0, 0, 0)';
        } else {
          el.style.transition =
            'opacity 700ms cubic-bezier(0.2, 0.7, 0.2, 1), transform 700ms cubic-bezier(0.2, 0.7, 0.2, 1)';
          el.style.opacity = '1';
          el.style.transform = 'translate3d(0, 0, 0)';
        }
      }
    };

    const finishIntroImmediate = () => {
      cancelAnimationFrame(introRaf);
      s.introP = 1;
      s.introDone = true;
      s.lastSwitchEnd = performance.now();
      showNavAndControls();
      renderFrame();
    };

    const startIntro = () => {
      if (cancelled || s.introDone) return;
      if (s.still || s.reducedMotion) {
        finishIntroImmediate();
        return;
      }

      const startTime = performance.now();
      let navTriggered = false;

      const tick = (now: number) => {
        if (cancelled || s.introDone) return;
        const elapsed = now - startTime;
        const p = clamp(elapsed / 1500);
        s.introP = p;
        renderFrame();

        if (!navTriggered && elapsed >= 650) {
          navTriggered = true;
          showNavAndControls();
        }

        if (p < 1) {
          introRaf = requestAnimationFrame(tick);
        } else {
          s.introDone = true;
          s.lastSwitchEnd = performance.now();
          showNavAndControls();
        }
      };

      introRaf = requestAnimationFrame(tick);
    };

    const fontsPromise = document.fonts ? document.fonts.ready : Promise.resolve();
    const timeoutPromise = new Promise<void>((resolve) => setTimeout(resolve, 2500));

    Promise.race([fontsPromise, timeoutPromise]).then(() => {
      if (!cancelled) startIntro();
    });

    const failsafeTimer = window.setTimeout(() => {
      if (!cancelled && !s.introDone) {
        finishIntroImmediate();
      }
    }, 4000);

    return () => {
      cancelled = true;
      cancelAnimationFrame(introRaf);
      window.clearTimeout(failsafeTimer);
    };
  }, [applyBikePalette, renderFrame]);

  const animateTitleWordSwap = useCallback((newWord: string) => {
    const el = titleWordRef.current;
    const s = stateRef.current;
    if (!el || s.reducedMotion) {
      setTitleWord(newWord);
      return;
    }

    const t0 = performance.now();
    const stepOut = (now: number) => {
      const p = clamp((now - t0) / 260);
      el.style.transform = `translate3d(0, ${-105 * p}%, 0)`;
      if (p < 1) {
        requestAnimationFrame(stepOut);
      } else {
        setTitleWord(newWord);
        el.style.transform = 'translate3d(0, 105%, 0)';
        const t1 = performance.now();
        const stepIn = (now2: number) => {
          const p2 = clamp((now2 - t1) / 520);
          const e2 = out3(p2);
          el.style.transform = `translate3d(0, ${105 * (1 - e2)}%, 0)`;
          if (p2 < 1) {
            requestAnimationFrame(stepIn);
          } else {
            el.style.transform = 'translate3d(0, 0%, 0)';
          }
        };
        requestAnimationFrame(stepIn);
      }
    };
    requestAnimationFrame(stepOut);
  }, []);

  // Scroll smoothly by `step` slots (-2, -1, +1, +2) and play select animation when arriving
  const triggerScrollSteps = useCallback(
    (step: number, animateSelect = true) => {
      const s = stateRef.current;
      if (s.isOpen || s.dragging || step === 0) return;
      if (!s.introDone) return;

      if (s.switching) {
        s.queuedStep = step;
        return;
      }

      s.switching = true;
      s.queuedStep = 0;

      const fromIdx = s.activeIdx;
      const toIdx = wrapIndex(fromIdx + step);
      const fromPos = s.pos;
      const toPos = fromPos + step;
      const slideDuration = Math.abs(step) > 1 ? 1120 : 1000;

      if (s.reducedMotion) {
        s.pos = toIdx;
        s.activeIdx = toIdx;
        s.pillFade = 1;
        applyBikePalette(toIdx);
        randomizeShapes(toIdx);
        setDisplayIdx(toIdx);
        setTitleWord(BIKES[toIdx].modelWord);
        renderFrame();
        s.switching = false;
        s.lastSwitchEnd = performance.now();
        return;
      }

      const startT = performance.now();
      let swapped = false;
      let selectedAnimPlayed = false;
      const fadeOutMs = 260;
      const slideEndMs = fadeOutMs + slideDuration;
      const fadeInEndMs = slideEndMs + 300;

      const run = (now: number) => {
        const elapsed = now - startT;

        if (elapsed < fadeOutMs) {
          s.pillFade = 1 - clamp(elapsed / fadeOutMs);
          renderFrame();
          requestAnimationFrame(run);
          return;
        }

        if (!swapped) {
          swapped = true;
          s.pillFade = 0;
          s.activeIdx = toIdx;
          applyBikePalette(toIdx);
          randomizeShapes(toIdx);
          setDisplayIdx(toIdx);
          animateTitleWordSwap(BIKES[toIdx].modelWord);
        }

        if (elapsed < slideEndMs) {
          const slideP = clamp((elapsed - fadeOutMs) / slideDuration);
          s.pos = lerp(fromPos, toPos, inOut3(slideP));
          renderFrame();
          requestAnimationFrame(run);
          return;
        }

        if (!selectedAnimPlayed) {
          selectedAnimPlayed = true;
          if (animateSelect) {
            playSelectAnimation(toIdx, true);
          }
        }

        if (elapsed < fadeInEndMs) {
          s.pos = toIdx;
          s.pillFade = clamp((elapsed - slideEndMs) / 300);
          renderFrame();
          requestAnimationFrame(run);
          return;
        }

        s.pos = toIdx;
        s.pillFade = 1;
        renderFrame();
        s.switching = false;
        s.lastSwitchEnd = performance.now();

        if (s.queuedStep !== 0) {
          const nextStep = s.queuedStep;
          s.queuedStep = 0;
          triggerScrollSteps(nextStep, true);
        }
      };

      requestAnimationFrame(run);
    },
    [animateTitleWordSwap, applyBikePalette, playSelectAnimation, randomizeShapes, renderFrame]
  );

  // Auto-scroll to a specific target bike index along shortest circular path
  const scrollToBike = useCallback(
    (targetIdx: number) => {
      const s = stateRef.current;
      const wrapped = wrapIndex(targetIdx);
      const step = Math.round(foldOffset(wrapped, s.activeIdx));
      if (step === 0) {
        playSelectAnimation(wrapped, true);
        return;
      }
      triggerScrollSteps(step, true);
    },
    [playSelectAnimation, triggerScrollSteps]
  );

  const openConfigurator = useCallback(() => {
    const s = stateRef.current;
    if (s.isOpen || s.switching || s.dragging) return;
    s.isOpen = true;
    s.openAnimPending = true;
    setIsOpen(true);
    setNavInverted(true);
  }, []);

  // Clicking any bike product in the row
  const handleBikeClick = useCallback(
    (bikeIdx: number) => {
      const s = stateRef.current;
      if (s.suppressPillClick || s.isOpen || !s.introDone || drawer) return;
      s.lastInputTime = performance.now();

      if (bikeIdx === s.activeIdx && !s.switching) {
        playSelectAnimation(bikeIdx, true);
        openConfigurator();
      } else {
        scrollToBike(bikeIdx);
      }
    },
    [drawer, openConfigurator, playSelectAnimation, scrollToBike]
  );

  useEffect(() => {
    if (!isOpen || !stateRef.current.openAnimPending) return;
    stateRef.current.openAnimPending = false;
    const s = stateRef.current;
    const m = metricsRef.current;

    const openItems = [
      { ref: openNameRef, type: 'panel' as const },
      { ref: openFRef, type: 'panel' as const },
      { ref: openPriceLabelRef, type: 'panel' as const },
      { ref: openPriceRef, type: 'panel' as const },
      { ref: openPlusRef, type: 'panel' as const },
      { ref: backBtnRef, type: 'stage' as const },
      { ref: openHeadingRef, type: 'stage' as const },
      { ref: tabsRowRef, type: 'stage' as const },
      { ref: optionLabelRef, type: 'stage' as const },
      { ref: tilesRowRef, type: 'stage' as const },
    ];

    if (s.reducedMotion) {
      s.openP = 1;
      s.settleP = 1;
      renderFrame();
      for (const item of openItems) {
        const el = item.ref.current;
        if (el) {
          el.style.opacity = '1';
          el.style.transform = 'translate3d(0, 0, 0)';
        }
      }
      backBtnRef.current?.focus();
      return;
    }

    for (const item of openItems) {
      const el = item.ref.current;
      if (!el) continue;
      el.style.opacity = '0';
      el.style.transform =
        item.type === 'panel'
          ? `translate3d(0, ${16 * m.unit}px, 0)`
          : `translate3d(${40 * m.unit}px, 0, 0)`;
    }

    const startT = performance.now();
    let focused = false;
    let rafId = 0;

    const tick = (now: number) => {
      if (!s.isOpen) return;
      const elapsed = now - startT;

      s.openP = clamp(elapsed / 600);
      if (elapsed >= 600) {
        s.settleP = out3(clamp((elapsed - 600) / 700));
      } else {
        s.settleP = 0;
      }

      for (let i = 0; i < openItems.length; i++) {
        const item = openItems[i];
        const el = item.ref.current;
        if (!el) continue;
        const itemStart = 380 + i * 55;
        const itemP = clamp((elapsed - itemStart) / 600);
        const e = out3(itemP);
        el.style.opacity = `${e}`;
        if (item.type === 'panel') {
          el.style.transform = `translate3d(0, ${(1 - e) * 16 * m.unit}px, 0)`;
        } else {
          el.style.transform = `translate3d(${(1 - e) * 40 * m.unit}px, 0, 0)`;
        }
      }

      if (!focused && elapsed >= 450) {
        focused = true;
        backBtnRef.current?.focus();
      }

      renderFrame();

      const maxTime = Math.max(1300, 380 + openItems.length * 55 + 600);
      if (elapsed < maxTime) {
        rafId = requestAnimationFrame(tick);
      } else {
        s.openP = 1;
        s.settleP = 1;
        renderFrame();
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isOpen, renderFrame]);

  const closeConfigurator = useCallback(() => {
    const s = stateRef.current;
    if (!s.isOpen) return;

    const openItems = [
      openNameRef,
      openFRef,
      openPriceLabelRef,
      openPriceRef,
      openPlusRef,
      backBtnRef,
      openHeadingRef,
      tabsRowRef,
      optionLabelRef,
      tilesRowRef,
    ];

    if (s.reducedMotion) {
      s.openP = 0;
      s.settleP = 1;
      s.isOpen = false;
      setNavInverted(false);
      setIsOpen(false);
      s.lastSwitchEnd = performance.now();
      renderFrame();
      requestAnimationFrame(() => panelRef.current?.focus());
      return;
    }

    const startT = performance.now();
    s.settleP = 1;

    const tick = (now: number) => {
      const elapsed = now - startT;
      const itemsOp = Math.max(0, 1 - elapsed / 250);
      for (const ref of openItems) {
        if (ref.current) ref.current.style.opacity = `${itemsOp}`;
      }

      const closeP = clamp(elapsed / 850);
      s.openP = 1 - out3(closeP);
      if (s.openP < 0.35) {
        setNavInverted(false);
      }

      renderFrame();

      if (closeP < 1) {
        requestAnimationFrame(tick);
      } else {
        s.openP = 0;
        s.settleP = 1;
        s.isOpen = false;
        setIsOpen(false);
        setNavInverted(false);
        s.lastSwitchEnd = performance.now();
        renderFrame();
        requestAnimationFrame(() => panelRef.current?.focus());
      }
    };

    requestAnimationFrame(tick);
  }, [renderFrame]);

  const handleAddToBag = useCallback(
    (e: React.MouseEvent | React.PointerEvent) => {
      e.stopPropagation();
      const s = stateRef.current;
      const m = metricsRef.current;
      const bike = BIKES[s.activeIdx];
      const bikeConfig = configs[s.activeIdx] ?? DEFAULT_CONFIGS[s.activeIdx];
      const newItem: BagItem = {
        id: `bag-${Date.now()}-${++s.flyingCounter}`,
        bike,
        config: { ...bikeConfig },
      };

      const sourceBikeEl = bikeRefs.current[s.activeIdx];
      const bagEl = bagBtnRef.current;

      if (s.reducedMotion || !sourceBikeEl || !bagEl) {
        setBagItems((prev) => [...prev, newItem]);
        return;
      }

      const bRect = sourceBikeEl.getBoundingClientRect();
      const bagRect = bagEl.getBoundingClientRect();

      const flyer = sourceBikeEl.cloneNode(true) as HTMLDivElement;
      flyer.style.position = 'fixed';
      flyer.style.left = `${bRect.left}px`;
      flyer.style.top = `${bRect.top}px`;
      flyer.style.width = `${bRect.width}px`;
      flyer.style.height = `${bRect.height}px`;
      flyer.style.pointerEvents = 'none';
      flyer.style.zIndex = '40';
      flyer.style.opacity = '1';
      flyer.style.transformOrigin = 'center center';
      document.body.appendChild(flyer);

      const startCx = bRect.left + bRect.width / 2;
      const startCy = bRect.top + bRect.height / 2;
      const endCx = bagRect.left + bagRect.width / 2;
      const endCy = bagRect.top + bagRect.height / 2;

      const startT = performance.now();
      const tick = (now: number) => {
        const raw = clamp((now - startT) / 850);
        const t = inOut3(raw);
        const cx = lerp(startCx, endCx, t);
        const cy = lerp(startCy, endCy, t) - Math.sin(Math.PI * t) * 120 * m.unit;
        const sc = lerp(1, 0.06, in2(t));
        const op = raw > 0.85 ? 1 - (raw - 0.85) / 0.15 : 1;

        flyer.style.transform = `translate3d(${cx - startCx}px, ${cy - startCy}px, 0) scale(${sc})`;
        flyer.style.opacity = `${op}`;

        if (raw < 1) {
          requestAnimationFrame(tick);
        } else {
          flyer.remove();
          setBagItems((prev) => [...prev, newItem]);
          bagEl.animate(
            [
              { transform: 'scale(1, 1)' },
              { transform: 'scale(0.8, 1.15)', offset: 0.35 },
              { transform: 'scale(1.15, 0.9)', offset: 0.7 },
              { transform: 'scale(1, 1)' },
            ],
            {
              duration: 420,
              easing: 'cubic-bezier(0.3, 0.7, 0.4, 1)',
            }
          );
        }
      };

      requestAnimationFrame(tick);
    },
    [configs]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const s = stateRef.current;
      s.lastInputTime = performance.now();

      if (drawer) return;

      if (s.isOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeConfigurator();
        }
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        triggerScrollSteps(1, true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        triggerScrollSteps(-1, true);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeConfigurator, drawer, triggerScrollSteps]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const onWheel = (e: WheelEvent) => {
      const s = stateRef.current;
      if (s.isOpen || drawer || !s.introDone) return;

      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const absD = Math.abs(delta);
      if (absD < 1) return;

      e.preventDefault();
      const now = performance.now();
      s.lastInputTime = now;

      if (now - s.lastWheelTime > 220) {
        s.wheelArmed = true;
      } else if (
        (!s.switching || (now - s.lastStepTime > 350 && s.queuedStep === 0)) &&
        (absD >= 60 || absD > 1.6 * s.wheelSmoothed + 3)
      ) {
        s.wheelArmed = true;
      }

      s.wheelSmoothed = 0.6 * s.wheelSmoothed + 0.4 * absD;
      s.lastWheelTime = now;

      if (s.wheelArmed) {
        s.wheelArmed = false;
        s.lastStepTime = now;
        triggerScrollSteps(delta > 0 ? 1 : -1, true);
      }
    };

    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => stage.removeEventListener('wheel', onWheel);
  }, [drawer, triggerScrollSteps]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const s = stateRef.current;
      if (s.noAuto || s.still || s.reducedMotion) return;
      if (s.switching || s.isOpen || s.dragging || !s.introDone || drawer) return;
      if (document.visibilityState !== 'visible') return;

      const now = performance.now();
      const latestEvent = Math.max(s.lastSwitchEnd, s.lastInputTime);
      if (now - latestEvent >= 1000) {
        triggerScrollSteps(1, false);
      }
    }, 50);

    return () => window.clearInterval(timer);
  }, [drawer, triggerScrollSteps]);

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = stateRef.current;
    s.lastInputTime = performance.now();

    if (s.isOpen || s.switching || !s.introDone || drawer) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('nav')) return;

    s.dragStartX = e.clientX;
    s.dragStartY = e.clientY;
    s.dragPos0 = s.pos;
    s.dragging = false;
    s.dragSamples = [{ t: performance.now(), x: e.clientX }];

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - s.dragStartX;
      const dy = ev.clientY - s.dragStartY;
      const m = metricsRef.current;
      const now = performance.now();
      s.lastInputTime = now;

      if (!s.dragging) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        if (Math.abs(dy) > Math.abs(dx) * 1.5) {
          cleanup();
          return;
        }
        s.dragging = true;
        const fadeStart = performance.now();
        const fadeOut = (tNow: number) => {
          if (!s.dragging) return;
          s.pillFade = 1 - clamp((tNow - fadeStart) / 200);
          renderFrame();
          if (s.pillFade > 0) requestAnimationFrame(fadeOut);
        };
        requestAnimationFrame(fadeOut);
      }

      s.pos = s.dragPos0 - dx / m.d1;
      s.dragSamples.push({ t: now, x: ev.clientX });
      if (s.dragSamples.length > 8) s.dragSamples.shift();
      renderFrame();
    };

    const onUp = () => {
      cleanup();
      if (!s.dragging) return;
      s.dragging = false;
      s.suppressPillClick = true;
      window.setTimeout(() => {
        s.suppressPillClick = false;
      }, 60);

      const m = metricsRef.current;
      const now = performance.now();
      s.lastInputTime = now;

      const recent = s.dragSamples.filter((pt) => now - pt.t < 110);
      let vel = 0;
      if (recent.length >= 2) {
        const first = recent[0];
        const last = recent[recent.length - 1];
        const dt = Math.max(1, last.t - first.t);
        vel = (last.x - first.x) / dt;
      }

      const rawTarget = Math.round(s.pos - (vel * 150) / m.d1);
      const targetPos = Math.max(s.dragPos0 - 1, Math.min(s.dragPos0 + 1, rawTarget));
      const newIdx = wrapIndex(targetPos);

      if (newIdx !== s.activeIdx) {
        s.activeIdx = newIdx;
        applyBikePalette(newIdx);
        randomizeShapes(newIdx);
        setDisplayIdx(newIdx);
        animateTitleWordSwap(BIKES[newIdx].modelWord);
      }

      const fromPos = s.pos;
      const snapStart = performance.now();
      const snapTick = (tNow: number) => {
        const p = clamp((tNow - snapStart) / 650);
        s.pos = lerp(fromPos, targetPos, out3(p));
        renderFrame();
        if (p < 1) {
          requestAnimationFrame(snapTick);
        } else {
          s.pos = newIdx;
          playSelectAnimation(newIdx, true);
          const fadeStart = performance.now();
          const fadeIn = (fNow: number) => {
            s.pillFade = clamp((fNow - fadeStart) / 250);
            renderFrame();
            if (s.pillFade < 1) {
              requestAnimationFrame(fadeIn);
            } else {
              s.lastSwitchEnd = performance.now();
            }
          };
          requestAnimationFrame(fadeIn);
        }
      };
      requestAnimationFrame(snapTick);
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const m = metricsRef.current;
  const u = m.unit;
  const currentBike = BIKES[displayIdx];
  const currentConfig = configs[displayIdx] ?? DEFAULT_CONFIGS[displayIdx];
  const activeTabObj = CONFIG_TABS.find((t) => t.id === activeTab) ?? CONFIG_TABS[0];

  const handleSelectOption = (optionId: string) => {
    setConfigs((prev) => ({
      ...prev,
      [displayIdx]: {
        ...(prev[displayIdx] ?? DEFAULT_CONFIGS[displayIdx]),
        [activeTab]: optionId,
      },
    }));
    playSelectAnimation(displayIdx, false);
  };

  const handleSelectTab = (tabId: ConfigTabId) => {
    setActiveTab(tabId);
  };

  const counterNum = String(displayIdx + 1).padStart(2, '0');
  const totalNum = String(BIKES.length).padStart(2, '0');
  const watermarkChar = currentBike.name.charAt(0).toUpperCase();

  const accentAnchorX = m.vw / 2;
  const accentAnchorY = m.pill.y + m.pill.h * 0.48;
  const accentRadiusX = m.desktop ? 190 * u : 115 * u;
  const accentRadiusY = m.desktop ? 210 * u : 130 * u;

  return (
    <main
      ref={stageRef}
      className="pliko-stage"
      onPointerDown={handleStagePointerDown}
    >
      {/* Top Navigation */}
      <header
        ref={navRef}
        className="pliko-nav-hidden fixed inset-x-0 top-0 pointer-events-none"
        style={{ zIndex: 6 }}
      >
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            if (isOpen) closeConfigurator();
            setDrawer(null);
          }}
          className={`fixed pointer-events-auto no-underline transition-colors duration-500 ${
            navInverted ? 'pliko-nav-inv' : 'text-[#0E1426]'
          }`}
          style={{
            left: m.desktop ? m.X(70) : m.X(24),
            top: m.desktop ? m.Y(50) - 14 * u : m.Y(26),
            fontSize: m.desktop ? 22 * u : 21 * u,
            fontWeight: 600,
            letterSpacing: '-0.01em',
            lineHeight: 1.1,
          }}
        >
          Pliko
        </a>

        <nav
          aria-label="Primary"
          className={`fixed flex items-center pointer-events-auto transition-colors duration-500 ${
            !m.desktop && navInverted ? 'pliko-nav-inv' : 'text-[#0E1426]'
          }`}
          style={{
            right: m.desktop ? m.vw - m.X(1369) : m.vw - m.X(366),
            top: m.desktop ? m.Y(48) - 10 * u : m.Y(29),
            fontSize: m.desktop ? Math.max(11, 14 * u) : Math.max(13, 14 * u),
            fontWeight: 400,
            letterSpacing: '-0.005em',
            gap: m.desktop ? 36 * u : 18 * u,
          }}
        >
          <button
            type="button"
            className="pliko-nav-link"
            onClick={() => {
              setDrawer(null);
              if (isOpen) closeConfigurator();
            }}
          >
            Bikes
          </button>

          {m.desktop && (
            <>
              <button
                type="button"
                className="pliko-nav-link"
                onClick={() => {
                  setDrawer(null);
                  if (!isOpen) openConfigurator();
                }}
              >
                Parts
              </button>
              <button
                type="button"
                className="pliko-nav-link"
                onClick={() => setDrawer('journal')}
              >
                Journal
              </button>
            </>
          )}

          <button
            ref={bagBtnRef}
            type="button"
            className="pliko-nav-link tabular-nums"
            style={{
              marginLeft: m.desktop ? 24 * u : 0,
            }}
            onClick={() => setDrawer('bag')}
          >
            Bag ({bagItems.length})
          </button>
        </nav>
      </header>

      {/* Random Floating Geometric Accent Shapes Behind Center Bike */}
      <div
        ref={accentsLayerRef}
        aria-hidden="true"
        className="pliko-anim-hidden fixed inset-0 pointer-events-none"
        style={{ zIndex: 2 }}
      >
        {backdrop.accents.map((shape) => {
          const w = shape.size * u * (m.desktop ? 1 : 0.62);
          const h = w * shape.aspect;
          const cx = accentAnchorX + shape.nx * accentRadiusX;
          const cy = accentAnchorY + shape.ny * accentRadiusY;
          return (
            <div
              key={shape.id}
              className="fixed"
              style={{
                left: cx - w / 2,
                top: cy - h / 2,
                width: w,
                height: h,
                opacity: shape.opacity,
                transform: `rotate(${shape.rotation}deg)`,
                transition: 'opacity 0.45s ease',
              }}
            >
              <AccentShapeSvg shape={shape} />
            </div>
          );
        })}
      </div>

      {/* Product Selection Halo Ring Pulse */}
      <div
        ref={selectRingRef}
        aria-hidden="true"
        className="fixed rounded-full pointer-events-none"
        style={{
          zIndex: 3,
          opacity: 0,
          border: '2px solid var(--on)',
        }}
      />

      {/* Main Random Backdrop Shape (morphs into configurator panel) */}
      <div
        ref={panelRef}
        role="button"
        tabIndex={isOpen ? -1 : 0}
        aria-label={`Configure ${currentBike.label}`}
        aria-expanded={isOpen}
        className="pliko-panel pliko-anim-hidden fixed"
        style={{
          zIndex: 2,
          cursor: isOpen ? 'default' : 'pointer',
        }}
        onClick={() => {
          if (stateRef.current.suppressPillClick) return;
          if (!isOpen) openConfigurator();
        }}
        onKeyDown={(e) => {
          if (isOpen) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openConfigurator();
          }
        }}
      />

      {/* Backdrop Text Layer (closed state) */}
      <div
        ref={pillTextRef}
        className="pliko-anim-hidden fixed pointer-events-none"
        style={{ zIndex: 3 }}
        aria-hidden={isOpen}
      >
        <div
          className="pliko-on-panel absolute inset-x-0 text-center"
          style={{
            top: m.desktop ? 45 * u : 28 * u,
            fontSize: m.desktop ? 18 * u : 15 * u,
            fontWeight: 400,
          }}
        >
          {currentBike.label}
        </div>

        <div
          className="pliko-watermark absolute font-bold"
          style={{
            left: m.desktop ? 79 * u : 56 * u,
            top: m.desktop ? 95 * u : 58 * u,
            fontSize: m.desktop ? 120 * u : 70 * u,
            lineHeight: 0.8,
            letterSpacing: '-0.04em',
          }}
        >
          {watermarkChar}
        </div>

        <div
          className="pliko-price-label absolute"
          style={{
            left: m.desktop ? 48 * u : 20 * u,
            bottom: m.desktop ? 102 * u : 66 * u,
            fontSize: m.desktop ? Math.max(11, 13 * u) : 11 * u,
            fontWeight: 400,
          }}
        >
          Price
        </div>

        <div
          className="pliko-on-panel absolute tabular-nums"
          style={{
            left: m.desktop ? 47 * u : 20 * u,
            bottom: m.desktop ? 72 * u : 42 * u,
            fontSize: m.desktop ? 22 * u : 17 * u,
            fontWeight: 400,
            letterSpacing: '0.005em',
          }}
        >
          {currentBike.price}
        </div>
      </div>

      {/* Backdrop "+" button (closed state) */}
      <button
        ref={pillPlusRef}
        type="button"
        aria-label={`Add ${currentBike.label} to bag`}
        className="pliko-plus-btn pliko-anim-hidden fixed"
        style={{ zIndex: 5 }}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={handleAddToBag}
      >
        <PlusIcon />
      </button>

      {/* Open Watermark Letter (behind the bike, z: 3) */}
      {isOpen && (
        <div
          ref={openFRef}
          aria-hidden="true"
          className="pliko-watermark-open pliko-anim-hidden fixed font-bold pointer-events-none"
          style={{
            zIndex: 3,
            left: m.desktop ? m.X(70) : m.X(18),
            top: m.desktop ? m.Y(212) : m.Y(130),
            fontSize: m.desktop ? 326 * u : 200 * u,
            lineHeight: 0.8,
            letterSpacing: '-0.04em',
          }}
        >
          {watermarkChar}
        </div>
      )}

      {/* Five Distinct Interactive Bikes Row */}
      {BIKES.map((bike, i) => {
        const bikeConfig = configs[i] ?? DEFAULT_CONFIGS[i];
        const isCurrent = i === displayIdx;
        return (
          <div
            key={bike.index}
            ref={(el) => {
              bikeRefs.current[i] = el;
            }}
            role="button"
            tabIndex={isOpen ? -1 : 0}
            aria-label={
              isCurrent
                ? `Configure ${bike.label}`
                : `Scroll to and select ${bike.label}`
            }
            data-clickable={!isOpen ? 'true' : 'false'}
            className="pliko-bike-btn pliko-anim-hidden fixed cursor-pointer"
            style={{
              willChange: 'left, top, width, height, transform, opacity',
            }}
            onClick={() => handleBikeClick(i)}
            onKeyDown={(e) => {
              if (isOpen) return;
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleBikeClick(i);
              }
            }}
          >
            <div
              ref={(el) => {
                bikeInnerRefs.current[i] = el;
              }}
              className="pliko-bike-inner"
            >
              <BikeIllustration bike={bike} config={bikeConfig} />
            </div>
          </div>
        );
      })}

      {/* Giant Two-Word Title (Lower Left) */}
      <h1
        ref={titleRef}
        aria-live="polite"
        className="pliko-anim-hidden fixed m-0 pointer-events-none whitespace-nowrap"
        style={{
          zIndex: 1,
          left: m.desktop ? m.X(70) - 2 * u : m.X(22),
          top: m.desktop ? m.Y(745) - 0.2 * 137 * u : m.Y(560) - 0.2 * 76 * u,
          fontSize: m.desktop ? 137 * u : 76 * u,
          fontWeight: 700,
          letterSpacing: '-0.012em',
          lineHeight: 1,
        }}
      >
        <span>{currentBike.name} </span>
        <span
          className="inline-block overflow-hidden align-bottom"
          style={{
            padding: '0em 0.2em 0em 0.2px',
            margin: '-0.08em -0.1em -0.18em 0',
          }}
        >
          <span
            ref={titleWordRef}
            className="font-serif-italic inline-block font-normal"
            style={{
              fontSize: '1.13em',
              letterSpacing: '-0.02em',
            }}
          >
            {titleWord}
          </span>
        </span>
      </h1>

      {/* Counter, Shape Shuffle & Arrows Controls (Lower Right) */}
      <div
        ref={controlsRef}
        className="pliko-nav-hidden fixed flex items-center"
        style={{
          zIndex: 6,
          ...(m.desktop
            ? {
                right: m.vw - m.X(1369),
                top: m.Y(817) - 17 * u,
              }
            : {
                left: m.X(22),
                width: m.X(368) - m.X(22),
                top: m.Y(760),
                justifyContent: 'space-between',
              }),
        }}
      >
        <div
          className="tabular-nums"
          style={{
            fontSize: m.desktop ? Math.max(11, 14 * u) : 14 * u,
            marginRight: m.desktop ? 20 * u : 0,
          }}
        >
          <span>{counterNum}</span>{' '}
          <span style={{ opacity: 0.55 }}>/ {totalNum}</span>
        </div>

        <div
          className="flex items-center"
          style={{ gap: m.desktop ? 14 * u : 10 * u }}
        >
          <button
            type="button"
            aria-label="Randomize shapes behind bike"
            title="Randomize shapes"
            className="pliko-arrow-btn"
            style={{
              width: m.desktop ? 34 * u : 44 * u,
              height: m.desktop ? 34 * u : 44 * u,
            }}
            onClick={() => {
              stateRef.current.lastInputTime = performance.now();
              randomizeShapes();
            }}
          >
            <Shuffle className="w-[40%] h-[40%]" strokeWidth={1.6} />
          </button>

          <button
            type="button"
            aria-label="Previous bike"
            className="pliko-arrow-btn"
            style={{
              width: m.desktop ? 34 * u : 44 * u,
              height: m.desktop ? 34 * u : 44 * u,
            }}
            onClick={() => {
              stateRef.current.lastInputTime = performance.now();
              triggerScrollSteps(-1, true);
            }}
          >
            <ArrowLeftIcon />
          </button>

          <button
            type="button"
            aria-label="Next bike"
            className="pliko-arrow-btn"
            style={{
              width: m.desktop ? 34 * u : 44 * u,
              height: m.desktop ? 34 * u : 44 * u,
            }}
            onClick={() => {
              stateRef.current.lastInputTime = performance.now();
              triggerScrollSteps(1, true);
            }}
          >
            <ArrowRightIcon />
          </button>
        </div>
      </div>

      {/* Open Configurator Layer */}
      {isOpen && (
        <section aria-label={`Configure ${currentBike.label}`}>
          <div
            ref={openNameRef}
            className="pliko-on-panel pliko-anim-hidden fixed pointer-events-none"
            style={{
              zIndex: 5,
              left: m.desktop ? m.X(70) : m.X(22),
              top: m.desktop ? m.Y(122) : m.Y(84),
              fontSize: m.desktop ? 50 * u : 30 * u,
              fontWeight: 300,
              letterSpacing: '-0.015em',
              lineHeight: 1.05,
            }}
          >
            {currentBike.label}
          </div>

          {m.desktop ? (
            <>
              <div
                ref={openPriceLabelRef}
                className="pliko-price-label pliko-anim-hidden fixed pointer-events-none"
                style={{
                  zIndex: 5,
                  left: m.X(72),
                  top: m.Y(789),
                  fontSize: 20 * u,
                  fontWeight: 400,
                }}
              >
                Price
              </div>

              <div
                ref={openPriceRef}
                className="pliko-on-panel pliko-anim-hidden fixed tabular-nums pointer-events-none"
                style={{
                  zIndex: 5,
                  left: m.X(70),
                  top: m.Y(818),
                  fontSize: 38 * u,
                  fontWeight: 400,
                  letterSpacing: '0.005em',
                }}
              >
                {currentBike.price}
              </div>

              <button
                ref={openPlusRef}
                type="button"
                aria-label={`Add ${currentBike.label} to bag`}
                className="pliko-plus-btn pliko-anim-hidden fixed"
                style={{
                  zIndex: 5,
                  left: m.X(275) - 33 * u,
                  top: m.Y(803) - 33 * u,
                  width: 66 * u,
                  height: 66 * u,
                }}
                onClick={handleAddToBag}
              >
                <PlusIcon />
              </button>
            </>
          ) : (
            <>
              <div
                ref={openPriceLabelRef}
                className="pliko-price-label pliko-anim-hidden fixed text-right pointer-events-none"
                style={{
                  zIndex: 5,
                  right: m.vw - (m.X(368) - 58 * u),
                  top: m.Y(78),
                  fontSize: 11 * u,
                  fontWeight: 400,
                }}
              >
                Price
              </div>

              <div
                ref={openPriceRef}
                className="pliko-on-panel pliko-anim-hidden fixed text-right tabular-nums pointer-events-none"
                style={{
                  zIndex: 5,
                  right: m.vw - (m.X(368) - 58 * u),
                  top: m.Y(96),
                  fontSize: 22 * u,
                  fontWeight: 400,
                  letterSpacing: '0.005em',
                }}
              >
                {currentBike.price}
              </div>

              <button
                ref={openPlusRef}
                type="button"
                aria-label={`Add ${currentBike.label} to bag`}
                className="pliko-plus-btn pliko-anim-hidden fixed"
                style={{
                  zIndex: 5,
                  left: m.X(368) - 44 * u,
                  top: m.Y(82),
                  width: 44 * u,
                  height: 44 * u,
                }}
                onClick={handleAddToBag}
              >
                <PlusIcon />
              </button>
            </>
          )}

          <button
            ref={backBtnRef}
            type="button"
            aria-label="Back to bike lineup"
            className="pliko-back-btn pliko-anim-hidden fixed"
            style={{
              zIndex: 5,
              left: m.desktop ? m.X(790) : m.X(22),
              top: m.desktop ? m.Y(135) : m.Y(412),
              width: m.desktop ? 100 * u : 86 * u,
              height: m.desktop ? 42 * u : 36 * u,
              fontSize: m.desktop ? Math.max(11, 14 * u) : 13 * u,
              gap: m.desktop ? 8 * u : 6 * u,
            }}
            onClick={closeConfigurator}
          >
            <span
              style={{
                width: m.desktop ? 16 * u : 14 * u,
                height: m.desktop ? 16 * u : 14 * u,
                display: 'inline-flex',
              }}
            >
              <ArrowLeftIcon className="w-full h-full" />
            </span>
            <span>Back</span>
          </button>

          <h2
            ref={openHeadingRef}
            className="pliko-anim-hidden fixed m-0 pointer-events-none"
            style={{
              zIndex: 5,
              left: m.desktop ? m.X(786) : m.X(22),
              top: m.desktop ? m.Y(196) : m.Y(462),
              fontSize: m.desktop ? 76 * u : 40 * u,
              fontWeight: 700,
              letterSpacing: '-0.012em',
              lineHeight: 0.98,
            }}
          >
            <span className="block">Configure</span>
            <span
              className="font-serif-italic block font-normal"
              style={{
                fontSize: '1.2em',
                letterSpacing: '-0.025em',
              }}
            >
              the bike
            </span>
          </h2>

          {/* Four Option Tabs */}
          <div
            ref={tabsRowRef}
            role="tablist"
            aria-label="Configuration categories"
            className="pliko-anim-hidden fixed flex"
            style={{
              zIndex: 5,
              left: m.desktop ? m.X(790) : m.X(22),
              top: m.desktop ? m.Y(402) : m.Y(582),
              gap: m.desktop ? 20 * u : 10 * u,
            }}
          >
            {CONFIG_TABS.map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-label={tab.label}
                  className="pliko-tab-btn"
                  style={{
                    width: m.desktop ? 98 * u : 79 * u,
                    height: m.desktop ? 85 * u : 62 * u,
                    borderRadius: m.desktop ? 14 * u : 12 * u,
                  }}
                  onClick={() => handleSelectTab(tab.id)}
                >
                  <TabIcon id={tab.id} size={m.desktop ? 36 * u : 26 * u} />
                </button>
              );
            })}
          </div>

          <div
            ref={optionLabelRef}
            className="pliko-anim-hidden fixed pointer-events-none"
            style={{
              zIndex: 5,
              left: m.desktop ? m.X(790) : m.X(22),
              top: m.desktop ? m.Y(532) : m.Y(660),
              fontSize: m.desktop ? 20 * u : 16 * u,
              fontWeight: 700,
              letterSpacing: '-0.01em',
            }}
          >
            {activeTabObj.label}
          </div>

          <div
            ref={tilesRowRef}
            role="radiogroup"
            aria-label={`${activeTabObj.label} options`}
            className="pliko-anim-hidden fixed flex"
            style={{
              zIndex: 5,
              left: m.desktop ? m.X(789) : m.X(22),
              top: m.desktop ? m.Y(577) : m.Y(690),
              gap: m.desktop ? 17 * u : 10 * u,
            }}
          >
            {activeTabObj.options.map((opt) => {
              const selected = currentConfig[activeTabObj.id] === opt.id;
              const tileW = m.desktop ? 133 * u : 79 * u;
              const tileH = m.desktop ? 147 * u : 104 * u;
              const wheelSize = m.desktop ? 92 * u : 54 * u;
              const swatchSize = m.desktop ? 64 * u : 42 * u;

              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  className="pliko-tile-btn"
                  style={{
                    width: tileW,
                    height: tileH,
                    borderRadius: m.desktop ? 14 * u : 12 * u,
                    paddingTop: m.desktop ? 16 * u : 12 * u,
                    paddingBottom: m.desktop ? 14 * u : 10 * u,
                  }}
                  onClick={() => handleSelectOption(opt.id)}
                >
                  {activeTabObj.id === 'wheels' ? (
                    <div
                      className="flex items-center justify-center flex-1"
                      style={{ width: wheelSize, height: wheelSize }}
                    >
                      <WheelPreview wheelId={opt.id} size={wheelSize} />
                    </div>
                  ) : (
                    <div className="flex items-center justify-center flex-1">
                      <span
                        className="rounded-full block"
                        style={{
                          width: swatchSize,
                          height: swatchSize,
                          backgroundColor: opt.swatch,
                          border:
                            opt.swatch === '#FFFFFF' || opt.swatch === '#EFE7D8'
                              ? '1px solid #DFE3EC'
                              : '1px solid transparent',
                        }}
                      />
                    </div>
                  )}

                  <span
                    className="whitespace-nowrap"
                    style={{
                      fontSize: m.desktop ? Math.max(11, 14 * u) : 12 * u,
                      fontWeight: 400,
                    }}
                  >
                    {opt.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Bag Drawer & Journal Overlay */}
      <BagDrawer
        open={drawer === 'bag'}
        items={bagItems}
        onClose={() => setDrawer(null)}
        onRemove={(id) =>
          setBagItems((prev) => prev.filter((item) => item.id !== id))
        }
        onSelectBike={(idx) => {
          if (isOpen) closeConfigurator();
          scrollToBike(idx);
        }}
      />

      <JournalModal
        open={drawer === 'journal'}
        onClose={() => setDrawer(null)}
        onSelectBike={(idx) => {
          if (isOpen) closeConfigurator();
          scrollToBike(idx);
        }}
      />
    </main>
  );
}
