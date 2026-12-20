import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { supabase } from "@/integrations/supabase/client";
import { rememberClinic, rememberedClinic } from "@/lib/session";


export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    const user = data.user;
    if (!user) throw redirect({ to: "/auth" });
    let clinicId = rememberedClinic(user.id);
    if (!clinicId) {
      const { data: id, error } = await supabase.rpc("ensure_clinic");
      if (error || !id) throw new Error("Não foi possível abrir o consultório. Tente de novo.");
      clinicId = id;
      rememberClinic(user.id, id);
    }
    return { userId: user.id, userEmail: user.email ?? "", clinicId };
  },
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}
