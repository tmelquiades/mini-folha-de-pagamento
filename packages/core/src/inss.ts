import { arredondar, type Centavos } from "./money";
import type { TabelaINSS } from "./types";

/**
 * INSS progressivo do funcionário.
 * Dica: limite o salário ao teto ANTES de achar a faixa, e use
 * "bruto * aliquota - deducao" da faixa correspondente.
 */
export function calcularINSS(salarioBruto: Centavos, tabela: TabelaINSS): Centavos {
  // 1. Entrada inválida: salário negativo?
  if (salarioBruto < 0) {
    throw new Error("Salário bruto inválido: não pode ser negativo");
  }

  // 2. Base de contribuição: limite o salário ao teto da tabela.
  const base = Math.min(salarioBruto, tabela.teto);
  
  // 3. Descobrir a faixa da base.
  //`ate` é inclusivo, então procurar a primeira faixa em que base <= ate.
  const faixa = tabela.faixas.find(f => base <= f.ate);

  // 4. Se nenhuma faixa for encontrada, a tabela está incompleta ou inconsistente.
  if (!faixa) {
    throw new Error(`Tabela INSS incompleta ou inconsistente: não há faixa para base ${base}`);
  }

  // 5. Fórmula da faixa: base * aliquota - deducao
  const valor = base * faixa.aliquota - faixa.deducao;

  // 6. Arredondar para centavos e devolver.
  return arredondar(valor);
}
