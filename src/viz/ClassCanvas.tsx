import React, { useEffect, useRef } from 'react';
import { resolveClassMethods, resolveClassProperties } from '../engine/core/objectFactory';
import type {
  ClassNode,
  ExecutionTrace,
  InheritanceEdge,
  ObjectInstance,
} from '../engine/types';
import { useSimulationStore } from '../store/simulationStore';
import { easeOutCubic, lerp } from './tween';

interface NodeLayout {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

function computeDynamicLayouts(
  classes: ClassNode[],
  width: number,
  height: number
): Map<string, NodeLayout> {
  const layouts = new Map<string, NodeLayout>();
  if (classes.length === 0) return layouts;

  const byLevel = new Map<number, ClassNode[]>();
  let maxLevel = 0;
  for (const cls of classes) {
    maxLevel = Math.max(maxLevel, cls.level);
    const list = byLevel.get(cls.level) ?? [];
    list.push(cls);
    byLevel.set(cls.level, list);
  }

  const paddingX = 24;
  const paddingTop = 36;
  const paddingBottom = 84;
  const usableW = Math.max(320, width - paddingX * 2);
  const usableH = Math.max(240, height - paddingTop - paddingBottom);

  const levelCount = maxLevel + 1;
  const rowHeight = usableH / levelCount;

  for (let lvl = 0; lvl <= maxLevel; lvl++) {
    const row = byLevel.get(lvl) ?? [];
    const cols = row.length;
    const maxCardW = Math.min(
      252,
      Math.max(168, (usableW - (cols - 1) * 18) / cols)
    );
    const cardH = Math.min(152, Math.max(114, rowHeight - 28));
    const totalRowW = cols * maxCardW + (cols - 1) * 20;
    const startX = (width - totalRowW) / 2;
    const centerY = paddingTop + lvl * rowHeight + (rowHeight - cardH) / 2;

    row.forEach((cls, idx) => {
      layouts.set(cls.id, {
        id: cls.id,
        x: startX + idx * (maxCardW + 20),
        y: centerY,
        w: maxCardW,
        h: cardH,
      });
    });
  }

  return layouts;
}

function cubicBezierPoint(
  t: number,
  x0: number,
  y0: number,
  cx1: number,
  cy1: number,
  cx2: number,
  cy2: number,
  x1: number,
  y1: number
): { x: number; y: number } {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  return {
    x:
      mt2 * mt * x0 +
      3 * mt2 * t * cx1 +
      3 * mt * t2 * cx2 +
      t2 * t * x1,
    y:
      mt2 * mt * y0 +
      3 * mt2 * t * cy1 +
      3 * mt * t2 * cy2 +
      t2 * t * y1,
  };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawArrowHead(
  ctx: CanvasRenderingContext2D,
  toX: number,
  toY: number,
  angle: number,
  size: number,
  color: string,
  fillBg: string
) {
  ctx.save();
  ctx.translate(toX, toY);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-size, -size * 0.6);
  ctx.lineTo(-size, size * 0.6);
  ctx.closePath();
  ctx.fillStyle = fillBg;
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.restore();
}

interface Palette {
  bg: string;
  gridDot: string;
  cardBg: string;
  cardBorder: string;
  parentGrad: [string, string];
  childGrad: [string, string];
  activeGrad: [string, string];
  sourceGrad: [string, string];
  textPrimary: string;
  textSecondary: string;
  edgeDefault: string;
  edgeActive: string;
  inheritedBadgeBg: string;
  inheritedBadgeText: string;
  overriddenBadgeBg: string;
  overriddenBadgeText: string;
  localBadgeBg: string;
  localBadgeText: string;
  objectCardBg: string;
  objectCardBorder: string;
  pillBg: string;
}

const LIGHT_PALETTE: Palette = {
  bg: '#f8faff',
  gridDot: '#dbe3f4',
  cardBg: '#ffffff',
  cardBorder: '#cbd5e1',
  parentGrad: ['#4f46e5', '#2563eb'],
  childGrad: ['#0d9488', '#0284c7'],
  activeGrad: ['#f59e0b', '#ea580c'],
  sourceGrad: ['#10b981', '#059669'],
  textPrimary: '#0f172a',
  textSecondary: '#475569',
  edgeDefault: '#94a3b8',
  edgeActive: '#4f46e5',
  inheritedBadgeBg: '#e0e7ff',
  inheritedBadgeText: '#3730a3',
  overriddenBadgeBg: '#ffedd5',
  overriddenBadgeText: '#c2410c',
  localBadgeBg: '#d1fae5',
  localBadgeText: '#065f46',
  objectCardBg: '#eef2ff',
  objectCardBorder: '#6366f1',
  pillBg: '#1e1b4b',
};

const DARK_PALETTE: Palette = {
  bg: '#090e1a',
  gridDot: '#1e293b',
  cardBg: '#111827',
  cardBorder: '#334155',
  parentGrad: ['#6366f1', '#3b82f6'],
  childGrad: ['#14b8a6', '#0ea5e9'],
  activeGrad: ['#f59e0b', '#f97316'],
  sourceGrad: ['#10b981', '#059669'],
  textPrimary: '#f8fafc',
  textSecondary: '#cbd5e1',
  edgeDefault: '#475569',
  edgeActive: '#818cf8',
  inheritedBadgeBg: '#312e81',
  inheritedBadgeText: '#c7d2fe',
  overriddenBadgeBg: '#7c2d12',
  overriddenBadgeText: '#fed7aa',
  localBadgeBg: '#064e3b',
  localBadgeText: '#a7f3d0',
  objectCardBg: '#1e1b4b',
  objectCardBorder: '#818cf8',
  pillBg: '#4f46e5',
};

export const ClassCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const layoutsRef = useRef<Map<string, NodeLayout>>(new Map());
  const animatedPosRef = useRef<Map<string, { x: number; y: number }>>(
    new Map()
  );
  const hoveredClassIdRef = useRef<string | null>(null);
  const stepTransitionStartRef = useRef<number>(performance.now());
  const prevStepKeyRef = useRef<string>('');

