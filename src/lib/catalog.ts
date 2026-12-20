// Listas prontas para neuropediatria. São pontos de partida: a médica revisa cada documento antes de assinar.

export type Controle = "simples" | "C1" | "B" | "A";

export interface Medicamento {
  nome: string;
  categoria: string;
  apresentacoes: string[];
  controle: Controle;
}

export const CATEGORIAS_MEDICAMENTO = [
  "Epilepsia",
  "TDAH",
  "Comportamento",
  "Sono",
  "Dor e enxaqueca",
  "Outros",
] as const;

export const MEDICAMENTOS: Medicamento[] = [
  { nome: "Ácido valproico (valproato de sódio)", categoria: "Epilepsia", controle: "C1", apresentacoes: ["xarope 250 mg/5 mL", "cápsula 250 mg", "comprimido 500 mg", "solução oral 200 mg/mL"] },
  { nome: "Divalproato de sódio", categoria: "Epilepsia", controle: "C1", apresentacoes: ["comprimido 250 mg", "comprimido 500 mg", "comprimido ER 250 mg", "comprimido ER 500 mg", "cápsula sprinkle 125 mg"] },
  { nome: "Carbamazepina", categoria: "Epilepsia", controle: "C1", apresentacoes: ["comprimido 200 mg", "comprimido 400 mg", "suspensão oral 20 mg/mL", "comprimido CR 200 mg", "comprimido CR 400 mg"] },
  { nome: "Oxcarbazepina", categoria: "Epilepsia", controle: "C1", apresentacoes: ["comprimido 300 mg", "comprimido 600 mg", "suspensão oral 60 mg/mL"] },
  { nome: "Levetiracetam", categoria: "Epilepsia", controle: "C1", apresentacoes: ["solução oral 100 mg/mL", "comprimido 250 mg", "comprimido 500 mg", "comprimido 750 mg"] },
  { nome: "Lamotrigina", categoria: "Epilepsia", controle: "C1", apresentacoes: ["comprimido 25 mg", "comprimido 50 mg", "comprimido 100 mg"] },
  { nome: "Topiramato", categoria: "Epilepsia", controle: "C1", apresentacoes: ["comprimido 25 mg", "comprimido 50 mg", "comprimido 100 mg"] },
  { nome: "Fenobarbital", categoria: "Epilepsia", controle: "C1", apresentacoes: ["solução oral (gotas) 40 mg/mL", "comprimido 50 mg", "comprimido 100 mg"] },
  { nome: "Fenitoína", categoria: "Epilepsia", controle: "C1", apresentacoes: ["comprimido 100 mg", "suspensão oral 20 mg/mL"] },
  { nome: "Vigabatrina", categoria: "Epilepsia", controle: "C1", apresentacoes: ["comprimido 500 mg"] },
  { nome: "Etossuximida", categoria: "Epilepsia", controle: "C1", apresentacoes: ["xarope 50 mg/mL"] },
  { nome: "Lacosamida", categoria: "Epilepsia", controle: "C1", apresentacoes: ["comprimido 50 mg", "comprimido 100 mg", "comprimido 200 mg", "solução oral 10 mg/mL"] },
  { nome: "Clobazam", categoria: "Epilepsia", controle: "B", apresentacoes: ["comprimido 10 mg", "comprimido 20 mg"] },
  { nome: "Clonazepam", categoria: "Epilepsia", controle: "B", apresentacoes: ["solução oral (gotas) 2,5 mg/mL", "comprimido 0,5 mg", "comprimido 2 mg"] },
  { nome: "Nitrazepam", categoria: "Epilepsia", controle: "B", apresentacoes: ["comprimido 5 mg"] },
  { nome: "Diazepam", categoria: "Epilepsia", controle: "B", apresentacoes: ["comprimido 5 mg", "comprimido 10 mg"] },
  { nome: "Midazolam", categoria: "Epilepsia", controle: "B", apresentacoes: ["solução oral 2 mg/mL"] },
  { nome: "Canabidiol", categoria: "Epilepsia", controle: "B", apresentacoes: ["solução oral 200 mg/mL", "solução oral 100 mg/mL", "solução oral 50 mg/mL"] },
  { nome: "Metilfenidato", categoria: "TDAH", controle: "A", apresentacoes: ["comprimido 10 mg", "cápsula LA 10 mg", "cápsula LA 20 mg", "cápsula LA 30 mg", "cápsula LA 40 mg", "comprimido OROS 18 mg", "comprimido OROS 36 mg", "comprimido OROS 54 mg"] },
  { nome: "Lisdexanfetamina", categoria: "TDAH", controle: "A", apresentacoes: ["cápsula 30 mg", "cápsula 50 mg", "cápsula 70 mg"] },
  { nome: "Atomoxetina", categoria: "TDAH", controle: "C1", apresentacoes: ["cápsula 10 mg", "cápsula 18 mg", "cápsula 25 mg", "cápsula 40 mg", "cápsula 60 mg"] },
  { nome: "Clonidina", categoria: "TDAH", controle: "simples", apresentacoes: ["comprimido 0,100 mg", "comprimido 0,150 mg", "comprimido 0,200 mg"] },
  { nome: "Risperidona", categoria: "Comportamento", controle: "C1", apresentacoes: ["solução oral 1 mg/mL", "comprimido 1 mg", "comprimido 2 mg", "comprimido 3 mg"] },
  { nome: "Aripiprazol", categoria: "Comportamento", controle: "C1", apresentacoes: ["comprimido 10 mg", "comprimido 15 mg", "comprimido 20 mg"] },
  { nome: "Periciazina", categoria: "Comportamento", controle: "C1", apresentacoes: ["solução oral (gotas) 1% — pediátrico", "solução oral (gotas) 4%"] },
  { nome: "Fluoxetina", categoria: "Comportamento", controle: "C1", apresentacoes: ["solução oral (gotas) 20 mg/mL", "cápsula 20 mg"] },
  { nome: "Sertralina", categoria: "Comportamento", controle: "C1", apresentacoes: ["comprimido 25 mg", "comprimido 50 mg", "comprimido 100 mg"] },
  { nome: "Imipramina", categoria: "Comportamento", controle: "C1", apresentacoes: ["comprimido 25 mg"] },
  { nome: "Melatonina", categoria: "Sono", controle: "simples", apresentacoes: ["solução oral (gotas)", "comprimido", "cápsula manipulada"] },
  { nome: "Hidroxizina", categoria: "Sono", controle: "simples", apresentacoes: ["xarope 2 mg/mL", "comprimido 25 mg"] },
  { nome: "Prometazina", categoria: "Sono", controle: "simples", apresentacoes: ["comprimido 25 mg"] },
  { nome: "Amitriptilina", categoria: "Dor e enxaqueca", controle: "C1", apresentacoes: ["comprimido 25 mg", "comprimido 75 mg"] },
  { nome: "Propranolol", categoria: "Dor e enxaqueca", controle: "simples", apresentacoes: ["comprimido 10 mg", "comprimido 40 mg", "comprimido 80 mg"] },
  { nome: "Flunarizina", categoria: "Dor e enxaqueca", controle: "simples", apresentacoes: ["solução oral (gotas) 5 mg/mL", "comprimido 10 mg"] },
  { nome: "Ciproeptadina", categoria: "Dor e enxaqueca", controle: "simples", apresentacoes: ["xarope 2 mg/5 mL", "comprimido 4 mg"] },
  { nome: "Ibuprofeno", categoria: "Dor e enxaqueca", controle: "simples", apresentacoes: ["suspensão oral (gotas) 50 mg/mL", "suspensão oral (gotas) 100 mg/mL", "comprimido 400 mg"] },
  { nome: "Paracetamol", categoria: "Dor e enxaqueca", controle: "simples", apresentacoes: ["solução oral (gotas) 200 mg/mL", "comprimido 500 mg", "comprimido 750 mg"] },
  { nome: "Dipirona", categoria: "Dor e enxaqueca", controle: "simples", apresentacoes: ["solução oral (gotas) 500 mg/mL", "solução oral 50 mg/mL", "comprimido 500 mg"] },
  { nome: "Sumatriptano", categoria: "Dor e enxaqueca", controle: "simples", apresentacoes: ["comprimido 25 mg", "comprimido 50 mg"] },
  { nome: "Gabapentina", categoria: "Outros", controle: "C1", apresentacoes: ["cápsula 300 mg", "cápsula 400 mg"] },
  { nome: "Baclofeno", categoria: "Outros", controle: "simples", apresentacoes: ["comprimido 10 mg"] },
  { nome: "Triexifenidil", categoria: "Outros", controle: "C1", apresentacoes: ["comprimido 2 mg", "comprimido 5 mg"] },
  { nome: "Biperideno", categoria: "Outros", controle: "C1", apresentacoes: ["comprimido 2 mg"] },
  { nome: "Ácido fólico", categoria: "Outros", controle: "simples", apresentacoes: ["comprimido 5 mg", "solução oral (gotas) 0,2 mg/mL"] },
  { nome: "Vitamina D (colecalciferol)", categoria: "Outros", controle: "simples", apresentacoes: ["solução oral (gotas) 200 UI/gota", "solução oral (gotas) 1.000 UI/gota"] },
  { nome: "Piridoxina (vitamina B6)", categoria: "Outros", controle: "simples", apresentacoes: ["comprimido 40 mg", "cápsula manipulada"] },
  { nome: "Sulfato ferroso", categoria: "Outros", controle: "simples", apresentacoes: ["solução oral (gotas) 125 mg/mL", "comprimido 40 mg de ferro"] },
];

