import { describe, expect, it } from "vitest";
import {
  atestadoTexto,
  buildPosologia,
  declaracaoTexto,
  emptyBody,
  formatAge,
  formatDateLong,
  porExtenso,
  receitaTipoSugerido,
  validateBody,
  type AtestadoContent,
  type DeclaracaoContent,
} from "./documents";

const patient = { name: "Ana Souza", birth_date: "2020-03-15", guardian_name: "Maria Souza", address: "", cpf: "" };

describe("idade e datas", () => {
  it("mostra anos e meses para crianças", () => {
    expect(formatAge("2020-03-15", "2026-12-20")).toBe("6 anos e 9 meses");
  });
  it("mostra só meses para bebês e não conta o mês incompleto", () => {
    expect(formatAge("2026-05-25", "2026-12-20")).toBe("6 meses");
  });
  it("mostra só anos a partir dos 12", () => {
    expect(formatAge("2012-01-10", "2026-12-20")).toBe("14 anos");
  });
  it("escreve a data por extenso", () => {
    expect(formatDateLong("2026-12-20")).toBe("20 de dezembro de 2026");
  });
  it("escreve números por extenso", () => {
    expect(porExtenso(1)).toBe("um");
    expect(porExtenso(15)).toBe("quinze");
    expect(porExtenso(21)).toBe("vinte e um");
    expect(porExtenso(100)).toBe("cem");
    expect(porExtenso(120)).toBe("cento e vinte");
  });
});

describe("receita", () => {
  it("usa controle especial (2 vias) quando há medicamento C1", () => {
    expect(receitaTipoSugerido([{ controle: "simples" }, { controle: "C1" }])).toBe("especial");
  });
  it("fica como receita simples sem medicamento C1", () => {
    expect(receitaTipoSugerido([{ controle: "simples" }, { controle: "B" }, { controle: "A" }])).toBe("simples");
  });
  it("monta a posologia com as escolhas prontas", () => {
    expect(
      buildPosologia({ quantidade: "2", unidade: "comprimido", via: "Uso oral", frequencia: "de 12 em 12 horas", duracao: "uso contínuo", instrucao: "" }),
    ).toBe("Tomar 2 comprimidos, por via oral, de 12 em 12 horas, uso contínuo.");
    expect(
      buildPosologia({ quantidade: "5", unidade: "mL", via: "Uso oral", frequencia: "à noite", duracao: "por 30 dias", instrucao: "após as refeições" }),
    ).toBe("Tomar 5 mL, por via oral, à noite, após as refeições, por 30 dias.");
  });
  it("não deixa imprimir receita sem medicamento ou sem modo de usar", () => {
    expect(validateBody({ kind: "receita", tipo: "simples", itens: [], observacoes: "" })).not.toBeNull();
    const item = { nome: "Ibuprofeno", apresentacao: "", via: "Uso oral", quantidade: "", posologia: "", controle: "simples" as const };
    expect(validateBody({ kind: "receita", tipo: "simples", itens: [item], observacoes: "" })).not.toBeNull();
    expect(validateBody({ kind: "receita", tipo: "simples", itens: [{ ...item, posologia: "Tomar 10 gotas." }], observacoes: "" })).toBeNull();
  });
});

describe("atestado e declaração", () => {
  const base = emptyBody("atestado", "2026-12-20") as AtestadoContent;
  it("escreve o afastamento com dias por extenso e data de início", () => {
    expect(atestadoTexto(patient, "2026-12-20", { ...base, dias: 3 })).toBe(
      "Atesto, para os devidos fins, que Ana Souza esteve sob meus cuidados médicos nesta data e necessita de afastamento de suas atividades escolares por 3 (três) dias, a partir de 20/12/2026.",
    );
  });
  it("inclui o CID só quando informado", () => {
    expect(atestadoTexto(patient, "2026-12-20", { ...base, cid: "G40.9" })).toContain("CID-10: G40.9.");
    expect(atestadoTexto(patient, "2026-12-20", base)).not.toContain("CID");
  });
  it("escreve o atestado do acompanhante em nome dele", () => {
    const t = atestadoTexto(patient, "2026-12-20", { ...base, modelo: "acompanhante", acompanhante: "Maria Souza", dias: 1 });
    expect(t).toContain("Maria Souza, mãe do(a) paciente Ana Souza");
    expect(t).toContain("por 1 (um) dia, a partir de 20/12/2026");
  });
  it("exige o nome do acompanhante", () => {
    expect(validateBody({ ...base, modelo: "acompanhante" })).not.toBeNull();
  });
  it("escreve a declaração de comparecimento com horário", () => {
    const d = { ...(emptyBody("declaracao", "2026-12-20") as DeclaracaoContent), acompanhante: "Maria Souza", horaInicio: "14:00", horaFim: "15:30" };
    expect(declaracaoTexto(patient, "2026-12-20", d)).toBe(
      "Declaro, para os devidos fins, que Ana Souza compareceu a este consultório para consulta médica no dia 20/12/2026, das 14:00 às 15:30, acompanhado(a) por Maria Souza, mãe.",
    );
  });
});
