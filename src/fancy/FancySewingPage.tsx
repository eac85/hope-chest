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
                <div className="chest-panels" aria-hidden="true">
                  <span className="chest-panel">
                    <ChestEngraving side="left" />
                  </span>
                  <span className="chest-panel chest-panel-center">
                    <ChestEngraving side="center" />
                  </span>
                  <span className="chest-panel">
                    <ChestEngraving side="right" />
                  </span>
                </div>
                <span className="chest-corner chest-corner-left" aria-hidden="true" />
                <span className="chest-corner chest-corner-right" aria-hidden="true" />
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
                  <span className="chest-lid-panel" aria-hidden="true">
                    <ChestEngraving side="lid" />
                  </span>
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

function ChestEngraving({ side }: { side: "left" | "center" | "right" | "lid" }) {
  if (side === "lid") {
    return (
      <svg className="chest-engrave" viewBox="0 0 220 48" aria-hidden="true">
        <path d="M18 30c18-16 36-16 54 0M148 30c18-16 36-16 54 0" />
        <path d="M86 28c8-10 16-14 24-14s16 4 24 14" />
        <circle cx="110" cy="16" r="3.5" />
        <path d="M28 36h28M164 36h28" />
      </svg>
    );
  }

  if (side === "center") {
    return (
      <svg className="chest-engrave" viewBox="0 0 120 64" aria-hidden="true">
        <path d="M16 18h88M16 46h88" />
        <path d="M60 22c-8 6-8 14 0 20c8-6 8-14 0-20Z" />
        <path d="M44 32h10M66 32h10" />
        <circle cx="60" cy="32" r="2.4" />
      </svg>
    );
  }

  const flip = side === "right";
  return (
    <svg className="chest-engrave" viewBox="0 0 90 64" aria-hidden="true" style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <path d="M18 48c10-22 24-30 40-28" />
      <path d="M28 46c2-10 8-16 16-18" />
      <path d="M22 34c8 1 12 6 12 12" />
      <path d="M40 28c7 2 11 8 10 15" />
      <path d="M52 24c6 4 8 10 6 16" />
      <circle cx="20" cy="46" r="2.2" />
    </svg>
  );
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
  const columns = phone ? (total > 4 ? Math.ceil(total / 2) : Math.max(total, 1)) : Math.max(total, 1);
  const row = Math.floor(index / columns);
  const col = index % columns;
  const rows = Math.ceil(total / columns);
  const gapX = phone ? 62 : 82;
  const gapY = phone ? 78 : 96;
  const settledX = (col - (columns - 1) / 2) * gapX;
  const settledY = (phone ? -210 : -232) - (rows - 1 - row) * gapY;
  const y = useTransform(progress, [start, end], [48, settledY]);
  const x = useTransform(progress, [start, end], [0, settledX]);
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
      style={{ x, y, scale, opacity, zIndex: front ? 20 : index + 1 }}
    >
      <button
        type="button"
        className="chest-square"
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
