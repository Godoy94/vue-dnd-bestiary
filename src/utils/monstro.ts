import type { MonstroDetalhe, MonstroEncontro, MonstroResumo } from "../types/monstro";

export const IMAGEM_BASE = "https://www.dnd5eapi.co";

const TIPOS: Record<string, string> = {
  aberration: "Aberração",
  beast: "Besta",
  celestial: "Celestial",
  construct: "Construto",
  dragon: "Dragão",
  elemental: "Elemental",
  fey: "Feérico",
  fiend: "Corruptor",
  giant: "Gigante",
  humanoid: "Humanoide",
  monstrosity: "Monstruosidade",
  ooze: "Limo",
  plant: "Planta",
  undead: "Morto-vivo",
  "swarm of Tiny beasts": "Enxame de bestas minúsculas",
};

const TAMANHOS: Record<string, string> = {
  Tiny: "Miúdo",
  Small: "Pequeno",
  Medium: "Médio",
  Large: "Grande",
  Huge: "Enorme",
  Gargantuan: "Imenso",
};

const ALINHAMENTOS: Record<string, string> = {
  "lawful good": "Leal e Bom",
  "neutral good": "Neutro e Bom",
  "chaotic good": "Caótico e Bom",
  "lawful neutral": "Leal e Neutro",
  neutral: "Neutro",
  "chaotic neutral": "Caótico e Neutro",
  "lawful evil": "Leal e Mau",
  "neutral evil": "Neutro e Mau",
  "chaotic evil": "Caótico e Mau",
  unaligned: "Sem alinhamento",
  "any alignment": "Qualquer alinhamento",
  "any non-good alignment": "Qualquer alinhamento não bom",
  "any non-lawful alignment": "Qualquer alinhamento não leal",
  "any chaotic alignment": "Qualquer alinhamento caótico",
};

const DESLOCAMENTOS: Record<string, string> = {
  walk: "caminhada",
  fly: "voo",
  swim: "natação",
  climb: "escalada",
  burrow: "escavação",
  hover: "pairar",
};

const SENTIDOS: Record<string, string> = {
  blindsight: "visão às cegas",
  darkvision: "visão no escuro",
  tremorsense: "sentido sísmico",
  truesight: "visão verdadeira",
  passive_perception: "Percepção passiva",
};

export function traduzirTipo(tipo: string): string {
  return TIPOS[tipo] ?? tipo;
}

export function traduzirTamanho(tamanho: string): string {
  return TAMANHOS[tamanho] ?? tamanho;
}

export function traduzirAlinhamento(alinhamento: string): string {
  return ALINHAMENTOS[alinhamento] ?? alinhamento;
}

export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/** Formata o ND: 0.25 → "1/4", 0.125 → "1/8". */
export function formatarND(nd: number): string {
  if (nd === 0.125) return "1/8";
  if (nd === 0.25) return "1/4";
  if (nd === 0.5) return "1/2";
  return String(nd);
}

export function modificador(valor: number): number {
  return Math.floor((valor - 10) / 2);
}

export function formatarModificador(valor: number): string {
  const m = modificador(valor);
  return m >= 0 ? `+${m}` : `${m}`;
}

export function classeArmadura(monstro: MonstroDetalhe): number {
  return monstro.armor_class?.[0]?.value ?? 0;
}

export function formatarDeslocamento(speed: Record<string, string>): string {
  return Object.entries(speed ?? {})
    .filter(([chave]) => chave !== "hover")
    .map(([chave, valor]) => `${DESLOCAMENTOS[chave] ?? chave} ${String(valor).replace("ft.", "pés")}`)
    .join(", ");
}

export function formatarSentidos(senses: Record<string, string | number>): string {
  return Object.entries(senses ?? {})
    .map(([chave, valor]) =>
      chave === "passive_perception" ? `Percepção passiva ${valor}` : `${SENTIDOS[chave] ?? chave} ${String(valor).replace("ft.", "pés")}`,
    )
    .join(", ");
}

export function urlImagem(monstro: { index: string; image?: string }): string {
  return `${IMAGEM_BASE}${monstro.image ?? `/api/images/monsters/${monstro.index}.png`}`;
}

export function filtrarPorBusca(lista: MonstroResumo[], busca: string): MonstroResumo[] {
  const termo = normalizar(busca);
  if (!termo) return lista;
  return lista.filter((m) => normalizar(m.name).includes(termo) || normalizar(m.index).includes(termo));
}

export interface FaixaND {
  id: string;
  rotulo: string;
  min: number;
  max: number;
}

