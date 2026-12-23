import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Copy, Printer, Trash2 } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import { SheetPreview } from "@/components/DocumentSheet";
import { KindIcon } from "@/components/kind";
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
import { supabase } from "@/integrations/supabase/client";
import { FolderSelect } from "@/components/folders";
import { clinicQuery, documentQuery, myRoleQuery } from "@/lib/data";
import { moveDocumentToFolder } from "@/lib/folders";
import { formatDateShort, KIND_INFO } from "@/lib/documents";

function Missing({ title }: { title: string }) {
  return (
    <div className="py-16 text-center">
      <h1 className="text-2xl font-bold">{title}</h1>
      <Button asChild className="mt-6">
        <Link to="/documentos">Ver o histórico</Link>
      </Button>
    </div>
  );
}

export const Route = createFileRoute("/_authenticated/documentos/$id")({
  validateSearch: (s: Record<string, unknown>): { imprimir?: boolean } =>
    s["imprimir"] === true || s["imprimir"] === "true" ? { imprimir: true } : {},
  head: () => ({
    meta: [{ title: "Documento — Letra Clara" }, { name: "robots", content: "noindex" }],
  }),
  loader: ({ context, params }) =>
    Promise.all([
      context.queryClient.ensureQueryData(documentQuery(params.id)),
      context.queryClient.ensureQueryData(clinicQuery(context.clinicId)),
    ]),
  notFoundComponent: () => <Missing title="Este documento não existe mais" />,
  errorComponent: () => <Missing title="Não foi possível abrir o documento" />,
  component: Documento,
});

function Documento() {
  const { id } = Route.useParams();
  const { imprimir } = Route.useSearch();
  const { clinicId, userId } = Route.useRouteContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: doc } = useSuspenseQuery(documentQuery(id));
  const { data: clinic } = useSuspenseQuery(clinicQuery(clinicId));
  const isOwner = useQuery(myRoleQuery(clinicId, userId)).data === "medica";
  // Abre a janela de impressão logo depois de salvar. O aviso "imprimir" sai do endereço
  // para a janela não abrir de novo ao voltar ou recarregar a página.
  useEffect(() => {
    if (!imprimir) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      void document.fonts.ready.then(() => {
        if (cancelled) return;
        void navigate({ to: "/documentos/$id", params: { id }, search: {}, replace: true });
        window.print();
      });
    }, 200);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [imprimir, id, navigate]);

  const remove = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("documents").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: async () => {
      queryClient.removeQueries({ queryKey: ["document", id] });
      await queryClient.invalidateQueries({ queryKey: ["documents"] });
      toast.success("Documento excluído.");
      void navigate({ to: "/documentos", replace: true });
    },
    onError: () => toast.error("Não foi possível excluir o documento."),
  });

  const move = useMutation({
    mutationFn: (folderId: string | null) => moveDocumentToFolder(id, folderId),
    onSuccess: async (_, folderId) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["document", id] }),
        queryClient.invalidateQueries({ queryKey: ["documents"] }),
        queryClient.invalidateQueries({ queryKey: ["folders"] }),
      ]);
      toast.success(folderId ? "Documento guardado na pasta." : "Documento tirado da pasta.");
    },
    onError: () => toast.error("Não foi possível mudar a pasta."),
  });

  return (
    <div>
      <div className="print:hidden">
        <Link
          to="/documentos"
          className="mb-4 inline-flex items-center gap-1.5 font-semibold text-primary underline-offset-4 hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" /> Histórico
        </Link>
        <div className="mb-5 flex items-center gap-4">
          <KindIcon kind={doc.kind} className="size-14" />
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {KIND_INFO[doc.kind].titulo}
            </h1>
            <p className="text-muted-foreground">
              <Link
                to="/pacientes/$id"
                params={{ id: doc.patient_id }}
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                {doc.content.patient.name}
              </Link>{" "}
              · {formatDateShort(doc.content.date)}
            </p>
          </div>
        </div>
        <div className="mb-6 flex flex-wrap gap-2">
          <Button size="lg" onClick={() => window.print()}>
            <Printer aria-hidden="true" /> Imprimir
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/novo/$tipo" params={{ tipo: doc.kind }} search={{ repetir: doc.id }}>
              <Copy aria-hidden="true" /> Repetir para hoje
            </Link>
          </Button>
          {isOwner && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  size="lg"
                  variant="ghost"
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 aria-hidden="true" /> Excluir
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Excluir este documento?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Ele sai do histórico e não poderá ser recuperado.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={() => remove.mutate()}>Excluir</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <label htmlFor="doc-folder" className="font-semibold">
            Pasta
          </label>
          <FolderSelect
            id="doc-folder"
            clinicId={clinicId}
            value={doc.folder_id ?? null}
            disabled={move.isPending}
            onChange={(folderId) => {
              if (folderId !== (doc.folder_id ?? null)) move.mutate(folderId);
            }}
          />
        </div>
        <p className="mb-4 text-sm text-muted-foreground">
          Na janela de impressão, escolha papel A4 e margens “Nenhuma” ou “Padrão”.
        </p>
      </div>
      <div className="max-w-[210mm] print:max-w-none">
        <SheetPreview clinic={clinic} content={doc.content} />
      </div>
    </div>
  );
}