export const CONTROLE_INFO: Record<Controle, { rotulo: string; aviso: string }> = {
  simples: { rotulo: "Receita simples", aviso: "" },
  C1: { rotulo: "Controle especial", aviso: "Sai em receita de controle especial, em 2 vias." },
  B: {
    rotulo: "Notificação azul (B)",
    aviso: "Além desta receita, a farmácia exige a Notificação de Receita B (talão azul), preenchida à mão.",
  },
  A: {
    rotulo: "Notificação amarela (A)",
    aviso: "Além desta receita, a farmácia exige a Notificação de Receita A (talão amarelo), preenchida à mão.",
  },
};

export const VIAS = ["Uso oral", "Uso tópico", "Uso nasal", "Uso retal", "Uso sublingual", "Uso inalatório", "Uso injetável"];

export const UNIDADES_DOSE = ["comprimido", "cápsula", "mL", "gota", "sachê", "jato"];
export const FREQUENCIAS = [
  "1 vez ao dia",
  "pela manhã",
  "à noite",
  "ao deitar",
  "de 12 em 12 horas",
  "de 8 em 8 horas",
  "de 6 em 6 horas",
  "pela manhã e à noite",
  "pela manhã e no almoço",
  "manhã, tarde e noite",
  "se necessário",
];
export const DURACOES = [
  "uso contínuo",
  "por 3 dias",
  "por 5 dias",
  "por 7 dias",
  "por 10 dias",
  "por 14 dias",
  "por 30 dias",
  "por 60 dias",
  "por 90 dias",
  "até o retorno",
];
export const INSTRUCOES = [
  "após o café da manhã",
  "após as refeições",
  "longe das refeições",
  "30 minutos antes de dormir",
  "em caso de dor ou febre",
  "em caso de crise convulsiva com duração maior que 5 minutos",
  "não suspender sem orientação médica",
];
export const QUANTIDADES = [
  "1 caixa",
  "2 caixas",
  "3 caixas",
  "1 frasco",
  "2 frascos",
  "3 frascos",
  "Uso contínuo",
  "Suficiente para 30 dias",
  "Suficiente para 60 dias",
];

