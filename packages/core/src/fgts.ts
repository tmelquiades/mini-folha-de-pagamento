import { arredondar, type Centavos } from "./money";

/** FGTS:  depósito de 8% do salário bruto feito pela empresa em conta do 
 * trabalhador. NÃO entra no desconto do líquido. */
export function calcularFGTS(salarioBruto: Centavos, aliquota: number): Centavos {
  return arredondar(salarioBruto * aliquota);
}