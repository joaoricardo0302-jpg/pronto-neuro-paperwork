import { useQuery } from "@tanstack/react-query";
import { Pencil, Search, UserPlus } from "lucide-react";
import { useEffect, useState } from "react";
import { PatientFormDialog } from "@/components/PatientFormDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { patientsQuery, type Patient } from "@/lib/data";
import { formatAge, formatDateShort, todayISO } from "@/lib/documents";

/** Quantas letras é preciso digitar antes de buscar: a lista de pacientes nunca aparece inteira. */
const MIN_LETRAS = 2;

export function PatientPicker({ clinicId, patient, onChange }: { clinicId: string; patient: Patient | null; onChange: (patient: Patient | null) => void }) {
  const [search, setSearch] = useState("");
  const [termo, setTermo] = useState("");
  const [dialog, setDialog] = useState<"closed" | "new" | "edit">("closed");

  // Espera a pessoa parar de digitar antes de consultar o banco.
  useEffect(() => {
    const t = setTimeout(() => setTermo(search.trim()), 250);
    return () => clearTimeout(t);
  }, [search]);

  const buscando = termo.length >= MIN_LETRAS;
  const results = useQuery({ ...patientsQuery(clinicId, termo, 8), enabled: !patient && buscando });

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

  const rows = buscando ? (results.data?.rows ?? []) : [];
  const digitado = search.trim();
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
          maxLength={150}
        />
      </div>
      {!buscando && <p className="text-sm text-muted-foreground">Digite pelo menos {MIN_LETRAS} letras do nome para encontrar o paciente.</p>}
      {buscando && results.isError && <p className="text-sm text-destructive">Não foi possível buscar os pacientes. Confira a internet.</p>}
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
      {buscando && results.isSuccess && rows.length === 0 && <p className="text-sm text-muted-foreground">Nenhum paciente com esse nome. Cadastre abaixo.</p>}
      <Button type="button" variant="secondary" onClick={() => setDialog("new")} className="h-auto min-h-10 whitespace-normal text-left">
        <UserPlus aria-hidden="true" /> {digitado.length >= MIN_LETRAS && buscando && results.isSuccess && rows.length === 0 ? `Cadastrar “${digitado}” como novo paciente` : "Cadastrar novo paciente"}
      </Button>
      <PatientFormDialog
        open={dialog === "new"}
        onOpenChange={(o) => setDialog(o ? "new" : "closed")}
        clinicId={clinicId}
        initialName={digitado}
        onSaved={(p) => {
          setSearch("");
          onChange(p);
        }}
      />
    </div>
  );
}
