import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ChevronRight, Search, UserPlus } from "lucide-react";
import { useEffect, useState } from "react";
import { LoadError, PageTitle } from "@/components/kind";
import { PatientFormDialog } from "@/components/PatientFormDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { patientsQuery } from "@/lib/data";
import { formatAge, formatDateShort, todayISO } from "@/lib/documents";

const PAGE = 40;

export const Route = createFileRoute("/_authenticated/pacientes/")({
  validateSearch: (s: Record<string, unknown>): { q?: string } => {
    const q = s["q"];
    return typeof q === "string" && q.trim() ? { q: q.slice(0, 100) } : {};
  },
  head: () => ({ meta: [{ title: "Pacientes — Letra Clara" }, { name: "robots", content: "noindex" }] }),
  component: Pacientes,
});

function Pacientes() {
  const { clinicId } = Route.useRouteContext();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const go = useNavigate();
  const [text, setText] = useState(search.q ?? "");
  const [limit, setLimit] = useState(PAGE);
  const [dialog, setDialog] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const q = text.trim();
      if (q === (search.q ?? "")) return;
      setLimit(PAGE);
      void navigate({ to: ".", search: q ? { q } : {}, replace: true });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [text, search.q, navigate]);

  const patients = useQuery({ ...patientsQuery(clinicId, search.q ?? "", limit), placeholderData: keepPreviousData });

  return (
    <>
      <PageTitle
        title="Pacientes"
        action={
          <Button size="lg" onClick={() => setDialog(true)}>
            <UserPlus aria-hidden="true" /> Novo paciente
          </Button>
        }
      />
      <div className="relative mb-5 max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Buscar pelo nome" aria-label="Buscar paciente pelo nome" className="pl-10" maxLength={100} />
      </div>

      {patients.isPending && <Skeleton className="h-64 rounded-2xl" />}
      {patients.isError && <LoadError />}
      {patients.data &&
        (patients.data.rows.length === 0 ? (
          <div className="rounded-2xl border border-dashed p-8 text-center">
            <p className="text-muted-foreground">{search.q ? `Nenhum paciente com “${search.q}”.` : "Nenhum paciente cadastrado ainda."}</p>
            <Button className="mt-4" onClick={() => setDialog(true)}>
              <UserPlus aria-hidden="true" /> Cadastrar paciente
            </Button>
          </div>
        ) : (
          <>
            <ul className="divide-y overflow-hidden rounded-2xl border bg-card shadow-soft">
              {patients.data.rows.map((p) => (
                <li key={p.id}>
                  <Link
                    to="/pacientes/$id"
                    params={{ id: p.id }}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 hover:bg-accent/50 focus-visible:bg-accent/50 focus-visible:outline-hidden"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-bold">{p.name}</span>
                      <span className="block truncate text-sm text-muted-foreground">
                        {p.birth_date ? `${formatAge(p.birth_date, todayISO())} · nasc. ${formatDateShort(p.birth_date)}` : "Sem data de nascimento"}
                        {p.guardian_name ? ` · Resp.: ${p.guardian_name}` : ""}
                      </span>
                    </span>
                    <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-muted-foreground" aria-live="polite">
              Mostrando {patients.data.rows.length} de {patients.data.total}.
            </p>
            {patients.data.rows.length < patients.data.total && (
              <Button variant="outline" className="mt-3" onClick={() => setLimit((l) => l + PAGE)} disabled={patients.isFetching}>
                {patients.isFetching ? "Carregando..." : "Mostrar mais"}
              </Button>
            )}
          </>
        ))}

      <PatientFormDialog
        open={dialog}
        onOpenChange={setDialog}
        clinicId={clinicId}
        initialName={text.trim()}
        onSaved={(p) => void go({ to: "/pacientes/$id", params: { id: p.id } })}
      />
    </>
  );
}
