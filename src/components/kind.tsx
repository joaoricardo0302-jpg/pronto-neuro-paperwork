import { ClipboardList, FileSignature, FileText, Pill, Stethoscope, UserCheck, type LucideIcon } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { FolderTag } from "@/components/folders";
import type { DocumentListItem } from "@/lib/data";
import { formatDateShort, KIND_INFO, KINDS, type Kind } from "@/lib/documents";
import { cn } from "@/lib/utils";

export const KIND_STYLE: Record<Kind, { icon: LucideIcon; tint: string }> = {
  receita: { icon: Pill, tint: "bg-chart-1/12 text-chart-1" },
  atestado: { icon: FileSignature, tint: "bg-chart-5/12 text-chart-5" },
  declaracao: { icon: UserCheck, tint: "bg-chart-3/12 text-chart-3" },
  encaminhamento: { icon: Stethoscope, tint: "bg-chart-2/12 text-chart-2" },
  exames: { icon: ClipboardList, tint: "bg-chart-4/12 text-chart-4" },
  relatorio: { icon: FileText, tint: "bg-chart-6/12 text-chart-6" },
};

export function KindIcon({ kind, className }: { kind: Kind; className?: string }) {
  const { icon: Icon, tint } = KIND_STYLE[kind];
  return (
    <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl", tint, className)}>
      <Icon className="size-[55%]" aria-hidden="true" />
    </span>
  );
}

/** Botões grandes para começar um documento, opcionalmente já com o paciente. */
export function KindTiles({ patientId, compact }: { patientId?: string; compact?: boolean }) {
  return (
    <ul className={cn("grid gap-3", compact ? "grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2 xl:grid-cols-3")}>
      {KINDS.map((kind) => (
        <li key={kind}>
          <Link
            to="/novo/$tipo"
            params={{ tipo: kind }}
            search={patientId ? { paciente: patientId } : {}}
            className={cn(
              "flex h-full items-center gap-4 rounded-2xl border bg-card shadow-soft transition-colors hover:border-primary/50 hover:bg-accent/40 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring",
              compact ? "p-3" : "p-5",
            )}
          >
            <KindIcon kind={kind} className={compact ? "size-10" : "size-14"} />
            <span className="min-w-0">
              <span className={cn("block font-bold leading-tight", compact ? "text-base" : "text-xl")}>{KIND_INFO[kind].titulo}</span>
              {!compact && <span className="mt-0.5 block text-muted-foreground">{KIND_INFO[kind].descricao}</span>}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function DocumentList({
  rows,
  showPatient = true,
  folderNames,
}: {
  rows: DocumentListItem[];
  showPatient?: boolean;
  /** Nome de cada pasta pelo id, para mostrar a etiqueta da pasta em cada documento. */
  folderNames?: ReadonlyMap<string, string>;
}) {
  return (
    <ul className="divide-y overflow-hidden rounded-2xl border bg-card shadow-soft">
      {rows.map((doc) => (
        <li key={doc.id}>
          <Link
            to="/documentos/$id"
            params={{ id: doc.id }}
            className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 hover:bg-accent/50 focus-visible:bg-accent/50 focus-visible:outline-hidden"
          >
            <KindIcon kind={doc.kind} />
            <span className="min-w-0">
              <span className="block truncate font-bold">{showPatient ? doc.patient_name : KIND_INFO[doc.kind].titulo}</span>
              <span className="block truncate text-sm text-muted-foreground">
                {showPatient ? `${KIND_INFO[doc.kind].titulo}${doc.summary ? ` · ${doc.summary}` : ""}` : doc.summary}
              </span>
            </span>
            <span className="flex shrink-0 flex-col items-end gap-1">
              <span className="text-sm tabular-nums text-muted-foreground">{formatDateShort(doc.issued_on)}</span>
              {doc.folder_id && folderNames?.get(doc.folder_id) && <FolderTag name={folderNames.get(doc.folder_id) ?? ""} />}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function PageTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3 print:hidden">
      <div className="min-w-0">
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function LoadError({ message = "Não foi possível carregar. Confira a internet e tente de novo." }: { message?: string }) {
  return <p className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-destructive">{message}</p>;
}
