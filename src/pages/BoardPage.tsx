import { Link } from "react-router-dom";
import { PageTitle } from "../components/PageTitle";
import { Badge } from "../components/ui/badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { formatYards } from "../lib/format";
import { useStore } from "../store";
import { STAGES } from "../types";

export function BoardPage() {
  const { projects, fabrics } = useStore();

  return (
    <>
      <PageTitle>Everything you're making</PageTitle>
      <div className="board">
        {STAGES.map((stage) => {
          const items = projects.filter((project) => project.stage === stage);
          return (
            <section className={`column${stage === "Done" ? " done" : ""}`} key={stage}>
              <div className="column-head">
                <span>{stage}</span>
                <span className="column-count">{items.length}</span>
              </div>
              {items.map((project) => {
                const fabric = fabrics.find((item) => item.id === project.fabricId);
                return (
                  <Link className="card-link" key={project.id} to={`/projects/${project.id}`}>
                    <Card size="sm" className="bg-secondary-background">
                      <CardHeader>
                        <CardTitle>{project.name}</CardTitle>
                        <CardDescription>
                          {fabric ? fabric.name : "No fabric yet"}
                        </CardDescription>
                        {fabric && project.yardsNeeded ? (
                          <CardDescription>{formatYards(project.yardsNeeded)} yd</CardDescription>
                        ) : null}
                      </CardHeader>
                      {project.stuckReason ? (
                        <div className="px-(--card-spacing)">
                          <Badge className="bg-main text-main-foreground">{project.stuckReason}</Badge>
                        </div>
                      ) : null}
                    </Card>
                  </Link>
                );
              })}
            </section>
          );
        })}
      </div>
    </>
  );
}