export interface GrupoExames {
  grupo: string;
  exames: string[];
}

export const EXAMES: GrupoExames[] = [
  {
    grupo: "Neurofisiologia",
    exames: [
      "Eletroencefalograma (EEG) em vigília e sono",
      "Eletroencefalograma (EEG) em sono, com privação",
      "Vídeo-EEG prolongado",
      "Polissonografia",
      "Eletroneuromiografia dos quatro membros",
      "Potencial evocado auditivo de tronco encefálico (PEATE/BERA)",
      "Potencial evocado visual",
    ],
  },
  {
    grupo: "Imagem",
    exames: [
      "Ressonância magnética do crânio (encéfalo)",
      "Ressonância magnética do crânio com espectroscopia",
      "Ressonância magnética da coluna total",
      "Tomografia computadorizada do crânio sem contraste",
      "Ultrassonografia transfontanela",
      "Radiografia de mão e punho para idade óssea",
    ],
  },
  {
    grupo: "Laboratório",
    exames: [
      "Hemograma completo",
      "TGO (AST)",
      "TGP (ALT)",
      "Gama-GT",
      "Fosfatase alcalina",
      "Amilase",
      "Lipase",
      "Ureia",
      "Creatinina",
      "Sódio",
      "Potássio",
      "Cálcio",
      "Magnésio",
      "Fósforo",
      "Glicemia de jejum",
      "Colesterol total e frações",
      "Triglicerídeos",
      "TSH",
      "T4 livre",
      "Prolactina",
      "Vitamina B12",
      "Ácido fólico",
      "25-hidroxivitamina D",
      "Ferritina",
      "Ferro sérico",
      "CPK (creatinofosfoquinase)",
      "Lactato",
      "Amônia",
      "Gasometria venosa",
      "Urina tipo 1 (EAS)",
    ],
  },
  {
    grupo: "Nível sérico de medicamento",
    exames: [
      "Nível sérico de ácido valproico",
      "Nível sérico de carbamazepina",
      "Nível sérico de fenobarbital",
      "Nível sérico de fenitoína",
    ],
  },
  {
    grupo: "Genética e metabolismo",
    exames: [
      "Cariótipo com banda G",
      "Pesquisa molecular de X frágil (FMR1)",
      "CGH-array / SNP-array",
      "Sequenciamento completo do exoma",
      "Painel genético para epilepsias",
      "Cromatografia de aminoácidos no plasma",
      "Ácidos orgânicos na urina",
      "Teste do pezinho ampliado",
    ],
  },
  {
    grupo: "Avaliações",
    exames: [
      "Audiometria",
      "Avaliação oftalmológica com fundo de olho",
      "Eletrocardiograma (ECG)",
      "Avaliação neuropsicológica",
    ],
  },
];

