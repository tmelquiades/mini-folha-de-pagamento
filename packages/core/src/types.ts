import type { Centavos } from "./money";

/** Faixa progressiva com "parcela a deduzir". `aliquota` em fração (0.075 = 7,5%). */
export interface Faixa {
  /** Limite superior da faixa (inclusivo). Use Infinity na última. */
  ate: Centavos;
  aliquota: number;
  deducao: Centavos;
}

export interface TabelaINSS {
  faixas: Faixa[];
  /** Teto do salário de contribuição. Acima dele nada a mais é descontado. */
  teto: Centavos;
}

/** Redutor da Lei 15.270/2025 (aplicado depois da tabela progressiva). */
export interface ReducaoIRRF {
  /** Até este rendimento tributável, o imposto é zerado (limitado ao imposto apurado). */
  limiteIsencao: Centavos;
  /** Acima deste rendimento, não há redutor. */
  limiteFinal: Centavos;
  /** Redução máxima na faixa de isenção. */
  reducaoMaxima: Centavos;
  /** Entre limiteIsencao e limiteFinal: redutor = constante - coeficiente * rendimento. */
  constante: Centavos;
  coeficiente: number;
}

export interface TabelaIRRF {
  faixas: Faixa[];
  deducaoPorDependente: Centavos;
  reducao: ReducaoIRRF;
}

/** Todas as regras de UMA competência (ex.: "2026-01"). Versione por competência. */
export interface TabelasCompetencia {
  competencia: string;
  inss: TabelaINSS;
  irrf: TabelaIRRF;
  /** Alíquota do FGTS sobre o bruto (encargo do empregador, não desconta do funcionário). */
  fgtsAliquota: number;
}

export interface Funcionario {
  id: string;
  nome: string;
  salarioBruto: Centavos;
  dependentes: number;
}

export interface ResultadoIRRF {
  baseCalculo: Centavos;
  impostoTabela: Centavos;
  reducao: Centavos;
  irrf: Centavos;
}

export interface Contracheque {
  funcionarioId: string;
  competencia: string;
  salarioBruto: Centavos;
  inss: Centavos;
  irrf: ResultadoIRRF;
  /** Encargo do empregador. */
  fgts: Centavos;
  liquido: Centavos;
}
