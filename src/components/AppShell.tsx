import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getRouteApi, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { FileText, FolderHeart, Home, LogOut, Settings, Users } from "lucide-react";
import { type ReactNode } from "react";
import { toast } from "sonner";
import { Logo } from "@/components/Logo";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useIdleSignOut } from "@/hooks/use-idle-sign-out";
import { supabase } from "@/integrations/supabase/client";
import { pendingInvitesQuery } from "@/lib/data";
import { forgetClinic } from "@/lib/session";

const route = getRouteApi("/_authenticated");

const NAV = [
  { to: "/inicio", label: "Início", icon: Home },
  { to: "/pacientes", label: "Pacientes", icon: Users },
  { to: "/documentos", label: "Histórico", icon: FileText },
  { to: "/modelos", label: "Modelos", icon: FolderHeart },
  { to: "/configuracoes", label: "Ajustes", icon: Settings },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const { userEmail, userId } = route.useRouteContext();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const router = useRouter();
  const invites = useQuery(pendingInvitesQuery(userId));

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    forgetClinic(userId);
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  }

  useIdleSignOut(() => {
    void signOut().then(() => toast.info("Sua sessão foi encerrada após 30 minutos sem uso. Entre de novo para continuar."));
  });

  async function accept(inviteId: string) {
    const { error } = await supabase.rpc("accept_invite", { p_invite_id: inviteId });
    if (error) return void toast.error("Não foi possível aceitar o convite. Tente de novo.");
    forgetClinic(userId);
    queryClient.clear();
    toast.success("Pronto! Você agora faz parte do consultório.");
    await router.invalidate();
    void navigate({ to: "/inicio" });
  }

  return (
    <div className="min-h-screen bg-background lg:pl-64 print:pl-0">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r bg-sidebar p-4 lg:flex print:hidden">
        <Link to="/inicio" className="px-2 py-2" aria-label="Início">
          <Logo />
        </Link>
        <nav className="mt-6 flex flex-1 flex-col gap-1" aria-label="Menu principal">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="flex items-center gap-3 rounded-xl px-3 py-3 font-semibold text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              activeProps={{ className: "bg-sidebar-accent text-sidebar-accent-foreground" }}
            >
              <item.icon className="size-5 shrink-0" aria-hidden="true" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="border-t pt-3">
          <p className="truncate px-2 text-sm text-muted-foreground" title={userEmail}>
            {userEmail}
          </p>
          <Button variant="ghost" className="mt-1 w-full justify-start px-2" onClick={signOut}>
            <LogOut aria-hidden="true" /> Sair
          </Button>
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between border-b bg-background/95 px-4 py-2.5 backdrop-blur-sm lg:hidden print:hidden">
        <Link to="/inicio" aria-label="Início">
          <Logo />
        </Link>
        <Button variant="ghost" size="sm" onClick={signOut}>
          <LogOut aria-hidden="true" /> Sair
        </Button>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pb-28 pt-5 sm:px-6 lg:px-8 lg:pb-12 lg:pt-8 print:m-0 print:max-w-none print:p-0">
        {(invites.data ?? []).map((invite) => (
          <div
            key={invite.invite_id}
            className="mb-5 flex flex-col gap-3 rounded-2xl border border-primary/30 bg-accent p-4 text-accent-foreground sm:flex-row sm:items-center sm:justify-between print:hidden"
          >
            <p>
              <strong>{invite.doctor_name || invite.clinic_name || "Um consultório"}</strong> convidou você para trabalhar no mesmo
              consultório.
            </p>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button className="shrink-0">Aceitar convite</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Entrar neste consultório?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Você passará a ver os pacientes e documentos do consultório que convidou. Os pacientes cadastrados por você até
                    agora deixam de aparecer na sua conta.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Agora não</AlertDialogCancel>
                  <AlertDialogAction onClick={() => void accept(invite.invite_id)}>Aceitar convite</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        ))}
        {children}
      </main>

      <nav
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-card pb-[env(safe-area-inset-bottom)] lg:hidden print:hidden"
        aria-label="Menu principal"
      >
        {NAV.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="flex min-w-0 flex-col items-center gap-0.5 px-1 py-2 text-xs font-semibold text-muted-foreground"
            activeProps={{ className: "text-primary" }}
          >
            <item.icon className="size-6" aria-hidden="true" />
            <span className="truncate">{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
