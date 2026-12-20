import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Clinic } from "@/lib/data";
import {
  atestadoTexto,
  declaracaoTexto,
  formatAge,
  formatDateLong,
  formatDateShort,
  type DocContent,
  type ReceitaContent,
} from "@/lib/documents";

export type ClinicHeader = Pick<
  Clinic,
  "doctor_name" | "crm" | "crm_uf" | "rqe" | "specialty" | "clinic_name" | "address" | "city" | "uf" | "cep" | "phone" | "email"
>;

const SHEET_WIDTH_PX = 793.7; // 210 mm

/** Mostra as folhas A4 ajustadas à largura disponível; no papel saem em tamanho real. */
export function SheetPreview({ clinic, content }: { clinic: ClinicHeader; content: DocContent }) {
  const ref = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setZoom(Math.min(1, el.clientWidth / SHEET_WIDTH_PX));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className="w-full">
      <div className="sheet-scaler flex flex-col gap-6 print:gap-0" style={{ zoom }}>
        <DocumentSheets clinic={clinic} content={content} />
      </div>
    </div>
  );
}

function crmLine(c: ClinicHeader): string {
  const crm = c.crm ? `CRM${c.crm_uf ? `-${c.crm_uf}` : ""} ${c.crm}` : "";
  const rqe = c.rqe ? `RQE ${c.rqe}` : "";
  return [crm, rqe].filter(Boolean).join(" · ");
}
function addressLine(c: ClinicHeader): string {
  const cidade = [c.city, c.uf].filter(Boolean).join(" – ");
  return [c.address, cidade, c.cep ? `CEP ${c.cep}` : ""].filter(Boolean).join(" · ");
}

function Header({ clinic }: { clinic: ClinicHeader }) {
  return (
    <header style={{ borderBottom: "1.5pt solid black", paddingBottom: "4mm", textAlign: "center" }}>
      <div style={{ fontSize: "17pt", fontWeight: 700, lineHeight: 1.2 }}>{clinic.doctor_name || "Nome da médica"}</div>
      <div style={{ fontSize: "11pt" }}>{[clinic.specialty, crmLine(clinic)].filter(Boolean).join(" · ")}</div>
      {clinic.clinic_name && <div style={{ fontSize: "10pt" }}>{clinic.clinic_name}</div>}
    </header>
  );
}

function Footer({ clinic }: { clinic: ClinicHeader }) {
  const contato = [clinic.phone, clinic.email].filter(Boolean).join(" · ");
  if (!addressLine(clinic) && !contato) return null;
  return (
    <footer style={{ borderTop: "0.75pt solid black", marginTop: "6mm", paddingTop: "2.5mm", fontSize: "9pt", textAlign: "center", lineHeight: 1.35 }}>
      <div>{addressLine(clinic)}</div>
      <div>{contato}</div>
    </footer>
  );
}

function Signature({ clinic, date }: { clinic: ClinicHeader; date: string }) {
  return (
    <div style={{ marginTop: "auto", paddingTop: "10mm" }}>
      <p style={{ textAlign: "right" }}>
        {clinic.city ? `${clinic.city}, ` : ""}
        {formatDateLong(date)}.
      </p>
      <div style={{ width: "80mm", margin: "18mm auto 0", borderTop: "0.75pt solid black", textAlign: "center", paddingTop: "1.5mm", fontSize: "11pt", lineHeight: 1.3 }}>
        <div style={{ fontWeight: 600 }}>{clinic.doctor_name || "Assinatura e carimbo"}</div>
        <div>{crmLine(clinic)}</div>
      </div>
    </div>
  );
}

function PatientBlock({ content, withAddress }: { content: DocContent; withAddress?: boolean }) {
  const p = content.patient;
  const idade = formatAge(p.birth_date, content.date);
  return (
    <div style={{ margin: "6mm 0 5mm", fontSize: "12pt" }}>
      <div>
        <strong>Paciente:</strong> {p.name || "—"}
      </div>
      {(p.birth_date || idade) && (
        <div>
          {p.birth_date && (
            <>
              <strong>Nascimento:</strong> {formatDateShort(p.birth_date)}
            </>
          )}
          {idade && <> {p.birth_date ? "· " : ""}<strong>Idade:</strong> {idade}</>}
        </div>
      )}
      {withAddress && (
        <div>
          <strong>Endereço:</strong> {p.address || "________________________________________________"}
        </div>
      )}
    </div>
  );
}

