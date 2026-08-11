import { AppShell } from "@/components/layout/app-shell";
import { Card } from "@/components/ui/card";

export default function SettingsPage() {
  return (
    <AppShell title="Settings">
      <Card className="mx-auto max-w-lg p-8 text-center">
        <p className="text-sm font-medium">Nothing to configure yet.</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Workspace and notification settings will live here.
        </p>
      </Card>
    </AppShell>
  );
}
