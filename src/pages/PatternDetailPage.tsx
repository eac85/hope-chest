import { Link, useParams } from "react-router-dom";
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
import { Textarea } from "../components/ui/textarea";
import { formatYards, longestPiece } from "../lib/format";
import { useStore } from "../store";
import type { FabricKind } from "../types";

export function PatternDetailPage() {
  const { id } = useParams();
  const store = useStore();
  const pattern = store.patterns.find((item) => item.id === id);

  if (!pattern) {
    return <p className="empty">That pattern is not in the chest.</p>;
  }

  const matches = store.fabrics.filter(
    (fabric) =>
      fabric.kind === pattern.kind &&
      fabric.widthIn >= pattern.widthIn &&
      longestPiece(fabric.pieces) >= pattern.yardage,
  );

  return (
    <div className="narrow">
      <Button
        nativeButton={false}
        render={<Link to="/patterns" />}
        variant="neutral"
        size="sm"
        className="mb-3"
      >
        Back
      </Button>
      <PageTitle>{pattern.name}</PageTitle>
      <Card className="bg-secondary-background">
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="pattern-name">Name</Label>
            <Input
              id="pattern-name"
              value={pattern.name}
              onChange={(event) => store.updatePattern(pattern.id, { name: event.target.value })}
            />
          </div>
          <FieldSelect
            id="pattern-kind"
            label="Kind"
            value={pattern.kind}
            onValueChange={(value) =>
              store.updatePattern(pattern.id, { kind: value as FabricKind })
            }
            options={[
              { value: "woven", label: "Woven" },
              { value: "knit", label: "Knit" },
            ]}
          />
          <div className="grid gap-2">
            <Label htmlFor="pattern-yardage">Yardage</Label>
            <Input
              id="pattern-yardage"
              type="number"
              min={0}
              step={0.125}
              value={pattern.yardage}
              onChange={(event) =>
                store.updatePattern(pattern.id, { yardage: Number(event.target.value) })
              }
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="pattern-width">Width in inches</Label>
            <Input
              id="pattern-width"
              type="number"
              min={1}
              value={pattern.widthIn}
              onChange={(event) =>
                store.updatePattern(pattern.id, { widthIn: Number(event.target.value) })
              }
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="pattern-notes">Fit notes</Label>
            <Textarea
              id="pattern-notes"
              value={pattern.fitNotes}
              onChange={(event) =>
                store.updatePattern(pattern.id, { fitNotes: event.target.value })
              }
            />
          </div>
        </CardContent>
      </Card>
      <div className="stack" style={{ marginTop: 20 }}>
        <SectionTitle>Fabric that fits</SectionTitle>
        {matches.length === 0 ? (
          <p className="muted">No fabric in the chest fits this pattern yet.</p>
        ) : (
          matches.map((fabric) => (
            <Link className="card-link" key={fabric.id} to={`/fabric/${fabric.id}`}>
              <Card size="sm" className="bg-secondary-background">
                <CardHeader>
                  <CardTitle>{fabric.name}</CardTitle>
                  <CardDescription>
                    Longest piece {formatYards(longestPiece(fabric.pieces))} yd, {fabric.widthIn} in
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
