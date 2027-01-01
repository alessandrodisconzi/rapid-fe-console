<script setup lang="ts">
import { computed, ref } from "vue";
import { Cog } from "@primeicons/vue";
import type { GanttZoom } from "@/components/ui/charts/gantt";
import {
  usePianificazioneGantt,
  type RaggruppamentoPianificazione,
} from "@/composable/usePianificazioneGantt";

/** Orizzonte massimo ammesso dal backend */
const GIORNI = 93;

const optionsRaggruppamento: {
  label: string;
  value: RaggruppamentoPianificazione;
}[] = [
  { label: "Squadra → Cliente", value: "squadra" },
  { label: "Cliente → Squadra", value: "cliente" },
];

const { isAuthorized } = useAuthorization();

const zoom = ref<GanttZoom>("week");
const cliente = ref<number>();
const raggruppamento = ref<RaggruppamentoPianificazione>("squadra");

const { data: clienti, isFetching: isFetchingClienti } = useClienti();
const { data: calendario, isError: isErrorCalendario } =
  useCalendarioPianificazione(GIORNI);
const { data: configurazione, isError: isErrorConfigurazione } =
  useConfigurazionePianificazione();

const { rows, tasks, highlights, range, daVerificare } = usePianificazioneGantt(
  calendario,
  configurazione,
  raggruppamento,
  cliente,
);

const listTitle = computed(() =>
  raggruppamento.value === "squadra" ? "Squadra / Cliente" : "Cliente / Squadra",
);
</script>

<template>
  <div class="p-4">
    <Card>
      <template #title>
        <div class="flex justify-between">
          <div>Pianificazione</div>
          <RouterLink
            v-if="isAuthorized(Permessi.SETTINGS)"
            to="/pianificazione/configurazione"
            custom
            v-slot="{ navigate }"
          >
            <Button severity="secondary" @click="navigate">
              <Cog />
              Configura
            </Button>
          </RouterLink>
        </div>
      </template>
      <template #content>
        <Message v-if="isErrorCalendario" severity="error" class="mb-3">
          Errore nel caricamento del calendario.
        </Message>
        <Message v-if="isErrorConfigurazione" severity="warn" class="mb-3">
          Configurazione non disponibile: la capacità ridotta non è evidenziata.
        </Message>
        <div style="height: 420px">
          <GanttRoot
            v-model:zoom="zoom"
            :tasks="tasks"
            :rows="rows"
            :highlights="highlights"
            :range="range"
            :list-title="listTitle"
            readonly
          >
            <GanttToolbar>
              <SelectButton
                v-model="raggruppamento"
                :options="optionsRaggruppamento"
                optionLabel="label"
                optionValue="value"
                :allowEmpty="false"
                aria-label="Raggruppamento"
              />
              <Select
                v-model="cliente"
                :options="clienti"
                optionLabel="denominazione"
                optionValue="id"
                placeholder="Cliente"
                filter
                showClear
                class="w-60"
                checkmark
                :loading="isFetchingClienti"
              />
            </GanttToolbar>
            <GanttContent />
          </GanttRoot>
        </div>
        <div class="text-muted-color mt-3 flex flex-wrap gap-4 text-sm">
          <span class="flex items-center gap-2">
            <span class="legenda chiuso" />Festività e chiusure
          </span>
          <span class="flex items-center gap-2">
            <span class="legenda ridotta" />Capacità ridotta
          </span>
        </div>

        <section v-if="daVerificare.length" class="mt-5">
          <h3 class="mb-2 font-semibold">
            Ordini da verificare o fuori periodo ({{ daVerificare.length }})
          </h3>
          <ul class="max-h-60 overflow-auto text-sm">
            <li v-for="o in daVerificare" :key="o.id" class="py-1">
              <strong>{{ o.numeroOrdine }}</strong> - {{ o.cliente }} (squadra
              {{ o.squadra }}):
              <span class="text-muted-color">{{ o.motivi.join("; ") }}</span>
            </li>
          </ul>
        </section>
      </template>
    </Card>
  </div>
</template>

<style scoped>
.legenda {
  width: 1rem;
  height: 1rem;
  border-radius: 3px;
}
.legenda.chiuso {
  background: color-mix(in srgb, #ef4444 18%, transparent);
}
.legenda.ridotta {
  background: repeating-linear-gradient(
    135deg,
    color-mix(in srgb, #f59e0b 55%, transparent) 0 4px,
    color-mix(in srgb, #f59e0b 20%, transparent) 4px 8px
  );
}
</style>
