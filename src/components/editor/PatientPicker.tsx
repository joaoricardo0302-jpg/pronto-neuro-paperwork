import { useQuery } from "@tanstack/react-query";
import { Pencil, Search, UserPlus } from "lucide-react";
import { useState } from "react";
import { PatientFormDialog } from "@/components/PatientFormDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { patientsQuery, type Patient } from "@/lib/data";
import { formatAge, formatDateShort, todayISO } from "@/lib/documents";

export function PatientPicker({ clinicId, patient, onChange }: { clinicId: string; patient: Patient | null; onChange: (patient: Patient | null) => void }) {
  const [search, setSearch] = useState("");
  const [dialog, setDialog] = useState<"closed" | "new" | "edit">("closed");
  const results = useQuery({ ...patientsQuery(clinicId, search, 8), enabled: !patient });

  if (patient) {
    return (
      <>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-accent/50 p-4">
          <div className="min-w-0">
            <p className="truncate text-lg font-bold">{patient.name}</p>
            <p className="text-sm text-muted-foreground">
              {patient.birth_date ? `${formatAge(patient.birth_date, todayISO())} · nasc. ${formatDateShort(patient.birth_date)}` : "Sem data de nascimento"}
              {patient.guardian_name ? ` · Resp.: ${patient.guardian_name}` : ""}
            </p>
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setDialog("edit")}>
              <Pencil aria-hidden="true" /> Editar
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => onChange(null)}>
              Trocar paciente
            </Button>
          </div>
        </div>
        <PatientFormDialog open={dialog === "edit"} onOpenChange={(o) => setDialog(o ? "edit" : "closed")} clinicId={clinicId} patient={patient} onSaved={onChange} />
      </>
    );
  }

  const rows = results.data?.rows ?? [];
  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Digite o nome do paciente"
          aria-label="Buscar paciente pelo nome"
          className="pl-10"
          autoComplete="off"
        />
      </div>
      {results.isError && <p className="text-sm text-destructive">Não foi possível buscar os pacientes. Confira a internet.</p>}
      {rows.length > 0 && (
        <ul className="divide-y overflow-hidden rounded-xl border bg-card">
          {rows.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => onChange(p)}
                className="flex w-full cursor-pointer flex-col px-4 py-3 text-left hover:bg-accent focus-visible:bg-accent focus-visible:outline-hidden"
              >
                <span className="font-semibold">{p.name}</span>
                <span className="text-sm text-muted-foreground">
                  {p.birth_date ? `${formatAge(p.birth_date, todayISO())} · nasc. ${formatDateShort(p.birth_date)}` : "Sem data de nascimento"}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {results.isSuccess && rows.length === 0 && (
        <p className="text-sm text-muted-foreground">
          {search.trim() ? "Nenhum paciente com esse nome. Cadastre abaixo." : "Ainda não há pacientes cadastrados. Cadastre o primeiro abaixo."}
        </p>
      )}
      <Button type="button" variant="secondary" onClick={() => setDialog("new")}>
        <UserPlus aria-hidden="true" /> Cadastrar novo paciente
      </Button>
      <PatientFormDialog open={dialog === "new"} onOpenChange={(o) => setDialog(o ? "new" : "closed")} clinicId={clinicId} initialName={search.trim()} onSaved={onChange} />
    </div>
  );
}
