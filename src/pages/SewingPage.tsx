import { Link } from "react-router-dom";
import { EmptyState } from "../components/EmptyState";
import { PageTitle } from "../components/PageTitle";
import { Badge } from "../components/ui/badge";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { formatYards } from "../lib/format";
import { useStore } from "../store";

export function SewingPage() {
  const { projects, fabrics } = useStore();
  const active = projects.filter((project) => project.stage !== "Done");

  return (
    <div className="narrow">
      <PageTitle>On the table</PageTitle>
      {active.length === 0 ? (
        <EmptyState>Nothing on the table yet. Start a project.</EmptyState>
      ) : (
        <div className="stack">
          {active.map((project) => {
            const fabric = fabrics.find((item) => item.id === project.fabricId);
            return (
              <Link className="card-link" key={project.id} to={`/projects/${project.id}`}>
                <Card size="sm" className="bg-secondary-background">
                  <CardHeader>
                    <CardTitle>{project.name}</CardTitle>
                    <CardDescription>
                      {fabric
                        ? `${fabric.name}${project.yardsNeeded ? `, ${formatYards(project.yardsNeeded)} yd` : ""}`
                        : "No fabric yet"}
                    </CardDescription>
                  </CardHeader>
                  <CardFooter className="flex flex-wrap gap-2">
                    {project.stuckReason ? (
                      <Badge className="bg-main text-main-foreground">Stuck: {project.stuckReason}</Badge>
                    ) : null}
                    <Badge variant="neutral">{project.stage}</Badge>
                  </CardFooter>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
