import type { Controle } from "./catalog";

export const KINDS = ["receita", "atestado", "declaracao", "encaminhamento", "exames", "relatorio"] as const;
export type Kind = (typeof KINDS)[number];

export function isKind(value: string): value is Kind {
  return (KINDS as readonly string[]).includes(value);
}

export const KIND_INFO: Record<Kind, { titulo: string; plural: string; descricao: string }> = {
  receita: { titulo: "Receita", plural: "Receitas", descricao: "Simples ou de controle especial" },
  atestado: { titulo: "Atestado", plural: "Atestados", descricao: "Afastamento da escola ou do trabalho" },
  declaracao: { titulo: "Declaração de comparecimento", plural: "Declarações", descricao: "Para o paciente e o acompanhante" },
  encaminhamento: { titulo: "Encaminhamento", plural: "Encaminhamentos", descricao: "Para terapias e outras especialidades" },
  exames: { titulo: "Pedido de exames", plural: "Pedidos de exames", descricao: "EEG, ressonância, laboratório" },
  relatorio: { titulo: "Relatório ou laudo", plural: "Relatórios e laudos", descricao: "Para escola, terapias e outros fins" },
};

export interface PatientSnapshot {
  name: string;
  birth_date: string | null;
  guardian_name: string;
  address: string;
  cpf: string;
}

export interface ReceitaItem {
  nome: string;
  apresentacao: string;
  via: string;
  quantidade: string;
  posologia: string;
  controle: Controle;
}

export interface ReceitaContent {
  kind: "receita";
  tipo: "simples" | "especial";
  itens: ReceitaItem[];
  observacoes: string;
}
export interface AtestadoContent {
  kind: "atestado";
  modelo: "afastamento" | "acompanhante" | "aptidao";
  dias: number;
  inicio: string;
  finalidade: string;
  acompanhante: string;
  parentesco: string;
  cid: string;
  observacoes: string;
}
export interface DeclaracaoContent {
  kind: "declaracao";
  para: "paciente" | "acompanhante" | "ambos";
  acompanhante: string;
  parentesco: string;
  horaInicio: string;
  horaFim: string;
  observacoes: string;
}
export interface EncaminhamentoContent {
  kind: "encaminhamento";
  destino: string;
  motivos: string[];
  solicitacao: string;
  cids: string[];
  observacoes: string;
}
export interface ExamesContent {
  kind: "exames";
  exames: string[];
  indicacao: string;
  observacoes: string;
}
export interface RelatorioContent {
  kind: "relatorio";
  titulo: string;
  cids: string[];
  texto: string;
}

export type DocBody =
  | ReceitaContent
  | AtestadoContent
  | DeclaracaoContent
  | EncaminhamentoContent
  | ExamesContent
  | RelatorioContent;

export interface DocContent {
  patient: PatientSnapshot;
  date: string;
  body: DocBody;
}

