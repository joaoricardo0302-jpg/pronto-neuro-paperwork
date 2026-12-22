import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Trash2, UserPlus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { SheetPreview, type ClinicHeader } from "@/components/DocumentSheet";
import { LoadError, PageTitle } from "@/components/kind";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { auditQuery, clinicQuery, myRoleQuery, savedItemsQuery, teamQuery } from "@/lib/data";
import { emptyBody, todayISO, type DocContent } from "@/lib/documents";

export const Route = createFileRoute("/_authenticated/configuracoes")({
  head: () => ({
    meta: [{ title: "Ajustes — Letra Clara" }, { name: "robots", content: "noindex" }],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(clinicQuery(context.clinicId)),
  errorComponent: () => (
    <p className="py-16 text-center text-muted-foreground">
      Não foi possível carregar os ajustes. Confira a internet e tente de novo.
    </p>
  ),
  notFoundComponent: () => (
    <p className="py-16 text-center text-muted-foreground">Nada encontrado.</p>
  ),
  component: Configuracoes,
});

const headerSchema = z.object({
  doctor_name: z.string().trim().min(3, "Digite o nome da médica.").max(150),
  crm: z.string().trim().min(1, "Digite o número do CRM.").max(30),
  crm_uf: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{2}$/, "Digite o estado do CRM com 2 letras (ex.: SP)."),
  rqe: z.string().trim().max(30),
  specialty: z.string().trim().max(120),
  clinic_name: z.string().trim().max(150),
  address: z.string().trim().max(250),
  city: z.string().trim().max(100),
  uf: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^([A-Z]{2})?$/, "Digite o estado com 2 letras (ex.: SP)."),
  cep: z.string().trim().max(12),
  phone: z.string().trim().max(60),
  email: z.union([
    z.literal(""),
    z.string().trim().email("Confira o e-mail do consultório.").max(150),
  ]),
});
type HeaderForm = z.infer<typeof headerSchema>;

const FIELDS: { key: keyof HeaderForm; label: string; placeholder?: string; wide?: boolean }[] = [
  {
    key: "doctor_name",
    label: "Nome da médica (como sai no documento)",
    placeholder: "Dra. Nome Sobrenome",
    wide: true,
  },
  { key: "crm", label: "Número do CRM", placeholder: "123456" },
  { key: "crm_uf", label: "Estado do CRM", placeholder: "SP" },
  { key: "rqe", label: "RQE (opcional)" },
  { key: "specialty", label: "Especialidade" },
  { key: "clinic_name", label: "Nome do consultório (opcional)", wide: true },
  { key: "address", label: "Endereço (rua, número, sala, bairro)", wide: true },
  { key: "city", label: "Cidade" },
  { key: "uf", label: "Estado", placeholder: "SP" },
  { key: "cep", label: "CEP" },
  { key: "phone", label: "Telefone" },
  { key: "email", label: "E-mail do consultório (opcional)", wide: true },
];

const ROLE_LABEL: Record<string, string> = { medica: "Médica", secretaria: "Secretária" };

