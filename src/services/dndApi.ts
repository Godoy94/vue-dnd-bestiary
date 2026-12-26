import type { MonstroDetalhe, MonstroResumo } from "../types/monstro";

export const DND_BASE = "https://www.dnd5eapi.co/api/2014/monsters";

export class ApiError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function ehAborto(err: unknown): boolean {
  return err instanceof DOMException && err.name === "AbortError";
}

async function getJson(url: string, signal?: AbortSignal): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url, { signal, headers: { Accept: "application/json" } });
  } catch (err) {
    if (ehAborto(err)) throw err;
    throw new ApiError("Sem conexão com a D&D 5e API. Verifique sua internet e tente novamente.");
  }
  if (response.status === 404) throw new ApiError("Monstro não encontrado.", 404);
  if (!response.ok) throw new ApiError(`Erro ${response.status} ao consultar a D&D 5e API.`, response.status);
  try {
    return await response.json();
  } catch {
    throw new ApiError("A resposta da D&D 5e API não é um JSON válido.");
  }
}

export async function fetchListaMonstros(signal?: AbortSignal): Promise<MonstroResumo[]> {
  const data = (await getJson(DND_BASE, signal)) as { results?: unknown } | null;
  if (!data || !Array.isArray(data.results)) throw new ApiError("Formato inesperado na lista de monstros.");
  return (data.results as MonstroResumo[]).filter((m) => m && typeof m.index === "string" && typeof m.name === "string");
}

export async function fetchMonstro(index: string, signal?: AbortSignal): Promise<MonstroDetalhe> {
  const data = (await getJson(`${DND_BASE}/${encodeURIComponent(index)}`, signal)) as Partial<MonstroDetalhe> | null;
  if (!data || typeof data.index !== "string" || typeof data.hit_points !== "number") {
    throw new ApiError("Formato inesperado na ficha do monstro.");
  }
  return data as MonstroDetalhe;
}

/** Busca várias fichas com concorrência limitada; falhas individuais viram null. */
export async function fetchDetalhesEmLote(
  indices: string[],
  concorrencia = 8,
  signal?: AbortSignal,
): Promise<Map<string, MonstroDetalhe>> {
  const resultado = new Map<string, MonstroDetalhe>();
  let cursor = 0;
  async function trabalhador() {
    while (cursor < indices.length) {
      const index = indices[cursor];
      cursor += 1;
      try {
        resultado.set(index, await fetchMonstro(index, signal));
      } catch (err) {
        if (ehAborto(err)) throw err;
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(concorrencia, indices.length) }, trabalhador));
  return resultado;
}
