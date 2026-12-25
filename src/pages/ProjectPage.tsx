import { Link, useNavigate, useParams } from "react-router-dom";
import { FieldSelect } from "../components/FieldSelect";
import { PageTitle } from "../components/PageTitle";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardFooter } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { useStore } from "../store";
import { STAGES, type Stage } from "../types";

export function ProjectPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const store = useStore();
  const project = store.projects.find((item) => item.id === id);

  if (!project) {
    return <p className="empty">That project is not in the chest.</p>;
  }

  return (
    <div className="narrow">
      <Button
        nativeButton={false}
        render={<Link to="/" />}
        variant="neutral"
        size="sm"
        className="mb-3"
      >
        Back
      </Button>
      <PageTitle>{project.name}</PageTitle>
      <Card className="bg-secondary-background">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            navigate("/board");
          }}
        >
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="project-name">Name</Label>
              <Input
                id="project-name"
                value={project.name}
                onChange={(event) => store.updateProject(project.id, { name: event.target.value })}
              />
            </div>
            <FieldSelect
              id="project-stage"
              label="Stage"
              value={project.stage}
              onValueChange={(value) => store.moveProject(project.id, value as Stage)}
              options={STAGES.map((stage) => ({ value: stage, label: stage }))}
            />
            <FieldSelect
              id="project-fabric"
              label="Fabric"
              value={project.fabricId ?? "none"}
              onValueChange={(value) =>
                store.updateProject(project.id, {
                  fabricId: value === "none" ? null : value,
                })
              }
              options={[
                { value: "none", label: "No fabric yet" },
                ...store.fabrics.map((fabric) => ({ value: fabric.id, label: fabric.name })),
              ]}
            />
            <FieldSelect
              id="project-pattern"
              label="Pattern"
              value={project.patternId ?? "none"}
              onValueChange={(value) =>
                store.updateProject(project.id, {
                  patternId: value === "none" ? null : value,
                })
              }
              options={[
                { value: "none", label: "No pattern yet" },
                ...store.patterns.map((pattern) => ({ value: pattern.id, label: pattern.name })),
              ]}
            />
            <div className="grid gap-2">
              <Label htmlFor="project-next">Next step</Label>
              <Input
                id="project-next"
                value={project.nextStep}
                onChange={(event) =>
                  store.updateProject(project.id, { nextStep: event.target.value })
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="project-stuck">Stuck on</Label>
              <Input
                id="project-stuck"
                value={project.stuckReason}
                placeholder="Only if something is in the way"
                onChange={(event) =>
                  store.updateProject(project.id, { stuckReason: event.target.value })
                }
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit">Done</Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
