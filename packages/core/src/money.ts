/**
 * Todo valor monetário do core é um inteiro em CENTAVOS.
 * Nunca use float para dinheiro: 0.1 + 0.2 !== 0.3.
 */
export type Centavos = number;

export function reaisParaCentavos(reais: number): Centavos {
  return Math.round(reais * 100);
}

export function centavosParaReais(centavos: Centavos): number {
  return centavos / 100;
}

/** Converte reais em centavos SEM arredondar. Só para constantes derivadas (ex.: parcela a deduzir do INSS). */
export function centavosExatos(reais: number): number {
  return reais * 100;
}

/**
 * DECISÃO A DOCUMENTAR (ADR): qual regra de arredondamento usar?
 * Aqui: arredonda para o centavo mais próximo. Confira como o eSocial/
 * a folha oficial arredonda e registre sua escolha em docs/adr/.
 */
export function arredondar(centavos: number): Centavos {
  return Math.round(centavos);
}