export const FAIXAS_ND: FaixaND[] = [
  { id: "todas", rotulo: "Todos os ND", min: -1, max: Infinity },
  { id: "0-1", rotulo: "ND 0 a 1", min: 0, max: 1 },
  { id: "2-4", rotulo: "ND 2 a 4", min: 2, max: 4 },
  { id: "5-10", rotulo: "ND 5 a 10", min: 5, max: 10 },
  { id: "11-16", rotulo: "ND 11 a 16", min: 11, max: 16 },
  { id: "17+", rotulo: "ND 17 ou mais", min: 17, max: Infinity },
];

export function dentroDaFaixa(nd: number, faixaId: string): boolean {
  const faixa = FAIXAS_ND.find((f) => f.id === faixaId);
  if (!faixa) return true;
  return nd >= faixa.min && nd <= faixa.max;
}

export function paginar<T>(lista: T[], pagina: number, porPagina: number): T[] {
  const inicio = (pagina - 1) * porPagina;
  return lista.slice(inicio, inicio + porPagina);
}

export function totalPaginas(total: number, porPagina: number): number {
  return Math.max(1, Math.ceil(total / porPagina));
}

export function adicionarAoEncontro(encontro: MonstroEncontro[], monstro: MonstroDetalhe): MonstroEncontro[] {
  const existente = encontro.find((m) => m.index === monstro.index);
  if (existente) {
    return encontro.map((m) => (m.index === monstro.index ? { ...m, quantidade: m.quantidade + 1 } : m));
  }
  return [
    ...encontro,
    { index: monstro.index, nome: monstro.name, nd: monstro.challenge_rating, xp: monstro.xp, quantidade: 1 },
  ];
}

export function alterarQuantidade(encontro: MonstroEncontro[], index: string, delta: number): MonstroEncontro[] {
  return encontro
    .map((m) => (m.index === index ? { ...m, quantidade: m.quantidade + delta } : m))
    .filter((m) => m.quantidade > 0);
}

export function totalMonstros(encontro: MonstroEncontro[]): number {
  return encontro.reduce((s, m) => s + m.quantidade, 0);
}

export function xpTotal(encontro: MonstroEncontro[]): number {
  return encontro.reduce((s, m) => s + m.xp * m.quantidade, 0);
}

/** Multiplicador de XP por quantidade de monstros (regras do Livro do Mestre, p. 82). */
export function multiplicadorEncontro(quantidade: number): number {
  if (quantidade <= 1) return 1;
  if (quantidade === 2) return 1.5;
  if (quantidade <= 6) return 2;
  if (quantidade <= 10) return 2.5;
  if (quantidade <= 14) return 3;
  return 4;
}

export function xpAjustado(encontro: MonstroEncontro[]): number {
  return Math.round(xpTotal(encontro) * multiplicadorEncontro(totalMonstros(encontro)));
}

/** Limiares de XP por personagem: [fácil, médio, difícil, mortal]. */
const LIMIARES: Record<number, [number, number, number, number]> = {
  1: [25, 50, 75, 100],
  2: [50, 100, 150, 200],
  3: [75, 150, 225, 400],
  4: [125, 250, 375, 500],
  5: [250, 500, 750, 1100],
  6: [300, 600, 900, 1400],
  7: [350, 750, 1100, 1700],
  8: [450, 900, 1400, 2100],
  9: [550, 1050, 1600, 2400],
  10: [600, 1200, 1900, 2800],
  11: [800, 1600, 2400, 3600],
  12: [1000, 2000, 3000, 4500],
  13: [1100, 2200, 3400, 5100],
  14: [1250, 2500, 3800, 5700],
  15: [1400, 2800, 4300, 6400],
  16: [1600, 3200, 4800, 7200],
  17: [2000, 3900, 5900, 8800],
  18: [2100, 4200, 6300, 9500],
  19: [2400, 4900, 7300, 10900],
  20: [2800, 5700, 8500, 12700],
};

export type Dificuldade = "Trivial" | "Fácil" | "Médio" | "Difícil" | "Mortal";

export function limiaresGrupo(tamanhoGrupo: number, nivel: number): [number, number, number, number] {
  const base = LIMIARES[Math.min(20, Math.max(1, Math.round(nivel)))];
  const n = Math.max(1, Math.round(tamanhoGrupo));
  return [base[0] * n, base[1] * n, base[2] * n, base[3] * n];
}

export function dificuldadeEncontro(xpAjustada: number, tamanhoGrupo: number, nivel: number): Dificuldade {
  if (xpAjustada <= 0) return "Trivial";
  const [facil, medio, dificil, mortal] = limiaresGrupo(tamanhoGrupo, nivel);
  if (xpAjustada >= mortal) return "Mortal";
  if (xpAjustada >= dificil) return "Difícil";
  if (xpAjustada >= medio) return "Médio";
  if (xpAjustada >= facil) return "Fácil";
  return "Trivial";
}
