import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, BookmarkPlus, Printer } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { SheetPreview } from "@/components/DocumentSheet";
import { Field } from "@/components/editor/fields";
import { BodyForm } from "@/components/editor/forms";
import { PatientPicker } from "@/components/editor/PatientPicker";
import { FolderSelect } from "@/components/folders";
import { KindIcon } from "@/components/kind";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { clinicQuery, documentQuery, patientQuery, saveDocument, templatesQuery, toJson, type Patient } from "@/lib/data";
import { emptyBody, isKind, KIND_INFO, summarize, todayISO, validateBody, type DocBody, type DocContent, type Kind, type PatientSnapshot } from "@/lib/documents";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Aproveita um conteúdo salvo (documento antigo ou modelo), completando o que faltar. */
function reuseBody(kind: Kind, saved: unknown, today: string): DocBody {
  const base = emptyBody(kind, today);
  if (!saved || typeof saved !== "object" || (saved as { kind?: unknown }).kind !== kind) return base;
  const merged = { ...base, ...(saved as object), kind } as DocBody;
  if (merged.kind === "atestado") return { ...merged, inicio: today };
  if (merged.kind === "declaracao") return { ...merged, horaInicio: "", horaFim: "" };
  return merged;
}

export const Route = createFileRoute("/_authenticated/novo/$tipo")({
  validateSearch: (s: Record<string, unknown>): { paciente?: string; repetir?: string; modelo?: string } => {
    const pick = (key: string) => {
      const v = s[key];
      return typeof v === "string" && UUID.test(v) ? v : undefined;
    };
    const paciente = pick("paciente");
    const repetir = pick("repetir");
    const modelo = pick("modelo");
    return { ...(paciente ? { paciente } : {}), ...(repetir ? { repetir } : {}), ...(modelo ? { modelo } : {}) };
  },
  loaderDeps: ({ search }) => ({ paciente: search.paciente, repetir: search.repetir, modelo: search.modelo }),
  head: () => ({ meta: [{ title: "Novo documento — Letra Clara" }, { name: "robots", content: "noindex" }] }),
  loader: async ({ context, params, deps }) => {
    if (!isKind(params.tipo)) throw notFound();
    const kind = params.tipo;
    const qc = context.queryClient;
    const today = todayISO();
    const [, templates, repeated] = await Promise.all([
      qc.ensureQueryData(clinicQuery(context.clinicId)),
      qc.ensureQueryData(templatesQuery(context.clinicId)),
      deps.repetir ? qc.ensureQueryData(documentQuery(deps.repetir)) : null,
    ]);
    const patientId = deps.paciente ?? repeated?.patient_id;
    const patient = patientId ? await qc.ensureQueryData(patientQuery(patientId)).catch(() => null) : null;
    const template = deps.modelo ? templates.find((t) => t.id === deps.modelo) : undefined;
    const body = repeated ? reuseBody(kind, repeated.content.body, today) : template ? reuseBody(kind, template.content, today) : emptyBody(kind, today);
    return { kind, patient, body, today, folderId: repeated?.folder_id ?? null };
  },
  notFoundComponent: () => (
    <div className="py-16 text-center">
      <h1 className="text-2xl font-bold">Não encontramos este documento</h1>
      <Button asChild className="mt-6">
        <Link to="/inicio">Voltar ao início</Link>
      </Button>
    </div>
  ),
  errorComponent: () => (
    <div className="py-16 text-center">
      <h1 className="text-2xl font-bold">Não foi possível abrir</h1>
      <p className="mt-2 text-muted-foreground">Confira a internet e tente de novo.</p>
      <Button asChild className="mt-6">
        <Link to="/inicio">Voltar ao início</Link>
      </Button>
    </div>
  ),
  component: NovoDocumento,
});

function NovoDocumento() {
  const data = Route.useLoaderData();
  const search = Route.useSearch();
  // Um formulário novo a cada combinação de documento, paciente e modelo.
  return <Editor key={`${data.kind}|${search.paciente ?? ""}|${search.repetir ?? ""}|${search.modelo ?? ""}`} />;
}

const snapshot = (p: Patient | null): PatientSnapshot => ({
  name: p?.name ?? "",
  birth_date: p?.birth_date ?? null,
  guardian_name: p?.guardian_name ?? "",
  address: p?.address ?? "",
  cpf: p?.cpf ?? "",
});

function withGuardian(body: DocBody, patient: Patient | null): DocBody {
  if (!patient?.guardian_name) return body;
  if ((body.kind === "atestado" || body.kind === "declaracao") && !body.acompanhante.trim()) return { ...body, acompanhante: patient.guardian_name };
  return body;
}

