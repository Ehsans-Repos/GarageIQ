import { AppShell } from "@/components/app-shell";
import { PwaInstallPrompt } from "@/components/pwa-install-prompt";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell>
      {children}
      <PwaInstallPrompt />
    </AppShell>
  );
}
