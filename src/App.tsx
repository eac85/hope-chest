import { NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import chest from "./assets/art/chest.svg";
import wordmark from "./assets/art/wordmark.svg";
import GooeySvgFilter from "./components/fancy/filter/gooey-svg-filter";
import { Button } from "./components/ui/button";
import { BoardPage } from "./pages/BoardPage";
import { FabricDetailPage } from "./pages/FabricDetailPage";
import { FabricPage } from "./pages/FabricPage";
import { PatternDetailPage } from "./pages/PatternDetailPage";
import { PatternsPage } from "./pages/PatternsPage";
import { PlanPage } from "./pages/PlanPage";
import { ProjectPage } from "./pages/ProjectPage";
import { SewingPage } from "./pages/SewingPage";
import { useStore } from "./store";

const LINKS = [
  { to: "/", label: "Sewing" },
  { to: "/board", label: "Board" },
  { to: "/plan", label: "Plan" },
  { to: "/patterns", label: "Patterns" },
  { to: "/fabric", label: "Fabric" },
];

export default function App() {
  const store = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const onFabric = location.pathname.startsWith("/fabric");
  const onPatterns = location.pathname.startsWith("/patterns");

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
    <div className="app">
      <GooeySvgFilter id="hope-chest-goo" strength={5} />
      <header className="topbar">
        <NavLink to="/" className="brand">
          <img className="brand-chest" src={chest} alt="" />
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
                  {link.label}
                </Button>
              )}
            </NavLink>
          ))}
        </nav>
        <span className="spacer" />
        <Button type="button" onClick={add}>
          {addLabel}
        </Button>
      </header>

      <main
        className={
          location.pathname === "/board" || location.pathname === "/plan" ? "main wide" : "main"
        }
      >
        <Routes>
          <Route path="/" element={<SewingPage />} />
          <Route path="/board" element={<BoardPage />} />
          <Route path="/plan" element={<PlanPage />} />
          <Route path="/patterns" element={<PatternsPage />} />
          <Route path="/patterns/:id" element={<PatternDetailPage />} />
          <Route path="/fabric" element={<FabricPage />} />
          <Route path="/fabric/new" element={<FabricDetailPage />} />
          <Route path="/fabric/:id" element={<FabricDetailPage />} />
          <Route path="/projects/:id" element={<ProjectPage />} />
        </Routes>
      </main>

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
