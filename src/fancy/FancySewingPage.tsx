import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { EmptyState } from "../components/EmptyState";
import { FabricSwatch } from "../components/FabricSwatch";
import { PageTitle } from "../components/PageTitle";
import { Badge } from "../components/ui/badge";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { formatYards } from "../lib/format";
import { usePrefersReducedMotion } from "../look";
import { useStore } from "../store";
import type { Fabric } from "../types";

type FancySewingPageProps = {
  onHeroActive?: (active: boolean) => void;
};

export function FancySewingPage({ onHeroActive }: FancySewingPageProps) {
  const { projects, fabrics } = useStore();
  const reduced = usePrefersReducedMotion();
  const active = projects.filter((project) => project.stage !== "Done");
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end end"],
  });

  const phone = typeof window !== "undefined" && window.innerWidth < 860;
  const lidLift = useTransform(scrollYProgress, [0.06, 0.3], [0, phone ? -54 : -52]);
  const lockRotate = useTransform(scrollYProgress, [0.02, 0.06, 0.1], [0, -9, 0]);
  const lockY = useTransform(scrollYProgress, [0.02, 0.06, 0.1], [0, -4, 0]);
  const interiorOpacity = useTransform(scrollYProgress, [0.08, 0.2, 0.9, 1], [0, 1, 1, 0]);
  const hintOpacity = useTransform(scrollYProgress, [0, 0.08], [1, 0]);
  const heroFade = useTransform(scrollYProgress, [0.9, 1], [1, 0]);
  const [frontId, setFrontId] = useState<string | null>(null);

  useEffect(() => {
    onHeroActive?.(!reduced);
  }, [onHeroActive, reduced]);

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    if (reduced) return;
    onHeroActive?.(value < 0.94);
  });

  const sewing = (
    <div className="sewing-normal narrow">
      <PageTitle>On the table</PageTitle>
      {active.length === 0 ? (
        <EmptyState>Nothing on the table yet. Start a project.</EmptyState>
      ) : (
        <div className="stack">
          {active.map((project) => {
            const fabric = fabrics.find((item) => item.id === project.fabricId);
            return (
              <Link className="card-link" key={project.id} to={`/projects/${project.id}`}>
                <Card size="sm" className="bg-secondary-background">
                  <CardHeader>
                    <CardTitle>{project.name}</CardTitle>
                    <CardDescription>
                      {fabric
                        ? `${fabric.name}${project.yardsNeeded ? `, ${formatYards(project.yardsNeeded)} yd` : ""}`
                        : "No fabric yet"}
                    </CardDescription>
                  </CardHeader>
                  <CardFooter className="flex flex-wrap gap-2">
                    {project.stuckReason ? (
                      <Badge className="bg-main text-main-foreground">Stuck: {project.stuckReason}</Badge>
                    ) : null}
                    <Badge variant="neutral">{project.stage}</Badge>
                  </CardFooter>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );

  if (reduced) return sewing;

  return (
    <div className="chest-landing">
      <div className="chest-hero" ref={heroRef}>
        <motion.div className="chest-hero-pin" style={{ opacity: heroFade }}>
          <p className="chest-hero-brand">hope chest</p>
          <div className="chest-scene">
            <div className="chest">
              <div className="chest-body">
                <motion.div className="chest-interior" style={{ opacity: interiorOpacity }} />
                <ChestFolkFront />
                <motion.div className="chest-lock" style={{ y: lockY, rotate: lockRotate }}>
                  <span className="chest-keyhole" />
                </motion.div>
              </div>
              <div className="chest-emerge">
                {fabrics.length === 0 ? (
                  <p className="chest-empty">nothing in the chest yet</p>
                ) : (
                  fabrics.map((fabric, index) => (
                    <FabricSquare
                      key={fabric.id}
                      fabric={fabric}
                      progress={scrollYProgress}
                      index={index}
                      total={fabrics.length}
                      front={frontId === fabric.id}
                      onFront={setFrontId}
                    />
                  ))
                )}
              </div>
              <motion.div className="chest-lid" style={{ y: lidLift }}>
                <div className="chest-lid-front">
                  <span className="chest-handle" aria-hidden="true" />
                  <ChestFolkLid />
                </div>
              </motion.div>
              <span className="chest-foot chest-foot-left" />
              <span className="chest-foot chest-foot-right" />
            </div>
          </div>
          <motion.p className="chest-hero-hint" style={{ opacity: hintOpacity }}>
            scroll
          </motion.p>
        </motion.div>
      </div>
      {sewing}
    </div>
  );
}

function ChestFolkLid() {
  return (
    <svg className="chest-folk" viewBox="0 0 420 88" aria-hidden="true">
      <g fill="#f4efe6" stroke="#f4efe6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M52 58c52-24 96-26 158-6c62-20 106-18 158 6" fill="none" strokeWidth="2.2" />
        <path d="M210 52c-6-10-5-18 0-24c5 6 6 14 0 24Z" stroke="none" />
        <path d="M198 54c-12-5-18-3-22 4c8 3 16 1 22-4Z" stroke="none" />
        <path d="M222 54c12-5 18-3 22 4c-8 3-16 1-22-4Z" stroke="none" />
        <ellipse cx="96" cy="46" rx="15" ry="6.2" transform="rotate(-16 96 46)" stroke="none" />
        <ellipse cx="132" cy="40" rx="14" ry="5.8" transform="rotate(-10 132 40)" stroke="none" />
        <ellipse cx="288" cy="40" rx="14" ry="5.8" transform="rotate(10 288 40)" stroke="none" />
        <ellipse cx="324" cy="46" rx="15" ry="6.2" transform="rotate(16 324 46)" stroke="none" />
      </g>
    </svg>
  );
}

function ChestFolkFront() {
  return (
    <svg className="chest-folk" viewBox="0 0 420 168" aria-hidden="true">
      <g fill="none" stroke="#f4efe6" strokeWidth="2" strokeLinecap="round">
        <path d="M24 46h372" />
        <path d="M30 58h70M118 58h56M246 58h56M320 58h70" />
        <path d="M24 70h372" />
        <path d="M30 150h82M169 150h82M308 150h82" />
      </g>
      <FolkSprig />
      <g transform="translate(420 0) scale(-1 1)">
        <FolkSprig />
      </g>
      <g fill="#f4efe6">
        <path d="M210 118c-7-9-7-18 0-25c7 7 7 16 0 25Z" />
        <path d="M199 126c-11-2-17-9-15-16c9 0 14 7 15 16Z" />
        <path d="M221 126c11-2 17-9 15-16c-9 0-14 7-15 16Z" />
        <path d="M210 130c-7 7-7 14 0 19c7-5 7-12 0-19Z" />
        <circle cx="210" cy="126" r="3.6" fill="#7e3b36" />
        <FolkBird />
      </g>
    </svg>
  );
}

function FolkSprig() {
  return (
    <g fill="#f4efe6">
      <path
        d="M188 124c-34 6-64-4-86-26c-14-14-32-20-50-16"
        fill="none"
        stroke="#f4efe6"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="54" cy="84" r="6.2" />
      <path
        d="M54 72v-6M54 96v6M42 84h-6M66 84h6M45.5 75.5l-4.2-4.2M62.5 92.5l4.2 4.2M45.5 92.5l-4.2 4.2M62.5 75.5l4.2-4.2"
        fill="none"
        stroke="#f4efe6"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <FolkDaisy cx={104} cy={100} />
      <path d="M114 90c-8-8-6-16 2-18c4 6 3 12-2 18Z" />
      <path d="M122 108c-10-2-15-9-11-15c8 2 11 8 11 15Z" />
      <path d="M134 118c-10 0-16-7-12-14c8 2 12 7 12 14Z" />
      <path d="M146 108c2-10 10-14 16-10c-1 7-7 11-16 10Z" />
      <path d="M156 122c7-11 18-14 26-8c-4 8-13 12-26 8Z" />
      <path d="M168 108c-1-9 6-15 13-12c1 7-5 12-13 12Z" />
      <circle cx="80" cy="116" r="1.8" />
      <circle cx="128" cy="92" r="1.8" />
      <circle cx="170" cy="116" r="1.8" />
    </g>
  );
}

function FolkDaisy({ cx, cy }: { cx: number; cy: number }) {
  const petals = [0, 45, 90, 135, 180, 225, 270, 315];
  return (
    <g fill="#f4efe6">
      {petals.map((angle) => (
        <ellipse
          key={angle}
          cx={cx}
          cy={cy - 8}
          rx="3.1"
          ry="6.2"
          transform={`rotate(${angle} ${cx} ${cy})`}
        />
      ))}
      <circle cx={cx} cy={cy} r="3.2" fill="#7e3b36" />
    </g>
  );
}

function FolkBird() {
  return (
    <g fill="#f4efe6">
      <path d="M332 116c-6-8-2-16 6-18c4-4 10-3 12 1c4-1 8 2 8 6c0 5-3 8-7 9c6 1 10 6 9 12l-8 16h-10l5 14h-7l-5-12l-7 8h-6l6-12c-5-1-8-5-7-10c1-5 6-8 11-8c-4-2-6-6-4-10Z" />
      <circle cx="350" cy="104" r="1.6" fill="#7e3b36" />
      <path d="M344 122c6-4 11-8 14-13" fill="none" stroke="#7e3b36" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M348 128c6-3 11-7 14-12M352 132c5-3 9-6 12-11" fill="none" stroke="#7e3b36" strokeWidth="1.2" strokeLinecap="round" />
    </g>
  );
}

function scatter(index: number, salt: number) {
  const wave = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return wave - Math.floor(wave);
}

function scatterPlace(index: number, total: number, phone: boolean) {
  const t = total <= 1 ? 0.5 : index / (total - 1);
  const preferredGap = phone ? 44 : 76;
  const span = phone ? 292 : 700;
  const gap = total <= 1 ? preferredGap : Math.min(preferredGap, span / (total - 1));
  const jitterX = (scatter(index, 1) - 0.5) * (phone ? 26 : 46);
  const hops = [0.4, 0.06, 0.68, 0.94, 0.05, 0.08, 0.86, 0.1, 0.76];
  const hop = hops[index % hops.length] + (scatter(index, 2) - 0.5) * 0.06;
  const near = phone ? -124 : -150;
  const far = phone ? -214 : -258;
  const limit = phone ? 148 : 390;
  const x = Math.max(-limit, Math.min(limit, (t - 0.5) * gap * Math.max(total - 1, 0) + jitterX));
  return {
    x,
    y: near + Math.max(0, Math.min(1, hop)) * (far - near),
    rotate: (scatter(index, 3) - 0.5) * (phone ? 22 : 28),
    spin: (scatter(index, 4) - 0.5) * 44,
  };
}

function emergeTiming(index: number, total: number) {
  const first = 0.32;
  const lastDone = 0.88;
  const preferredDuration = 0.24;
  const preferredStagger = 0.034;
  const preferredLastEnd = first + Math.max(total - 1, 0) * preferredStagger + preferredDuration;
  if (preferredLastEnd <= lastDone) {
    const start = first + index * preferredStagger;
    return { start, end: start + preferredDuration };
  }
  const duration = Math.min(preferredDuration, (lastDone - first) * 0.55);
  const stagger = total <= 1 ? 0 : (lastDone - first - duration) / (total - 1);
  const start = first + index * stagger;
  return { start, end: start + duration };
}

function FabricSquare({
  fabric,
  progress,
  index,
  total,
  front,
  onFront,
}: {
  fabric: Fabric;
  progress: MotionValue<number>;
  index: number;
  total: number;
  front: boolean;
  onFront: (id: string) => void;
}) {
  const { start, end } = emergeTiming(index, total);
  const phone = typeof window !== "undefined" && window.innerWidth < 860;
  const place = scatterPlace(index, total, phone);
  const shown = Math.min(start + 0.05, end);
  const hide = Math.max(0.92, shown + 0.02);
  const gone = hide + 0.07;
  const y = useTransform(progress, [start, end], [phone ? 2 : 4, place.y]);
  const x = useTransform(progress, [start, end], [0, place.x]);
  const rotate = useTransform(progress, [start, end], [place.spin, place.rotate]);
  const scale = useTransform(progress, [start, end], [0.72, 1]);
  const opacity = useTransform(progress, [start, shown, hide, gone], [0, 1, 1, 0]);
  const [moved, setMoved] = useState({ x: 0, y: 0 });
  const [ready, setReady] = useState(false);
  const drag = useRef<{ pointerId: number; x: number; y: number; ox: number; oy: number } | null>(null);

  useEffect(() => {
    setReady(progress.get() >= end);
  }, [progress, end]);

  useMotionValueEvent(progress, "change", (value) => {
    setReady(value >= end && value < 0.92);
  });

  function moveBy(dx: number, dy: number) {
    setMoved((current) => ({ x: current.x + dx, y: current.y + dy }));
  }

  return (
    <motion.div
      className="chest-square-slot"
      style={{ x, y, rotate, scale, opacity, zIndex: front ? 20 : index + 1 }}
    >
      <button
        type="button"
        className={`chest-square${front ? " is-front" : ""}`}
        aria-label={`${fabric.name} fabric square`}
        disabled={!ready}
        style={{ transform: `translate(${moved.x}px, ${moved.y}px)` }}
        onPointerDown={(event) => {
          if (!ready) return;
          event.preventDefault();
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = {
            pointerId: event.pointerId,
            x: event.clientX,
            y: event.clientY,
            ox: moved.x,
            oy: moved.y,
          };
          onFront(fabric.id);
        }}
        onPointerMove={(event) => {
          const active = drag.current;
          if (!active || active.pointerId !== event.pointerId) return;
          setMoved({
            x: active.ox + event.clientX - active.x,
            y: active.oy + event.clientY - active.y,
          });
        }}
        onPointerUp={(event) => {
          if (drag.current?.pointerId === event.pointerId) drag.current = null;
        }}
        onPointerCancel={(event) => {
          if (drag.current?.pointerId === event.pointerId) drag.current = null;
        }}
        onKeyDown={(event) => {
          if (!ready) return;
          const step = event.shiftKey ? 24 : 12;
          if (event.key === "ArrowLeft") moveBy(-step, 0);
          else if (event.key === "ArrowRight") moveBy(step, 0);
          else if (event.key === "ArrowUp") moveBy(0, -step);
          else if (event.key === "ArrowDown") moveBy(0, step);
          else return;
          event.preventDefault();
          onFront(fabric.id);
        }}
      >
        <span className="chest-square-cloth">
          <FabricSwatch fabric={fabric} square className="chest-square-swatch" />
        </span>
        <span className="chest-square-name">{fabric.name}</span>
      </button>
    </motion.div>
  );
}