function Title({ children }: { children: ReactNode }) {
  return (
    <h1 style={{ textAlign: "center", fontSize: "14pt", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", marginTop: "7mm" }}>
      {children}
    </h1>
  );
}

function Paragraphs({ text, indent }: { text: string; indent?: boolean }) {
  return (
    <>
      {text.split("\n").map((line, i) =>
        line.trim() === "" ? (
          <div key={i} style={{ height: "3mm" }} />
        ) : (
          <p key={i} style={{ textAlign: "justify", textIndent: indent && !line.trim().startsWith("-") ? "12mm" : 0, marginBottom: "1.5mm" }}>
            {line}
          </p>
        ),
      )}
    </>
  );
}

function Observacoes({ text }: { text: string }) {
  if (!text.trim()) return null;
  return (
    <div style={{ marginTop: "6mm" }}>
      <Paragraphs text={text} />
    </div>
  );
}

function ReceitaItens({ body }: { body: ReceitaContent }) {
  const vias = [...new Set(body.itens.map((i) => i.via))];
  let n = 0;
  return (
    <div>
      {vias.map((via) => (
        <div key={via} style={{ marginBottom: "4mm" }}>
          <div style={{ fontWeight: 700, textTransform: "uppercase", fontSize: "11pt", letterSpacing: "0.05em", marginBottom: "2mm" }}>{via}</div>
          {body.itens
            .filter((i) => i.via === via)
            .map((item) => {
              n += 1;
              return (
                <div key={n} style={{ marginBottom: "4.5mm", breakInside: "avoid" }}>
                  <div style={{ display: "flex", alignItems: "baseline", gap: "2mm" }}>
                    <span style={{ fontWeight: 700 }}>
                      {n}. {item.nome}
                      {item.apresentacao ? ` — ${item.apresentacao}` : ""}
                    </span>
                    <span style={{ flex: 1, borderBottom: "0.75pt dotted black", minWidth: "8mm" }} />
                    <span>{item.quantidade}</span>
                  </div>
                  <div style={{ paddingLeft: "6mm", textAlign: "justify" }}>{item.posologia}</div>
                </div>
              );
            })}
        </div>
      ))}
    </div>
  );
}

const box = { border: "0.75pt solid black", padding: "2.5mm 3mm", fontSize: "9.5pt", lineHeight: 1.7 } as const;

function ReceitaEspecial({ clinic, content, body, via }: { clinic: ClinicHeader; content: DocContent; body: ReceitaContent; via: string }) {
  return (
    <section className="sheet">
      <h1 style={{ textAlign: "center", fontSize: "13pt", fontWeight: 700, letterSpacing: "0.06em" }}>RECEITUÁRIO DE CONTROLE ESPECIAL</h1>
      <div style={{ display: "flex", gap: "4mm", marginTop: "4mm" }}>
        <div style={{ ...box, flex: 1, lineHeight: 1.45 }}>
          <div style={{ fontWeight: 700, fontSize: "8.5pt", letterSpacing: "0.05em" }}>IDENTIFICAÇÃO DO EMITENTE</div>
          <div style={{ fontWeight: 700, fontSize: "11pt" }}>{clinic.doctor_name || "Nome da médica"}</div>
          <div>{[clinic.specialty, crmLine(clinic)].filter(Boolean).join(" · ")}</div>
          <div>{clinic.address}</div>
          <div>{[[clinic.city, clinic.uf].filter(Boolean).join(" – "), clinic.phone].filter(Boolean).join(" · ")}</div>
        </div>
        <div style={{ ...box, width: "48mm", display: "flex", flexDirection: "column", justifyContent: "center", textAlign: "center", fontWeight: 700 }}>
          <div style={{ fontSize: "12pt" }}>{via}</div>
        </div>
      </div>
      <PatientBlock content={content} withAddress />
      <ReceitaItens body={body} />
      <Observacoes text={body.observacoes} />
      <Signature clinic={clinic} date={content.date} />
      <div style={{ display: "flex", gap: "4mm", marginTop: "7mm" }}>
        <div style={{ ...box, flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: "8.5pt", letterSpacing: "0.05em" }}>IDENTIFICAÇÃO DO COMPRADOR</div>
          <div>Nome: ______________________________________</div>
          <div>RG: ________________ Órgão emissor: _________</div>
          <div>Endereço: __________________________________</div>
          <div>Cidade: __________________ UF: ____ Tel.: ________</div>
        </div>
        <div style={{ ...box, flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: "8.5pt", letterSpacing: "0.05em" }}>IDENTIFICAÇÃO DO FORNECEDOR</div>
          <div style={{ height: "14mm" }} />
          <div style={{ borderTop: "0.75pt solid black", textAlign: "center" }}>Assinatura do farmacêutico</div>
          <div>Data: ____/____/________</div>
        </div>
      </div>
    </section>
  );
}

function cidLine(cids: string[]): ReactNode {
  if (cids.length === 0) return null;
  return (
    <p style={{ marginBottom: "3mm" }}>
      <strong>{cids.length === 1 ? "Diagnóstico (CID-10):" : "Diagnósticos (CID-10):"}</strong> {cids.join("; ")}
    </p>
  );
}

export function DocumentSheets({ clinic, content }: { clinic: ClinicHeader; content: DocContent }) {
  const body = content.body;
  if (body.kind === "receita" && body.tipo === "especial") {
    return (
      <>
        <ReceitaEspecial clinic={clinic} content={content} body={body} via="1ª VIA — FARMÁCIA" />
        <ReceitaEspecial clinic={clinic} content={content} body={body} via="2ª VIA — PACIENTE" />
      </>
    );
  }
  let title = "";
  let main: ReactNode = null;
  switch (body.kind) {
    case "receita":
      title = "Receita";
      main = (
        <>
          <ReceitaItens body={body} />
          <Observacoes text={body.observacoes} />
        </>
      );
      break;
    case "atestado":
      title = "Atestado médico";
      main = (
        <div style={{ marginTop: "6mm" }}>
          <Paragraphs text={atestadoTexto(content.patient, content.date, body)} indent />
          <Observacoes text={body.observacoes} />
        </div>
      );
      break;
    case "declaracao":
      title = "Declaração de comparecimento";
      main = (
        <div style={{ marginTop: "6mm" }}>
          <Paragraphs text={declaracaoTexto(content.patient, content.date, body)} indent />
          <Observacoes text={body.observacoes} />
        </div>
      );
      break;
    case "encaminhamento":
      title = "Encaminhamento";
      main = (
        <>
          <p style={{ marginBottom: "3mm" }}>
            <strong>Para:</strong> {body.destino}
          </p>
          {body.motivos.length > 0 && (
            <p style={{ marginBottom: "3mm" }}>
              <strong>Motivo:</strong> {body.motivos.join("; ")}.
            </p>
          )}
          {cidLine(body.cids)}
          {body.solicitacao && (
            <p style={{ marginBottom: "3mm" }}>
              <strong>Solicito:</strong> {body.solicitacao}.
            </p>
          )}
          <Observacoes text={body.observacoes} />
          <p style={{ marginTop: "8mm" }}>Agradeço a atenção e coloco-me à disposição.</p>
        </>
      );
      break;
    case "exames":
      title = "Solicitação de exames";
      main = (
        <>
          <p style={{ marginBottom: "3mm" }}>Solicito:</p>
          <ol style={{ paddingLeft: "8mm", listStyle: "decimal", columns: body.exames.length > 14 ? 2 : 1, columnGap: "10mm" }}>
            {body.exames.map((e) => (
              <li key={e} style={{ marginBottom: "1.2mm", breakInside: "avoid" }}>
                {e}
              </li>
            ))}
          </ol>
          {body.indicacao.trim() && (
            <p style={{ marginTop: "6mm" }}>
              <strong>Indicação clínica:</strong> {body.indicacao}
            </p>
          )}
          <Observacoes text={body.observacoes} />
        </>
      );
      break;
    case "relatorio":
      title = body.titulo;
      main = (
        <>
          {cidLine(body.cids)}
          <Paragraphs text={body.texto} />
        </>
      );
      break;
  }
  return (
    <section className="sheet">
      <Header clinic={clinic} />
      <Title>{title}</Title>
      <PatientBlock content={content} />
      <div>{main}</div>
      <Signature clinic={clinic} date={content.date} />
      <Footer clinic={clinic} />
    </section>
  );
}
