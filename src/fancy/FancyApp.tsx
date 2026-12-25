import { memo } from "react";
import { AnimatePresence, motion } from "motion/react";
import { NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import chest from "../assets/art/chest.svg";
import wordmark from "../assets/art/wordmark.svg";
import AnimatedGradient from "../components/fancy/background/animated-gradient-with-svg";
import Float from "../components/fancy/blocks/float";
import GooeySvgFilter from "../components/fancy/filter/gooey-svg-filter";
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
        colors={["#e7c98a55", "#7e3b3633", "#47617033", "#c45a3a2e"]}
        speed={22}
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
      <GooeySvgFilter id="hope-chest-goo" strength={5} />
      <header className="topbar">
        <NavLink to="/" className="brand">
          <Float
            speed={0.28}
            amplitude={[0, 3, 0]}
            rotationRange={[0, 0, 1.2]}
            className="brand-float"
          >
            <img className="brand-chest" src={chest} alt="" />
          </Float>
          <img className="brand-word" src={wordmark} alt="Hope Chest" />
          <span className="brand-stitches" aria-hidden="true">
            <span className="brand-stitch" />
            <span className="brand-stitch" />
          </span>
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
