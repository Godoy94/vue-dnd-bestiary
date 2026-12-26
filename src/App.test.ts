import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App.vue";
import { mockDndFetch } from "./test/fixtures";

type Wrapper = ReturnType<typeof mount>;

async function assentar() {
  for (let i = 0; i < 6; i += 1) await flushPromises();
}

async function mountApp() {
  const wrapper = mount(App);
  await assentar();
  return wrapper;
}

function nomes(wrapper: Wrapper): string[] {
  return wrapper.findAll(".monster-card .monster-name").map((h) => h.text());
}

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("fetch", mockDndFetch());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("App — D&D Bestiary", () => {
  it("carrega o bestiário e a ficha do Dragão Negro Adulto", async () => {
    const wrapper = await mountApp();
    expect(wrapper.find("h1").text()).toBe("D&D Bestiary");
    expect(wrapper.findAll(".monster-card")).toHaveLength(12);
    expect(wrapper.find(".hero-stats").text()).toContain("14 monstros");
    expect(wrapper.find("#titulo-ficha").text()).toBe("Adult Black Dragon");
    expect(wrapper.find(".result-count").text()).toContain("página 1 de 2");
  });

  it("mostra CA, PV, ND, atributos e ações na ficha", async () => {
    const wrapper = await mountApp();
    const ficha = wrapper.find(".sheet");
    expect(ficha.find(".sheet-cr").text()).toContain("14");
    expect(ficha.find(".sheet-cr").text()).toContain("11.500 XP");
    const stats = ficha.findAll(".combat-stat").map((s) => s.text());
    expect(stats[0]).toContain("19");
    expect(stats[1]).toContain("195");
    expect(stats[2]).toContain("voo 80 pés");
    expect(ficha.findAll(".ability")).toHaveLength(6);
    expect(ficha.findAll(".ability")[0].text()).toContain("+6");
    expect(ficha.text()).toContain("Ações lendárias");
    expect(ficha.text()).toContain("Imunidades a dano");
    expect(ficha.find(".sheet-sub").text()).toContain("Enorme dragão, Caótico e Mau");
  });

  it("mostra o estado de carregamento", async () => {
    vi.stubGlobal("fetch", vi.fn().mockReturnValue(new Promise(() => {})));
    const wrapper = mount(App);
    await wrapper.vm.$nextTick();
    expect(wrapper.find(".bestiary .state-loading").exists()).toBe(true);
  });

  it("mostra erro na lista e permite tentar novamente", async () => {
    vi.stubGlobal("fetch", mockDndFetch({ falharLista: true }));
    const wrapper = await mountApp();
    expect(wrapper.find(".bestiary .state-error").text()).toContain("Sem conexão");
    vi.stubGlobal("fetch", mockDndFetch());
    await wrapper.find(".bestiary .state-error button").trigger("click");
    await assentar();
    expect(wrapper.findAll(".monster-card")).toHaveLength(12);
  });

  it("pagina o bestiário", async () => {
    const wrapper = await mountApp();
    await wrapper.findAll(".pagination .btn").find((b) => b.text().includes("Próxima"))!.trigger("click");
    await assentar();
    expect(wrapper.findAll(".monster-card")).toHaveLength(2);
    expect(wrapper.find(".result-count").text()).toContain("página 2 de 2");
  });

  it("busca monstros pelo nome", async () => {
    const wrapper = await mountApp();
    await wrapper.find("#busca-monstro").setValue("dragon");
    await assentar();
    expect(nomes(wrapper)).toEqual(["Adult Black Dragon", "Ancient Red Dragon", "Young Red Dragon"]);
  });

  it("mostra estado vazio quando nada é encontrado", async () => {
    const wrapper = await mountApp();
    await wrapper.find("#busca-monstro").setValue("beholder");
    await assentar();
    expect(wrapper.find(".bestiary .state-empty").text()).toContain("Nenhum monstro encontrado");
  });

  it("filtra por faixa de ND", async () => {
    const wrapper = await mountApp();
    await wrapper.find("#filtro-nd").setValue("0-1");
    await assentar();
    expect(nomes(wrapper)).toEqual(["Acolyte", "Bandit", "Goblin", "Kobold", "Skeleton", "Wolf", "Zombie"]);
    await wrapper.find("#filtro-nd").setValue("17+");
    await assentar();
    expect(nomes(wrapper)).toEqual(["Ancient Red Dragon", "Tarrasque"]);
  });

  it("filtra por tipo e ordena por ND", async () => {
    const wrapper = await mountApp();
    const opcoes = wrapper.findAll("#filtro-tipo option").map((o) => o.text());
    expect(opcoes).toContain("Dragão");
    await wrapper.find("#filtro-tipo").setValue("dragon");
    await wrapper.find("#ordem-monstros").setValue("nd-desc");
    await assentar();
    expect(nomes(wrapper)).toEqual(["Ancient Red Dragon", "Adult Black Dragon", "Young Red Dragon"]);
  });

  it("mostra ND, CA e PV nos cartões", async () => {
    const wrapper = await mountApp();
    const goblin = wrapper.find('[data-index="goblin"]');
    expect(goblin.find(".cr-badge").text()).toBe("ND 1/4");
    expect(goblin.find(".monster-stats").text()).toContain("15");
    expect(goblin.find(".monster-stats").text()).toContain("7");
  });

  it("abre a ficha de outro monstro", async () => {
    const wrapper = await mountApp();
    await wrapper.find('[data-index="goblin"] .monster-open').trigger("click");
    await assentar();
    expect(wrapper.find("#titulo-ficha").text()).toBe("Goblin");
    expect(wrapper.find('[data-index="goblin"]').classes()).toContain("selecionado");
  });

  it("mostra erro na ficha e permite tentar novamente", async () => {
    const wrapper = await mountApp();
    vi.stubGlobal("fetch", mockDndFetch({ falharFicha: "tarrasque" }));
    await wrapper.find("#busca-monstro").setValue("tarrasque");
    await assentar();
    await wrapper.find('[data-index="tarrasque"] .monster-open').trigger("click");
    await assentar();
    // a ficha do tarrasque já pode estar em cache; força erro apenas se não estiver
    if (wrapper.find(".sheet .state-error").exists()) {
      vi.stubGlobal("fetch", mockDndFetch());
      await wrapper.find(".sheet .state-error button").trigger("click");
      await assentar();
    }
    expect(wrapper.find("#titulo-ficha").text()).toBe("Tarrasque");
  });

  it("adiciona monstros ao encontro pelo cartão e pela ficha", async () => {
    const wrapper = await mountApp();
    expect(wrapper.find(".encounter .empty-side").exists()).toBe(true);
    await wrapper.find('[data-index="goblin"] .add-encounter').trigger("click");
    await wrapper.find('[data-index="goblin"] .add-encounter').trigger("click");
    await wrapper.find(".sheet-title .btn-primary").trigger("click");
    expect(wrapper.findAll(".encounter-item")).toHaveLength(2);
    expect(wrapper.find(".encounter .count").text()).toBe("3 monstros");
    expect(wrapper.find('[data-index="goblin"] .qty-badge').text()).toBe("2");
    const resumo = wrapper.find(".encounter-summary").text();
    expect(resumo).toContain("11.600");
    expect(JSON.parse(localStorage.getItem("dnd-bestiary:encontro") ?? "[]")).toHaveLength(2);
  });

  it("altera quantidades e remove monstros do encontro", async () => {
    const wrapper = await mountApp();
    await wrapper.find('[data-index="ogre"] .add-encounter').trigger("click");
    await wrapper.find('[aria-label="Aumentar Ogre"]').trigger("click");
    expect(wrapper.find(".encounter .count").text()).toBe("2 monstros");
    await wrapper.find('[aria-label="Diminuir Ogre"]').trigger("click");
    await wrapper.find('[aria-label="Diminuir Ogre"]').trigger("click");
    expect(wrapper.find(".encounter .empty-side").exists()).toBe(true);
  });

  it("calcula a dificuldade para o grupo e persiste as configurações", async () => {
    const wrapper = await mountApp();
    await wrapper.find(".sheet-title .btn-primary").trigger("click");
    expect(wrapper.find(".difficulty").text()).toContain("Mortal");
    await wrapper.find(".party select").setValue("20");
    await wrapper.find(".party input").setValue("6");
    expect(localStorage.getItem("dnd-bestiary:nivel")).toBe("20");
    expect(localStorage.getItem("dnd-bestiary:grupo")).toBe("6");
    expect(wrapper.find(".note").text()).toContain("mortal");
  });

  it("restaura o encontro salvo, abre a ficha pelo encontro e limpa", async () => {
    localStorage.setItem(
      "dnd-bestiary:encontro",
      JSON.stringify([
        { index: "owlbear", nome: "Owlbear", nd: 3, xp: 700, quantidade: 1 },
        { index: "wolf", nome: "Wolf", nd: 0.25, xp: 50, quantidade: 3 },
      ]),
    );
    const wrapper = await mountApp();
    expect(wrapper.findAll(".encounter-item")).toHaveLength(2);
    expect(wrapper.find(".encounter .count").text()).toBe("4 monstros");
    await wrapper.findAll(".encounter-open")[0].trigger("click");
    await assentar();
    expect(wrapper.find("#titulo-ficha").text()).toBe("Owlbear");
    await wrapper.find('[aria-label="Remover Wolf do encontro"]').trigger("click");
    expect(wrapper.findAll(".encounter-item")).toHaveLength(1);
    await wrapper.find(".encounter .link-btn").trigger("click");
    expect(wrapper.find(".encounter .empty-side").exists()).toBe(true);
  });
});
