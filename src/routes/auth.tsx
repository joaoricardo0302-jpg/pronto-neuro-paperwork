import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { MailCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSignedInRedirect } from "@/hooks/use-signed-in-redirect";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Entrar — Letra Clara" },
      { name: "description", content: "Entre no sistema de documentos do consultório." },
      { property: "og:title", content: "Entrar — Letra Clara" },
      { property: "og:description", content: "Entre no sistema de documentos do consultório." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

type Mode = "entrar" | "criar" | "esqueci";

const credentials = z.object({
  email: z.string().trim().email("Digite um e-mail válido.").max(255),
  password: z.string().min(8, "A senha precisa ter pelo menos 8 caracteres.").max(72),
});

function traduzir(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "E-mail ou senha incorretos.";
  if (m.includes("not confirmed")) return "Confirme seu e-mail antes de entrar. Procure a mensagem que enviamos.";
  if (m.includes("already registered")) return "Já existe uma conta com este e-mail. Use a aba Entrar.";
  if (m.includes("weak") || m.includes("pwned") || m.includes("password")) return "Escolha uma senha mais forte (pelo menos 8 caracteres, difícil de adivinhar).";
  if (m.includes("rate") || m.includes("seconds")) return "Muitas tentativas. Espere um minuto e tente de novo.";
  return "Não foi possível concluir. Tente de novo.";
}

function AuthPage() {
  useSignedInRedirect();
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("entrar");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<"" | "confirmar" | "redefinir">("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (mode === "esqueci") {
      const parsed = credentials.shape.email.safeParse(email);
      if (!parsed.success) return void toast.error("Digite um e-mail válido.");
      setBusy(true);
      const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      setBusy(false);
      if (error) return void toast.error(traduzir(error.message));
      setSent("redefinir");
      return;
    }
    const parsed = credentials.safeParse({ email, password });
    if (!parsed.success) return void toast.error(parsed.error.issues[0]?.message ?? "Confira os dados.");
    setBusy(true);
    if (mode === "entrar") {
      const { error } = await supabase.auth.signInWithPassword(parsed.data);
      setBusy(false);
      if (error) return void toast.error(traduzir(error.message));
      void navigate({ to: "/inicio", replace: true });
      return;
    }
    const { data, error } = await supabase.auth.signUp({
      ...parsed.data,
      options: { emailRedirectTo: window.location.origin },
    });
    setBusy(false);
    if (error) return void toast.error(traduzir(error.message));
    if (data.session) void navigate({ to: "/inicio", replace: true });
    else setSent("confirmar");
  }

  async function google() {
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    if (result.redirected) return;
    setBusy(false);
    if (result.error) return void toast.error("Não foi possível entrar com o Google. Tente de novo.");
    void navigate({ to: "/inicio", replace: true });
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10">
      <Link to="/" aria-label="Página inicial">
        <Logo />
      </Link>
      <div className="mt-6 w-full max-w-md rounded-2xl border bg-card p-6 shadow-soft sm:p-8">
        {sent ? (
          <div className="text-center">
            <MailCheck className="mx-auto size-12 text-primary" aria-hidden="true" />
            <h1 className="mt-4 text-2xl font-bold">Confira seu e-mail</h1>
            <p className="mt-2 text-muted-foreground">
              {sent === "confirmar"
                ? `Enviamos uma mensagem para ${email}. Abra e toque no link para confirmar a conta. Depois, volte aqui e entre.`
                : `Se existir uma conta com ${email}, enviamos um link para criar uma senha nova.`}
            </p>
            <Button
              className="mt-6 w-full"
              variant="outline"
              onClick={() => {
                setSent("");
                setMode("entrar");
                setPassword("");
              }}
            >
              Voltar para Entrar
            </Button>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold">
              {mode === "entrar" ? "Entrar" : mode === "criar" ? "Criar conta" : "Esqueci minha senha"}
            </h1>
            <p className="mt-1 text-muted-foreground">
              {mode === "entrar"
                ? "Use o e-mail e a senha do consultório."
                : mode === "criar"
                  ? "Se a médica convidou você, use o mesmo e-mail do convite."
                  : "Digite seu e-mail e enviaremos um link para criar uma senha nova."}
            </p>

            {mode !== "esqueci" && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  onClick={google}
                  disabled={busy}
                  className="mt-6 h-12 w-full gap-2.5 text-sm font-medium border-[#747775] bg-white px-3 text-[#1F1F1F] hover:bg-white/90 hover:text-[#1F1F1F]"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 18, height: 18 }}>
                    <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
                    <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
                  </svg>
                  Continuar com o Google
                </Button>
                <div className="my-5 flex items-center gap-3 text-sm text-muted-foreground">
                  <span className="h-px flex-1 bg-border" />
                  ou com e-mail e senha
                  <span className="h-px flex-1 bg-border" />
                </div>
              </>
            )}

            <form onSubmit={onSubmit} className={mode === "esqueci" ? "mt-6 space-y-4" : "space-y-4"} noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="email">E-mail</Label>
                <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              {mode !== "esqueci" && (
                <div className="space-y-1.5">
                  <Label htmlFor="password">Senha</Label>
                  <Input
                    id="password"
                    type="password"
                    autoComplete={mode === "entrar" ? "current-password" : "new-password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  {mode === "criar" && <p className="text-sm text-muted-foreground">Pelo menos 8 caracteres.</p>}
                </div>
              )}
              <Button type="submit" className="w-full" disabled={busy}>
                {busy ? "Aguarde..." : mode === "entrar" ? "Entrar" : mode === "criar" ? "Criar conta" : "Enviar link"}
              </Button>
            </form>

            <div className="mt-5 flex flex-col items-center gap-2 text-sm">
              {mode === "entrar" && (
                <>
                  <button type="button" className="font-semibold text-primary underline-offset-4 hover:underline" onClick={() => setMode("esqueci")}>
                    Esqueci minha senha
                  </button>
                  <button type="button" className="font-semibold text-primary underline-offset-4 hover:underline" onClick={() => setMode("criar")}>
                    Primeira vez aqui? Criar conta
                  </button>
                </>
              )}
              {mode !== "entrar" && (
                <button type="button" className="font-semibold text-primary underline-offset-4 hover:underline" onClick={() => setMode("entrar")}>
                  Já tenho conta — Entrar
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
