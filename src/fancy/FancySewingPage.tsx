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

  const lidRotate = useTransform(scrollYProgress, [0.08, 0.32], [0, -22]);
  const lidY = useTransform(scrollYProgress, [0.08, 0.32], [0, -46]);
  const lockRotate = useTransform(scrollYProgress, [0.02, 0.07, 0.12], [0, -9, 0]);
  const lockY = useTransform(scrollYProgress, [0.02, 0.07, 0.12], [0, -4, 0]);
  const interiorOpacity = useTransform(scrollYProgress, [0.16, 0.3, 0.4, 0.5], [0, 1, 1, 0]);
  const hintOpacity = useTransform(scrollYProgress, [0, 0.08], [1, 0]);
  const heroFade = useTransform(scrollYProgress, [0.82, 1], [1, 0]);
  const [frontId, setFrontId] = useState<string | null>(null);

  useEffect(() => {
    onHeroActive?.(!reduced);
  }, [onHeroActive, reduced]);

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    if (reduced) return;
    onHeroActive?.(value < 0.9);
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
              <motion.div className="chest-lid" style={{ rotateX: lidRotate, y: lidY }}>
                <div className="chest-lid-front">
                  <span className="chest-handle" aria-hidden="true" />
                  <ChestFolkLid />
                </div>
                <div className="chest-lid-under" />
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
    <svg className="chest-folk" viewBox="0 0 420 92" aria-hidden="true">
      <g fill="#f4efe6" stroke="#f4efe6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M48 62c46-28 92-30 162-8c70-22 116-20 162 8" fill="none" strokeWidth="2.4" />
        <path d="M210 54c-8-12-6-22 0-28c6 6 8 16 0 28Z" stroke="none" />
        <path d="M198 56c-14-6-22-4-28 4c10 4 20 2 28-4Z" stroke="none" />
        <path d="M222 56c14-6 22-4 28 4c-10 4-20 2-28-4Z" stroke="none" />
        <ellipse cx="92" cy="48" rx="16" ry="7" transform="rotate(-18 92 48)" stroke="none" />
        <ellipse cx="128" cy="42" rx="15" ry="6.5" transform="rotate(-12 128 42)" stroke="none" />
        <ellipse cx="292" cy="42" rx="15" ry="6.5" transform="rotate(12 292 42)" stroke="none" />
        <ellipse cx="328" cy="48" rx="16" ry="7" transform="rotate(18 328 48)" stroke="none" />
      </g>
    </svg>
  );
}

