import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import Float from "../components/fancy/blocks/float";
import ElasticLine from "../components/fancy/physics/elastic-line";
import ScrambleHover from "../components/fancy/text/scramble-hover";
import CenterUnderline from "../components/fancy/text/underline-center";
import VariableFontHoverByLetter from "../components/fancy/text/variable-font-hover-by-letter";
import { Button } from "../components/ui/button";
import { usePrefersReducedMotion } from "../look";
import { BoardPage } from "../pages/BoardPage";
import { FabricDetailPage } from "../pages/FabricDetailPage";
import { FabricPage } from "../pages/FabricPage";
import { PatternDetailPage } from "../pages/PatternDetailPage";
import { PatternsPage } from "../pages/PatternsPage";
import { PlanPage } from "../pages/PlanPage";
import { ProjectPage } from "../pages/ProjectPage";
import { FancySewingPage } from "./FancySewingPage";
import { useStore } from "../store";

const LINKS = [
  { to: "/", label: "Sewing" },
  { to: "/board", label: "Board" },
  { to: "/plan", label: "Plan" },
  { to: "/patterns", label: "Patterns" },
  { to: "/fabric", label: "Fabric" },
];

function NavLabel({ label, reduced }: { label: string; reduced: boolean }) {
  if (reduced) return label;
  return (
    <VariableFontHoverByLetter
      label={label}
      fromFontVariationSettings="'wght' 400"
      toFontVariationSettings="'wght' 700"
      staggerDuration={0.025}
      staggerFrom="first"
      transition={{ type: "spring", stiffness: 280, damping: 24 }}
      className="fancy-nav-hover"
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
  const [heroActive, setHeroActive] = useState(location.pathname === "/" && !reduced);

  useEffect(() => {
    setHeroActive(location.pathname === "/" && !reduced);
  }, [location.pathname, reduced]);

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
    <div className={`app fancy${heroActive ? " is-hero" : ""}`}>
      <header className="topbar" aria-hidden={heroActive} inert={heroActive}>
        <NavLink to="/" className="brand">
          <Float
            speed={0.32}
            amplitude={[0, 4, 0]}
            rotationRange={[0, 0, 2]}
            className="brand-float"
          >
            <svg className="fancy-mark" viewBox="0 0 36 32" aria-hidden="true">
              <rect x="3" y="4" width="30" height="11" rx="4" fill="#4a2e28" />
              <rect x="7" y="6.5" width="3.2" height="1.6" rx="0.8" fill="#c99a4e" />
              <rect x="25.8" y="6.5" width="3.2" height="1.6" rx="0.8" fill="#c99a4e" />
              <rect x="3" y="13" width="30" height="15" rx="3" fill="#7e3b36" />
              <rect x="6.5" y="18.5" width="6.5" height="6.5" rx="1.2" fill="#6a312e" stroke="#c99a4e" strokeWidth="0.7" />
              <rect x="14.7" y="18.5" width="6.6" height="6.5" rx="1.2" fill="#6a312e" stroke="#c99a4e" strokeWidth="0.7" />
              <rect x="23" y="18.5" width="6.5" height="6.5" rx="1.2" fill="#6a312e" stroke="#c99a4e" strokeWidth="0.7" />
              <rect x="14.2" y="10.5" width="7.6" height="9.2" rx="3.6" fill="#c99a4e" />
              <circle cx="18" cy="14.2" r="1.15" fill="#4a2e28" />
              <rect x="17.35" y="14.8" width="1.3" height="2.3" rx="0.6" fill="#4a2e28" />
              <rect x="7" y="27.2" width="4.2" height="2.4" rx="1" fill="#4a2e28" />
              <rect x="24.8" y="27.2" width="4.2" height="2.4" rx="1" fill="#4a2e28" />
            </svg>
          </Float>
          <span className="fancy-word">Hope Chest</span>
        </NavLink>
        <nav className="nav-desktop">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              className={({ isActive }) => `fancy-nav-link${isActive ? " is-active" : ""}`}
            >
              <CenterUnderline className="fancy-nav-label">
                <NavLabel label={link.label} reduced={reduced} />
              </CenterUnderline>
            </NavLink>
          ))}
        </nav>
        <span className="spacer" />
        <Button type="button" onClick={add}>
          {reduced ? addLabel : <ScrambleHover text={addLabel} scrambleSpeed={28} maxIterations={8} />}
        </Button>
      </header>

      <div className="fancy-divider" aria-hidden="true">
        {reduced ? (
          <span className="fancy-divider-static" />
        ) : (
          <ElasticLine
            grabThreshold={12}
            releaseThreshold={34}
            strokeWidth={1.5}
            animateInTransition={{ duration: 0.45, ease: "easeInOut" }}
            transition={{ type: "spring", stiffness: 280, damping: 12 }}
          />
        )}
      </div>

      <AnimatePresence mode="wait">
        <motion.main
          key={location.pathname}
          className={
            location.pathname === "/board" || location.pathname === "/plan"
              ? "main wide"
              : location.pathname === "/"
                ? "main landing"
                : "main"
          }
          initial={
            reduced
              ? false
              : location.pathname === "/"
                ? { opacity: 0 }
                : { opacity: 0, y: 14 }
          }
          animate={location.pathname === "/" ? { opacity: 1 } : { opacity: 1, y: 0 }}
          exit={reduced ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        >
          <Routes location={location}>
            <Route path="/" element={<FancySewingPage onHeroActive={setHeroActive} />} />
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

      <nav className="nav-phone" aria-hidden={heroActive} inert={heroActive}>
        {LINKS.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === "/"}
            className={({ isActive }) => `fancy-nav-link${isActive ? " is-active" : ""}`}
          >
            <NavLabel label={link.label} reduced={reduced} />
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
