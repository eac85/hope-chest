import { useId } from "react";
import { fabricPatternId, fabricSvgMarkup, normalizeDesign } from "../lib/fabric-design";
import type { Fabric } from "../types";

export function FabricSwatch({
  fabric,
  className,
}: {
  fabric: Pick<Fabric, "id" | "name" | "color" | "design">;
  className?: string;
}) {
  const design = normalizeDesign(fabric.design, fabric.color);
  const patternId = fabricPatternId(`${fabric.id}-${useId()}`);

  return (
    <svg
      className={className}
      viewBox="0 0 240 96"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={`${fabric.name} ${design.motif}`}
      dangerouslySetInnerHTML={{ __html: fabricSvgMarkup(design, patternId) }}
    />
  );
}
