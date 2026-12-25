import { Link } from "react-router-dom";
import { EmptyState } from "../components/EmptyState";
import { FabricSwatch } from "../components/FabricSwatch";
import { PageTitle } from "../components/PageTitle";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { formatYards, longestPiece, totalYards } from "../lib/format";
import { useStore } from "../store";

export function FabricPage() {
  const { fabrics, patterns } = useStore();
  const navy = fabrics.find((fabric) => fabric.id === "navy-linen") ?? fabrics[0];
  const matches = navy
    ? patterns.filter(
        (pattern) =>
          pattern.kind === navy.kind &&
          pattern.widthIn <= navy.widthIn &&
          pattern.yardage <= longestPiece(navy.pieces),
      )
    : [];

  return (
    <>
      <PageTitle>In the chest</PageTitle>
      {fabrics.length === 0 ? (
        <EmptyState>Nothing in the chest yet. Add the fabric closest to you.</EmptyState>
      ) : (
        <div className="stack">
          <div className="fabric-grid">
            {fabrics.map((fabric) => (
              <Link className="card-link" key={fabric.id} to={`/fabric/${fabric.id}`}>
                <Card size="sm" className="fabric-card bg-secondary-background overflow-hidden pt-0">
                  <FabricSwatch fabric={fabric} className="swatch" />
                  <CardHeader>
                    <CardTitle>{fabric.name}</CardTitle>
                    <p className="fabric-yards">{formatYards(totalYards(fabric.pieces))} yd free</p>
                    <CardDescription>
                      {fabric.pieces.length} {fabric.pieces.length === 1 ? "piece" : "pieces"},{" "}
                      {fabric.widthIn} in
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
          {navy ? (
            <Link className="card-link" to={`/fabric/${navy.id}`}>
              <Card className="bg-main text-main-foreground">
                <CardHeader>
                  <CardTitle>What can I make?</CardTitle>
                  <CardDescription className="text-main-foreground">
                    {matches.length} {matches.length === 1 ? "pattern fits" : "patterns fit"} your{" "}
                    {navy.name.toLowerCase()}.
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ) : null}
        </div>
      )}
    </>
  );
}
