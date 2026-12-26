<script setup lang="ts">
import { computed } from "vue";
import type { MonstroEncontro } from "../types/monstro";
import {
  dificuldadeEncontro,
  formatarND,
  limiaresGrupo,
  multiplicadorEncontro,
  totalMonstros,
  xpAjustado,
  xpTotal,
} from "../utils/monstro";

const props = defineProps<{
  encontro: MonstroEncontro[];
  tamanhoGrupo: number;
  nivelGrupo: number;
}>();

const emit = defineEmits<{
  alterar: [index: string, delta: number];
  remover: [index: string];
  limpar: [];
  abrir: [index: string];
  "update:tamanhoGrupo": [valor: number];
  "update:nivelGrupo": [valor: number];
}>();

const quantidade = computed(() => totalMonstros(props.encontro));
const xp = computed(() => xpTotal(props.encontro));
const ajustado = computed(() => xpAjustado(props.encontro));
const multiplicador = computed(() => multiplicadorEncontro(quantidade.value));
const dificuldade = computed(() => dificuldadeEncontro(ajustado.value, props.tamanhoGrupo, props.nivelGrupo));
const limiares = computed(() => limiaresGrupo(props.tamanhoGrupo, props.nivelGrupo));

function numero(e: Event): number {
  return Number((e.target as HTMLInputElement | HTMLSelectElement).value);
}
</script>

<template>
  <section class="panel encounter" aria-labelledby="titulo-encontro">
    <div class="side-head">
      <h2 id="titulo-encontro">⚔️ Construtor de encontros</h2>
      <span class="count">{{ quantidade }} {{ quantidade === 1 ? "monstro" : "monstros" }}</span>
    </div>

    <div class="party">
      <label>
        Personagens
        <input
          type="number"
          min="1"
          max="10"
          :value="tamanhoGrupo"
          @input="emit('update:tamanhoGrupo', Math.min(10, Math.max(1, numero($event) || 1)))"
        />
      </label>
      <label>
        Nível
        <select :value="nivelGrupo" @change="emit('update:nivelGrupo', numero($event))">
          <option v-for="n in 20" :key="n" :value="n">{{ n }}</option>
        </select>
      </label>
    </div>

    <p v-if="!encontro.length" class="empty-side muted">
      O encontro está vazio. Use o botão “+” nos cartões ou na ficha para adicionar monstros.
    </p>
    <template v-else>
      <ul class="encounter-list">
        <li v-for="m in encontro" :key="m.index" class="encounter-item">
          <button type="button" class="encounter-open" @click="emit('abrir', m.index)">
            <span class="encounter-name">{{ m.nome }}</span>
            <small class="muted">ND {{ formatarND(m.nd) }} · {{ m.xp.toLocaleString("pt-BR") }} XP</small>
          </button>
          <div class="qty">
            <button type="button" class="qty-btn" :aria-label="`Diminuir ${m.nome}`" @click="emit('alterar', m.index, -1)">−</button>
            <span class="qty-value">{{ m.quantidade }}</span>
            <button type="button" class="qty-btn" :aria-label="`Aumentar ${m.nome}`" @click="emit('alterar', m.index, 1)">+</button>
          </div>
          <button type="button" class="icon-btn" :aria-label="`Remover ${m.nome} do encontro`" @click="emit('remover', m.index)">✕</button>
        </li>
      </ul>

      <dl class="encounter-summary">
        <dt>XP total</dt>
        <dd>{{ xp.toLocaleString("pt-BR") }}</dd>
        <dt>Multiplicador</dt>
        <dd>×{{ multiplicador.toLocaleString("pt-BR") }}</dd>
        <dt>XP ajustado</dt>
        <dd>{{ ajustado.toLocaleString("pt-BR") }}</dd>
      </dl>
      <p class="difficulty" :class="`dif-${dificuldade.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')}`">
        Dificuldade para o grupo: <strong>{{ dificuldade }}</strong>
      </p>
      <button type="button" class="link-btn" @click="emit('limpar')">Limpar encontro</button>
    </template>
    <p class="muted small note">
      Limiares do grupo: fácil {{ limiares[0].toLocaleString("pt-BR") }} · médio {{ limiares[1].toLocaleString("pt-BR") }} · difícil
      {{ limiares[2].toLocaleString("pt-BR") }} · mortal {{ limiares[3].toLocaleString("pt-BR") }} XP. Encontro salvo neste navegador.
    </p>
  </section>
</template>
