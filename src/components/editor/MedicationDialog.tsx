import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Search, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Chips, Field } from "@/components/editor/fields";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import {
  CATEGORIAS_MEDICAMENTO,
  CONTROLE_INFO,
  DURACOES,
  FREQUENCIAS,
  INSTRUCOES,
  MEDICAMENTOS,
  QUANTIDADES,
  UNIDADES_DOSE,
  VIAS,
  type Controle,
  type Medicamento,
} from "@/lib/catalog";
import { savedItemsQuery, toJson } from "@/lib/data";
import { buildPosologia, type PosologiaParts, type ReceitaItem } from "@/lib/documents";

const CONTROLES: Controle[] = ["simples", "C1", "B", "A"];
const isControle = (v: unknown): v is Controle => typeof v === "string" && (CONTROLES as string[]).includes(v);

function unidadeDe(apresentacao: string): string {
  const a = apresentacao.toLowerCase();
  if (a.includes("gotas")) return "gota";
  if (a.includes("cápsula")) return "cápsula";
  if (a.includes("comprimido")) return "comprimido";
  if (a.includes("sachê")) return "sachê";
  return "mL";
}

const normalizar = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function MedicationDialog({
  open,
  onOpenChange,
  clinicId,
  editing,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clinicId: string;
  editing: ReceitaItem | null;
  onSave: (item: ReceitaItem) => void;
}) {
  const queryClient = useQueryClient();
  const saved = useQuery(savedItemsQuery(clinicId));
  const [med, setMed] = useState<Medicamento | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [search, setSearch] = useState("");
  const [categoria, setCategoria] = useState<string>("");
  const [apresentacao, setApresentacao] = useState("");
  const [controle, setControle] = useState<Controle>("simples");
  const [parts, setParts] = useState<PosologiaParts>({ quantidade: "", unidade: "comprimido", via: "Uso oral", frequencia: "", duracao: "", instrucao: "" });
  const [posologia, setPosologia] = useState("");
  const [quantidade, setQuantidade] = useState("");
  const [guardar, setGuardar] = useState(false);

  const proprios = useMemo<Medicamento[]>(
    () =>
      (saved.data ?? [])
        .filter((s) => s.kind === "medicamento")
        .map((s) => {
          const d = (s.data ?? {}) as { apresentacoes?: unknown; controle?: unknown };
          return {
            nome: s.label,
            categoria: "Meus medicamentos",
            apresentacoes: Array.isArray(d.apresentacoes) ? d.apresentacoes.filter((a): a is string => typeof a === "string") : [],
            controle: isControle(d.controle) ? d.controle : "simples",
          };
        }),
    [saved.data],
  );
  const todos = useMemo(() => [...proprios, ...MEDICAMENTOS], [proprios]);

  useEffect(() => {
    if (!open) return;
    setSearch("");
    setCategoria("");
    setGuardar(false);
    if (editing) {
      const found = todos.find((m) => m.nome === editing.nome);
      setMed(found ?? { nome: editing.nome, categoria: "", apresentacoes: editing.apresentacao ? [editing.apresentacao] : [], controle: editing.controle });
      setIsNew(false);
      setApresentacao(editing.apresentacao);
      setControle(editing.controle);
      setParts((p) => ({ ...p, via: editing.via, quantidade: "", frequencia: "", duracao: "", instrucao: "" }));
      setPosologia(editing.posologia);
      setQuantidade(editing.quantidade);
    } else {
      setMed(null);
      setIsNew(false);
    }
    // Só ao abrir: a lista de medicamentos não deve reiniciar o formulário.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editing]);

  function escolher(m: Medicamento, novo: boolean) {
    const primeira = m.apresentacoes[0] ?? "";
    setMed(m);
    setIsNew(novo);
    setApresentacao(primeira);
    setControle(m.controle);
    setParts({ quantidade: "", unidade: unidadeDe(primeira), via: "Uso oral", frequencia: "", duracao: "", instrucao: "" });
    setPosologia("");
    setQuantidade("");
  }

  function mudarParte(patch: Partial<PosologiaParts>) {
    const next = { ...parts, ...patch };
    setParts(next);
    setPosologia(buildPosologia(next));
  }

  const posologiasSalvas = (saved.data ?? []).filter((s) => s.kind === "posologia" && (s.data as { med?: unknown } | null)?.med === med?.nome);

  const removerSalvo = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("saved_items").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["saved_items", clinicId] }),
    onError: () => toast.error("Não foi possível remover."),
  });

  async function confirmar() {
    if (!med) return;
    const texto = posologia.trim();
    if (!texto) return void toast.error("Escolha ou escreva o modo de usar.");
    const item: ReceitaItem = { nome: med.nome, apresentacao: apresentacao.trim(), via: parts.via, quantidade: quantidade.trim(), posologia: texto, controle };
    const rows: { clinic_id: string; kind: string; label: string; data: ReturnType<typeof toJson> }[] = [];
    if (isNew) rows.push({ clinic_id: clinicId, kind: "medicamento", label: med.nome, data: toJson({ apresentacoes: item.apresentacao ? [item.apresentacao] : [], controle }) });
    if (guardar && !posologiasSalvas.some((s) => s.label === texto)) rows.push({ clinic_id: clinicId, kind: "posologia", label: texto.slice(0, 300), data: toJson({ med: med.nome }) });
    if (rows.length > 0) {
      const { error } = await supabase.from("saved_items").insert(rows);
      if (error) toast.error("O medicamento entrou na receita, mas não foi possível guardá-lo para as próximas vezes.");
      else void queryClient.invalidateQueries({ queryKey: ["saved_items", clinicId] });
    }
    onSave(item);
    onOpenChange(false);
  }

  const termo = normalizar(search.trim());
  const filtrados = todos.filter((m) => (categoria ? m.categoria === categoria : true) && (termo ? normalizar(m.nome).includes(termo) : true));
  const novoNome = search.trim();
  const podeCriar = novoNome.length >= 2 && !todos.some((m) => normalizar(m.nome) === termo);
  const categorias = proprios.length > 0 ? ["Meus medicamentos", ...CATEGORIAS_MEDICAMENTO] : [...CATEGORIAS_MEDICAMENTO];
  const apresentacoes = med ? [...new Set([...med.apresentacoes, ...(apresentacao && !med.apresentacoes.includes(apresentacao) ? [apresentacao] : [])])] : [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[94dvh] flex-col gap-0 p-0 sm:max-w-2xl">
        <DialogHeader className="border-b p-5 pb-4">
          <DialogTitle className="text-xl">{med ? med.nome : "Escolher medicamento"}</DialogTitle>
          <DialogDescription>{med ? "Toque nas opções para montar o modo de usar." : "Busque pelo nome ou escolha na lista."}</DialogDescription>
        </DialogHeader>

        {!med ? (
          <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain p-5">
            <div className="relative shrink-0">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Nome do medicamento" aria-label="Buscar medicamento" className="pl-10" autoComplete="off" maxLength={120} />
            </div>
            <Chips label="Categoria" options={categorias} value={categoria} allowEmpty onChange={setCategoria} />
            {/* shrink-0: sem isso a lista é espremida para caber na janela e os itens de baixo ficam cortados, sem rolagem. */}
            <ul className="shrink-0 divide-y overflow-hidden rounded-xl border">
              {filtrados.map((m) => (
                <li key={`${m.categoria}-${m.nome}`}>
                  <button
                    type="button"
                    onClick={() => escolher(m, false)}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left hover:bg-accent focus-visible:bg-accent focus-visible:outline-hidden"
                  >
                    <span className="font-semibold">{m.nome}</span>
                    {m.controle !== "simples" && (
                      <span className="shrink-0 rounded-full bg-warning px-2.5 py-0.5 text-xs font-semibold text-warning-foreground">{CONTROLE_INFO[m.controle].rotulo}</span>
                    )}
                  </button>
                </li>
              ))}
              {filtrados.length === 0 && !podeCriar && <li className="px-4 py-6 text-center text-muted-foreground">Nenhum medicamento encontrado.</li>}
              {podeCriar && (
                <li>
                  <button
                    type="button"
                    onClick={() => escolher({ nome: novoNome, categoria: "Meus medicamentos", apresentacoes: [], controle: "simples" }, true)}
                    className="w-full cursor-pointer px-4 py-3 text-left font-semibold text-primary hover:bg-accent focus-visible:bg-accent focus-visible:outline-hidden"
                  >
                    Usar “{novoNome}” (medicamento novo)
                  </button>
                </li>
              )}
            </ul>
          </div>
        ) : (
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-5">
            {!editing && (
              <Button type="button" variant="ghost" size="sm" className="-ml-2" onClick={() => setMed(null)}>
                <ArrowLeft aria-hidden="true" /> Escolher outro medicamento
              </Button>
            )}
            <Field label="Apresentação">
              {apresentacoes.length > 0 && (
                <Chips
                  label="Apresentação"
                  options={apresentacoes}
                  value={apresentacao}
                  onChange={(v) => {
                    setApresentacao(v);
                    if (v) mudarParte({ unidade: unidadeDe(v) });
                  }}
                />
              )}
              <Input value={apresentacao} onChange={(e) => setApresentacao(e.target.value)} placeholder="Outra apresentação (ex.: comprimido 50 mg)" aria-label="Outra apresentação" maxLength={120} autoComplete="off" />
            </Field>

            {(isNew || !MEDICAMENTOS.some((m) => m.nome === med.nome)) && (
              <Field label="Tipo de receita deste medicamento">
                <Chips label="Tipo de receita" options={CONTROLES} value={controle} onChange={(v) => v && setControle(v)} render={(c) => CONTROLE_INFO[c].rotulo} />
              </Field>
            )}
            {controle !== "simples" && <p className="rounded-xl bg-warning p-3 text-sm font-medium text-warning-foreground">{CONTROLE_INFO[controle].aviso}</p>}

            {posologiasSalvas.length > 0 && (
              <Field label="Modos de usar guardados">
                <ul className="space-y-2">
                  {posologiasSalvas.map((s) => (
                    <li key={s.id} className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPosologia(s.label)}
                        className="flex-1 cursor-pointer rounded-xl border bg-card px-3 py-2 text-left hover:bg-accent focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
                      >
                        {s.label}
                      </button>
                      <Button type="button" variant="ghost" size="icon" aria-label="Apagar este modo de usar guardado" onClick={() => removerSalvo.mutate(s.id)}>
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </li>
                  ))}
                </ul>
              </Field>
            )}

            <div className="grid gap-4 sm:grid-cols-[9rem_1fr]">
              <Field label="Dose" htmlFor="dose">
                <Input id="dose" inputMode="decimal" value={parts.quantidade} onChange={(e) => mudarParte({ quantidade: e.target.value.replace(/[^\d.,/]/g, "").slice(0, 8) })} placeholder="Ex.: 1" autoComplete="off" />
              </Field>
              <Field label="Unidade">
                <Chips label="Unidade" options={UNIDADES_DOSE} value={parts.unidade} onChange={(v) => v && mudarParte({ unidade: v })} />
              </Field>
            </div>
            <Field label="Quantas vezes">
              <Chips label="Quantas vezes" options={FREQUENCIAS} value={parts.frequencia} allowEmpty onChange={(v) => mudarParte({ frequencia: v })} />
            </Field>
            <Field label="Por quanto tempo">
              <Chips label="Por quanto tempo" options={DURACOES} value={parts.duracao} allowEmpty onChange={(v) => mudarParte({ duracao: v })} />
            </Field>
            <Field label="Orientação extra (opcional)">
              <Chips label="Orientação extra" options={INSTRUCOES} value={parts.instrucao} allowEmpty onChange={(v) => mudarParte({ instrucao: v })} />
            </Field>
            <Field label="Via">
              <Chips label="Via" options={VIAS} value={parts.via} onChange={(v) => v && mudarParte({ via: v })} />
            </Field>

            <Field label="Modo de usar (como vai sair na receita)" htmlFor="posologia" hint="O texto é montado pelas escolhas acima e pode ser corrigido aqui.">
              <Textarea id="posologia" value={posologia} onChange={(e) => setPosologia(e.target.value)} rows={3} maxLength={600} />
            </Field>
            <div className="flex items-center gap-3">
              <Checkbox id="guardar" checked={guardar} onCheckedChange={(v) => setGuardar(v === true)} className="size-6" />
              <Label htmlFor="guardar" className="leading-snug">
                Guardar este modo de usar para as próximas vezes
              </Label>
            </div>

            <Field label="Quantidade a comprar">
              <Chips label="Quantidade" options={QUANTIDADES} value={QUANTIDADES.includes(quantidade) ? quantidade : ""} allowEmpty onChange={setQuantidade} />
              <Input value={quantidade} onChange={(e) => setQuantidade(e.target.value)} placeholder="Outra quantidade" aria-label="Outra quantidade" maxLength={60} autoComplete="off" />
            </Field>
          </div>
        )}

        <DialogFooter className="gap-2 border-t p-4">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          {med && (
            <Button type="button" onClick={() => void confirmar()}>
              {editing ? "Salvar alterações" : "Adicionar à receita"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
