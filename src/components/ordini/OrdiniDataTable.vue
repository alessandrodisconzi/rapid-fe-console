<script setup lang="ts">
import { useInfiniteScroll } from "@vueuse/core";
import type { DataTableSortMeta } from "primevue/datatable";
import type { ClienteDto, OrdineDto } from "@/services/api-schema";
import { FilterSlash } from "@primeicons/vue";

// ── Filtri di ricerca ───────────────────────────────────────────────────
const emptyFilters = () => ({
  numeroOrdine: "",
  rifOrdineCliente: "",
  cliente: null as ClienteDto | null,
  stato: null as string | null,
  dataOrdine: null as Date | null,
});
const filters = ref(emptyFilters());
const resetFilters = () => (filters.value = emptyFilters());

const { data: clienti } = useClienti();
const stati = Object.values(StatoOrdineUI);

// Body per il backend: solo i campi valorizzati (OrdineDTO come filtro per esempio)
const filterBody = computed<OrdineDto>(() => {
  const f = filters.value;
  return {
    numeroOrdine: f.numeroOrdine.trim() || undefined,
    rifOrdineCliente: f.rifOrdineCliente.trim() || undefined,
    cliente: f.cliente ? { id: f.cliente.id } : undefined,
    stato: f.stato ?? undefined,
    dataOrdine: f.dataOrdine
      ? dayjs(f.dataOrdine).format("YYYY-MM-DD")
      : undefined,
  };
});
// Debounce per non lanciare una ricerca a ogni tasto premuto
const filter = refDebounced(filterBody, 400);
const hasFilters = computed(() =>
  Object.values(filterBody.value).some((v) => v !== undefined),
);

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
} = useOrdiniSearchInfinite(filter, sort, 25);

// Tutte le pagine caricate finora, in un'unica lista
const ordini = computed(
  () => result.value?.pages.flatMap((p) => p.content ?? []) ?? [],
);

// Contenitore scrollabile interno della DataTable (presente con `scrollable`)
const table = useTemplateRef<{ $el: HTMLElement }>("table");
const scrollContainer = computed(() =>
  table.value?.$el.querySelector<HTMLElement>(".p-datatable-table-container"),
);

// Cambiando ordinamento o filtri la lista riparte da pagina 0: torna in cima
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
    :value="ordini"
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
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <Select
          v-model="filters.cliente"
          :options="clienti ?? []"
          optionLabel="denominazione"
          placeholder="Cliente"
          filter
          showClear
          fluid
        />
        <InputText
          v-model="filters.numeroOrdine"
          placeholder="Numero ordine"
          fluid
        />
        <InputText
          v-model="filters.rifOrdineCliente"
          placeholder="Rif. ordine cliente"
          fluid
        />
        <DatePicker
          v-model="filters.dataOrdine"
          placeholder="Data ordine"
          showClear
          fluid
        />
        <Select
          v-model="filters.stato"
          :options="stati"
          optionLabel="title"
          optionValue="value"
          placeholder="Stato"
          showClear
          fluid
        />

        <!-- <Button
          label="Azzera filtri"
          severity="secondary"
          variant="outlined"
          :disabled="!hasFilters"
          @click="resetFilters"
        /> -->
        <Button
          type="button"
          variant="outlined"
          size="small"
          :disabled="!hasFilters"
          @click="resetFilters"
        >
          <FilterSlash />
          Azzera filtri
        </Button>
      </div>
    </template>
    <Column field="cliente" header="Cliente" sortable />
    <Column field="numeroOrdine" header="Numero Ordine" sortable />
    <Column field="rifOrdineCliente" header="Rif. Ordine Cliente" sortable />
    <Column field="dataOrdine" header="Data Ordine" sortable>
      <template #body="{ data }">
        <span v-if="data.dataOrdine">
          {{ useDateFormat(data.dataOrdine, "DD/MM/YYYY") }}
        </span>
      </template>
    </Column>
    <Column
      field="dataConsegnaRichiesta"
      header="Data Consegna Richiesta"
      sortable
    >
      <template #body="{ data }">
        <span v-if="data.dataConsegnaRichiesta">
          {{ useDateFormat(data.dataConsegnaRichiesta, "DD/MM/YYYY") }}
        </span>
      </template>
    </Column>
    <Column field="dataConsegnaStimata" header="Data Consegna Stimata" sortable>
      <template #body="{ data }">
        <span v-if="data.dataConsegnaStimata">
          {{ useDateFormat(data.dataConsegnaStimata, "DD/MM/YYYY") }}
        </span>
      </template>
    </Column>
    <Column
      field="dataConsegnaEffettiva"
      header="Data Consegna Effettiva"
      sortable
    >
      <template #body="{ data }">
        <span v-if="data.dataConsegnaEffettiva">
          {{ useDateFormat(data.dataConsegnaEffettiva, "DD/MM/YYYY") }}
        </span>
      </template>
    </Column>
    <Column field="dataConsegnaMassima" header="Data Consegna Massima" sortable>
      <template #body="{ data }">
        <span v-if="data.dataConsegnaMassima">
          {{ useDateFormat(data.dataConsegnaMassima, "DD/MM/YYYY") }}
        </span>
      </template>
    </Column>
    <Column field="stato" header="Stato" sortable>
      <template #body="{ data }">
        <Tag
          v-if="data.stato"
          :value="StatoOrdineUI[data.stato]?.title ?? data.stato"
          :class="StatoOrdineUI[data.stato]?.twClass"
        >
        </Tag>
      </template>
    </Column>
    <Column field="progress" header="Completamento" sortable>
      <template #body="{ data }">
        <ProgressBar
          :value="
            data.articoliTotali
              ? Math.round((data.articoliEvasi / data.articoliTotali) * 100)
              : 0
          "
        />
      </template>
    </Column>
    <template #footer>
      <div class="text-sm text-muted-color">
        <span v-if="isFetchingNextPage">Caricamento…</span>
        <span v-else>
          {{ ordini.length }} di
          {{ result?.pages[0]?.page?.totalElements ?? 0 }} ordini
        </span>
      </div>
    </template>
  </DataTable>
</template>
<style scoped></style>
