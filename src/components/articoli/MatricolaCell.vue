<script setup lang="ts">
import { ExclamationTriangle } from "@primeicons/vue";
import type { ArticoloMinimalDto } from "@/services/api-schema";

/** Matricola con l'indicazione del lotto (quantità > 1) e delle non conformità rilevate. */
const { articolo } = defineProps<{ articolo: ArticoloMinimalDto }>();

// Il backend manda la quantità come stringa
const isLotto = computed(() => Number(articolo.quantita) > 1);
// Numero di NC della matricola, non un id
const numeroNc = computed(() => articolo.articoloNonConformita ?? 0);
const testoNc = computed(() =>
  numeroNc.value === 1
    ? "1 non conformità rilevata"
    : `${numeroNc.value} non conformità rilevate`,
);
</script>
<template>
  <div class="flex items-center gap-2 whitespace-nowrap">
    <span>{{ articolo.matricola }}</span>
    <Tag
      v-if="isLotto"
      :value="`Lotto ${articolo.quantita}`"
      severity="info"
      v-tooltip="`Lotto da ${articolo.quantita} pezzi`"
    />
    <span
      v-if="numeroNc > 0"
      role="img"
      :aria-label="testoNc"
      class="inline-flex items-center gap-1 text-sm text-orange-500"
      v-tooltip="testoNc"
    >
      <ExclamationTriangle />
      <template v-if="numeroNc > 1">{{ numeroNc }}</template>
    </span>
  </div>
</template>
