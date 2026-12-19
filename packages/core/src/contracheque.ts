import type { Contracheque, Funcionario, TabelasCompetencia } from "./types";
import { calcularINSS } from "./inss";
import { calcularIRRF } from "./irrf";
import {calcularFGTS} from "./fgts";

/** Orquestra INSS -> IRRF -> FGTS e monta o líquido (bruto - INSS - IRRF). */
export function calcularContracheque(
  funcionario: Funcionario,
  tabelas: TabelasCompetencia,
): Contracheque {
  const inss = calcularINSS(funcionario.salarioBruto, tabelas.inss);
  const irrf = calcularIRRF(
    {
      salarioBruto: funcionario.salarioBruto,
      inss,
      dependentes: funcionario.dependentes,
    },
    tabelas.irrf,
  );
  const fgts = calcularFGTS(funcionario.salarioBruto, tabelas.fgtsAliquota);
  const liquido = Math.max(0, funcionario.salarioBruto - inss - irrf.irrf);

  return {
    funcionarioId: funcionario.id,
    competencia: tabelas.competencia,
    salarioBruto: funcionario.salarioBruto,
    inss,
    irrf,
    fgts,
    liquido,
  };
}
