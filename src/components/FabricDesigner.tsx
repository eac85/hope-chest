import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  DESIGN_SIZE_MAX,
  DESIGN_SIZE_MIN,
  clampSize,
  normalizeDesign,
  safeColor,
} from "../lib/fabric-design";
import { FABRIC_MOTIFS, type FabricDesign, type FabricMotif } from "../types";

const MOTIF_LABELS: Record<FabricMotif, string> = {
  solid: "Solid",
  stripes: "Stripes",
  dots: "Dots",
  checks: "Checks",
  plaid: "Plaid",
};

export function FabricDesigner({
  design,
  onChange,
}: {
  design: FabricDesign;
  onChange: (design: FabricDesign) => void;
}) {
  const cloth = normalizeDesign(design);
  const patterned = cloth.motif !== "solid";

  function patch(next: Partial<FabricDesign>) {
    onChange(normalizeDesign({ ...cloth, ...next }));
  }

  return (
    <div className="grid gap-4">
      <div className="grid gap-2">
        <Label>Cloth design</Label>
        <div className="motif-row">
          {FABRIC_MOTIFS.map((motif) => (
            <Button
              key={motif}
              type="button"
              size="sm"
              variant={cloth.motif === motif ? "default" : "neutral"}
              aria-pressed={cloth.motif === motif}
              onClick={() => patch({ motif })}
            >
              {MOTIF_LABELS[motif]}
            </Button>
          ))}
        </div>
      </div>

      {patterned ? (
        <div className="grid gap-2">
          <div className="slider-head">
            <Label htmlFor="fabric-size">Pattern size</Label>
            <span className="slider-value">{cloth.size}</span>
          </div>
          <Slider
            id="fabric-size"
            min={DESIGN_SIZE_MIN}
            max={DESIGN_SIZE_MAX}
            step={1}
            value={[cloth.size]}
            aria-label="Pattern size"
            onValueChange={(value) => {
              const next = Array.isArray(value) ? value[0] : value;
              if (typeof next === "number") patch({ size: clampSize(next) });
            }}
          />
        </div>
      ) : null}

      <ColorField
        id="fabric-ground"
        label="Cloth color"
        value={cloth.ground}
        onChange={(ground) => patch({ ground })}
      />
      {patterned ? (
        <ColorField
          id="fabric-ink"
          label="Pattern color"
          value={cloth.ink}
          onChange={(ink) => patch({ ink })}
        />
      ) : null}
      {cloth.motif === "plaid" ? (
        <ColorField
          id="fabric-accent"
          label="Plaid stripe"
          value={cloth.accent}
          onChange={(accent) => patch({ accent })}
        />
      ) : null}
    </div>
  );
}

function ColorField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="color-field">
        <input
          id={id}
          className="color-picker"
          type="color"
          value={value}
          onChange={(event) => onChange(safeColor(event.target.value, value))}
        />
        <Input
          aria-label={`${label} hex`}
          value={draft}
          spellCheck={false}
          onChange={(event) => {
            const next = event.target.value.trim();
            setDraft(next);
            if (/^#[0-9a-fA-F]{6}$/.test(next)) onChange(safeColor(next, value));
          }}
          onBlur={() => setDraft(value)}
        />
      </div>
    </div>
  );
}
