import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Chips } from "@/components/editor/fields";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { Patient } from "@/lib/data";
import { todayISO } from "@/lib/documents";

const schema = z.object({
  name: z.string().trim().min(2, "Digite o nome completo do paciente.").max(150),
  birth_date: z
    .string()
    .refine((v) => v === "" || (/^\d{4}-\d{2}-\d{2}$/.test(v) && v <= todayISO() && v >= "1900-01-01"), "Confira a data de nascimento."),
  sex: z.enum(["", "F", "M"]),
  cpf: z.string().trim().max(20),
  guardian_name: z.string().trim().max(150),
  phone: z.string().trim().max(60),
  address: z.string().trim().max(250),
  notes: z.string().trim().max(2000),
});
type Form = z.infer<typeof schema>;

const blank: Form = { name: "", birth_date: "", sex: "", cpf: "", guardian_name: "", phone: "", address: "", notes: "" };
const SEX_LABEL: Record<"F" | "M", string> = { F: "Menina", M: "Menino" };

export function PatientFormDialog({
  open,
  onOpenChange,
  clinicId,
  patient,
  initialName,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clinicId: string;
  patient?: Patient | null;
  initialName?: string;
  onSaved?: (patient: Patient) => void;
}) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<Form>(blank);

  useEffect(() => {
    if (!open) return;
    setForm(
      patient
        ? {
            name: patient.name,
            birth_date: patient.birth_date ?? "",
            sex: patient.sex === "F" || patient.sex === "M" ? patient.sex : "",
            cpf: patient.cpf,
            guardian_name: patient.guardian_name,
            phone: patient.phone,
            address: patient.address,
            notes: patient.notes,
          }
        : { ...blank, name: initialName ?? "" },
    );
  }, [open, patient, initialName]);

  const save = useMutation({
    mutationFn: async (values: Form): Promise<Patient> => {
      const row = { ...values, birth_date: values.birth_date || null };
      const q = patient
        ? supabase.from("patients").update({ ...row, updated_at: new Date().toISOString() }).eq("id", patient.id).select().single()
        : supabase.from("patients").insert({ ...row, clinic_id: clinicId }).select().single();
      const { data, error } = await q;
      if (error || !data) throw new Error(error?.message ?? "erro");
      return data;
    },
    onSuccess: async (saved) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["patients"] }),
        queryClient.invalidateQueries({ queryKey: ["patient", saved.id] }),
        queryClient.invalidateQueries({ queryKey: ["documents"] }),
      ]);
      toast.success(patient ? "Dados do paciente atualizados." : "Paciente cadastrado.");
      onOpenChange(false);
      onSaved?.(saved);
    },
    onError: () => toast.error("Não foi possível salvar o paciente. Tente de novo."),
  });

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    e.stopPropagation();
    const parsed = schema.safeParse(form);
    if (!parsed.success) return void toast.error(parsed.error.issues[0]?.message ?? "Confira os dados.");
    save.mutate(parsed.data);
  }

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((f) => ({ ...f, [key]: value }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-xl">{patient ? "Editar paciente" : "Novo paciente"}</DialogTitle>
          <DialogDescription>Só o nome é obrigatório. O restante pode ser preenchido depois.</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="p-name">Nome completo do paciente</Label>
            <Input id="p-name" value={form.name} onChange={(e) => set("name", e.target.value)} autoComplete="off" maxLength={150} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="p-birth">Data de nascimento</Label>
              <Input id="p-birth" type="date" value={form.birth_date} max={todayISO()} onChange={(e) => set("birth_date", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <p className="text-[0.95rem] font-semibold leading-none">Sexo</p>
              <Chips label="Sexo" options={["F", "M"] as const} value={form.sex} allowEmpty onChange={(v) => set("sex", v)} render={(o) => SEX_LABEL[o]} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-guardian">Nome do responsável (mãe, pai...)</Label>
            <Input id="p-guardian" value={form.guardian_name} onChange={(e) => set("guardian_name", e.target.value)} autoComplete="off" maxLength={150} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="p-phone">Telefone</Label>
              <Input id="p-phone" type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="off" maxLength={60} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="p-cpf">CPF do paciente</Label>
              <Input id="p-cpf" inputMode="numeric" value={form.cpf} onChange={(e) => set("cpf", e.target.value)} autoComplete="off" maxLength={20} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-address">Endereço</Label>
            <Input id="p-address" value={form.address} onChange={(e) => set("address", e.target.value)} autoComplete="off" maxLength={250} />
            <p className="text-sm text-muted-foreground">Aparece na receita de controle especial.</p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-notes">Anotações</Label>
            <Textarea id="p-notes" value={form.notes} onChange={(e) => set("notes", e.target.value)} rows={2} maxLength={2000} className="bg-card text-base" />
          </div>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? "Salvando..." : "Salvar paciente"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