  const {
    classes,
    edges,
    traces,
    currentStepIndex,
    selectedClassId,
    instantiatedObjects,
    activeObjectId,
    showInheritanceChain,
    showMro,
    theme,
    selectClass,
  } = useSimulationStore();

  const currentTrace: ExecutionTrace | undefined = traces[currentStepIndex];
  const activeObject: ObjectInstance | undefined =
    instantiatedObjects.find((o) => o.id === activeObjectId) ??
    instantiatedObjects[0];

  const stepKey = `${currentStepIndex}-${currentTrace?.id ?? 'none'}-${classes
    .map((c) => c.id)
    .join(',')}`;
  if (prevStepKeyRef.current !== stepKey) {
    prevStepKeyRef.current = stepKey;
    stepTransitionStartRef.current = performance.now();
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    let animId = 0;

    const renderFrame = (now: number) => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(360, Math.floor(rect.width));
      const height = Math.max(430, Math.floor(rect.height));
      const dpr = window.devicePixelRatio || 1;

      if (
        canvas.width !== Math.floor(width * dpr) ||
        canvas.height !== Math.floor(height * dpr)
      ) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.save();
      ctx.scale(dpr, dpr);

      const palette = theme === 'dark' ? DARK_PALETTE : LIGHT_PALETTE;
      const elapsed = (now - stepTransitionStartRef.current) / 1000;
      const pulsePhase = (now / 1350) % 1;
      const stepPop = easeOutCubic(Math.min(1, elapsed / 0.28));

      // Background + crisp dot matrix + subtle ambient radial spotlight
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, width, height);

      const spot = ctx.createRadialGradient(
        width * 0.5,
        height * 0.35,
        20,
        width * 0.5,
        height * 0.45,
        width * 0.65
      );
      spot.addColorStop(
        0,
        theme === 'dark'
          ? 'rgba(99, 102, 241, 0.14)'
          : 'rgba(99, 102, 241, 0.08)'
      );
      spot.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = spot;
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = palette.gridDot;
      for (let gx = 16; gx < width; gx += 22) {
        for (let gy = 16; gy < height; gy += 22) {
          ctx.fillRect(gx, gy, 1.6, 1.6);
        }
      }

