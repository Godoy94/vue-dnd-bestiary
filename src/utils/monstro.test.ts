import { describe, expect, it } from "vitest";
import { MONSTROS } from "../test/fixtures";
import type { MonstroEncontro } from "../types/monstro";
import {
  adicionarAoEncontro,
  alterarQuantidade,
  classeArmadura,
  dentroDaFaixa,
  dificuldadeEncontro,
  filtrarPorBusca,
  formatarDeslocamento,
  formatarModificador,
  formatarND,
  formatarSentidos,
  limiaresGrupo,
  modificador,
  multiplicadorEncontro,
  paginar,
  totalMonstros,
  totalPaginas,
  traduzirAlinhamento,
  traduzirTamanho,
  traduzirTipo,
  urlImagem,
  xpAjustado,
  xpTotal,
} from "./monstro";

const dragao = MONSTROS.find((m) => m.index === "adult-black-dragon")!;

describe("utils/monstro", () => {
  it("traduz tipo, tamanho e alinhamento", () => {
    expect(traduzirTipo("dragon")).toBe("Dragão");
    expect(traduzirTipo("desconhecido")).toBe("desconhecido");
    expect(traduzirTamanho("Huge")).toBe("Enorme");
    expect(traduzirAlinhamento("chaotic evil")).toBe("Caótico e Mau");
  });

  it("formata níveis de desafio fracionários", () => {
    expect(formatarND(0.125)).toBe("1/8");
    expect(formatarND(0.25)).toBe("1/4");
    expect(formatarND(0.5)).toBe("1/2");
    expect(formatarND(14)).toBe("14");
  });

  it("calcula modificadores de atributo", () => {
    expect(modificador(23)).toBe(6);
    expect(modificador(8)).toBe(-1);
    expect(formatarModificador(23)).toBe("+6");
    expect(formatarModificador(8)).toBe("-1");
    expect(formatarModificador(10)).toBe("+0");
  });

  it("lê classe de armadura, deslocamento, sentidos e imagem", () => {
    expect(classeArmadura(dragao)).toBe(19);
    expect(formatarDeslocamento(dragao.speed)).toBe("caminhada 40 pés, voo 80 pés, natação 40 pés");
    expect(formatarSentidos(dragao.senses)).toBe("visão no escuro 60 pés, Percepção passiva 9");
    expect(urlImagem({ index: "goblin" })).toBe("https://www.dnd5eapi.co/api/images/monsters/goblin.png");
  });

  it("filtra por busca ignorando caixa e por faixa de ND", () => {
    const lista = MONSTROS.map((m) => ({ index: m.index, name: m.name, url: "" }));
    expect(filtrarPorBusca(lista, "DRAGON")).toHaveLength(3);
    expect(filtrarPorBusca(lista, "")).toHaveLength(lista.length);
    expect(dentroDaFaixa(0.25, "0-1")).toBe(true);
    expect(dentroDaFaixa(3, "2-4")).toBe(true);
    expect(dentroDaFaixa(14, "11-16")).toBe(true);
    expect(dentroDaFaixa(30, "17+")).toBe(true);
    expect(dentroDaFaixa(5, "0-1")).toBe(false);
    expect(dentroDaFaixa(5, "todas")).toBe(true);
  });

  it("pagina listas", () => {
    expect(paginar([1, 2, 3, 4, 5], 2, 2)).toEqual([3, 4]);
    expect(totalPaginas(334, 12)).toBe(28);
    expect(totalPaginas(0, 12)).toBe(1);
  });

  it("adiciona monstros ao encontro e ajusta quantidades", () => {
    let encontro = adicionarAoEncontro([], dragao);
    encontro = adicionarAoEncontro(encontro, dragao);
    encontro = adicionarAoEncontro(encontro, MONSTROS.find((m) => m.index === "goblin")!);
    expect(encontro).toHaveLength(2);
    expect(encontro[0]).toMatchObject({ index: "adult-black-dragon", quantidade: 2, xp: 11500, nd: 14 });
    expect(totalMonstros(encontro)).toBe(3);
    encontro = alterarQuantidade(encontro, "goblin", -1);
    expect(encontro.find((m) => m.index === "goblin")).toBeUndefined();
  });

  it("calcula XP, multiplicadores e dificuldade do encontro", () => {
    const encontro: MonstroEncontro[] = [
      { index: "ogre", nome: "Ogre", nd: 2, xp: 450, quantidade: 2 },
      { index: "goblin", nome: "Goblin", nd: 0.25, xp: 50, quantidade: 2 },
    ];
    expect(xpTotal(encontro)).toBe(1000);
    expect(multiplicadorEncontro(1)).toBe(1);
    expect(multiplicadorEncontro(2)).toBe(1.5);
    expect(multiplicadorEncontro(4)).toBe(2);
    expect(multiplicadorEncontro(8)).toBe(2.5);
    expect(multiplicadorEncontro(12)).toBe(3);
    expect(multiplicadorEncontro(15)).toBe(4);
    expect(xpAjustado(encontro)).toBe(2000);
    expect(limiaresGrupo(4, 3)).toEqual([300, 600, 900, 1600]);
    expect(dificuldadeEncontro(2000, 4, 3)).toBe("Mortal");
    expect(dificuldadeEncontro(650, 4, 3)).toBe("Médio");
    expect(dificuldadeEncontro(950, 4, 3)).toBe("Difícil");
    expect(dificuldadeEncontro(350, 4, 3)).toBe("Fácil");
    expect(dificuldadeEncontro(100, 4, 3)).toBe("Trivial");
    expect(dificuldadeEncontro(0, 4, 3)).toBe("Trivial");
  });
});