export const PACOTES_EXAMES: { nome: string; exames: string[]; indicacao: string }[] = [
  {
    nome: "Primeira crise / epilepsia",
    indicacao: "Investigação de crise epiléptica.",
    exames: [
      "Eletroencefalograma (EEG) em vigília e sono",
      "Ressonância magnética do crânio (encéfalo)",
      "Hemograma completo",
      "Glicemia de jejum",
      "Sódio",
      "Potássio",
      "Cálcio",
      "Magnésio",
    ],
  },
  {
    nome: "Controle de anticonvulsivante",
    indicacao: "Controle laboratorial em uso de medicação anticonvulsivante.",
    exames: ["Hemograma completo", "TGO (AST)", "TGP (ALT)", "Gama-GT", "Amilase", "Ureia", "Creatinina", "Sódio"],
  },
  {
    nome: "Atraso do desenvolvimento / TEA",
    indicacao: "Investigação de atraso do desenvolvimento neuropsicomotor.",
    exames: [
      "Potencial evocado auditivo de tronco encefálico (PEATE/BERA)",
      "Audiometria",
      "Cariótipo com banda G",
      "Pesquisa molecular de X frágil (FMR1)",
      "CGH-array / SNP-array",
      "Hemograma completo",
      "Ferritina",
      "TSH",
      "T4 livre",
      "CPK (creatinofosfoquinase)",
    ],
  },
  {
    nome: "TDAH — avaliação inicial",
    indicacao: "Avaliação antes do início de tratamento medicamentoso.",
    exames: ["Eletrocardiograma (ECG)", "Hemograma completo", "Ferritina", "TSH", "T4 livre"],
  },
  {
    nome: "Em uso de risperidona ou aripiprazol",
    indicacao: "Controle metabólico em uso de antipsicótico.",
    exames: ["Hemograma completo", "Glicemia de jejum", "Colesterol total e frações", "Triglicerídeos", "Prolactina", "TGO (AST)", "TGP (ALT)"],
  },
  {
    nome: "Investigação metabólica",
    indicacao: "Triagem para erro inato do metabolismo.",
    exames: ["Lactato", "Amônia", "Gasometria venosa", "CPK (creatinofosfoquinase)", "Cromatografia de aminoácidos no plasma", "Ácidos orgânicos na urina"],
  },
];