      const targetLayouts = computeDynamicLayouts(classes, width, height);
      const interpolatedLayouts = new Map<string, NodeLayout>();

      for (const [id, target] of targetLayouts.entries()) {
        const prev = animatedPosRef.current.get(id);
        if (!prev) {
          animatedPosRef.current.set(id, { x: target.x, y: target.y });
          interpolatedLayouts.set(id, target);
        } else {
          const nx = lerp(prev.x, target.x, 0.22);
          const ny = lerp(prev.y, target.y, 0.22);
          animatedPosRef.current.set(id, { x: nx, y: ny });
          interpolatedLayouts.set(id, { ...target, x: nx, y: ny });
        }
      }
      layoutsRef.current = interpolatedLayouts;

      // 1. Inheritance Edges + Animated Comet Pulses
      if (showInheritanceChain) {
        edges.forEach((edge: InheritanceEdge) => {
          const parentBox = interpolatedLayouts.get(edge.parentId);
          const childBox = interpolatedLayouts.get(edge.childId);
          if (!parentBox || !childBox) return;

          const startX = childBox.x + childBox.w / 2;
          const startY = childBox.y;
          const endX = parentBox.x + parentBox.w / 2;
          const endY = parentBox.y + parentBox.h + 7;
          const midY = (startY + endY) / 2;

          const isEdgeActive =
            currentTrace?.activeEdge &&
            currentTrace.activeEdge.parentId === edge.parentId &&
            currentTrace.activeEdge.childId === edge.childId;

          const isInMroChain =
            currentTrace?.mroSequence &&
            currentTrace.mroSequence.includes(edge.parentId) &&
            currentTrace.mroSequence.includes(edge.childId);

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(startX, startY);
          ctx.bezierCurveTo(startX, midY, endX, midY, endX, endY);

          if (isEdgeActive) {
            ctx.shadowColor = 'rgba(99, 102, 241, 0.55)';
            ctx.shadowBlur = 10;
            ctx.strokeStyle = palette.edgeActive;
            ctx.lineWidth = 3.5;
            ctx.setLineDash([8, 5]);
            ctx.lineDashOffset = -(now / 35);
          } else if (isInMroChain) {
            ctx.strokeStyle = palette.edgeActive;
            ctx.lineWidth = 2.2;
            ctx.globalAlpha = 0.65;
            ctx.setLineDash([6, 4]);
            ctx.lineDashOffset = -(now / 65);
          } else {
            ctx.strokeStyle = palette.edgeDefault;
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 5]);
          }
          ctx.stroke();
          ctx.restore();

          drawArrowHead(
            ctx,
            endX,
            endY - 3,
            -Math.PI / 2,
            10,
            isEdgeActive ? palette.edgeActive : palette.edgeDefault,
            palette.bg
          );

          // Multi-dot glowing comet trail + floating flow pill on active edge
          if (isEdgeActive) {
            const isUpwardLookup =
              currentTrace?.phase === 'lookup' ||
              currentTrace?.phase === 'super_delegate';

            for (let trail = 0; trail < 4; trail++) {
              const offsetT = (pulsePhase - trail * 0.045 + 1) % 1;
              const t = isUpwardLookup ? offsetT : 1 - offsetT;
              const pt = cubicBezierPoint(
                t,
                startX,
                startY,
                startX,
                midY,
                endX,
                midY,
                endX,
                endY
              );

              ctx.save();
              ctx.beginPath();
              ctx.arc(pt.x, pt.y, 6.2 - trail * 1.1, 0, Math.PI * 2);
              ctx.fillStyle =
                trail === 0
                  ? '#f59e0b'
                  : `rgba(249, 115, 22, ${0.7 - trail * 0.18})`;
              ctx.fill();
              ctx.restore();
            }

            // Floating edge badge at curve midpoint
            const midPt = cubicBezierPoint(
              0.5,
              startX,
              startY,
              startX,
              midY,
              endX,
              midY,
              endX,
              endY
            );
            const flowLabel = isUpwardLookup
              ? `lookup ${currentTrace?.methodName}()`
              : `inherits ${currentTrace?.methodName}()`;
            ctx.save();
            ctx.font = '700 10px Inter, system-ui, sans-serif';
            const lw = ctx.measureText(flowLabel).width + 14;
            drawRoundedRect(ctx, midPt.x - lw / 2, midPt.y - 10, lw, 20, 10);
            ctx.fillStyle = palette.pillBg;
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.fillText(flowLabel, midPt.x - lw / 2 + 7, midPt.y + 3.5);
            ctx.restore();
          }
        });
      }

      // 2. Class Cards with Vibrant Gradients, Hover Lift, and Active Ripple
      classes.forEach((cls) => {
        const rawBox = interpolatedLayouts.get(cls.id);
        if (!rawBox) return;

        const isCurrent = currentTrace?.currentClassId === cls.id;
        const isSource =
          currentTrace?.sourceClassId === cls.id &&
          currentTrace?.phase !== 'relationship';
        const isSelected = selectedClassId === cls.id;
        const isHovered = hoveredClassIdRef.current === cls.id;

        // Subtle lift/pop on active or hovered card
        const liftY = isCurrent
          ? -3 * stepPop
          : isHovered
          ? -2
          : 0;
        const box = { ...rawBox, y: rawBox.y + liftY };

        const mroOrderIdx =
          showMro && currentTrace?.mroSequence
            ? currentTrace.mroSequence.indexOf(cls.id)
            : -1;

        // Animated pulse halo for active or executing source class
        if (isCurrent || isSource) {
          const haloPulse = (Math.sin(now / 220) + 1) / 2;
          ctx.save();
          drawRoundedRect(
            ctx,
            box.x - 5 - haloPulse * 2,
            box.y - 5 - haloPulse * 2,
            box.w + 10 + haloPulse * 4,
            box.h + 10 + haloPulse * 4,
            15
          );
          ctx.strokeStyle =
            isSource && currentTrace?.phase === 'execute'
              ? 'rgba(16, 185, 129, 0.75)'
              : 'rgba(245, 158, 11, 0.78)';
          ctx.lineWidth = 2.6;
          ctx.stroke();
          ctx.restore();
        }

        // Card drop shadow & body
        ctx.save();
        ctx.shadowColor = isCurrent
          ? 'rgba(245, 158, 11, 0.25)'
          : theme === 'dark'
          ? 'rgba(0, 0, 0, 0.55)'
          : 'rgba(79, 70, 229, 0.12)';
        ctx.shadowBlur = isCurrent || isHovered ? 18 : 12;
        ctx.shadowOffsetY = isCurrent || isHovered ? 7 : 4;
        drawRoundedRect(ctx, box.x, box.y, box.w, box.h, 12);
        ctx.fillStyle = palette.cardBg;
        ctx.fill();
        ctx.restore();

        drawRoundedRect(ctx, box.x, box.y, box.w, box.h, 12);
        ctx.strokeStyle = isSelected
          ? '#6366f1'
          : isHovered
          ? '#0ea5e9'
          : palette.cardBorder;
        ctx.lineWidth = isSelected || isHovered ? 2.2 : 1.3;
        ctx.stroke();

        // Gradient Header
        const headerH = 34;
        const gradColors = isCurrent
          ? palette.activeGrad
          : isSource && currentTrace?.phase === 'execute'
          ? palette.sourceGrad
          : cls.parentIds.length === 0
          ? palette.parentGrad
          : palette.childGrad;

        ctx.save();
        drawRoundedRect(ctx, box.x, box.y, box.w, headerH, 11);
        ctx.clip();
        const headerGrad = ctx.createLinearGradient(
          box.x,
          box.y,
          box.x + box.w,
          box.y + headerH
        );
        headerGrad.addColorStop(0, gradColors[0]);
        headerGrad.addColorStop(1, gradColors[1]);
        ctx.fillStyle = headerGrad;
        ctx.fillRect(box.x, box.y, box.w, headerH);
        ctx.restore();

        // Class Name + Parent Tag
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 14px Inter, system-ui, sans-serif';
        ctx.fillText(cls.name, box.x + 11, box.y + 21);

        const parentTag =
          cls.parentIds.length > 0 ? `(${cls.parentIds.join(', ')})` : 'BASE';
        ctx.font = '600 10.5px JetBrains Mono, monospace';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        const tagW = ctx.measureText(parentTag).width;
        ctx.fillText(parentTag, box.x + box.w - tagW - 10, box.y + 21);

        // MRO Rank Badge
        if (showMro && mroOrderIdx >= 0) {
          const badgeR = 11.5;
          const bx = box.x + box.w - 5;
          const by = box.y - 4;
          ctx.save();
          ctx.beginPath();
          ctx.arc(bx, by, badgeR, 0, Math.PI * 2);
          ctx.fillStyle =
            currentTrace?.mroIndex === mroOrderIdx ? '#ea580c' : '#4f46e5';
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.8;
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = '800 10.5px Inter, sans-serif';
          const numStr = String(mroOrderIdx + 1);
          const nw = ctx.measureText(numStr).width;
          ctx.fillText(numStr, bx - nw / 2, by + 3.5);
          ctx.restore();
        }

        // Properties Strip
        let cursorY = box.y + headerH + 16;
        ctx.font = '600 10.5px JetBrains Mono, monospace';
        ctx.fillStyle = palette.textSecondary;
        const propsLabel = cls.properties
          .map((p) => `${p.name}=${String(p.value)}`)
          .join(', ');
        const clippedProps =
          propsLabel.length > 28 ? `${propsLabel.slice(0, 26)}…` : propsLabel;
        ctx.fillText(clippedProps || 'no local attributes', box.x + 10, cursorY);

        cursorY += 9;
        ctx.strokeStyle = palette.cardBorder;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(box.x + 8, cursorY);
        ctx.lineTo(box.x + box.w - 8, cursorY);
        ctx.stroke();

        // Resolved Methods with Vivid Status Pills
        cursorY += 15;
        const resolvedMethods = resolveClassMethods(classes, cls.id);
        const maxVisibleMethods = Math.max(
          2,
          Math.floor((box.y + box.h - cursorY - 6) / 18)
        );

        resolvedMethods.slice(0, maxVisibleMethods).forEach((m) => {
          const isExecutingThis =
            currentTrace?.methodName === m.name &&
            currentTrace?.sourceClassId === m.definedIn &&
            (currentTrace?.phase === 'execute' ||
              currentTrace?.phase === 'lookup' ||
              currentTrace?.phase === 'super_delegate') &&
            (isCurrent || isSource);

          if (isExecutingThis) {
            drawRoundedRect(ctx, box.x + 6, cursorY - 11, box.w - 12, 16, 5);
            ctx.fillStyle = 'rgba(245, 158, 11, 0.22)';
            ctx.fill();
          }

          ctx.font = '700 11px JetBrains Mono, monospace';
          ctx.fillStyle = palette.textPrimary;
          ctx.fillText(`${m.name}()`, box.x + 10, cursorY);

          const badgeText = m.inherited
            ? `← ${m.definedIn}`
            : m.overridden
            ? 'OVERRIDE'
            : 'LOCAL';
          ctx.font = '800 9px Inter, sans-serif';
          const bw = ctx.measureText(badgeText).width + 9;
          const bx = box.x + box.w - bw - 8;
          drawRoundedRect(ctx, bx, cursorY - 9.5, bw, 13.5, 4);
          ctx.fillStyle = m.inherited
            ? palette.inheritedBadgeBg
            : m.overridden
            ? palette.overriddenBadgeBg
            : palette.localBadgeBg;
          ctx.fill();
          ctx.fillStyle = m.inherited
            ? palette.inheritedBadgeText
            : m.overridden
            ? palette.overriddenBadgeText
            : palette.localBadgeText;
          ctx.fillText(badgeText, bx + 4.5, cursorY);

          cursorY += 17.5;
        });

        if (resolvedMethods.length > maxVisibleMethods) {
          ctx.font = '600 9.5px Inter, sans-serif';
          ctx.fillStyle = palette.textSecondary;
          ctx.fillText(
            `+${resolvedMethods.length - maxVisibleMethods} more method(s)`,
            box.x + 10,
            cursorY
          );
        }
      });

      // 3. Active Object Instance Pill with Animated Beam
      if (activeObject) {
        const targetBox = interpolatedLayouts.get(activeObject.classId);
        const objW = Math.min(width - 36, 456);
        const objH = 54;
        const objX = (width - objW) / 2;
        const objY = height - objH - 12;

        if (targetBox) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(objX + objW / 2, objY);
          ctx.lineTo(
            targetBox.x + targetBox.w / 2,
            targetBox.y + targetBox.h
          );
          ctx.strokeStyle = palette.objectCardBorder;
          ctx.lineWidth = 2.2;
          ctx.setLineDash([5, 4]);
          ctx.lineDashOffset = -(now / 45);
          ctx.stroke();
          ctx.restore();
        }

        ctx.save();
        ctx.shadowColor = 'rgba(99, 102, 241, 0.2)';
        ctx.shadowBlur = 12;
        drawRoundedRect(ctx, objX, objY, objW, objH, 12);
        ctx.fillStyle = palette.objectCardBg;
        ctx.fill();
        ctx.restore();

        drawRoundedRect(ctx, objX, objY, objW, objH, 12);
        ctx.strokeStyle = palette.objectCardBorder;
        ctx.lineWidth = 1.8;
        ctx.stroke();

        const propsCount = resolveClassProperties(
          classes,
          activeObject.classId
        ).length;
        const methodsCount = activeObject.methods.length;

        ctx.fillStyle = palette.textPrimary;
        ctx.font = '800 12.5px JetBrains Mono, monospace';
        ctx.fillText(
          `${activeObject.variableName} = ${activeObject.className}()`,
          objX + 14,
          objY + 22
        );

        ctx.fillStyle = palette.textSecondary;
        ctx.font = '500 11px Inter, sans-serif';
        ctx.fillText(
          `Live instance • ${propsCount} attributes • ${methodsCount} methods (click any class card to inspect)`,
          objX + 14,
          objY + 40
        );
      }

      ctx.restore();
      animId = requestAnimationFrame(renderFrame);
    };

    animId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(animId);
  }, [
    classes,
    edges,
    currentTrace,
    selectedClassId,
    activeObject,
    showInheritanceChain,
    showMro,
    theme,
  ]);

  const findClassAtPoint = (cx: number, cy: number): string | null => {
    for (const [id, box] of layoutsRef.current.entries()) {
      if (
        cx >= box.x &&
        cx <= box.x + box.w &&
        cy >= box.y &&
        cy <= box.y + box.h
      ) {
        return id;
      }
    }
    return null;
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const hit = findClassAtPoint(e.clientX - rect.left, e.clientY - rect.top);
    if (hit) selectClass(hit);
  };

  const handleCanvasMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const hit = findClassAtPoint(e.clientX - rect.left, e.clientY - rect.top);
    hoveredClassIdRef.current = hit;
    canvas.style.cursor = hit ? 'pointer' : 'default';
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[440px] sm:h-[470px] rounded-2xl overflow-hidden border border-indigo-200/80 dark:border-indigo-900/60 shadow-inner"
    >
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        onMouseMove={handleCanvasMove}
        onMouseLeave={() => {
          hoveredClassIdRef.current = null;
        }}
        className="block w-full h-full"
        aria-label="Animated OOP class inheritance diagram"
      />
      <div className="pointer-events-none absolute top-2.5 left-3 flex flex-wrap gap-1.5 text-[11px] font-bold">
        <span className="px-2.5 py-0.5 rounded-full bg-indigo-600 text-white shadow-sm">
          Parent Class
        </span>
        <span className="px-2.5 py-0.5 rounded-full bg-teal-600 text-white shadow-sm">
          Child Class
        </span>
        <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-white shadow-sm">
          Active Step
        </span>
        <span className="px-2.5 py-0.5 rounded-full bg-emerald-600 text-white shadow-sm">
          Executing / Local
        </span>
      </div>
    </div>
  );
};