function Configuracoes() {
  const { clinicId, userId } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const { data: clinic } = useSuspenseQuery(clinicQuery(clinicId));
  const [form, setForm] = useState<HeaderForm>({
    doctor_name: clinic.doctor_name,
    crm: clinic.crm,
    crm_uf: clinic.crm_uf,
    rqe: clinic.rqe,
    specialty: clinic.specialty,
    clinic_name: clinic.clinic_name,
    address: clinic.address,
    city: clinic.city,
    uf: clinic.uf,
    cep: clinic.cep,
    phone: clinic.phone,
    email: clinic.email,
  });

  const isOwner = useQuery(myRoleQuery(clinicId, userId)).data === "medica";

  const save = useMutation({
    mutationFn: async (values: HeaderForm) => {
      const { error } = await supabase
        .from("clinics")
        .update({ ...values, updated_at: new Date().toISOString() })
        .eq("id", clinicId);
      if (error) throw new Error(error.message);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["clinic", clinicId] });
      toast.success("Cabeçalho salvo. Ele já vale para os próximos documentos.");
    },
    onError: () => toast.error("Não foi possível salvar. Tente de novo."),
  });

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!isOwner) return;
    const parsed = headerSchema.safeParse(form);
    if (!parsed.success)
      return void toast.error(parsed.error.issues[0]?.message ?? "Confira os dados.");
    setForm(parsed.data);
    save.mutate(parsed.data);
  }

  const today = todayISO();
  const sample: DocContent = {
    patient: {
      name: "Nome do paciente",
      birth_date: null,
      guardian_name: "",
      address: "",
      cpf: "",
    },
    date: today,
    body: {
      ...emptyBody("declaracao", today),
      kind: "declaracao",
      para: "paciente",
      acompanhante: "",
      parentesco: "mãe",
      horaInicio: "",
      horaFim: "",
      observacoes: "",
    },
  };
  const previewClinic: ClinicHeader = { ...form };

  return (
    <>
      <PageTitle title="Ajustes" />
      <section
        className="grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]"
        aria-labelledby="sec-cabecalho"
      >
        <form onSubmit={onSubmit} className="rounded-2xl border bg-card p-5 shadow-soft" noValidate>
          <h2 id="sec-cabecalho" className="text-xl font-bold">
            Cabeçalho dos documentos
          </h2>
          <p className="mt-1 text-muted-foreground">
            Estes dados aparecem em todos os documentos impressos.
          </p>
          {!isOwner && (
            <p className="mt-3 rounded-xl bg-muted p-3 font-semibold">
              Só a médica pode alterar estes dados
            </p>
          )}
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {FIELDS.map((f) => (
              <div key={f.key} className={f.wide ? "space-y-1.5 sm:col-span-2" : "space-y-1.5"}>
                <Label htmlFor={`h-${f.key}`}>{f.label}</Label>
                <Input
                  id={`h-${f.key}`}
                  value={form[f.key]}
                  placeholder={f.placeholder}
                  onChange={(e) => setForm((prev) => ({ ...prev, [f.key]: e.target.value }))}
                  autoComplete="off"
                  maxLength={250}
                  readOnly={!isOwner}
                />
              </div>
            ))}
          </div>
          {isOwner && (
            <Button type="submit" size="lg" className="mt-6" disabled={save.isPending}>
              {save.isPending ? "Salvando..." : "Salvar cabeçalho"}
            </Button>
          )}
        </form>
        <aside aria-label="Prévia do cabeçalho">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            Como vai sair no papel
          </h3>
          <SheetPreview clinic={previewClinic} content={sample} />
        </aside>
      </section>

      <Team clinicId={clinicId} userId={userId} />
      <SavedItems clinicId={clinicId} />
      {isOwner && <Activity clinicId={clinicId} userId={userId} />}
    </>
  );
}

function Team({ clinicId, userId }: { clinicId: string; userId: string }) {
  const queryClient = useQueryClient();
  const team = useQuery(teamQuery(clinicId));
  const [email, setEmail] = useState("");
  const isOwner =
    team.data?.members.some((m) => m.user_id === userId && m.role === "medica") ?? false;
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["team", clinicId] });

  const invite = useMutation({
    mutationFn: async (address: string) => {
      const { error } = await supabase
        .from("clinic_invites")
        .insert({ clinic_id: clinicId, email: address, role: "secretaria" });
      if (error) throw new Error(error.code === "23505" ? "duplicate" : error.message);
    },
    onSuccess: async () => {
      setEmail("");
      await refresh();
      toast.success("Convite criado. Peça para a pessoa criar a conta com este mesmo e-mail.");
    },
    onError: (e) =>
      toast.error(
        e.message === "duplicate"
          ? "Este e-mail já foi convidado."
          : "Não foi possível convidar. Tente de novo.",
      ),
  });
  const removeInvite = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("clinic_invites").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: refresh,
    onError: () => toast.error("Não foi possível cancelar o convite."),
  });
  const removeMember = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("clinic_members").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: async () => {
      await refresh();
      toast.success("Acesso removido.");
    },
    onError: () => toast.error("Não foi possível remover o acesso."),
  });

  function onInvite(e: FormEvent) {
    e.preventDefault();
    const parsed = z.string().trim().toLowerCase().email().max(255).safeParse(email);
    if (!parsed.success) return void toast.error("Digite um e-mail válido.");
    if (team.data?.members.some((m) => m.email.toLowerCase() === parsed.data))
      return void toast.error("Esta pessoa já faz parte do consultório.");
    invite.mutate(parsed.data);
  }

  return (
    <section
      className="mt-10 rounded-2xl border bg-card p-5 shadow-soft"
      aria-labelledby="sec-equipe"
    >
      <h2 id="sec-equipe" className="text-xl font-bold">
        Quem usa o sistema
      </h2>
      <p className="mt-1 text-muted-foreground">
        Todos aqui veem os mesmos pacientes e documentos.
      </p>
      {team.isPending && <p className="mt-4 text-muted-foreground">Carregando...</p>}
      {team.isError && (
        <div className="mt-4">
          <LoadError />
        </div>
      )}
      {team.data && (
        <>
          <ul className="mt-4 divide-y rounded-xl border">
            {team.data.members.map((m) => (
              <li
                key={m.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3"
              >
                <span className="min-w-0">
                  <span className="block truncate font-semibold">
                    {m.email || "Sem e-mail"}{" "}
                    {m.user_id === userId && (
                      <span className="font-normal text-muted-foreground">(você)</span>
                    )}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {ROLE_LABEL[m.role] ?? m.role}
                  </span>
                </span>
                {isOwner && m.user_id !== userId && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    onClick={() => removeMember.mutate(m.id)}
                    disabled={removeMember.isPending}
                  >
                    Remover acesso
                  </Button>
                )}
              </li>
            ))}
            {team.data.invites.map((i) => (
              <li
                key={i.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3"
              >
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{i.email}</span>
                  <span className="text-sm text-muted-foreground">
                    Convite enviado — aguardando a pessoa criar a conta
                  </span>
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeInvite.mutate(i.id)}
                  disabled={removeInvite.isPending}
                >
                  Cancelar convite
                </Button>
              </li>
            ))}
          </ul>
          {isOwner ? (
            <form onSubmit={onInvite} className="mt-5 space-y-2" noValidate>
              <Label htmlFor="invite-email">
                Convidar a secretária (ou outra pessoa) pelo e-mail
              </Label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  id="invite-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@exemplo.com"
                  autoComplete="off"
                  maxLength={255}
                  className="sm:max-w-sm"
                />
                <Button type="submit" disabled={invite.isPending}>
                  <UserPlus aria-hidden="true" /> {invite.isPending ? "Convidando..." : "Convidar"}
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">
                O sistema não envia e-mail de convite. Avise a pessoa para abrir o sistema e criar a
                conta com este mesmo e-mail: ela entra direto neste consultório.
              </p>
            </form>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              Só a médica pode convidar ou remover pessoas.
            </p>
          )}
        </>
      )}
    </section>
  );
}

