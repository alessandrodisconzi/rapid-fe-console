<script setup lang="ts">
import { ArrowLeft } from "@primeicons/vue";
import type { RouteLocationRaw } from "vue-router";
import { useGoBack } from "@/composable/useGoBack";

const props = defineProps<{
  /** Dove andare se non c'è una pagina precedente nell'app (link diretto, nuova scheda) */
  fallback: RouteLocationRaw;
  /** Testo per screen reader e tooltip; con `showLabel` anche visibile */
  label?: string;
  showLabel?: boolean;
}>();

const goBack = useGoBack(() => props.fallback);
</script>

<template>
  <Button
    v-if="showLabel"
    severity="secondary"
    variant="text"
    size="small"
    @click="goBack"
  >
    <ArrowLeft />
    {{ label ?? "Indietro" }}
  </Button>
  <Button
    v-else
    iconOnly
    severity="secondary"
    rounded
    size="small"
    variant="text"
    :aria-label="label ?? 'Indietro'"
    @click="goBack"
  >
    <ArrowLeft />
  </Button>
</template>
