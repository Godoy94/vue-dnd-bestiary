<script setup lang="ts">
import { ref } from "vue";
import type { MonstroDetalhe, MonstroResumo } from "../types/monstro";
import { classeArmadura, formatarND, traduzirTipo, urlImagem } from "../utils/monstro";

defineProps<{
  monstro: MonstroResumo;
  detalhe?: MonstroDetalhe;
  selecionado: boolean;
  noEncontro: number;
}>();

const emit = defineEmits<{ selecionar: [index: string]; adicionar: [detalhe: MonstroDetalhe] }>();

const imagemFalhou = ref(false);
</script>

<template>
  <article class="monster-card" :class="{ selecionado }" :data-index="monstro.index">
    <button type="button" class="monster-open" :aria-pressed="selecionado" @click="emit('selecionar', monstro.index)">
      <span class="monster-media">
        <img
          v-if="!imagemFalhou"
          :src="urlImagem(detalhe ?? monstro)"
          :alt="`Ilustração de ${monstro.name}`"
          loading="lazy"
          @error="imagemFalhou = true"
        />
        <span v-else class="monster-fallback" aria-hidden="true">🐉</span>
      </span>
      <span class="monster-info">
        <strong class="monster-name">{{ monstro.name }}</strong>
        <small v-if="detalhe" class="muted">{{ traduzirTipo(detalhe.type) }}</small>
        <small v-else class="muted">Carregando ficha…</small>
        <span v-if="detalhe" class="monster-stats">
          <span title="Classe de Armadura">🛡️ {{ classeArmadura(detalhe) }}</span>
          <span title="Pontos de Vida">❤️ {{ detalhe.hit_points }}</span>
        </span>
      </span>
      <span v-if="detalhe" class="cr-badge" title="Nível de Desafio">ND {{ formatarND(detalhe.challenge_rating) }}</span>
    </button>
    <button
      type="button"
      class="add-encounter"
      :disabled="!detalhe"
      :aria-label="`Adicionar ${monstro.name} ao encontro`"
      @click="detalhe && emit('adicionar', detalhe)"
    >
      + <span v-if="noEncontro" class="qty-badge">{{ noEncontro }}</span>
    </button>
  </article>
</template>
