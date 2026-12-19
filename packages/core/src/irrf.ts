import { arredondar, type Centavos } from "./money";
import type { ResultadoIRRF, TabelaIRRF } from "./types";

export interface EntradaIRRF {
  salarioBruto: Centavos;
  inss: Centavos;
  dependentes: number;
}

export function calcularIRRF(entrada: EntradaIRRF, tabela: TabelaIRRF): ResultadoIRRF {
  const { salarioBruto, inss, dependentes } = entrada;
  const r = tabela.reducao;

  // 1. base de cálculo (nunca negativa)
  const baseCalculo = Math.max(
    0,
    salarioBruto - inss - dependentes * tabela.deducaoPorDependente,
  );

  // 2. imposto pela tabela progressiva
  const faixa = tabela.faixas.find((f) => baseCalculo <= f.ate);
  if (!faixa) {
    throw new Error(`Tabela IRRF incompleta ou inconsistente: não há faixa para base ${baseCalculo}`);
  }
  const impostoTabela = Math.max(0, arredondar(baseCalculo * faixa.aliquota - faixa.deducao));

  // 3. redutor (Lei 15.270), medido sobre o bruto
  let reducaoBruta = 0;
  if (salarioBruto <= r.limiteIsencao) {
    reducaoBruta = r.reducaoMaxima;
  } else if (salarioBruto <= r.limiteFinal) {
    reducaoBruta = arredondar(r.constante - r.coeficiente * salarioBruto);
  }
  const reducao = Math.min(impostoTabela, Math.max(0, reducaoBruta));

  // 4. resultado final (inteiro, nunca negativo)
  return { baseCalculo, impostoTabela, reducao, irrf: impostoTabela - reducao };
}