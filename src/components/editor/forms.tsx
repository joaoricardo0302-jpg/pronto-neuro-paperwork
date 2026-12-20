import { ArrowDown, ArrowUp, Clock, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Chips, Field, MultiChips, RemovableTags, SearchPick } from "@/components/editor/fields";
import { MedicationDialog } from "@/components/editor/MedicationDialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  CIDS,
  CONTROLE_INFO,
  DESTINOS_ENCAMINHAMENTO,
  EXAMES,
  FINALIDADES_ATESTADO,
  FRASES_RELATORIO,
  MODELOS_RELATORIO,
  MOTIVOS_ENCAMINHAMENTO,
  PACOTES_EXAMES,
  PARENTESCOS,
  SOLICITACOES_ENCAMINHAMENTO,
  TITULOS_RELATORIO,
} from "@/lib/catalog";
import {
  receitaTipoSugerido,
  type AtestadoContent,
  type DeclaracaoContent,
  type DocBody,
  type EncaminhamentoContent,
  type ExamesContent,
  type ReceitaContent,
  type ReceitaItem,
  type RelatorioContent,
} from "@/lib/documents";

interface FormProps<T> {
  value: T;
  onChange: (value: T) => void;
}

const CID_OPTIONS = CIDS.map((c) => ({ value: `${c.codigo} — ${c.nome}`, label: `${c.codigo} — ${c.nome}` }));

function Observacoes({ value, onChange, label = "Observações (opcional)" }: { value: string; onChange: (v: string) => void; label?: string }) {
  return (
    <Field label={label} htmlFor="observacoes">
      <Textarea id="observacoes" value={value} onChange={(e) => onChange(e.target.value)} rows={3} maxLength={1500} />
    </Field>
  );
}

function CidsField({ value, onChange }: FormProps<string[]>) {
  return (
    <Field label="Diagnóstico — CID-10 (opcional)">
      <RemovableTags items={value} onRemove={(c) => onChange(value.filter((v) => v !== c))} />
      <SearchPick
        options={CID_OPTIONS}
        selected={value}
        onPick={(c) => onChange(value.includes(c) ? value.filter((v) => v !== c) : [...value, c])}
        placeholder="Buscar pelo nome ou código"
        buttonLabel="Adicionar diagnóstico"
        allowCustom
      />
    </Field>
  );
}

