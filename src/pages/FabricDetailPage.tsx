import { Link, useParams } from "react-router-dom";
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
import { formatYards, longestPiece, totalYards } from "../lib/format";
import { useStore } from "../store";
import type { FabricKind } from "../types";

export function FabricDetailPage() {
  const { id } = useParams();
  const store = useStore();
  const fabric = store.fabrics.find((item) => item.id === id);

  if (!fabric) {
    return <p className="empty">That fabric is not in the chest.</p>;
  }

  const longest = longestPiece(fabric.pieces);
  const matches = store.patterns.filter(
    (pattern) =>
      pattern.kind === fabric.kind &&
      pattern.widthIn <= fabric.widthIn &&
      pattern.yardage <= longest,
  );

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
      <PageTitle>{fabric.name}</PageTitle>
      <FabricSwatch fabric={fabric} className="swatch detail-swatch" />
      <Card className="bg-secondary-background">
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="fabric-name">Name</Label>
            <Input
              id="fabric-name"
              value={fabric.name}
              onChange={(event) => store.updateFabric(fabric.id, { name: event.target.value })}
            />
          </div>
          <FabricDesigner
            design={fabric.design}
            onChange={(design) => store.updateFabric(fabric.id, { design, color: design.ground })}
          />
          <FieldSelect
            id="fabric-kind"
            label="Kind"
            value={fabric.kind}
            onValueChange={(value) =>
              store.updateFabric(fabric.id, { kind: value as FabricKind })
            }
            options={[
              { value: "woven", label: "Woven" },
              { value: "knit", label: "Knit" },
            ]}
          />
          <div className="grid gap-2">
            <Label htmlFor="fabric-width">Width in inches</Label>
            <Input
              id="fabric-width"
              type="number"
              min={1}
              value={fabric.widthIn}
              onChange={(event) =>
                store.updateFabric(fabric.id, { widthIn: Number(event.target.value) })
              }
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="fabric-longest">Longest piece, yards</Label>
            <Input
              id="fabric-longest"
              type="number"
              min={0}
              step={0.125}
              value={longest}
              onChange={(event) =>
                store.updateFabric(fabric.id, { pieces: [Number(event.target.value)] })
              }
            />
          </div>
        </CardContent>
      </Card>
      <p className="facts">
        {formatYards(totalYards(fabric.pieces))} yd free, longest piece {formatYards(longest)} yd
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
