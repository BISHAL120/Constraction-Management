import { AppShell } from "@/components/app-shell"
import { StoreHydrator } from "@/components/store-hydrator"

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <StoreHydrator />
      <AppShell>{children}</AppShell>
    </>
  )
}