function ReceitaForm({ value, onChange, clinicId }: FormProps<ReceitaContent> & { clinicId: string }) {
  const [dialog, setDialog] = useState<{ open: boolean; index: number | null }>({ open: false, index: null });
  const setItens = (itens: ReceitaItem[]) => onChange({ ...value, itens, tipo: receitaTipoSugerido(itens) });
  const avisos = [...new Set(value.itens.map((i) => i.controle))].filter((c) => c === "A" || c === "B");

  function mover(index: number, delta: number) {
    const itens = [...value.itens];
    const a = itens[index];
    const b = itens[index + delta];
    if (!a || !b) return;
    itens[index] = b;
    itens[index + delta] = a;
    setItens(itens);
  }

  return (
    <div className="space-y-5">
      {value.itens.length === 0 ? (
        <p className="rounded-xl border border-dashed p-5 text-center text-muted-foreground">Nenhum medicamento ainda. Toque no botão abaixo para adicionar.</p>
      ) : (
        <ol className="space-y-3">
          {value.itens.map((item, index) => (
            <li key={`${item.nome}-${index}`} className="rounded-xl border bg-card p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-bold">
                    {index + 1}. {item.nome}
                    {item.apresentacao ? ` — ${item.apresentacao}` : ""}
                  </p>
                  <p className="mt-1 text-muted-foreground">{item.posologia}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {item.via}
                    {item.quantidade ? ` · ${item.quantidade}` : ""}
                    {item.controle !== "simples" ? ` · ${CONTROLE_INFO[item.controle].rotulo}` : ""}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <Button type="button" variant="ghost" size="icon" aria-label={`Subir ${item.nome}`} disabled={index === 0} onClick={() => mover(index, -1)}>
                    <ArrowUp aria-hidden="true" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" aria-label={`Descer ${item.nome}`} disabled={index === value.itens.length - 1} onClick={() => mover(index, 1)}>
                    <ArrowDown aria-hidden="true" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" aria-label={`Editar ${item.nome}`} onClick={() => setDialog({ open: true, index })}>
                    <Pencil aria-hidden="true" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" aria-label={`Remover ${item.nome}`} onClick={() => setItens(value.itens.filter((_, i) => i !== index))}>
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
      <Button type="button" size="lg" variant="secondary" className="w-full" onClick={() => setDialog({ open: true, index: null })}>
        <Plus aria-hidden="true" /> Adicionar medicamento
      </Button>

      {avisos.map((c) => (
        <p key={c} className="rounded-xl bg-warning p-3 text-sm font-medium text-warning-foreground">
          {CONTROLE_INFO[c].aviso}
        </p>
      ))}

      <Field label="Tipo de receita" hint="O sistema escolhe sozinho pelo medicamento. Mude só se precisar.">
        <Chips
          label="Tipo de receita"
          options={["simples", "especial"] as const}
          value={value.tipo}
          onChange={(v) => v && onChange({ ...value, tipo: v })}
          render={(o) => (o === "simples" ? "Receita simples" : "Controle especial (2 vias)")}
        />
      </Field>
      <Observacoes value={value.observacoes} onChange={(observacoes) => onChange({ ...value, observacoes })} label="Orientações gerais (opcional)" />

      <MedicationDialog
        open={dialog.open}
        onOpenChange={(open) => setDialog((d) => ({ ...d, open }))}
        clinicId={clinicId}
        editing={dialog.index !== null ? (value.itens[dialog.index] ?? null) : null}
        onSave={(item) => {
          const index = dialog.index;
          setItens(index !== null ? value.itens.map((it, i) => (i === index ? item : it)) : [...value.itens, item]);
        }}
      />
    </div>
  );
}

function Acompanhante({ nome, parentesco, onChange }: { nome: string; parentesco: string; onChange: (patch: { acompanhante?: string; parentesco?: string }) => void }) {
  return (
    <>
      <Field label="Nome do acompanhante" htmlFor="acompanhante">
        <Input id="acompanhante" value={nome} onChange={(e) => onChange({ acompanhante: e.target.value })} maxLength={150} autoComplete="off" />
      </Field>
      <Field label="O acompanhante é">
        <Chips label="Parentesco" options={PARENTESCOS} value={parentesco} onChange={(v) => v && onChange({ parentesco: v })} />
      </Field>
    </>
  );
}

const MODELOS_ATESTADO = ["afastamento", "acompanhante", "aptidao"] as const;
const MODELO_ATESTADO_LABEL: Record<(typeof MODELOS_ATESTADO)[number], string> = {
  afastamento: "Afastamento do paciente",
  acompanhante: "Afastamento do acompanhante",
  aptidao: "Apto para atividades",
};
const DIAS_RAPIDOS = [1, 2, 3, 5, 7, 10, 15, 30];

function AtestadoForm({ value, onChange }: FormProps<AtestadoContent>) {
  const set = (patch: Partial<AtestadoContent>) => onChange({ ...value, ...patch });
  return (
    <div className="space-y-5">
      <Field label="Tipo de atestado">
        <Chips label="Tipo de atestado" options={MODELOS_ATESTADO} value={value.modelo} onChange={(v) => v && set({ modelo: v })} render={(o) => MODELO_ATESTADO_LABEL[o]} />
      </Field>
      {value.modelo === "acompanhante" && <Acompanhante nome={value.acompanhante} parentesco={value.parentesco} onChange={set} />}
      {value.modelo !== "aptidao" && (
        <>
          <Field label="Quantos dias de afastamento">
            <div role="group" aria-label="Dias de afastamento" className="flex flex-wrap items-center gap-2">
              {DIAS_RAPIDOS.map((d) => (
                <Button key={d} type="button" variant={value.dias === d ? "default" : "outline"} aria-pressed={value.dias === d} className="min-w-12 rounded-full" onClick={() => set({ dias: d })}>
                  {d}
                </Button>
              ))}
              <Input
                type="number"
                min={1}
                max={365}
                value={value.dias || ""}
                onChange={(e) => set({ dias: Math.max(0, Math.min(365, Math.floor(Number(e.target.value) || 0))) })}
                aria-label="Outro número de dias"
                className="w-24"
              />
            </div>
          </Field>
          <Field label="A partir de" htmlFor="inicio">
            <Input id="inicio" type="date" value={value.inicio} onChange={(e) => set({ inicio: e.target.value })} className="w-48" />
          </Field>
        </>
      )}
      {value.modelo !== "acompanhante" && (
        <Field label="Atividades">
          <Chips label="Atividades" options={FINALIDADES_ATESTADO} value={value.finalidade} onChange={(v) => v && set({ finalidade: v })} />
        </Field>
      )}
      <Field label="CID-10 (opcional)" hint="Só inclua o CID com autorização do paciente ou do responsável.">
        <RemovableTags items={value.cid ? [value.cid] : []} onRemove={() => set({ cid: "" })} />
        <SearchPick
          options={CIDS.map((c) => ({ value: c.codigo, label: `${c.codigo} — ${c.nome}` }))}
          selected={value.cid ? [value.cid] : []}
          onPick={(cid) => set({ cid: cid.slice(0, 20) })}
          placeholder="Buscar pelo nome ou código"
          buttonLabel={value.cid ? "Trocar CID" : "Incluir CID"}
          allowCustom
        />
      </Field>
      <Observacoes value={value.observacoes} onChange={(observacoes) => set({ observacoes })} />
    </div>
  );
}

const PARA = ["ambos", "paciente", "acompanhante"] as const;
const PARA_LABEL: Record<(typeof PARA)[number], string> = { ambos: "Paciente e acompanhante", paciente: "Só o paciente", acompanhante: "Só o acompanhante" };
const horaAgora = () => new Date().toTimeString().slice(0, 5);

function DeclaracaoForm({ value, onChange }: FormProps<DeclaracaoContent>) {
  const set = (patch: Partial<DeclaracaoContent>) => onChange({ ...value, ...patch });
  return (
    <div className="space-y-5">
      <Field label="A declaração é para">
        <Chips label="A declaração é para" options={PARA} value={value.para} onChange={(v) => v && set({ para: v })} render={(o) => PARA_LABEL[o]} />
      </Field>
      {value.para !== "paciente" && <Acompanhante nome={value.acompanhante} parentesco={value.parentesco} onChange={set} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Chegou às (opcional)" htmlFor="hora-inicio">
          <Input id="hora-inicio" type="time" value={value.horaInicio} onChange={(e) => set({ horaInicio: e.target.value })} />
        </Field>
        <Field label="Saiu às (opcional)" htmlFor="hora-fim">
          <div className="flex gap-2">
            <Input id="hora-fim" type="time" value={value.horaFim} onChange={(e) => set({ horaFim: e.target.value })} />
            <Button type="button" variant="outline" onClick={() => set({ horaFim: horaAgora() })}>
              <Clock aria-hidden="true" /> Agora
            </Button>
          </div>
        </Field>
      </div>
      <Observacoes value={value.observacoes} onChange={(observacoes) => set({ observacoes })} />
    </div>
  );
}

function EncaminhamentoForm({ value, onChange }: FormProps<EncaminhamentoContent>) {
  const set = (patch: Partial<EncaminhamentoContent>) => onChange({ ...value, ...patch });
  return (
    <div className="space-y-5">
      <Field label="Encaminhar para">
        <SearchPick
          options={DESTINOS_ENCAMINHAMENTO.map((d) => ({ value: d, label: d }))}
          selected={[value.destino]}
          onPick={(destino) => set({ destino: destino.slice(0, 150) })}
          placeholder="Buscar especialidade ou terapia"
          buttonLabel={value.destino || "Escolher especialidade ou terapia"}
          allowCustom
        />
      </Field>
      <Field label="Motivo (pode marcar mais de um)">
        <MultiChips label="Motivo" options={MOTIVOS_ENCAMINHAMENTO} value={value.motivos} onChange={(motivos) => set({ motivos })} />
      </Field>
      <Field label="O que está sendo pedido">
        <Chips label="O que está sendo pedido" options={SOLICITACOES_ENCAMINHAMENTO} value={value.solicitacao} allowEmpty onChange={(solicitacao) => set({ solicitacao })} />
      </Field>
      <CidsField value={value.cids} onChange={(cids) => set({ cids })} />
      <Observacoes value={value.observacoes} onChange={(observacoes) => set({ observacoes })} label="Resumo do caso ou observações (opcional)" />
    </div>
  );
}

function ExamesForm({ value, onChange }: FormProps<ExamesContent>) {
  const [outro, setOutro] = useState("");
  const set = (patch: Partial<ExamesContent>) => onChange({ ...value, ...patch });
  const toggle = (exame: string) => set({ exames: value.exames.includes(exame) ? value.exames.filter((e) => e !== exame) : [...value.exames, exame] });

  function adicionarOutro() {
    const nome = outro.trim().slice(0, 150);
    if (!nome) return;
    if (!value.exames.includes(nome)) set({ exames: [...value.exames, nome] });
    setOutro("");
  }

  return (
    <div className="space-y-6">
      <Field label="Pacotes prontos" hint="Um toque marca todos os exames do pacote. Depois é só tirar o que não quiser.">
        <div className="flex flex-wrap gap-2">
          {PACOTES_EXAMES.map((p) => (
            <Button
              key={p.nome}
              type="button"
              variant="secondary"
              className="h-auto min-h-11 whitespace-normal rounded-xl py-2 text-left"
              onClick={() => {
                set({ exames: [...new Set([...value.exames, ...p.exames])], indicacao: value.indicacao.trim() ? value.indicacao : p.indicacao });
                toast.success(`Pacote “${p.nome}” adicionado.`);
              }}
            >
              <Plus aria-hidden="true" /> {p.nome}
            </Button>
          ))}
        </div>
      </Field>

      <Field label={`Exames escolhidos (${value.exames.length})`}>
        <RemovableTags items={value.exames} onRemove={toggle} empty="Nenhum exame escolhido ainda." />
        {value.exames.length > 0 && (
          <Button type="button" variant="ghost" size="sm" onClick={() => set({ exames: [] })}>
            <Trash2 aria-hidden="true" /> Limpar todos
          </Button>
        )}
      </Field>

      {EXAMES.map((grupo) => (
        <fieldset key={grupo.grupo} className="space-y-2">
          <legend className="text-[0.95rem] font-semibold">{grupo.grupo}</legend>
          <div className="grid gap-x-4 sm:grid-cols-2">
            {grupo.exames.map((exame) => {
              const id = `ex-${exame}`;
              return (
                <label key={exame} htmlFor={id} className="flex cursor-pointer items-start gap-3 rounded-lg px-2 py-2 hover:bg-accent">
                  <Checkbox id={id} checked={value.exames.includes(exame)} onCheckedChange={() => toggle(exame)} className="mt-0.5 size-5.5" />
                  <span className="leading-snug">{exame}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}

      <Field label="Outro exame" htmlFor="outro-exame">
        <div className="flex gap-2">
          <Input
            id="outro-exame"
            value={outro}
            onChange={(e) => setOutro(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                adicionarOutro();
              }
            }}
            placeholder="Digite o nome do exame"
            maxLength={150}
            autoComplete="off"
          />
          <Button type="button" variant="outline" onClick={adicionarOutro}>
            Adicionar
          </Button>
        </div>
      </Field>
      <Field label="Indicação clínica (opcional)" htmlFor="indicacao">
        <Input id="indicacao" value={value.indicacao} onChange={(e) => set({ indicacao: e.target.value })} maxLength={300} autoComplete="off" />
      </Field>
      <Observacoes value={value.observacoes} onChange={(observacoes) => set({ observacoes })} />
    </div>
  );
}

function RelatorioForm({ value, onChange }: FormProps<RelatorioContent>) {
  const set = (patch: Partial<RelatorioContent>) => onChange({ ...value, ...patch });
  return (
    <div className="space-y-5">
      <Field label="Título">
        <Chips label="Título" options={TITULOS_RELATORIO} value={value.titulo} onChange={(v) => v && set({ titulo: v })} />
      </Field>
      <Field label="Começar por um texto pronto" hint="O texto pronto substitui o que estiver escrito.">
        <div className="flex flex-wrap gap-2">
          {MODELOS_RELATORIO.map((m) => (
            <Button
              key={m.nome}
              type="button"
              variant="secondary"
              className="rounded-xl"
              onClick={() => {
                const anterior = { titulo: value.titulo, texto: value.texto };
                set({ titulo: m.titulo, texto: m.texto });
                if (anterior.texto.trim()) {
                  toast("Texto substituído.", { action: { label: "Desfazer", onClick: () => onChange({ ...value, ...anterior }) } });
                }
              }}
            >
              {m.nome}
            </Button>
          ))}
        </div>
      </Field>
      <CidsField value={value.cids} onChange={(cids) => set({ cids })} />
      <Field label="Texto" htmlFor="texto">
        <Textarea id="texto" value={value.texto} onChange={(e) => set({ texto: e.target.value })} rows={12} maxLength={6000} />
      </Field>
      <Field label="Frases prontas (toque para acrescentar ao texto)">
        <div className="flex flex-wrap gap-2">
          {FRASES_RELATORIO.map((f) => (
            <Button
              key={f}
              type="button"
              variant="outline"
              className="h-auto min-h-10 whitespace-normal rounded-xl bg-card py-1.5 text-left font-medium"
              onClick={() => set({ texto: (value.texto.trim() ? `${value.texto.trimEnd()}\n\n${f}` : f).slice(0, 6000) })}
            >
              <Plus aria-hidden="true" /> {f}
            </Button>
          ))}
        </div>
      </Field>
    </div>
  );
}

export function BodyForm({ value, onChange, clinicId }: FormProps<DocBody> & { clinicId: string }) {
  switch (value.kind) {
    case "receita":
      return <ReceitaForm value={value} onChange={onChange} clinicId={clinicId} />;
    case "atestado":
      return <AtestadoForm value={value} onChange={onChange} />;
    case "declaracao":
      return <DeclaracaoForm value={value} onChange={onChange} />;
    case "encaminhamento":
      return <EncaminhamentoForm value={value} onChange={onChange} />;
    case "exames":
      return <ExamesForm value={value} onChange={onChange} />;
    case "relatorio":
      return <RelatorioForm value={value} onChange={onChange} />;
  }
}
