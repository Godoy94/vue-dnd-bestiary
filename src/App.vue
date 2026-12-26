<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from "vue";
import EncontroPanel from "./components/EncontroPanel.vue";
import FichaMonstro from "./components/FichaMonstro.vue";
import MonstroCard from "./components/MonstroCard.vue";
import Paginacao from "./components/Paginacao.vue";
import StatePanel from "./components/StatePanel.vue";
import { useLocalStorage } from "./composables/useLocalStorage";
import { fetchDetalhesEmLote, fetchListaMonstros, fetchMonstro } from "./services/dndApi";
import type { MonstroDetalhe, MonstroEncontro, MonstroResumo } from "./types/monstro";
import {
  FAIXAS_ND,
  adicionarAoEncontro,
  alterarQuantidade,
  dentroDaFaixa,
  filtrarPorBusca,
  paginar,
  totalPaginas,
  traduzirTipo,
} from "./utils/monstro";

const POR_PAGINA = 12;

const lista = ref<MonstroResumo[]>([]);
const carregando = ref(true);
const erro = ref<string | null>(null);

const detalhes = reactive(new Map<string, MonstroDetalhe>());
const detalhesCompletos = ref(false);
const carregandoDetalhes = ref(false);

const busca = ref("");
const faixa = ref("todas");
const tipo = ref("");
const ordem = ref<"nome" | "nd-asc" | "nd-desc">("nome");
const pagina = ref(1);

const selecionado = ref<string | null>(null);
const ficha = ref<MonstroDetalhe | null>(null);
const carregandoFicha = ref(false);
const erroFicha = ref<string | null>(null);
let fichaSeq = 0;

const encontro = useLocalStorage<MonstroEncontro[]>("dnd-bestiary:encontro", []);
const tamanhoGrupo = useLocalStorage<number>("dnd-bestiary:grupo", 4);
const nivelGrupo = useLocalStorage<number>("dnd-bestiary:nivel", 3);

const tipos = computed(() => {
  const set = new Set<string>();
  for (const d of detalhes.values()) set.add(d.type);
  return [...set].sort();
});

const precisaDetalhes = computed(() => faixa.value !== "todas" || !!tipo.value || ordem.value !== "nome");

const filtrados = computed(() => {
  let resultado = filtrarPorBusca(lista.value, busca.value);
  if (faixa.value !== "todas") {
    resultado = resultado.filter((m) => {
      const d = detalhes.get(m.index);
      return d ? dentroDaFaixa(d.challenge_rating, faixa.value) : false;
    });
  }
  if (tipo.value) resultado = resultado.filter((m) => detalhes.get(m.index)?.type === tipo.value);
  if (ordem.value !== "nome") {
    const dir = ordem.value === "nd-asc" ? 1 : -1;
    resultado = [...resultado].sort((a, b) => {
      const na = detalhes.get(a.index)?.challenge_rating ?? -1;
      const nb = detalhes.get(b.index)?.challenge_rating ?? -1;
      return (na - nb) * dir || a.name.localeCompare(b.name);
    });
  }
  return resultado;
});

const paginas = computed(() => totalPaginas(filtrados.value.length, POR_PAGINA));
const visiveis = computed(() => paginar(filtrados.value, pagina.value, POR_PAGINA));
const aguardandoFiltro = computed(() => precisaDetalhes.value && !detalhesCompletos.value && carregandoDetalhes.value);

function quantidadeNoEncontro(index: string): number {
  return encontro.value.find((m) => m.index === index)?.quantidade ?? 0;
}

async function carregarDetalhes(indices: string[]) {
  const faltando = indices.filter((i) => !detalhes.has(i));
  if (!faltando.length) return;
  const mapa = await fetchDetalhesEmLote(faltando);
  for (const [k, v] of mapa) detalhes.set(k, v);
}

async function carregarTodosDetalhes() {
  if (detalhesCompletos.value || carregandoDetalhes.value) return;
  carregandoDetalhes.value = true;
  try {
    await carregarDetalhes(lista.value.map((m) => m.index));
    detalhesCompletos.value = true;
  } finally {
    carregandoDetalhes.value = false;
  }
}

async function selecionar(index: string) {
  const seq = ++fichaSeq;
  selecionado.value = index;
  erroFicha.value = null;
  const emCache = detalhes.get(index);
  if (emCache) {
    ficha.value = emCache;
    carregandoFicha.value = false;
    return;
  }
  carregandoFicha.value = true;
  ficha.value = null;
  try {
    const d = await fetchMonstro(index);
    if (seq !== fichaSeq) return;
    detalhes.set(index, d);
    ficha.value = d;
  } catch (err) {
    if (seq !== fichaSeq) return;
    erroFicha.value = err instanceof Error ? err.message : "Erro ao carregar a ficha.";
  } finally {
    if (seq === fichaSeq) carregandoFicha.value = false;
  }
}

async function carregar() {
  carregando.value = true;
  erro.value = null;
  try {
    lista.value = await fetchListaMonstros();
  } catch (err) {
    erro.value = err instanceof Error ? err.message : "Erro ao carregar o bestiário.";
    carregando.value = false;
    return;
  }
  carregando.value = false;
  if (!selecionado.value && lista.value.length) {
    const inicial = lista.value.find((m) => m.index === "adult-black-dragon") ?? lista.value[0];
    void selecionar(inicial.index);
  }
  void carregarDetalhes(visiveis.value.map((m) => m.index)).then(() => carregarTodosDetalhes());
}

