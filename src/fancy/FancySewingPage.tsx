import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { EmptyState } from "../components/EmptyState";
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

  useEffect(() => {
    onHeroActive?.(!reduced);
  }, [onHeroActive, reduced]);

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    if (reduced) return;
    onHeroActive?.(value < 0.9);
  });

  const emerging = active.slice(0, 5);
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
          <div className="chest-scene" aria-hidden="true">
            <div className="chest">
              <div className="chest-body">
                <motion.div className="chest-interior" style={{ opacity: interiorOpacity }}>
                  <span className="chest-well-label">hope chest</span>
                </motion.div>
                <motion.div className="chest-lock" style={{ y: lockY, rotate: lockRotate }}>
                  <span className="chest-keyhole" />
                </motion.div>
              </div>
              <div className="chest-emerge">
                {emerging.length === 0 ? (
                  <ChestSlip progress={scrollYProgress} index={0} total={1} label="nothing on the table yet" />
                ) : (
                  emerging.map((project, index) => (
                    <ChestSlip
                      key={project.id}
                      progress={scrollYProgress}
                      index={index}
                      total={emerging.length}
                      label={project.name}
                    />
                  ))
                )}
              </div>
              <motion.div className="chest-lid" style={{ rotateX: lidRotate, y: lidY }}>
                <div className="chest-lid-front" />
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

function ChestSlip({
  progress,
  index,
  total,
  label,
}: {
  progress: MotionValue<number>;
  index: number;
  total: number;
  label: string;
}) {
  const start = 0.34 + index * 0.07;
  const end = start + 0.16;
  const spread = (index - (total - 1) / 2) * 14;
  const y = useTransform(progress, [start, end], [54, -178 - index * 6]);
  const x = useTransform(progress, [start, end], [0, spread]);
  const rotate = useTransform(progress, [start, end], [0, (index - (total - 1) / 2) * 2.5]);
  const scale = useTransform(progress, [start, end], [0.78, 1]);
  const opacity = useTransform(progress, [start, start + 0.05, 0.86, 0.98], [0, 1, 1, 0]);

  return (
    <motion.div className="chest-slip" style={{ x, y, rotate, scale, opacity }}>
      {label}
    </motion.div>
  );
}
