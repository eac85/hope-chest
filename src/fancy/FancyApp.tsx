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

  async function add() {
    if (onFabric) {
      navigate("/fabric/new");
      return;
    }
    try {
      if (onPatterns) {
        const pattern = await store.addPattern("New pattern");
        navigate(`/patterns/${pattern.id}`);
        return;
      }
      const project = await store.addProject("New project");
      navigate(`/projects/${project.id}`);
    } catch {
      return;
    }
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
              <path d="M13.2 5.2c0-3.2 9.6-3.2 9.6 0" fill="none" stroke="#4a2e28" strokeWidth="1.8" strokeLinecap="round" />
              <rect x="3" y="6" width="30" height="9" rx="1.2" fill="#4a2e28" />
              <path d="M7.2 11.4c4.2-2.2 8.2-2.2 10.8-0.2c2.6-2 6.6-2 10.8 0.2" fill="none" stroke="#f4efe6" strokeWidth="1.1" strokeLinecap="round" />
              <rect x="3" y="14.2" width="30" height="14.4" rx="1.2" fill="#7e3b36" />
              <path d="M6 17.6h24" stroke="#f4efe6" strokeWidth="1" />
              <path d="M8.4 23.2c3.2 2.2 6.2 2.4 9 0.4M18.6 23.6c2.8 2 5.8 1.8 9-0.4" fill="none" stroke="#f4efe6" strokeWidth="1.1" strokeLinecap="round" />
              <circle cx="10.4" cy="21.8" r="1.4" fill="#f4efe6" />
              <circle cx="22.6" cy="21.8" r="1.4" fill="#f4efe6" />
              <path d="M26.6 23.6c1.4-.2 2.3.7 2.1 1.9l-1.2 1.4h-1.4l.3 1.4h-1.2l-.3-1.2-.7.7h-.9l.7-1.4c-.7-.2-1-1-.7-1.7.3-.7 1.2-1 1.9-.7Z" fill="#f4efe6" />
              <rect x="15.6" y="14.6" width="4.8" height="7.6" rx="1.1" fill="#7e3b36" stroke="#f4efe6" strokeWidth="1" />
              <circle cx="18" cy="17.2" r="0.75" fill="#f4efe6" />
              <rect x="7" y="28" width="4.2" height="2.2" rx="0.6" fill="#4a2e28" />
              <rect x="24.8" y="28" width="4.2" height="2.2" rx="0.6" fill="#4a2e28" />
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
            <Route path="/fabric/new" element={<FabricDetailPage />} />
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
