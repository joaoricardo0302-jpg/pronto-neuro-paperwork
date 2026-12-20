import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { KindIcon, PageTitle } from "@/components/kind";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { templatesQuery } from "@/lib/data";
import { isKind, KIND_INFO, KINDS, summarize, type DocBody } from "@/lib/documents";

export const Route = createFileRoute("/_authenticated/modelos")({
  head: () => ({ meta: [{ title: "Modelos — Letra Clara" }, { name: "robots", content: "noindex" }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(templatesQuery(context.clinicId)),
  errorComponent: () => <p className="py-16 text-center text-muted-foreground">Não foi possível carregar os modelos. Confira a internet e tente de novo.</p>,
  notFoundComponent: () => <p className="py-16 text-center text-muted-foreground">Nada encontrado.</p>,
  component: Modelos,
});

function Modelos() {
  const { clinicId } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const { data: templates } = useSuspenseQuery(templatesQuery(clinicId));

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("templates").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["templates", clinicId] });
      toast.success("Modelo apagado.");
    },
    onError: () => toast.error("Não foi possível apagar o modelo."),
  });

  return (
    <>
      <PageTitle title="Modelos" subtitle="Documentos que se repetem muito, prontos para usar com um toque." />
      {templates.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-8 text-center">
          <p className="mx-auto max-w-lg text-muted-foreground">
            Ainda não há modelos. Para criar um, monte um documento normalmente e toque em <strong>“Guardar como modelo”</strong>, ao lado do botão de
            imprimir.
          </p>
          <Button asChild className="mt-4">
            <Link to="/inicio">Fazer um documento</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-8">
          {KINDS.filter((k) => templates.some((t) => t.kind === k)).map((kind) => (
            <section key={kind}>
              <h2 className="mb-3 text-xl font-bold">{KIND_INFO[kind].plural}</h2>
              <ul className="divide-y overflow-hidden rounded-2xl border bg-card shadow-soft">
                {templates
                  .filter((t) => t.kind === kind && isKind(t.kind))
                  .map((t) => {
                    const body = t.content as unknown as DocBody;
                    const resumo = body && typeof body === "object" && body.kind === kind ? summarize(body) : "";
                    return (
                      <li key={t.id} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 px-4 py-3 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
                        <KindIcon kind={kind} />
                        <div className="min-w-0">
                          <p className="truncate font-bold">{t.name}</p>
                          {resumo && <p className="truncate text-sm text-muted-foreground">{resumo}</p>}
                        </div>
                        <div className="col-span-2 flex gap-2 sm:col-span-1">
                          <Button asChild>
                            <Link to="/novo/$tipo" params={{ tipo: kind }} search={{ modelo: t.id }}>
                              Usar
                            </Link>
                          </Button>
                          <Button variant="ghost" size="icon" aria-label={`Apagar o modelo ${t.name}`} onClick={() => remove.mutate(t.id)} disabled={remove.isPending}>
                            <Trash2 aria-hidden="true" />
                          </Button>
                        </div>
                      </li>
                    );
                  })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