function Editor() {
  const initial = Route.useLoaderData();
  const { clinicId } = Route.useRouteContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: clinic } = useSuspenseQuery(clinicQuery(clinicId));
  const templates = useQuery(templatesQuery(clinicId));
  const kind = initial.kind;

  const [patient, setPatient] = useState<Patient | null>(initial.patient);
  const [date, setDate] = useState(initial.today);
  const [body, setBody] = useState<DocBody>(() => withGuardian(initial.body, initial.patient));
  // Ao repetir um documento, começa na mesma pasta dele.
  const [folderId, setFolderId] = useState<string | null>(initial.folderId);
  const [templateDialog, setTemplateDialog] = useState(false);
  const [templateName, setTemplateName] = useState("");

  const content: DocContent = { patient: snapshot(patient), date, body };
  const kindTemplates = (templates.data ?? []).filter((t) => t.kind === kind);

  const save = useMutation({
    mutationFn: () => {
      if (!patient) throw new Error("Escolha o paciente.");
      return saveDocument({ clinicId, patientId: patient.id, kind, summary: summarize(body), content, folderId });
    },
    onSuccess: async (id) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["documents"] }),
        queryClient.invalidateQueries({ queryKey: ["folders"] }),
      ]);
      void navigate({ to: "/documentos/$id", params: { id }, search: { imprimir: true } });
    },
    onError: () => toast.error("Não foi possível salvar o documento. Confira a internet e tente de novo."),
  });

  const saveTemplate = useMutation({
    mutationFn: async (name: string) => {
      const clean: DocBody = body.kind === "atestado" || body.kind === "declaracao" ? { ...body, acompanhante: "" } : body;
      const { error } = await supabase.from("templates").insert({ clinic_id: clinicId, kind, name, content: toJson(clean) });
      if (error) throw new Error(error.message);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["templates", clinicId] });
      setTemplateDialog(false);
      setTemplateName("");
      toast.success("Modelo guardado. Ele aparece em “Usar um modelo”.");
    },
    onError: () => toast.error("Não foi possível guardar o modelo."),
  });

  function submit() {
    if (!patient) return void toast.error("Escolha o paciente primeiro.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return void toast.error("Confira a data do documento.");
    const problem = validateBody(body);
    if (problem) return void toast.error(problem);
    save.mutate();
  }

  function onTemplateSubmit(e: FormEvent) {
    e.preventDefault();
    const name = templateName.trim();
    if (!name) return void toast.error("Dê um nome ao modelo.");
    saveTemplate.mutate(name.slice(0, 100));
  }

  return (
    <div>
      <Link to="/inicio" className="mb-4 inline-flex items-center gap-1.5 font-semibold text-primary underline-offset-4 hover:underline">
        <ArrowLeft className="size-4" aria-hidden="true" /> Voltar
      </Link>
      <div className="mb-6 flex items-center gap-4">
        <KindIcon kind={kind} className="size-14" />
        <h1 className="text-3xl font-bold tracking-tight">{KIND_INFO[kind].titulo}</h1>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] xl:grid-cols-[minmax(0,1fr)_minmax(0,30rem)]">
        <div className="space-y-6">
          <section className="rounded-2xl border bg-card p-5 shadow-soft" aria-labelledby="sec-paciente">
            <h2 id="sec-paciente" className="mb-4 text-xl font-bold">
              1. Paciente
            </h2>
            <PatientPicker
              clinicId={clinicId}
              patient={patient}
              onChange={(p) => {
                setPatient(p);
                setBody((b) => withGuardian(b, p));
              }}
            />
          </section>

          <section className="rounded-2xl border bg-card p-5 shadow-soft" aria-labelledby="sec-conteudo">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 id="sec-conteudo" className="text-xl font-bold">
                2. {kind === "receita" ? "Medicamentos" : kind === "exames" ? "Exames" : "Conteúdo"}
              </h2>
              {kindTemplates.length > 0 && (
                <Select
                  value=""
                  onValueChange={(id) => {
                    const t = kindTemplates.find((x) => x.id === id);
                    if (!t) return;
                    setBody(withGuardian(reuseBody(kind, t.content, date), patient));
                    toast.success(`Modelo “${t.name}” aplicado.`);
                  }}
                >
                  <SelectTrigger className="h-11 w-auto min-w-48 bg-card text-base font-semibold" aria-label="Usar um modelo">
                    <SelectValue placeholder="Usar um modelo" />
                  </SelectTrigger>
                  <SelectContent>
                    {kindTemplates.map((t) => (
                      <SelectItem key={t.id} value={t.id} className="py-2.5 text-base">
                        {t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
            <BodyForm value={body} onChange={setBody} clinicId={clinicId} />
          </section>

          <section className="rounded-2xl border bg-card p-5 shadow-soft" aria-labelledby="sec-data">
            <h2 id="sec-data" className="mb-4 text-xl font-bold">
              3. Data
            </h2>
            <Field label="Data do documento" htmlFor="doc-date">
              <Input id="doc-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-48" />
            </Field>
          </section>

          <div className="sticky bottom-20 z-20 space-y-3 rounded-2xl border bg-card p-3 shadow-sheet lg:bottom-4">
            <div className="flex flex-wrap items-center gap-3">
              <label htmlFor="doc-folder" className="font-semibold">
                Guardar na pasta
              </label>
              <FolderSelect id="doc-folder" clinicId={clinicId} value={folderId} onChange={setFolderId} className="flex-1" />
            </div>
            <Button type="button" size="lg" className="w-full" onClick={submit} disabled={save.isPending}>
              <Printer aria-hidden="true" /> {save.isPending ? "Salvando..." : "Salvar e imprimir"}
            </Button>
          </div>
          <Button type="button" size="lg" variant="outline" className="w-full" onClick={() => setTemplateDialog(true)}>
            <BookmarkPlus aria-hidden="true" /> Guardar como modelo
          </Button>
        </div>

        <aside className="lg:sticky lg:top-6" aria-label="Prévia do documento">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-muted-foreground">Como vai sair no papel</h2>
          <SheetPreview clinic={clinic} content={content} />
        </aside>
      </div>

      <Dialog open={templateDialog} onOpenChange={setTemplateDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl">Guardar como modelo</DialogTitle>
            <DialogDescription>O modelo guarda o conteúdo, sem o paciente, para usar de novo com um toque.</DialogDescription>
          </DialogHeader>
          <form onSubmit={onTemplateSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="template-name">Nome do modelo</Label>
              <Input id="template-name" value={templateName} onChange={(e) => setTemplateName(e.target.value)} placeholder="Ex.: Retorno de epilepsia" maxLength={100} autoComplete="off" />
            </div>
            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={() => setTemplateDialog(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={saveTemplate.isPending}>
                {saveTemplate.isPending ? "Guardando..." : "Guardar modelo"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