function ChestFolkFront() {
  return (
    <svg className="chest-folk" viewBox="0 0 420 176" aria-hidden="true">
      <g fill="none" stroke="#f4efe6" strokeWidth="2.2" strokeLinecap="round">
        <path d="M22 34h376" />
        <path d="M28 48h74M124 48h58M238 48h58M318 48h74" />
        <path d="M22 62h376" />
        <path d="M28 158h88M166 160h88M304 158h88" />
      </g>
      <g fill="#f4efe6">
        <FolkSprig />
        <g transform="translate(420 0) scale(-1 1)">
          <FolkSprig />
        </g>
        <path d="M210 128c-8-10-8-20 0-28c8 8 8 18 0 28Z" />
        <path d="M198 136c-12-2-20-10-18-18c10 0 16 8 18 18Z" />
        <path d="M222 136c12-2 20-10 18-18c-10 0-16 8-18 18Z" />
        <path d="M210 140c-8 8-8 16 0 22c8-6 8-14 0-22Z" />
        <circle cx="210" cy="136" r="4.2" />
        <path d="M168 108c-8-2-12-10-8-16c8 2 12 8 8 16Z" />
        <path d="M252 108c8-2 12-10 8-16c-8 2-12 8-8 16Z" />
        <circle cx="78" cy="96" r="2.2" />
        <circle cx="118" cy="128" r="2.2" />
        <circle cx="156" cy="112" r="2" />
        <circle cx="342" cy="96" r="2.2" />
        <circle cx="302" cy="128" r="2.2" />
        <circle cx="264" cy="112" r="2" />
        <path d="M348 118c-10-2-16-12-12-22c4-8 14-12 22-8c8 4 10 14 4 20c10-2 18 4 20 12l-8 16-12 2 4 14-10 4-8-16-8 10-8-2 8-14Z" />
        <circle cx="364" cy="92" r="2.4" fill="#7e3b36" />
        <path d="M352 128c8-8 16-14 22-20" fill="none" stroke="#7e3b36" strokeWidth="1.6" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function FolkSprig() {
  return (
    <g fill="#f4efe6">
      <path
        d="M198 122c-36 8-68-4-92-28c-14-14-34-22-52-20"
        fill="none"
        stroke="#f4efe6"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="52" cy="78" r="7" />
      <path d="M52 64v-7M52 99v7M38 78h-7M73 78h7M42 68l-5-5M62 88l5 5M42 88l-5 5M62 68l5-5" fill="none" stroke="#f4efe6" strokeWidth="2" strokeLinecap="round" />
      <path d="M78 96c-10-10-8-20 2-22c6 8 4 16-2 22Z" />
      <path d="M92 108c-12-4-16-14-10-20c10 4 12 12 10 20Z" />
      <path d="M108 116c-12 0-18-8-14-16c10 2 14 8 14 16Z" />
      <path d="M86 104c2-12 10-18 18-16c-2 10-8 16-18 16Z" />
      <path d="M118 96c-2-12 6-20 16-18c0 10-6 16-16 18Z" />
      <path d="M104 88c8-10 8-20 2-26c-8 8-8 18-2 26Z" />
      <circle cx="104" cy="96" r="3.4" fill="#7e3b36" />
      <path d="M136 118c8-14 20-18 30-12c-4 10-14 16-30 12Z" />
      <path d="M148 104c-2-10 6-18 14-16c2 8-4 14-14 16Z" />
    </g>
  );
}

function scatter(index: number, salt: number) {
  const wave = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return wave - Math.floor(wave);
}

function rainbowPlace(index: number, total: number, phone: boolean) {
  const t = total <= 1 ? 0.5 : index / (total - 1);
  const arc = Math.sin(t * Math.PI);
  const gap = phone ? 38 : 60;
  const rise = phone ? 62 : 86;
  const jitterX = (scatter(index, 1) - 0.5) * (phone ? 14 : 22);
  const jitterY = (scatter(index, 2) - 0.5) * (phone ? 12 : 18);
  const jitterR = (scatter(index, 3) - 0.5) * 16;
  return {
    x: (t - 0.5) * gap * Math.max(total - 1, 0) + jitterX,
    y: (phone ? -198 : -214) - arc * rise + jitterY,
    rotate: (t - 0.5) * 28 + jitterR,
    spin: (scatter(index, 4) - 0.5) * 36,
  };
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
  const start = 0.34 + index * 0.025;
  const end = start + 0.12;
  const phone = typeof window !== "undefined" && window.innerWidth < 860;
  const place = rainbowPlace(index, total, phone);
  const y = useTransform(progress, [start, end], [48, place.y]);
  const x = useTransform(progress, [start, end], [0, place.x]);
  const rotate = useTransform(progress, [start, end], [place.spin, place.rotate]);
  const scale = useTransform(progress, [start, end], [0.72, 1]);
  const opacity = useTransform(progress, [start, start + 0.04, 0.86, 0.98], [0, 1, 1, 0]);
  const [moved, setMoved] = useState({ x: 0, y: 0 });
  const [ready, setReady] = useState(false);
  const drag = useRef<{ pointerId: number; x: number; y: number; ox: number; oy: number } | null>(null);

  useEffect(() => {
    setReady(progress.get() >= end);
  }, [progress, end]);

  useMotionValueEvent(progress, "change", (value) => {
    setReady(value >= end && value < 0.86);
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
