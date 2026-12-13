import AppShell from "@/components/AppShell/AppShell";
import DashboardGrid from "@/components/DashboardGrid/DashboardGrid";

export default function Home() {
  return (
    <AppShell sectionId="feed">
      <DashboardGrid />
    </AppShell>
  );
}