export const DESTINOS_ENCAMINHAMENTO = [
  "Fonoaudiologia",
  "Terapia ocupacional",
  "Terapia ocupacional com integração sensorial",
  "Psicologia",
  "Psicologia — análise do comportamento aplicada (ABA)",
  "Psicopedagogia",
  "Fisioterapia motora",
  "Fisioterapia respiratória",
  "Avaliação neuropsicológica",
  "Psiquiatria infantil",
  "Genética médica",
  "Oftalmologia",
  "Otorrinolaringologia",
  "Ortopedia pediátrica",
  "Neurocirurgia",
  "Cardiologia pediátrica",
  "Endocrinologia pediátrica",
  "Gastroenterologia pediátrica",
  "Fisiatria",
  "Nutrição",
  "Pediatria",
  "Odontologia para pacientes especiais",
  "Musicoterapia",
  "Equoterapia",
  "Serviço social",
];

export const MOTIVOS_ENCAMINHAMENTO = [
  "Atraso de fala e linguagem",
  "Atraso do desenvolvimento neuropsicomotor",
  "Suspeita de transtorno do espectro autista",
  "Transtorno do espectro autista",
  "Transtorno do déficit de atenção e hiperatividade",
  "Dificuldade de aprendizagem",
  "Deficiência intelectual",
  "Epilepsia",
  "Paralisia cerebral",
  "Alteração de marcha",
  "Hipotonia",
  "Seletividade alimentar",
  "Distúrbio do sono",
  "Cefaleia",
  "Alteração de comportamento",
  "Ansiedade",
  "Estrabismo / baixa visão",
  "Suspeita de perda auditiva",
  "Alteração do perímetro cefálico",
  "Síndrome genética em investigação",
];

export const SOLICITACOES_ENCAMINHAMENTO = [
  "Avaliação e conduta",
  "Avaliação e acompanhamento",
  "Acompanhamento 1 vez por semana",
  "Acompanhamento 2 vezes por semana",
  "Acompanhamento 3 vezes por semana",
  "Parecer especializado",
];

export const CIDS: { codigo: string; nome: string }[] = [
  { codigo: "F84.0", nome: "Autismo infantil" },
  { codigo: "F84.5", nome: "Síndrome de Asperger" },
  { codigo: "F84.9", nome: "Transtorno global do desenvolvimento não especificado" },
  { codigo: "F90.0", nome: "Distúrbios da atividade e da atenção (TDAH)" },
  { codigo: "F80.1", nome: "Transtorno expressivo de linguagem" },
  { codigo: "F80.9", nome: "Transtorno do desenvolvimento da fala ou da linguagem não especificado" },
  { codigo: "F81.0", nome: "Transtorno específico de leitura" },
  { codigo: "F81.9", nome: "Transtorno do desenvolvimento das habilidades escolares não especificado" },
  { codigo: "F82", nome: "Transtorno específico do desenvolvimento motor" },
  { codigo: "F83", nome: "Transtornos específicos mistos do desenvolvimento" },
  { codigo: "F70", nome: "Retardo mental leve" },
  { codigo: "F71", nome: "Retardo mental moderado" },
  { codigo: "F79", nome: "Retardo mental não especificado" },
  { codigo: "R62.0", nome: "Retardo de maturação (atraso do desenvolvimento)" },
  { codigo: "G40.0", nome: "Epilepsia focal idiopática" },
  { codigo: "G40.2", nome: "Epilepsia focal sintomática com crises parciais complexas" },
  { codigo: "G40.3", nome: "Epilepsia e síndromes epilépticas generalizadas idiopáticas" },
  { codigo: "G40.4", nome: "Outras epilepsias e síndromes epilépticas generalizadas" },
  { codigo: "G40.9", nome: "Epilepsia não especificada" },
  { codigo: "R56.0", nome: "Convulsões febris" },
  { codigo: "R56.8", nome: "Outras convulsões e as não especificadas" },
  { codigo: "G43.0", nome: "Enxaqueca sem aura" },
  { codigo: "G43.1", nome: "Enxaqueca com aura" },
  { codigo: "G43.9", nome: "Enxaqueca não especificada" },
  { codigo: "G44.2", nome: "Cefaleia tensional" },
  { codigo: "R51", nome: "Cefaleia" },
  { codigo: "G80.0", nome: "Paralisia cerebral quadriplégica espástica" },
  { codigo: "G80.1", nome: "Paralisia cerebral diplégica espástica" },
  { codigo: "G80.2", nome: "Paralisia cerebral hemiplégica espástica" },
  { codigo: "G80.9", nome: "Paralisia cerebral não especificada" },
  { codigo: "G47.0", nome: "Distúrbios do início e da manutenção do sono" },
  { codigo: "F95.1", nome: "Tique motor ou vocal crônico" },
  { codigo: "F95.2", nome: "Síndrome de Tourette" },
  { codigo: "F41.1", nome: "Ansiedade generalizada" },
  { codigo: "F91.3", nome: "Transtorno desafiador e de oposição" },
  { codigo: "F98.0", nome: "Enurese de origem não orgânica" },
  { codigo: "Q90.9", nome: "Síndrome de Down não especificada" },
  { codigo: "G71.0", nome: "Distrofia muscular" },
  { codigo: "G91.9", nome: "Hidrocefalia não especificada" },
  { codigo: "Q02", nome: "Microcefalia" },
  { codigo: "P91.6", nome: "Encefalopatia hipóxico-isquêmica do recém-nascido" },
];