function adicionar(monstro: MonstroDetalhe) {
  encontro.value = adicionarAoEncontro(encontro.value, monstro);
}

function mudarPagina(p: number) {
  pagina.value = Math.min(Math.max(1, p), paginas.value);
}

watch([busca, faixa, tipo, ordem], () => {
  pagina.value = 1;
});

watch(visiveis, (atuais) => {
  if (pagina.value > paginas.value) pagina.value = paginas.value;
  void carregarDetalhes(atuais.map((m) => m.index));
});

watch(precisaDetalhes, (precisa) => {
  if (precisa && lista.value.length) void carregarTodosDetalhes();
});

onMounted(carregar);
</script>

<template>
  <div class="app-shell">
    <header class="hero">
      <div class="hero-inner">
        <div class="brand">
          <span class="logo" aria-hidden="true">🐉</span>
          <div>
            <h1>D&D Bestiary</h1>
            <p class="subtitle">Bestiário de monstros de D&D 5e · fichas de combate e construtor de encontros</p>
          </div>
        </div>
        <div v-if="lista.length" class="hero-stats">
          <span><strong>{{ lista.length }}</strong> monstros</span>
          <span v-if="carregandoDetalhes" class="loading-details">carregando fichas…</span>
        </div>
      </div>
    </header>

    <main class="layout">
      <section class="panel bestiary" aria-labelledby="titulo-bestiario">
        <h2 id="titulo-bestiario">Bestiário</h2>
        <div class="filters">
          <div class="field">
            <label for="busca-monstro">Buscar</label>
            <input id="busca-monstro" v-model="busca" type="search" placeholder="Nome, ex.: dragon" autocomplete="off" />
          </div>
          <div class="field">
            <label for="filtro-nd">Nível de desafio</label>
            <select id="filtro-nd" v-model="faixa">
              <option v-for="f in FAIXAS_ND" :key="f.id" :value="f.id">{{ f.rotulo }}</option>
            </select>
          </div>
          <div class="field">
            <label for="filtro-tipo">Tipo</label>
            <select id="filtro-tipo" v-model="tipo">
              <option value="">Todos os tipos</option>
              <option v-for="t in tipos" :key="t" :value="t">{{ traduzirTipo(t) }}</option>
            </select>
          </div>
          <div class="field">
            <label for="ordem-monstros">Ordenar</label>
            <select id="ordem-monstros" v-model="ordem">
              <option value="nome">Nome (A–Z)</option>
              <option value="nd-asc">Menor ND</option>
              <option value="nd-desc">Maior ND</option>
            </select>
          </div>
        </div>

        <p v-if="!carregando && !erro" class="muted small result-count" aria-live="polite">
          <template v-if="aguardandoFiltro">Carregando fichas para aplicar os filtros…</template>
          <template v-else>{{ filtrados.length }} {{ filtrados.length === 1 ? "monstro encontrado" : "monstros encontrados" }} · página {{ pagina }} de {{ paginas }}</template>
        </p>

        <StatePanel v-if="carregando" kind="loading" message="Abrindo o bestiário…" />
        <StatePanel v-else-if="erro" kind="error" :message="erro" @retry="carregar" />
        <StatePanel v-else-if="!lista.length" kind="empty" message="Nenhum monstro disponível." />
        <StatePanel v-else-if="aguardandoFiltro" kind="loading" message="Carregando fichas para aplicar os filtros…" />
        <StatePanel v-else-if="!filtrados.length" kind="empty" message="Nenhum monstro encontrado com esses filtros." />
        <template v-else>
          <div class="monster-grid">
            <MonstroCard
              v-for="m in visiveis"
              :key="m.index"
              :monstro="m"
              :detalhe="detalhes.get(m.index)"
              :selecionado="m.index === selecionado"
              :no-encontro="quantidadeNoEncontro(m.index)"
              @selecionar="selecionar"
              @adicionar="adicionar"
            />
          </div>
          <Paginacao :pagina="pagina" :total="paginas" @mudar="mudarPagina" />
        </template>
      </section>

      <div class="side-col">
        <EncontroPanel
          :encontro="encontro"
          :tamanho-grupo="tamanhoGrupo"
          :nivel-grupo="nivelGrupo"
          @alterar="(index, delta) => (encontro = alterarQuantidade(encontro, index, delta))"
          @remover="(index) => (encontro = encontro.filter((m) => m.index !== index))"
          @limpar="encontro = []"
          @abrir="selecionar"
          @update:tamanho-grupo="tamanhoGrupo = $event"
          @update:nivel-grupo="nivelGrupo = $event"
        />
        <FichaMonstro
          :index="selecionado"
          :monstro="ficha"
          :loading="carregandoFicha"
          :error="erroFicha"
          :no-encontro="selecionado ? quantidadeNoEncontro(selecionado) : 0"
          @retry="selecionado && selecionar(selecionado)"
          @adicionar="adicionar"
        />
      </div>
    </main>

    <footer class="footer">
      Dados de <a href="https://www.dnd5eapi.co/" target="_blank" rel="noopener">D&D 5e API</a> · Conteúdo do SRD 5.1 sob licença CC-BY-4.0 · Projeto de portfólio em Vue 3.5 + TypeScript
    </footer>
  </div>
</template>
