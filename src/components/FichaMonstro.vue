<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { MonstroDetalhe } from "../types/monstro";
import {
  classeArmadura,
  formatarDeslocamento,
  formatarModificador,
  formatarND,
  formatarSentidos,
  traduzirAlinhamento,
  traduzirTamanho,
  traduzirTipo,
  urlImagem,
} from "../utils/monstro";
import StatePanel from "./StatePanel.vue";

const props = defineProps<{
  index: string | null;
  monstro: MonstroDetalhe | null;
  loading: boolean;
  error: string | null;
  noEncontro: number;
}>();

const emit = defineEmits<{ retry: []; adicionar: [monstro: MonstroDetalhe] }>();

const imagemFalhou = ref(false);
watch(
  () => props.index,
  () => {
    imagemFalhou.value = false;
  },
);

const atributos = computed(() => {
  const m = props.monstro;
  if (!m) return [];
  return [
    { sigla: "FOR", valor: m.strength },
    { sigla: "DES", valor: m.dexterity },
    { sigla: "CON", valor: m.constitution },
    { sigla: "INT", valor: m.intelligence },
    { sigla: "SAB", valor: m.wisdom },
    { sigla: "CAR", valor: m.charisma },
  ];
});
</script>

<template>
  <section class="panel sheet" aria-labelledby="titulo-ficha" aria-live="polite">
    <StatePanel v-if="loading" kind="loading" message="Carregando ficha de combate…" />
    <StatePanel v-else-if="error" kind="error" :message="error" @retry="emit('retry')" />
    <StatePanel v-else-if="!monstro" kind="empty" message="Selecione um monstro para ver a ficha de combate." />
    <template v-else>
      <div class="sheet-head">
        <div class="sheet-portrait">
          <img v-if="!imagemFalhou" :src="urlImagem(monstro)" :alt="`Ilustração de ${monstro.name}`" @error="imagemFalhou = true" />
          <span v-else class="monster-fallback" aria-hidden="true">🐉</span>
        </div>
        <div class="sheet-title">
          <p class="eyebrow">Ficha de combate</p>
          <h2 id="titulo-ficha">{{ monstro.name }}</h2>
          <p class="sheet-sub">
            {{ traduzirTamanho(monstro.size) }} {{ traduzirTipo(monstro.type).toLowerCase() }}<template v-if="monstro.subtype"> ({{ monstro.subtype }})</template>,
            {{ traduzirAlinhamento(monstro.alignment) }}
          </p>
          <button type="button" class="btn btn-primary" @click="emit('adicionar', monstro)">
            + Adicionar ao encontro <span v-if="noEncontro" class="qty-badge">{{ noEncontro }}</span>
          </button>
        </div>
        <div class="sheet-cr">
          <span class="muted small">ND</span>
          <strong>{{ formatarND(monstro.challenge_rating) }}</strong>
          <small class="muted">{{ monstro.xp.toLocaleString("pt-BR") }} XP</small>
        </div>
      </div>

      <div class="combat-stats">
        <div class="combat-stat"><span class="muted small">🛡️ Classe de Armadura</span><strong>{{ classeArmadura(monstro) }}</strong></div>
        <div class="combat-stat">
          <span class="muted small">❤️ Pontos de Vida</span>
          <strong>{{ monstro.hit_points }}</strong>
          <small class="muted">({{ monstro.hit_points_roll || monstro.hit_dice }})</small>
        </div>
        <div class="combat-stat"><span class="muted small">🏃 Deslocamento</span><strong class="small-strong">{{ formatarDeslocamento(monstro.speed) || "—" }}</strong></div>
      </div>

      <div class="abilities">
        <div v-for="a in atributos" :key="a.sigla" class="ability">
          <span class="ability-name">{{ a.sigla }}</span>
          <strong>{{ a.valor }}</strong>
          <small>{{ formatarModificador(a.valor) }}</small>
        </div>
      </div>

      <dl class="sheet-meta">
        <template v-if="formatarSentidos(monstro.senses)">
          <dt>Sentidos</dt>
          <dd>{{ formatarSentidos(monstro.senses) }}</dd>
        </template>
        <template v-if="monstro.languages">
          <dt>Idiomas</dt>
          <dd>{{ monstro.languages }}</dd>
        </template>
        <template v-if="monstro.damage_resistances.length">
          <dt>Resistências</dt>
          <dd>{{ monstro.damage_resistances.join(", ") }}</dd>
        </template>
        <template v-if="monstro.damage_immunities.length">
          <dt>Imunidades a dano</dt>
          <dd>{{ monstro.damage_immunities.join(", ") }}</dd>
        </template>
        <template v-if="monstro.damage_vulnerabilities.length">
          <dt>Vulnerabilidades</dt>
          <dd>{{ monstro.damage_vulnerabilities.join(", ") }}</dd>
        </template>
        <template v-if="monstro.condition_immunities.length">
          <dt>Imunidade a condições</dt>
          <dd>{{ monstro.condition_immunities.map((c) => c.name).join(", ") }}</dd>
        </template>
      </dl>

      <div v-if="monstro.special_abilities?.length" class="trait-block">
        <h3>Traços</h3>
        <p v-for="t in monstro.special_abilities" :key="t.name"><strong>{{ t.name }}.</strong> {{ t.desc }}</p>
      </div>
      <div v-if="monstro.actions?.length" class="trait-block">
        <h3>Ações</h3>
        <p v-for="t in monstro.actions" :key="t.name"><strong>{{ t.name }}.</strong> {{ t.desc }}</p>
      </div>
      <div v-if="monstro.reactions?.length" class="trait-block">
        <h3>Reações</h3>
        <p v-for="t in monstro.reactions" :key="t.name"><strong>{{ t.name }}.</strong> {{ t.desc }}</p>
      </div>
      <div v-if="monstro.legendary_actions?.length" class="trait-block">
        <h3>Ações lendárias</h3>
        <p v-for="t in monstro.legendary_actions" :key="t.name"><strong>{{ t.name }}.</strong> {{ t.desc }}</p>
      </div>
      <p class="muted small source-lang">Textos descritivos da ficha conforme a D&D 5e API (em inglês).</p>
    </template>
  </section>
</template>