export const PARENTESCOS = ["mãe", "pai", "avó", "avô", "tia", "tio", "responsável legal", "irmã", "irmão", "cuidador(a)"];

export const FINALIDADES_ATESTADO = ["escolares", "de trabalho", "físicas e esportivas", "habituais"];

export const TITULOS_RELATORIO = ["Relatório médico", "Laudo médico", "Declaração médica"];

export const MODELOS_RELATORIO: { nome: string; titulo: string; texto: string }[] = [
  {
    nome: "Terapias multiprofissionais",
    titulo: "Laudo médico",
    texto:
      "Paciente em acompanhamento neuropediátrico regular neste serviço.\n\nNecessita de acompanhamento multiprofissional contínuo, por tempo indeterminado, com:\n- Fonoaudiologia: 2 sessões por semana;\n- Terapia ocupacional: 2 sessões por semana;\n- Psicologia: 2 sessões por semana.\n\nA interrupção ou a redução das terapias pode trazer prejuízo ao desenvolvimento do paciente.",
  },
  {
    nome: "Para a escola",
    titulo: "Relatório médico",
    texto:
      "Paciente em acompanhamento neuropediátrico regular neste serviço.\n\nPara o melhor aproveitamento escolar, recomendo:\n- sentar próximo ao professor, longe de janelas e portas;\n- tempo adicional para a realização de provas e atividades;\n- adaptação das atividades e avaliações conforme a necessidade;\n- acompanhamento por profissional de apoio em sala de aula, se necessário.\n\nColoco-me à disposição para esclarecimentos.",
  },
  {
    nome: "Acompanhamento",
    titulo: "Declaração médica",
    texto:
      "Declaro, para os devidos fins, que o paciente acima identificado encontra-se em acompanhamento neuropediátrico regular neste serviço, em uso contínuo de medicação e com necessidade de consultas periódicas.",
  },
  {
    nome: "Para fins de direito",
    titulo: "Laudo médico",
    texto:
      "Paciente em acompanhamento neuropediátrico regular neste serviço.\n\nTrata-se de condição de caráter permanente, com necessidade de acompanhamento médico e terapêutico contínuo.\n\nLaudo emitido a pedido do responsável, para fins de direito.",
  },
];

export const FRASES_RELATORIO = [
  "Paciente em acompanhamento neuropediátrico regular neste serviço.",
  "Faz uso contínuo de medicação.",
  "Necessita de acompanhamento multiprofissional contínuo, por tempo indeterminado.",
  "Necessita de acompanhante em tempo integral.",
  "Necessita de profissional de apoio em sala de aula.",
  "Trata-se de condição de caráter permanente.",
  "Sem contraindicação para a prática de atividades físicas.",
  "Coloco-me à disposição para esclarecimentos.",
];
