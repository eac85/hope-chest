import { memo } from "react";
import { AnimatePresence, motion } from "motion/react";
import { NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import AnimatedGradient from "../components/fancy/background/animated-gradient-with-svg";
import Float from "../components/fancy/blocks/float";
import LetterSwapForward from "../components/fancy/text/letter-swap-forward-anim";
import ScrambleHover from "../components/fancy/text/scramble-hover";
import CenterUnderline from "../components/fancy/text/underline-center";
import { Button } from "../components/ui/button";
import { usePrefersReducedMotion } from "../look";
import { BoardPage } from "../pages/BoardPage";
import { FabricDetailPage } from "../pages/FabricDetailPage";
import { FabricPage } from "../pages/FabricPage";
import { PatternDetailPage } from "../pages/PatternDetailPage";
import { PatternsPage } from "../pages/PatternsPage";
import { PlanPage } from "../pages/PlanPage";
import { ProjectPage } from "../pages/ProjectPage";
import { SewingPage } from "../pages/SewingPage";
import { useStore } from "../store";

const LINKS = [
  { to: "/", label: "Sewing" },
  { to: "/board", label: "Board" },
  { to: "/plan", label: "Plan" },
  { to: "/patterns", label: "Patterns" },
  { to: "/fabric", label: "Fabric" },
];

const FancyBackdrop = memo(function FancyBackdrop() {
  return (
    <div className="fancy-bg" aria-hidden="true">
      <AnimatedGradient
        colors={["#c99a4e88", "#7e3b3688", "#47617088", "#944b3566", "#d27a5c55"]}
        speed={14}
        blur="heavy"
      />
    </div>
  );
});

function NavLabel({ label, reduced }: { label: string; reduced: boolean }) {
  if (reduced) return label;
  return (
    <LetterSwapForward
      label={label}
      staggerDuration={0.018}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
    />
  );
}

export default function FancyApp() {
  const store = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const reduced = usePrefersReducedMotion();
  const onFabric = location.pathname.startsWith("/fabric");
  const onPatterns = location.pathname.startsWith("/patterns");

  function add() {
    if (onFabric) {
      const fabric = store.addFabric("New fabric");
      navigate(`/fabric/${fabric.id}`);
      return;
    }
    if (onPatterns) {
      const pattern = store.addPattern("New pattern");
      navigate(`/patterns/${pattern.id}`);
      return;
    }
    const project = store.addProject("New project");
    navigate(`/projects/${project.id}`);
  }

  const addLabel = onFabric ? "Add fabric" : onPatterns ? "Add pattern" : "New project";

  return (
    <div className="app fancy">
      <FancyBackdrop />
      <header className="topbar">
        <NavLink to="/" className="brand">
          <Float
            speed={0.32}
            amplitude={[0, 4, 0]}
            rotationRange={[0, 0, 2]}
            className="brand-float"
          >
            <span className="fancy-mark" aria-hidden="true" />
          </Float>
          <span className="fancy-word">Hope Chest</span>
        </NavLink>
        <nav className="nav-desktop">
          {LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === "/"}>
              {({ isActive }) => (
                <Button
                  nativeButton={false}
                  render={<span />}
                  variant={isActive ? "default" : "neutral"}
                  size="sm"
                >
                  <CenterUnderline className="fancy-nav-label">
                    <NavLabel label={link.label} reduced={reduced} />
                  </CenterUnderline>
                </Button>
              )}
            </NavLink>
          ))}
        </nav>
        <span className="spacer" />
        <Button type="button" onClick={add}>
          {reduced ? addLabel : <ScrambleHover text={addLabel} scrambleSpeed={28} maxIterations={8} />}
        </Button>
      </header>

      <AnimatePresence mode="wait">
        <motion.main
          key={location.pathname}
          className={
            location.pathname === "/board" || location.pathname === "/plan" ? "main wide" : "main"
          }
          initial={reduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        >
          <Routes location={location}>
            <Route path="/" element={<SewingPage />} />
            <Route path="/board" element={<BoardPage />} />
            <Route path="/plan" element={<PlanPage />} />
            <Route path="/patterns" element={<PatternsPage />} />
            <Route path="/patterns/:id" element={<PatternDetailPage />} />
            <Route path="/fabric" element={<FabricPage />} />
            <Route path="/fabric/:id" element={<FabricDetailPage />} />
            <Route path="/projects/:id" element={<ProjectPage />} />
          </Routes>
        </motion.main>
      </AnimatePresence>

      <nav className="nav-phone">
        {LINKS.map((link) => (
          <NavLink key={link.to} to={link.to} end={link.to === "/"}>
            {({ isActive }) => (
              <Button
                nativeButton={false}
                render={<span />}
                variant={isActive ? "default" : "neutral"}
                size="sm"
                className="w-full"
              >
                {link.label}
              </Button>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
