<script setup lang="ts">
import { Check } from "@primeicons/vue";
import type { ChecklistArticoloMinimalDto } from "@/services/api-schema";

const props = defineProps<{
  idArticolo: number;
  checklist?: ChecklistArticoloMinimalDto;
}>();

const totale = computed(() => props.checklist?.domandeObbligatorie ?? 0);
const risposte = computed(() => props.checklist?.risposteObbligatorie ?? 0);
const mancanti = computed(() => Math.max(totale.value - risposte.value, 0));
const percentuale = computed(() =>
  totale.value ? Math.min((risposte.value / totale.value) * 100, 100) : 0,
);

// `completa` arriva dal backend ed è la stessa condizione che abilita lo stato Evadibile:
// il conteggio da solo non basta per mostrare la checklist come completa
const completa = computed(() => !!props.checklist?.completa);

const descrizione = computed(() => {
  if (!props.checklist) return "Checklist non ancora compilata";
  if (completa.value) return "Checklist completa";
  if (!totale.value) return "Nessuna domanda obbligatoria";
  if (!mancanti.value)
    return "Risposte obbligatorie presenti, checklist non ancora completa";
  return mancanti.value === 1
    ? "Manca 1 risposta obbligatoria"
    : `Mancano ${mancanti.value} risposte obbligatorie`;
});
</script>

<template>
  <RouterLink
    :to="{ name: '/articoli/[id].checklist', params: { id: idArticolo } }"
    v-tooltip="descrizione"
    :aria-label="`Apri checklist: ${risposte} di ${totale} obbligatorie. ${descrizione}`"
    class="group inline-flex items-center gap-2 whitespace-nowrap text-sm"
  >
    <span v-if="!checklist" class="text-muted-color group-hover:underline">
      —
    </span>
    <template v-else>
      <span
        v-if="totale"
        class="h-2 w-20 shrink-0 overflow-hidden rounded-full bg-surface-200 dark:bg-surface-700"
      >
        <span
          class="block h-full rounded-full transition-[width]"
          :class="completa ? 'bg-green-500' : 'bg-amber-500'"
          :style="{ width: `${percentuale}%` }"
        />
      </span>
      <span
        class="tabular-nums group-hover:underline"
        :class="{ 'text-muted-color': !risposte && !completa }"
      >
        {{ totale ? `${risposte}/${totale}` : "Nessuna obbligatoria" }}
      </span>
      <Check v-if="completa" class="text-green-600 dark:text-green-400" />
    </template>
  </RouterLink>
</template>
