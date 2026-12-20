import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle } from "lucide-react";
import { DocumentList, KindTiles, LoadError, PageTitle } from "@/components/kind";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { clinicQuery, documentsQuery } from "@/lib/data";

export const Route = createFileRoute("/_authenticated/inicio")({
  head: () => ({ meta: [{ title: "Início — Letra Clara" }, { name: "robots", content: "noindex" }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(clinicQuery(context.clinicId)),
  component: Inicio,
});

function Inicio() {
  const { clinicId } = Route.useRouteContext();
  const { data: clinic } = useSuspenseQuery(clinicQuery(clinicId));
  const recent = useQuery(documentsQuery(clinicId, { kind: "", search: "", limit: 6 }));
  const headerIncomplete = !clinic.doctor_name.trim() || !clinic.crm.trim();

  return (
    <>
      <PageTitle title="O que você quer fazer?" subtitle="Escolha o documento. Depois é só escolher o paciente e imprimir." />
      {headerIncomplete && (
        <div className="mb-6 flex flex-col gap-3 rounded-2xl bg-warning p-4 text-warning-foreground sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-3 font-medium">
            <AlertTriangle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            Falta preencher o nome e o CRM da médica. Eles aparecem no cabeçalho de todos os documentos.
          </p>
          <Button asChild className="shrink-0">
            <Link to="/configuracoes">Preencher agora</Link>
          </Button>
        </div>
      )}
      <KindTiles />

      <section className="mt-10">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold">Últimos documentos</h2>
          <Link to="/documentos" className="font-semibold text-primary underline-offset-4 hover:underline">
            Ver todos
          </Link>
        </div>
        {recent.isPending && <Skeleton className="h-40 rounded-2xl" />}
        {recent.isError && <LoadError />}
        {recent.data &&
          (recent.data.rows.length > 0 ? (
            <DocumentList rows={recent.data.rows} />
          ) : (
            <p className="rounded-2xl border border-dashed p-6 text-center text-muted-foreground">
              Nenhum documento emitido ainda. Os documentos que você imprimir aparecem aqui para repetir ou reimprimir.
            </p>
          ))}
      </section>
    </>
  );
}
