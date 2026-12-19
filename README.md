# mini-folha-de-pagamento

Mini folha de pagamento **serverless** construída para estudo, com foco em TypeScript, AWS e boas práticas de engenharia (testes, idempotência, infraestrutura como código).

## Objetivo

Calcular o contracheque de um funcionário (INSS, IRRF, FGTS e salário líquido) e processar a folha em lote de forma confiável: rodar duas vezes a mesma folha não pode duplicar nada.

## Arquitetura planejada

- **API Gateway + Lambda (TypeScript)** para cadastrar funcionários
- **Step Functions** para orquestrar o cálculo do salário líquido a partir de regras fixas
- **Fila SQS** para processar a folha em lote, com retry, DLQ e idempotência
- **DynamoDB** para os dados
- **Deploy via CDK** e **pipeline no GitHub Actions**
- **Testes** unitários e de integração

## Estrutura do repositório

```
mini-folha/
├── packages/core/      # lógica pura de cálculo (sem dependência de AWS)
├── packages/lambdas/   # handlers (a fazer)
├── infra/              # CDK (a fazer)
└── docs/               # diagrama + decisões (ADRs)
```

## Como rodar

```bash
npm install
npm test                    # todos os testes
npm run typecheck           # checagem de tipos
npx vitest run inss         # só os testes do INSS (dentro de packages/core)
npx vitest inss             # modo watch, bom para TDD
```

## Status

### Fase 1: núcleo de cálculo (`packages/core`)

- [x] Estrutura do monorepo, TypeScript em modo `strict`, Vitest
- [x] Tipos do domínio (`types.ts`) e utilitários de dinheiro (`money.ts`)
- [x] Tabelas de 2026 versionadas por competência (`tabelas/2026.ts`)
- [x] `calcularFGTS`
- [x] `calcularINSS` (progressivo, com teto)
- [ ] `calcularIRRF` (tabela progressiva + redutor da Lei 15.270/2025): em andamento
- [ ] `calcularContracheque` (orquestra INSS → IRRF → FGTS e monta o líquido)

### Fases seguintes

- [ ] Fase 2: API síncrona (API Gateway + Lambda + DynamoDB) com CDK
- [ ] Fase 3: processamento assíncrono da folha (SQS, retry, DLQ, idempotência)
- [ ] Fase 4: orquestração com Step Functions
- [ ] Fase 5: CI/CD (GitHub Actions com OIDC) e observabilidade
- [ ] Fase 6: diagrama, ADRs e seção "o que faria diferente em produção"

## Como foi feito: TDD

O núcleo foi desenvolvido com **TDD** (vermelho → verde → refatorar):

1. **Esqueleto primeiro:** tipos, funções com `throw new Error("não implementado")` e testes escritos antes do código. O `npm test` começou totalmente vermelho.
2. **Testes de propriedade**, que não dependem de valores externos e pegam erros grosseiros: nunca negativo, nunca maior que o bruto, monotônico (salário maior não reduz o desconto), acima do teto igual ao teto, resultado sempre inteiro (centavos) e determinístico.
3. **Casos de ouro**, calculados à mão a partir da lei (e não a partir do código): por exemplo, R$ 3.000,00 → R$ 248,60 de INSS e desconto máximo de R$ 988,09 no teto.
4. **Testes de fronteira**: o limite exato de cada faixa e 1 centavo acima de cada um.
5. **Implementação mínima** para cada teste passar, mantendo a regra de que o teste só muda quando muda a verdade que ele descreve (a lei, a tabela oficial ou uma decisão de arredondamento registrada), nunca para fazer o código passar.

### O que os testes já pegaram

- **Descontinuidade na fronteira da faixa:** a parcela a deduzir é um valor derivado (por exemplo, 24,315) e, arredondada para centavos, fazia o INSS **cair** 1 centavo quando o salário subia 1 centavo. Corrigido guardando a dedução com precisão total.
- **Erro de unidade (100×):** uma conversão de reais para centavos aplicada duas vezes gerou INSS negativo. Os testes de propriedade denunciaram o problema na hora, sem precisar de nenhum valor de referência.

## Decisões técnicas

Serão registradas em `docs/adr/`.

- **Dinheiro em centavos inteiros.** Nunca `float` para valores monetários.
- **Arredondamento centralizado** em `arredondar()` (`money.ts`), aplicado uma vez no final de cada cálculo. As fontes divergem em centavos (arredondar no final versus truncar por faixa); a regra definitiva ainda será conferida contra o eSocial ou um holerite real.
- **Tabelas versionadas por competência** (ex.: `2026-01`), porque as regras mudam todo ano e a folha precisa ser reprocessável com a regra da época.
- **Parcela a deduzir do INSS é derivada** das alíquotas e não pode ser arredondada. A portaria publica apenas as alíquotas por faixa.
- **Dedução por dependente no IRRF:** R$ 2.275,08 por ano ÷ 12 = R$ 189,59 por mês.
- **Entrada inválida falha alto:** salário negativo lança erro, e tabela incompleta lança erro em vez de devolver zero em silêncio.

## Pontos em aberto

- Confirmar na Receita Federal se a retenção mensal de 2026 usa o **desconto simplificado** (R$ 607,20) como alternativa às deduções legais. Isso afeta a coerência da isenção até R$ 5.000 com o redutor.
- Confirmar a regra de arredondamento usada pelo eSocial.

## Próximos passos

1. Fechar `calcularIRRF` com testes de ouro (R$ 4.000, R$ 6.000, R$ 8.000) e de fronteira (R$ 5.000,00 / 5.000,01 / 7.350,00 / 7.350,01), incluindo teste de continuidade do redutor.
2. Implementar `calcularContracheque` e seus testes (líquido = bruto − INSS − IRRF, FGTS fora do líquido).
3. Escrever os primeiros ADRs (centavos inteiros, arredondamento, tabelas por competência, dedução derivada).
4. Iniciar a Fase 2: CDK com API Gateway, Lambda e DynamoDB.

## Fontes

- Portaria Interministerial MPS/MF nº 13/2026 (tabela de contribuição do INSS)
- Lei 15.270/2025 (redutor e isenção do IRRF a partir de 2026)
- Lei 8.036/1990, art. 15 (FGTS, 8%)
- Tabelas do IRRF 2026: Receita Federal
