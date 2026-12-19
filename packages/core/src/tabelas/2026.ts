import { reaisParaCentavos as c } from "../money";
import type { TabelasCompetencia } from "../types";

/**
 * ATENÇÃO: preencha/confira TODOS os valores em fonte OFICIAL
 * (gov.br/inss e Receita Federal) antes de confiar nesta tabela.
 *
 * Só foram colocados os valores que apareceram em fontes secundárias.
 * As faixas marcadas com TO-DO estão faltando de propósito: é o seu
 * primeiro exercício. Os testes só passam quando a tabela estiver completa.
 */
export const tabelas2026: TabelasCompetencia = {
  competencia: "2026-01",
  inss: {
    teto: c(8475.55),
    faixas: [
      { ate: c(1621.0), aliquota: 0.075, deducao: 0 },
      { ate: c(2902.84), aliquota: 0.09, deducao: 2431.5 },
      { ate: c(4354.27), aliquota: 0.12, deducao: 11140.02 },
      { ate: c(8475.55), aliquota: 0.14, deducao: 19848.56 },
    ],
  },
  irrf: {
    deducaoPorDependente: c(189.59),  // R$ 2.275,08 / 12 (anual -> mensal). Fonte: <https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026> (consultado em 19/12/2026)
    faixas: [
      { ate: c(2428.8), aliquota: 0, deducao: c(0) },
      { ate: c(2826.65), aliquota: 0.075, deducao: c(182.16) },
      { ate: c(3751.05), aliquota: 0.15, deducao: c(394.16) },
      { ate: c(4664.68), aliquota: 0.225, deducao: c(675.49) },
      { ate: Infinity, aliquota: 0.275, deducao: c(908.73) },
    ],
    reducao: {
      limiteIsencao: c(5000),
      limiteFinal: c(7350),
      reducaoMaxima: c(312.89),
      constante: c(978.62),
      coeficiente: 0.133145,
    },
  },
  fgtsAliquota: 0.08,
};
