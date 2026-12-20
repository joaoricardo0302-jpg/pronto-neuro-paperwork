import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Criar senha nova — Letra Clara" },
      { name: "description", content: "Crie uma senha nova para entrar no sistema do consultório." },
      { property: "og:title", content: "Criar senha nova — Letra Clara" },
      { property: "og:description", content: "Crie uma senha nova para entrar no sistema do consultório." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const navigate = useNavigate();
  const [state, setState] = useState<"checking" | "ready" | "invalid">("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const isRecovery = window.location.hash.includes("type=recovery");
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || (isRecovery && session)) setState("ready");
    });
    void supabase.auth.getSession().then(({ data: s }) => {
      setState((current) => (current === "ready" ? current : s.session && isRecovery ? "ready" : isRecovery ? "checking" : "invalid"));
    });
    const timer = window.setTimeout(() => setState((c) => (c === "checking" ? "invalid" : c)), 6000);
    return () => {
      data.subscription.unsubscribe();
      window.clearTimeout(timer);
    };
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (password.length < 8) return void toast.error("A senha precisa ter pelo menos 8 caracteres.");
    if (password !== confirm) return void toast.error("As duas senhas não são iguais.");
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) return void toast.error("Não foi possível salvar a senha. Escolha uma senha mais forte ou peça um link novo.");
    toast.success("Senha nova salva.");
    void navigate({ to: "/inicio", replace: true });
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10">
      <Logo />
      <div className="mt-6 w-full max-w-md rounded-2xl border bg-card p-6 shadow-soft sm:p-8">
        <h1 className="text-2xl font-bold">Criar senha nova</h1>
        {state === "checking" && <p className="mt-3 text-muted-foreground">Conferindo o link...</p>}
        {state === "invalid" && (
          <>
            <p className="mt-3 text-muted-foreground">Este link não é válido ou já foi usado. Peça um link novo na tela de entrada.</p>
            <Button asChild className="mt-6 w-full">
              <Link to="/auth">Ir para a tela de entrada</Link>
            </Button>
          </>
        )}
        {state === "ready" && (
          <form onSubmit={onSubmit} className="mt-5 space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="new-password">Senha nova</Label>
              <Input id="new-password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="confirm-password">Repita a senha nova</Label>
              <Input id="confirm-password" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            </div>
            <Button type="submit" className="w-full" disabled={busy}>
              {busy ? "Salvando..." : "Salvar senha nova"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
