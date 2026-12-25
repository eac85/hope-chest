import { Link } from "react-router-dom";
import { EmptyState } from "../components/EmptyState";
import { PageTitle } from "../components/PageTitle";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { formatYards } from "../lib/format";
import { useStore } from "../store";

export function PatternsPage() {
  const { patterns } = useStore();

  return (
    <>
      <PageTitle>Patterns</PageTitle>
      {patterns.length === 0 ? (
        <EmptyState>No patterns yet. Add the one you want to make next.</EmptyState>
      ) : (
        <div className="pattern-grid">
          {patterns.map((pattern) => (
            <Link className="card-link" key={pattern.id} to={`/patterns/${pattern.id}`}>
              <Card size="sm" className="bg-secondary-background h-full">
                <CardHeader>
                  <CardTitle>{pattern.name}</CardTitle>
                  <CardDescription>
                    {formatYards(pattern.yardage)} yd, {pattern.widthIn} in, {pattern.kind}
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
