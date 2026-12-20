import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Chips } from "@/components/editor/fields";
import { DocumentList, LoadError, PageTitle } from "@/components/kind";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { documentsQuery } from "@/lib/data";
import { isKind, KIND_INFO, KINDS, type Kind } from "@/lib/documents";

const PAGE = 30;

export const Route = createFileRoute("/_authenticated/documentos/")({
  validateSearch: (s: Record<string, unknown>): { tipo?: Kind; q?: string } => {
    const tipo = s["tipo"];
    const q = s["q"];
    return {
      ...(typeof tipo === "string" && isKind(tipo) ? { tipo } : {}),
      ...(typeof q === "string" && q.trim() ? { q: q.slice(0, 100) } : {}),
    };
  },
  head: () => ({ meta: [{ title: "Histórico de documentos — Letra Clara" }, { name: "robots", content: "noindex" }] }),
  component: Documentos,
});

function Documentos() {
  const { clinicId } = Route.useRouteContext();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [text, setText] = useState(search.q ?? "");
  const [limit, setLimit] = useState(PAGE);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const q = text.trim();
      if (q === (search.q ?? "")) return;
      setLimit(PAGE);
      void navigate({ to: ".", search: (prev) => ({ ...(prev.tipo ? { tipo: prev.tipo } : {}), ...(q ? { q } : {}) }), replace: true });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [text, search.q, navigate]);

  const docs = useQuery({ ...documentsQuery(clinicId, { kind: search.tipo ?? "", search: search.q ?? "", limit }), placeholderData: keepPreviousData });
  const filtered = Boolean(search.tipo || search.q);

  return (
    <>
      <PageTitle title="Histórico" subtitle="Tudo o que já foi emitido. Toque em um documento para reimprimir ou repetir." />
      <div className="mb-5 space-y-3">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Buscar pelo nome do paciente" aria-label="Buscar pelo nome do paciente" className="pl-10" maxLength={100} />
        </div>
        <Chips
          label="Tipo de documento"
          options={KINDS}
          value={search.tipo ?? ""}
          allowEmpty
          render={(k) => KIND_INFO[k].plural}
          onChange={(tipo) => {
            setLimit(PAGE);
            void navigate({ to: ".", search: (prev) => ({ ...(prev.q ? { q: prev.q } : {}), ...(tipo ? { tipo } : {}) }), replace: true });
          }}
        />
      </div>

      {docs.isPending && <Skeleton className="h-64 rounded-2xl" />}
      {docs.isError && <LoadError />}
      {docs.data &&
        (docs.data.rows.length === 0 ? (
          <div className="rounded-2xl border border-dashed p-8 text-center">
            <p className="text-muted-foreground">{filtered ? "Nenhum documento encontrado com esses filtros." : "Nenhum documento emitido ainda."}</p>
            {!filtered && (
              <Button asChild className="mt-4">
                <Link to="/inicio">Fazer o primeiro documento</Link>
              </Button>
            )}
          </div>
        ) : (
          <>
            <DocumentList rows={docs.data.rows} />
            <p className="mt-3 text-sm text-muted-foreground" aria-live="polite">
              Mostrando {docs.data.rows.length} de {docs.data.total}.
            </p>
            {docs.data.rows.length < docs.data.total && (
              <Button variant="outline" className="mt-3" onClick={() => setLimit((l) => l + PAGE)} disabled={docs.isFetching}>
                {docs.isFetching ? "Carregando..." : "Mostrar mais"}
              </Button>
            )}
          </>
        ))}
    </>
  );
}
