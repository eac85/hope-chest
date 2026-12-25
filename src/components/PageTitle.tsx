import VerticalCutReveal from "@/components/fancy/text/vertical-cut-reveal";
import { useLook, usePrefersReducedMotion } from "../look";

export function PageTitle({ children }: { children: string }) {
  const look = useLook();
  const reduced = usePrefersReducedMotion();

  if (look !== "fancy" || reduced) {
    return <h1 className="page-title">{children}</h1>;
  }

  return (
    <h1 className="page-title">
      <VerticalCutReveal
        splitBy="characters"
        staggerDuration={0.018}
        transition={{ type: "spring", stiffness: 260, damping: 26 }}
        containerClassName="page-title-reveal"
      >
        {children}
      </VerticalCutReveal>
    </h1>
  );
}

export function SectionTitle({ children }: { children: string }) {
  return <h2 className="section-title">{children}</h2>;
}
