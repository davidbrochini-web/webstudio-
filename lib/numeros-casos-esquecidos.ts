/**
 * Regra do site (David, 01/01/2027): bloco de cartões mostra 3, 7 ou 13
 * itens, os números que sempre aparecem em história de terror.
 */
export const NUMEROS_ASSUSTADORES = [13, 7, 3] as const

/** Corta a lista no maior número da regra que couber, até `max`. */
export function cortarAssustador<T>(itens: T[], max: 3 | 7 | 13 = 13): T[] {
  const n = NUMEROS_ASSUSTADORES.find(x => x <= max && x <= itens.length)
  return itens.slice(0, n ?? itens.length)
}

/**
 * 7 e 13 deixam um cartão sozinho em 2 ou 3 colunas. Nesses casos o
 * primeiro ocupa a fileira inteira e o resto (6 ou 12) fecha a grade.
 */
export function classeDaGrade(quantos: number): string {
  return quantos === 7 || quantos === 13 ? 'case-grid case-grid-abre' : 'case-grid'
}
