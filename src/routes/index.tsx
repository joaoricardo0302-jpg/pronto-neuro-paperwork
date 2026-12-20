import { createFileRoute, Link } from "@tanstack/react-router";
import { ClipboardList, FileSignature, Pill, Printer, Stethoscope, Users } from "lucide-react";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { useSignedInRedirect } from "@/hooks/use-signed-in-redirect";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Letra Clara — receitas e documentos médicos prontos para imprimir" },
      {
        name: "description",
        content:
          "Sistema simples para o consultório de neuropediatria: receitas, atestados, encaminhamentos e pedidos de exame padronizados, escolhendo termos prontos.",
      },
      { property: "og:title", content: "Letra Clara — receitas e documentos médicos prontos para imprimir" },
      {
        property: "og:description",
        content: "Receitas, atestados, encaminhamentos e pedidos de exame padronizados, sem digitar termos médicos.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const ITEMS = [
  { icon: Pill, title: "Receitas", text: "Simples e de controle especial em 2 vias, com medicamentos e modos de usar prontos." },
  { icon: FileSignature, title: "Atestados e declarações", text: "Para o paciente e para o acompanhante, em poucos toques." },
  { icon: Stethoscope, title: "Encaminhamentos", text: "Terapias e especialidades em uma lista, sem digitar termos médicos." },
  { icon: ClipboardList, title: "Pedidos de exames", text: "Pacotes prontos para as situações mais comuns do consultório." },
  { icon: Users, title: "Pacientes e histórico", text: "Tudo o que foi emitido fica guardado para repetir ou reimprimir." },
  { icon: Printer, title: "Pronto para assinar", text: "Folha A4 padronizada com o cabeçalho da médica." },
];

function Index() {
  useSignedInRedirect();
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
        <Logo />
        <Button asChild variant="outline">
          <Link to="/auth">Entrar</Link>
        </Button>
      </header>
      <main className="mx-auto max-w-5xl px-5 pb-20">
        <section className="py-10 sm:py-16">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">Consultório de neuropediatria</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-bold leading-tight tracking-tight text-balance sm:text-5xl">
            Documentos médicos legíveis, prontos em um minuto.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
            A médica ou a secretária escolhe o paciente, toca nos termos prontos e imprime. Sem letra difícil de ler e sem precisar
            saber escrever os termos médicos.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/auth">Entrar no sistema</Link>
            </Button>
          </div>
        </section>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ITEMS.map((item) => (
            <li key={item.title} className="rounded-2xl border bg-card p-5 shadow-soft">
              <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <item.icon className="size-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-lg font-bold">{item.title}</h2>
              <p className="mt-1 text-muted-foreground">{item.text}</p>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
