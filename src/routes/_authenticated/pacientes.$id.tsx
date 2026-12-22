import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DocumentList, KindTiles, LoadError } from "@/components/kind";
import { PatientFormDialog } from "@/components/PatientFormDialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { myRoleQuery, patientDocumentsQuery, patientQuery } from "@/lib/data";
import { formatAge, formatDateShort, todayISO } from "@/lib/documents";

function Missing({ title }: { title: string }) {
  return (
    <div className="py-16 text-center">
      <h1 className="text-2xl font-bold">{title}</h1>
      <Button asChild className="mt-6">
        <Link to="/pacientes">Ver os pacientes</Link>
      </Button>
    </div>
  );
}

export const Route = createFileRoute("/_authenticated/pacientes/$id")({
  head: () => ({
    meta: [{ title: "Paciente — Letra Clara" }, { name: "robots", content: "noindex" }],
  }),
  loader: ({ context, params }) => context.queryClient.ensureQueryData(patientQuery(params.id)),
  notFoundComponent: () => <Missing title="Este paciente não existe mais" />,
  errorComponent: () => <Missing title="Não foi possível abrir o paciente" />,
  component: Paciente,
});

function Paciente() {
  const { id } = Route.useParams();
  const { clinicId, userId } = Route.useRouteContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: patient } = useSuspenseQuery(patientQuery(id));
  const docs = useQuery(patientDocumentsQuery(id));
  const [editing, setEditing] = useState(false);
  const isOwner = useQuery(myRoleQuery(clinicId, userId)).data === "medica";
  const hasDocuments = (docs.data?.length ?? 0) > 0;

  const remove = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("patients").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: async () => {
      queryClient.removeQueries({ queryKey: ["patient", id] });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["patients"] }),
        queryClient.invalidateQueries({ queryKey: ["documents"] }),
      ]);
      toast.success("Paciente excluído.");
      void navigate({ to: "/pacientes", replace: true });
    },
    onError: () =>
      toast.error(
        "Não foi possível excluir o paciente. Se ele tiver documentos emitidos, não pode ser excluído.",
      ),
  });

  const details = [
    patient.birth_date
      ? `${formatAge(patient.birth_date, todayISO())} · nascimento em ${formatDateShort(patient.birth_date)}`
      : "",
    patient.guardian_name ? `Responsável: ${patient.guardian_name}` : "",
    patient.phone ? `Telefone: ${patient.phone}` : "",
    patient.cpf ? `CPF: ${patient.cpf}` : "",
    patient.address ? `Endereço: ${patient.address}` : "",
  ].filter(Boolean);

  return (
    <div>
      <Link
        to="/pacientes"
        className="mb-4 inline-flex items-center gap-1.5 font-semibold text-primary underline-offset-4 hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> Pacientes
      </Link>
      <section className="rounded-2xl border bg-card p-5 shadow-soft">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-3xl font-bold tracking-tight">{patient.name}</h1>
            {details.length > 0 ? (
              <ul className="mt-2 space-y-0.5 text-muted-foreground">
                {details.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-muted-foreground">Sem outros dados cadastrados.</p>
            )}
            {patient.notes && (
              <p className="mt-3 whitespace-pre-line rounded-xl bg-muted p-3">{patient.notes}</p>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setEditing(true)}>
              <Pencil aria-hidden="true" /> Editar
            </Button>
            {isOwner && docs.data && !hasDocuments && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" className="text-destructive hover:text-destructive">
                    <Trash2 aria-hidden="true" /> Excluir
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Excluir {patient.name}?</AlertDialogTitle>
                    <AlertDialogDescription>
                      O cadastro deste paciente sai do sistema e não poderá ser recuperado.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={() => remove.mutate()}>
                      Excluir paciente
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        </div>
        {isOwner && hasDocuments && (
          <p className="mt-4 rounded-xl bg-muted p-3 text-sm">
            Este paciente tem documentos emitidos e não pode ser excluído.
          </p>
        )}
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-xl font-bold">Novo documento para este paciente</h2>
        <KindTiles patientId={patient.id} compact />
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-xl font-bold">Documentos já emitidos</h2>
        {docs.isPending && <Skeleton className="h-32 rounded-2xl" />}
        {docs.isError && <LoadError />}
        {docs.data &&
          (docs.data.length > 0 ? (
            <DocumentList rows={docs.data} showPatient={false} />
          ) : (
            <p className="rounded-2xl border border-dashed p-6 text-center text-muted-foreground">
              Nenhum documento emitido para este paciente ainda.
            </p>
          ))}
      </section>

      <PatientFormDialog
        open={editing}
        onOpenChange={setEditing}
        clinicId={clinicId}
        patient={patient}
      />
    </div>
  );
}
