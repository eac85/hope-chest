import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FabricDesigner } from "../components/FabricDesigner";
import { FabricSwatch } from "../components/FabricSwatch";
import { FieldSelect } from "../components/FieldSelect";
import { PageTitle, SectionTitle } from "../components/PageTitle";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { defaultDesign, withArtwork } from "../lib/fabric-design";
import { formatYards, longestPiece, totalYards } from "../lib/format";
import { useStore } from "../store";
import type { Fabric, FabricKind } from "../types";

function blankFabric(): Fabric {
  return withArtwork({
    id: "draft",
    name: "",
    kind: "woven",
    widthIn: 45,
    pieces: [1],
    color: "#476170",
    design: defaultDesign("#476170"),
  });
}

function sameFabric(left: Fabric, right: Fabric) {
  return (
    left.name === right.name &&
    left.kind === right.kind &&
    left.widthIn === right.widthIn &&
    left.pieces.length === right.pieces.length &&
    left.pieces.every((piece, index) => piece === right.pieces[index]) &&
    left.design.motif === right.design.motif &&
    left.design.size === right.design.size &&
    left.design.ground === right.design.ground &&
    left.design.ink === right.design.ink &&
    left.design.accent === right.design.accent
  );
}

export function FabricDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const store = useStore();
  const isNew = id === undefined || id === "new";
  const saved = isNew ? null : store.fabrics.find((item) => item.id === id) ?? null;
  const [draft, setDraft] = useState<Fabric | null>(() => (isNew ? blankFabric() : saved));

  useEffect(() => {
    setDraft(isNew ? blankFabric() : saved);
  }, [id]);

  if (!isNew && !saved) {
    return <p className="empty">That fabric is not in the chest.</p>;
  }

  if (!draft) {
    return <p className="empty">That fabric is not in the chest.</p>;
  }

  const longest = longestPiece(draft.pieces);
  const dirty = isNew || !saved || !sameFabric(draft, saved);
  const canSave = draft.name.trim().length > 0 && dirty;
  const matches = store.patterns.filter(
    (pattern) =>
      pattern.kind === draft.kind &&
      pattern.widthIn <= draft.widthIn &&
      pattern.yardage <= longest,
  );

  function patch(next: Partial<Fabric>) {
    setDraft((current) => (current ? withArtwork({ ...current, ...next }) : current));
  }

  function setYards(value: number) {
    const yards = Number.isFinite(value) ? Math.max(0, value) : 0;
    patch({ pieces: [yards] });
  }

  async function save() {
    if (!draft || !canSave) return;
    const next = {
      name: draft.name.trim(),
      kind: draft.kind,
      widthIn: Math.max(1, draft.widthIn || 1),
      pieces: draft.pieces.length > 0 ? draft.pieces : [0],
      color: draft.design.ground,
      design: draft.design,
    };
    if (isNew) {
      try {
        const fabric = await store.addFabric(next);
        navigate(`/fabric/${fabric.id}`, { replace: true });
      } catch {
        return;
      }
      return;
    }
    if (saved) {
      store.updateFabric(saved.id, next);
      setDraft(withArtwork({ ...draft, ...next, id: saved.id }));
    }
  }

  function remove() {
    if (!saved) return;
    if (!window.confirm(`Remove ${saved.name} from the chest?`)) return;
    store.removeFabric(saved.id);
    navigate("/fabric");
  }

  return (
    <div className="narrow">
      <Button
        nativeButton={false}
        render={<Link to="/fabric" />}
        variant="neutral"
        size="sm"
        className="mb-3"
      >
        Back
      </Button>
      <PageTitle>{draft.name.trim() || (isNew ? "New fabric" : draft.name)}</PageTitle>
      {dirty ? <p className="muted fabric-unsaved">Not saved yet.</p> : null}
      <FabricSwatch fabric={draft} className="swatch detail-swatch" />
      <Card className="bg-secondary-background">
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="fabric-name">Name</Label>
            <Input
              id="fabric-name"
              value={draft.name}
              onChange={(event) => patch({ name: event.target.value })}
            />
          </div>
          <FabricDesigner
            design={draft.design}
            onChange={(design) => patch({ design, color: design.ground })}
          />
          <FieldSelect
            id="fabric-kind"
            label="Kind"
            value={draft.kind}
            onValueChange={(value) => patch({ kind: value as FabricKind })}
            options={[
              { value: "woven", label: "Woven" },
              { value: "knit", label: "Knit" },
            ]}
          />
          <div className="grid gap-2">
            <Label htmlFor="fabric-width">Width in inches</Label>
            <div className="yard-stepper">
              <Button
                type="button"
                variant="neutral"
                size="icon-sm"
                aria-label="Decrease width"
                onClick={() => patch({ widthIn: Math.max(1, draft.widthIn - 1) })}
              >
                −
              </Button>
              <Input
                id="fabric-width"
                type="number"
                min={1}
                value={draft.widthIn}
                onChange={(event) => patch({ widthIn: Number(event.target.value) })}
              />
              <Button
                type="button"
                variant="neutral"
                size="icon-sm"
                aria-label="Increase width"
                onClick={() => patch({ widthIn: draft.widthIn + 1 })}
              >
                +
              </Button>
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="fabric-longest">Longest piece, yards</Label>
            <div className="yard-stepper">
              <Button
                type="button"
                variant="neutral"
                size="icon-sm"
                aria-label="Decrease yards"
                onClick={() => setYards(Math.round((longest - 0.25) * 1000) / 1000)}
              >
                −
              </Button>
              <Input
                id="fabric-longest"
                type="number"
                min={0}
                step={0.125}
                value={longest}
                onChange={(event) => setYards(Number(event.target.value))}
              />
              <Button
                type="button"
                variant="neutral"
                size="icon-sm"
                aria-label="Increase yards"
                onClick={() => setYards(Math.round((longest + 0.25) * 1000) / 1000)}
              >
                +
              </Button>
            </div>
          </div>
          <div className="fabric-actions">
            <Button type="button" onClick={save} disabled={!canSave}>
              Save
            </Button>
            {saved ? (
              <Button type="button" variant="neutral" onClick={remove}>
                Remove
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>
      <p className="facts">
        {formatYards(totalYards(draft.pieces))} yd free, longest piece {formatYards(longest)} yd
      </p>
      <div className="stack">
        <SectionTitle>What can I make?</SectionTitle>
        {matches.length === 0 ? (
          <p className="muted">No patterns fit this piece yet.</p>
        ) : (
          matches.map((pattern) => (
            <Link className="card-link" key={pattern.id} to={`/patterns/${pattern.id}`}>
              <Card size="sm" className="bg-secondary-background">
                <CardHeader>
                  <CardTitle>{pattern.name}</CardTitle>
                  <CardDescription>
                    Needs {formatYards(pattern.yardage)} yd, {pattern.widthIn} in
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
