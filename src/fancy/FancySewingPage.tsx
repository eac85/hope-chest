import { motion } from "motion/react";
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

const lidTransition = { type: "spring" as const, stiffness: 68, damping: 16, mass: 1 };

export function FancySewingPage() {
  const { projects, fabrics } = useStore();
  const reduced = usePrefersReducedMotion();
  const active = projects.filter((project) => project.stage !== "Done");

  return (
    <div className="chest-landing">
      <motion.div
        className="chest-scene"
        initial={reduced ? false : "closed"}
        animate="open"
        aria-hidden="true"
      >
        <div className="chest">
          <div className="chest-tilt">
            <div className="chest-wall chest-back" />
            <div className="chest-wall chest-left" />
            <div className="chest-wall chest-right" />
            <div className="chest-base">
              <span className="chest-well-label">hope chest</span>
            </div>
            <div className="chest-wall chest-front">
              <span className="chest-front-clasp" />
            </div>
            <div className="chest-lid-wrap">
              <motion.div
                className="chest-lid"
                variants={{
                  closed: { rotateX: -90 },
                  open: { rotateX: 18 },
                }}
                transition={reduced ? { duration: 0 } : { ...lidTransition, delay: 0.32 }}
              >
                <div className="chest-lid-top" />
                <div className="chest-lid-under">
                  <span className="chest-clasp" />
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div
        className="chest-reveal narrow"
        initial={reduced ? false : { opacity: 0, y: 32 }}
        animate={{ opacity: 1, y: 0 }}
        transition={
          reduced
            ? { duration: 0 }
            : { delay: 0.92, duration: 0.55, ease: [0.22, 1, 0.36, 1] }
        }
      >
        <PageTitle>On the table</PageTitle>
        {active.length === 0 ? (
          <EmptyState>Nothing on the table yet. Start a project.</EmptyState>
        ) : (
          <div className="stack">
            {active.map((project, index) => {
              const fabric = fabrics.find((item) => item.id === project.fabricId);
              return (
                <motion.div
                  key={project.id}
                  initial={reduced ? false : { opacity: 0, y: 40, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={
                    reduced
                      ? { duration: 0 }
                      : {
                          delay: 1.04 + index * 0.08,
                          type: "spring",
                          stiffness: 260,
                          damping: 24,
                        }
                  }
                >
                  <Link className="card-link" to={`/projects/${project.id}`}>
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
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
}
