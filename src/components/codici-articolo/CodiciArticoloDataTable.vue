<script setup lang="ts">
import type { DataTableSortMeta } from "primevue/datatable";
import type { CodiceArticoloDto } from "@/services/api-schema";

// ── Filtri di ricerca ───────────────────────────────────────────────────
const cliente = ref<number | null>(null);
const { data: clienti, isPending: isPendingClienti } = useClienti();

// Body per il backend: solo i campi valorizzati (CodiceArticoloDTO come filtro per esempio)
const filter = computed<CodiceArticoloDto>(() => ({
  cliente: cliente.value != null ? { id: cliente.value } : undefined,
}));

// Ordinamento multiplo (Ctrl/Cmd+click per aggiungere colonne), eseguito dal backend
const multiSortMeta = ref<DataTableSortMeta[]>([]);
const sort = computed(() =>
  multiSortMeta.value.map(
    (s) => `${String(s.field)},${s.order === -1 ? "desc" : "asc"}`,
  ),
);

const {
  data: result,
  isPending,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
} = useCodiciArticoloSearchInfinite(filter, sort, 25);

// Tutte le pagine caricate finora, in un'unica lista
const codiciArticolo = computed(
  () => result.value?.pages.flatMap((p) => p.content ?? []) ?? [],
);

// Contenitore scrollabile interno della DataTable (presente con `scrollable`)
const table = useTemplateRef<{ $el: HTMLElement }>("table");
const scrollContainer = computed(() =>
  table.value?.$el.querySelector<HTMLElement>(".p-datatable-table-container"),
);

// Cambiando ordinamento o filtro la lista riparte da pagina 0: torna in cima
watch([sort, filter], () => scrollContainer.value?.scrollTo({ top: 0 }));

// Arrivati a 100px dal fondo carica la pagina successiva
useInfiniteScroll(
  scrollContainer,
  async () => {
    if (!isFetchingNextPage.value) await fetchNextPage();
  },
  {
    distance: 100,
    canLoadMore: () => !!hasNextPage.value,
  },
);
</script>
<template>
  <DataTable
    ref="table"
    :value="codiciArticolo"
    lazy
    sortMode="multiple"
    removableSort
    v-model:multiSortMeta="multiSortMeta"
    stripedRows
    scrollable
    scrollHeight="calc(100vh - 18rem)"
    :loading="isPending"
  >
    <template #header>
      <Select
        v-model="cliente"
        :options="clienti ?? []"
        optionLabel="denominazione"
        optionValue="id"
        placeholder="Cliente"
        filter
        showClear
        class="w-60"
        :loading="isPendingClienti"
      />
    </template>
    <Column field="codice" header="Codice" sortable />
    <Column field="codiceLungo" header="Codice lungo" sortable />
    <Column field="descrizione" header="Descrizione" sortable class="max-w-96!">
      <template #body="{ data }">
        <TruncatedCell :text="data.descrizione" />
      </template>
    </Column>
    <Column
      field="descrizioneEstesa"
      header="Descrizione estesa"
      sortable
      class="max-w-96!"
    >
      <template #body="{ data }">
        <TruncatedCell :text="data.descrizioneEstesa" />
      </template>
    </Column>
    <Column field="cliente" header="Cliente" sortable />
    <Column field="generaConformita" header="Genera conformità" sortable>
      <template #body="{ data }">
        <Tag
          :value="data.generaConformita ? 'Sì' : 'No'"
          :severity="data.generaConformita ? 'success' : 'secondary'"
        />
      </template>
    </Column>
    <template #footer>
      <div class="text-sm text-muted-color">
        <span v-if="isFetchingNextPage">Caricamento…</span>
        <span v-else>
          {{ codiciArticolo.length }} di
          {{ result?.pages[0]?.page?.totalElements ?? 0 }} codici articolo
        </span>
      </div>
    </template>
  </DataTable>
</template>
