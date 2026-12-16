<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type {
  GanttRow,
  GanttTask,
  GanttZoom,
} from "@/components/ui/charts/gantt";
import type { Previsione } from "@/services/api-schema";

/** "YYYY-MM-DD" → Date locale (new Date("YYYY-MM-DD") sarebbe in UTC) */
const parseDay = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};

const zoom = ref<GanttZoom>("week");
const cliente = ref<number>();

const { data: clienti } = useClienti();
const { data: calendario, isFetching } = useCalendarioPianificazione();

/** Avanzamento 0-100: ore consuntivate sul totale delle ore standard */
const avanzamento = ({ ordine }: Previsione) => {
  let fatto = 0;
  let previsto = 0;
  for (const a of ordine?.articoli ?? []) {
    fatto += a.secondiConsuntivo ?? 0;
    previsto += (a.standardOre ?? 0) * 3600;
  }
  return previsto ? Math.min(100, Math.round((fatto / previsto) * 100)) : 0;
};

/** Un ordine = una barra, dal primo all'ultimo giorno con lavoro pianificato */
const toTask = (p: Previsione): GanttTask | undefined => {
  // "YYYY-MM-DD": l'ordine alfabetico coincide con quello cronologico
  const giorni = (p.blocchi ?? [])
    .map((b) => b.data)
    .filter((d): d is string => !!d)
    .sort();
  if (!giorni.length) return undefined;
  return {
    id: `${p.squadra}-${p.ordine?.ordineId ?? p.posizione}`,
    title: [p.ordine?.numeroOrdine, p.ordine?.cliente]
      .filter(Boolean)
      .join(" - "),
    start: parseDay(giorni[0]),
    end: parseDay(giorni[giorni.length - 1]),
    progress: avanzamento(p),
  };
};

// Ogni squadra è una riga e i suoi ordini sono le barre. Se più ordini cadono
// nello stesso giorno la squadra occupa più righe, così le barre non si coprono.
const gantt = computed(() => {
  const rows: GanttRow[] = [];
  const tasks: GanttTask[] = [];
  const perSquadra = new Map<string, Previsione[]>();
  for (const p of calendario.value?.ordini ?? []) {
    if (!p.squadra) continue;
    const previsioni = perSquadra.get(p.squadra);
    if (previsioni) previsioni.push(p);
    else perSquadra.set(p.squadra, [p]);
  }

  for (const [squadra, previsioni] of perSquadra) {
    const barre = previsioni
      .filter(
        (p) => cliente.value == null || p.ordine?.clienteId === cliente.value,
      )
      .map(toTask)
      .filter((t): t is GanttTask => !!t)
      .sort((a, b) => a.start.getTime() - b.start.getTime());

    const fineRighe: Date[] = []; // fine dell'ultima barra di ogni riga
    for (const t of barre) {
      const libera = fineRighe.findIndex((fine) => fine < t.start);
      const riga = libera < 0 ? fineRighe.length : libera;
      fineRighe[riga] = t.end;
      tasks.push({ ...t, rowId: `${squadra}-${riga}` });
    }
    // almeno una riga, anche se il filtro non lascia ordini alla squadra
    for (let i = 0; i < Math.max(1, fineRighe.length); i++)
      rows.push({ id: `${squadra}-${i}`, title: squadra });
  }
  return { rows, tasks };
});

const rows = computed(() => gantt.value.rows);

// ref (non computed) così il drag/resize delle barre modifica i dati in locale
const tasks = ref<GanttTask[]>([]);
watch(gantt, (g) => (tasks.value = g.tasks), { immediate: true });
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
            list-title="Squadra"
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
