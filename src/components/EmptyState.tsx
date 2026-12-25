import { Card, CardContent } from "./ui/card";

export function EmptyState({ children }: { children: string }) {
  return (
    <Card className="bg-secondary-background">
      <CardContent>
        <p className="empty">{children}</p>
      </CardContent>
    </Card>
  );
}
