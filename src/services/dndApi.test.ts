import { afterEach, describe, expect, it, vi } from "vitest";
import { jsonResponse, mockDndFetch } from "../test/fixtures";
import { ApiError, fetchDetalhesEmLote, fetchListaMonstros, fetchMonstro } from "./dndApi";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("services/dndApi", () => {
  it("carrega a lista de monstros", async () => {
    const fetchMock = mockDndFetch();
    vi.stubGlobal("fetch", fetchMock);
    const lista = await fetchListaMonstros();
    expect(lista).toHaveLength(14);
    expect(String(fetchMock.mock.calls[0][0])).toBe("https://www.dnd5eapi.co/api/2014/monsters");
  });

  it("carrega a ficha de um monstro", async () => {
    const fetchMock = mockDndFetch();
    vi.stubGlobal("fetch", fetchMock);
    const m = await fetchMonstro("goblin");
    expect(m.name).toBe("Goblin");
    expect(String(fetchMock.mock.calls[0][0])).toBe("https://www.dnd5eapi.co/api/2014/monsters/goblin");
  });

  it("informa quando o monstro não existe", async () => {
    vi.stubGlobal("fetch", mockDndFetch());
    await expect(fetchMonstro("nao-existe")).rejects.toThrow(/não encontrado/);
  });

  it("trata erros HTTP e de rede", async () => {
    vi.stubGlobal("fetch", mockDndFetch({ statusLista: 503 }));
    await expect(fetchListaMonstros()).rejects.toThrow(/Erro 503/);
    vi.stubGlobal("fetch", mockDndFetch({ falharLista: true }));
    await expect(fetchListaMonstros()).rejects.toThrow(ApiError);
  });

  it("rejeita formatos inesperados", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({ foo: 1 })));
    await expect(fetchListaMonstros()).rejects.toThrow(/Formato inesperado/);
    await expect(fetchMonstro("goblin")).rejects.toThrow(/Formato inesperado/);
  });

  it("carrega fichas em lote ignorando falhas individuais", async () => {
    vi.stubGlobal("fetch", mockDndFetch({ falharFicha: "wolf" }));
    const mapa = await fetchDetalhesEmLote(["goblin", "wolf", "ogre", "inexistente"], 2);
    expect([...mapa.keys()].sort()).toEqual(["goblin", "ogre"]);
  });
});