export function todayISO(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function emptyBody(kind: Kind, date: string): DocBody {
  switch (kind) {
    case "receita":
      return { kind, tipo: "simples", itens: [], observacoes: "" };
    case "atestado":
      return { kind, modelo: "afastamento", dias: 1, inicio: date, finalidade: "escolares", acompanhante: "", parentesco: "mãe", cid: "", observacoes: "" };
    case "declaracao":
      return { kind, para: "ambos", acompanhante: "", parentesco: "mãe", horaInicio: "", horaFim: "", observacoes: "" };
    case "encaminhamento":
      return { kind, destino: "", motivos: [], solicitacao: "Avaliação e conduta", cids: [], observacoes: "" };
    case "exames":
      return { kind, exames: [], indicacao: "", observacoes: "" };
    case "relatorio":
      return { kind, titulo: "Relatório médico", cids: [], texto: "" };
  }
}

const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

function parts(iso: string): [number, number, number] | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return null;
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

/** 2026-12-20 -> 20/12/2026 */
export function formatDateShort(iso: string | null | undefined): string {
  const p = iso ? parts(iso) : null;
  if (!p) return "";
  return `${String(p[2]).padStart(2, "0")}/${String(p[1]).padStart(2, "0")}/${p[0]}`;
}

/** 2026-12-20 -> 20 de dezembro de 2026 */
export function formatDateLong(iso: string | null | undefined): string {
  const p = iso ? parts(iso) : null;
  if (!p) return "";
  return `${p[2]} de ${MESES[p[1] - 1] ?? ""} de ${p[0]}`;
}

/** Idade do paciente na data do documento, em palavras. */
export function formatAge(birthISO: string | null | undefined, onISO: string): string {
  const b = birthISO ? parts(birthISO) : null;
  const o = parts(onISO);
  if (!b || !o) return "";
  let months = (o[0] - b[0]) * 12 + (o[1] - b[1]);
  if (o[2] < b[2]) months -= 1;
  if (months < 0) return "";
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const y = `${years} ${years === 1 ? "ano" : "anos"}`;
  const m = `${rest} ${rest === 1 ? "mês" : "meses"}`;
  if (years === 0) return m;
  if (years < 12 && rest > 0) return `${y} e ${m}`;
  return y;
}

const UNIDADES = ["zero", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez", "onze", "doze", "treze", "quatorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove"];
const DEZENAS = ["", "", "vinte", "trinta", "quarenta", "cinquenta", "sessenta", "setenta", "oitenta", "noventa"];
const CENTENAS = ["", "cento", "duzentos", "trezentos", "quatrocentos", "quinhentos", "seiscentos", "setecentos", "oitocentos", "novecentos"];

/** Número por extenso, de 0 a 999. */
export function porExtenso(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n > 999) return String(n);
  if (n < 20) return UNIDADES[n] ?? String(n);
  if (n === 100) return "cem";
  if (n < 100) {
    const d = DEZENAS[Math.floor(n / 10)] ?? "";
    const u = n % 10;
    return u === 0 ? d : `${d} e ${UNIDADES[u] ?? ""}`;
  }
  const c = CENTENAS[Math.floor(n / 100)] ?? "";
  const r = n % 100;
  return r === 0 ? c : `${c} e ${porExtenso(r)}`;
}

/** Qualquer medicamento de controle especial (C1) faz a receita sair em 2 vias. */
export function receitaTipoSugerido(itens: Pick<ReceitaItem, "controle">[]): "simples" | "especial" {
  return itens.some((i) => i.controle === "C1") ? "especial" : "simples";
}

export interface PosologiaParts {
  quantidade: string;
  unidade: string;
  via: string;
  frequencia: string;
  duracao: string;
  instrucao: string;
}

const VIA_TEXTO: Record<string, { verbo: string; via: string }> = {
  "Uso oral": { verbo: "Tomar", via: "por via oral" },
  "Uso tópico": { verbo: "Aplicar", via: "no local" },
  "Uso nasal": { verbo: "Aplicar", via: "por via nasal" },
  "Uso retal": { verbo: "Aplicar", via: "por via retal" },
  "Uso sublingual": { verbo: "Colocar", via: "sob a língua" },
  "Uso inalatório": { verbo: "Inalar", via: "por via inalatória" },
  "Uso injetável": { verbo: "Aplicar", via: "por via injetável" },
};

function pluralUnidade(unidade: string, quantidade: string): string {
  const n = Number(quantidade.replace(",", "."));
  if (unidade === "mL" || !(n > 1)) return unidade;
  return `${unidade}s`;
}

/** Monta a frase da posologia a partir das escolhas prontas. */
export function buildPosologia(p: PosologiaParts): string {
  const v = VIA_TEXTO[p.via] ?? { verbo: "Usar", via: "" };
  const dose = p.quantidade.trim() ? `${p.quantidade.trim()} ${pluralUnidade(p.unidade, p.quantidade)}` : "";
  const pedaços = [dose ? `${v.verbo} ${dose}` : v.verbo, v.via, p.frequencia, p.instrucao, p.duracao].filter((s) => s.trim() !== "");
  if (pedaços.length <= 1 && !dose) return "";
  return `${pedaços.join(", ")}.`;
}

function diasTexto(dias: number): string {
  return `${dias} (${porExtenso(dias)}) ${dias === 1 ? "dia" : "dias"}`;
}

/** Texto do atestado, a partir das escolhas da tela. */
export function atestadoTexto(patient: PatientSnapshot, date: string, b: AtestadoContent): string {
  const nome = patient.name || "__________";
  const cid = b.cid.trim() ? ` CID-10: ${b.cid.trim()}.` : "";
  if (b.modelo === "aptidao") {
    return `Atesto, para os devidos fins, que ${nome} foi avaliado(a) por mim nesta data e, do ponto de vista neurológico, encontra-se apto(a) para as atividades ${b.finalidade}.${cid}`;
  }
  const periodo = `por ${diasTexto(b.dias)}, a partir de ${formatDateShort(b.inicio || date)}`;
  if (b.modelo === "acompanhante") {
    const acomp = b.acompanhante.trim() || "__________";
    return `Atesto, para os devidos fins, que ${acomp}, ${b.parentesco} do(a) paciente ${nome}, necessita acompanhá-lo(a) em tratamento de saúde, devendo afastar-se de suas atividades de trabalho ${periodo}.${cid}`;
  }
  return `Atesto, para os devidos fins, que ${nome} esteve sob meus cuidados médicos nesta data e necessita de afastamento de suas atividades ${b.finalidade} ${periodo}.${cid}`;
}

export function declaracaoTexto(patient: PatientSnapshot, date: string, b: DeclaracaoContent): string {
  const nome = patient.name || "__________";
  const acomp = b.acompanhante.trim() || "__________";
  const horario =
    b.horaInicio && b.horaFim ? `, das ${b.horaInicio} às ${b.horaFim}` : b.horaInicio ? `, a partir das ${b.horaInicio}` : "";
  const quando = `no dia ${formatDateShort(date)}${horario}`;
  if (b.para === "paciente") {
    return `Declaro, para os devidos fins, que ${nome} compareceu a este consultório para consulta médica ${quando}.`;
  }
  if (b.para === "acompanhante") {
    return `Declaro, para os devidos fins, que ${acomp}, ${b.parentesco} do(a) paciente ${nome}, compareceu a este consultório ${quando}, acompanhando-o(a) em consulta médica.`;
  }
  return `Declaro, para os devidos fins, que ${nome} compareceu a este consultório para consulta médica ${quando}, acompanhado(a) por ${acomp}, ${b.parentesco}.`;
}

/** Resumo curto que aparece no histórico. */
export function summarize(body: DocBody): string {
  const cut = (s: string) => (s.length > 280 ? `${s.slice(0, 277)}...` : s);
  switch (body.kind) {
    case "receita":
      return cut(body.itens.map((i) => i.nome).join(", "));
    case "atestado":
      if (body.modelo === "aptidao") return "Apto(a) para atividades";
      return cut(`${body.dias} ${body.dias === 1 ? "dia" : "dias"}${body.modelo === "acompanhante" ? " — acompanhante" : ""}`);
    case "declaracao":
      return body.para === "paciente" ? "Paciente" : body.para === "acompanhante" ? "Acompanhante" : "Paciente e acompanhante";
    case "encaminhamento":
      return cut(body.destino);
    case "exames":
      return cut(body.exames.join(", "));
    case "relatorio":
      return cut(body.titulo);
  }
}

/** O que falta para o documento poder ser impresso. Vazio = pronto. */
export function validateBody(body: DocBody): string | null {
  switch (body.kind) {
    case "receita":
      if (body.itens.length === 0) return "Adicione pelo menos um medicamento.";
      if (body.itens.some((i) => !i.posologia.trim())) return "Preencha o modo de usar de todos os medicamentos.";
      return null;
    case "atestado":
      if (body.modelo !== "aptidao" && !(body.dias >= 1 && body.dias <= 365)) return "Informe o número de dias (de 1 a 365).";
      if (body.modelo === "acompanhante" && !body.acompanhante.trim()) return "Informe o nome do acompanhante.";
      return null;
    case "declaracao":
      if (body.para !== "paciente" && !body.acompanhante.trim()) return "Informe o nome do acompanhante.";
      return null;
    case "encaminhamento":
      if (!body.destino.trim()) return "Escolha para onde encaminhar.";
      return null;
    case "exames":
      if (body.exames.length === 0) return "Escolha pelo menos um exame.";
      return null;
    case "relatorio":
      if (!body.texto.trim()) return "Escreva ou escolha o texto do relatório.";
      return null;
  }
}
