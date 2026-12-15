<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type {
  GanttRow,
  GanttTask,
  GanttZoom,
} from "@/components/ui/charts/gantt";
import { useSchedulazioniByCliente } from "@/queries/schedulazioni.queries";

/** "YYYY-MM-DD" → Date locale (new Date("YYYY-MM-DD") sarebbe in UTC) */
const parseDay = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};

const zoom = ref<GanttZoom>("week");
const cliente = ref<number>();

const { data: clienti } = useClienti();
const { data: teams, isFetching } = useSchedulazioniByCliente(cliente);

// Ogni team è una riga; le sue attività sono le barre sulla timeline
const rows = computed<GanttRow[]>(() =>
  cliente.value == null
    ? []
    : (teams.value ?? []).map((t) => ({ id: String(t.id), title: t.nome })),
);

// ref (non computed) così il drag/resize delle barre modifica i dati in locale
const tasks = ref<GanttTask[]>([]);
watch(
  [teams, cliente],
  () => {
    tasks.value =
      cliente.value == null
        ? []
        : (teams.value ?? []).flatMap((team) =>
            team.attivita.map((a) => ({
              id: String(a.id),
              rowId: String(team.id),
              title: a.titolo,
              start: parseDay(a.dataInizio),
              end: parseDay(a.dataFine),
              progress: a.avanzamento,
              color: a.colore,
              dependsOn: a.dipendeDa?.map(String),
            })),
          );
  },
  { immediate: true },
);
</script>

<template>
  <div class="p-4">
    <Card>
      <template #title>
        <div class="flex justify-between">
          <div>Pianificazione</div>
        </div>
      </template>
      <template #content>
        <div style="height: 420px">
          <GanttRoot
            v-model:tasks="tasks"
            v-model:zoom="zoom"
            :rows="rows"
            list-title="Team"
            @task-change="(id, r) => console.log('aggiornato', id, r)"
          >
            <GanttToolbar>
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
                :loading="isFetching"
              />
            </GanttToolbar>
            <GanttContent />
          </GanttRoot>
        </div>
      </template>
    </Card>
  </div>
</template>