const ACTIVITY_LABEL: Record<string, string> = {
  "patients:insert": "Cadastrou um paciente",
  "patients:update": "Alterou o cadastro de um paciente",
  "patients:delete": "Excluiu um paciente",
  "documents:insert": "Emitiu um documento",
  "documents:update": "Alterou um documento",
  "documents:delete": "Excluiu um documento",
};
const activityDate = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });

function Activity({ clinicId, userId }: { clinicId: string; userId: string }) {
  const audit = useQuery(auditQuery(clinicId));
  const team = useQuery(teamQuery(clinicId));
  const who = (id: string | null) => {
    if (!id) return "Sistema";
    if (id === userId) return "Você";
    return (
      team.data?.members.find((m) => m.user_id === id)?.email ||
      "Pessoa que não está mais no consultório"
    );
  };
  return (
    <section
      className="mt-10 rounded-2xl border bg-card p-5 shadow-soft"
      aria-labelledby="sec-atividade"
    >
      <h2 id="sec-atividade" className="text-xl font-bold">
        Atividade recente
      </h2>
      <p className="mt-1 text-muted-foreground">
        Os últimos 50 registros de quem cadastrou, alterou ou excluiu pacientes e documentos.
      </p>
      {audit.isPending && <p className="mt-4 text-muted-foreground">Carregando...</p>}
      {audit.isError && (
        <div className="mt-4">
          <LoadError />
        </div>
      )}
      {audit.data &&
        (audit.data.length > 0 ? (
          <ul className="mt-4 divide-y rounded-xl border">
            {audit.data.map((a) => (
              <li key={a.id} className="px-4 py-2.5">
                <span className="block font-semibold">
                  {ACTIVITY_LABEL[`${a.table_name}:${a.action}`] ?? "Outra alteração"}
                </span>
                <span className="block truncate text-sm text-muted-foreground">
                  {activityDate.format(new Date(a.created_at))} · {who(a.user_id)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-muted-foreground">Nenhuma atividade registrada ainda.</p>
        ))}
    </section>
  );
}

function SavedItems({ clinicId }: { clinicId: string }) {
  const queryClient = useQueryClient();
  const saved = useQuery(savedItemsQuery(clinicId));
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("saved_items").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["saved_items", clinicId] }),
    onError: () => toast.error("Não foi possível apagar."),
  });
  const items = saved.data ?? [];
  if (saved.isPending || items.length === 0) return null;
  return (
    <section
      className="mt-10 rounded-2xl border bg-card p-5 shadow-soft"
      aria-labelledby="sec-guardados"
    >
      <h2 id="sec-guardados" className="text-xl font-bold">
        Medicamentos e modos de usar guardados
      </h2>
      <p className="mt-1 text-muted-foreground">
        O que o consultório acrescentou às listas prontas.
      </p>
      <ul className="mt-4 divide-y rounded-xl border">
        {items.map((s) => {
          const med = (s.data as { med?: unknown } | null)?.med;
          return (
            <li
              key={s.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-2.5"
            >
              <span className="min-w-0">
                <span className="block font-semibold">{s.label}</span>
                <span className="text-sm text-muted-foreground">
                  {s.kind === "medicamento"
                    ? "Medicamento"
                    : `Modo de usar${typeof med === "string" ? ` — ${med}` : ""}`}
                </span>
              </span>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Apagar ${s.label}`}
                onClick={() => remove.mutate(s.id)}
                disabled={remove.isPending}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
