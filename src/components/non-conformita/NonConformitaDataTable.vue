<script setup lang="ts">
import {
  TipoNonConformita,
  type ArticoloNonConformitaFilter,
} from "@/services/api-schema";
import { FilterSlash } from "@primeicons/vue";
import { capitalize } from "lodash-es";
import type { DataTableSortMeta } from "primevue/datatable";

// ── Filtri di ricerca ───────────────────────────────────────────────────
const emptyFilters = () => ({
  cliente: null as number[] | null,
  dates: [] as Date[] | null,
  //   dateField: "dataInserimento" as string | undefined,
  tipo: null as TipoNonConformita | null,
});
const filters = ref(emptyFilters());
const resetFilters = () => (filters.value = emptyFilters());

const { data: clienti } = useClienti();

const filterBody = computed<ArticoloNonConformitaFilter>(() => {
  const f = filters.value;

  const ordine =
    f.cliente != null
      ? {
          cliente: f.cliente != null ? { id: f.cliente } : undefined,
        }
      : undefined;

  return {
    articolo: { ordine },
    tipo: f.tipo ? f.tipo : undefined,
    dateFrom: f.dates?.[0] ? toDbTimestamp(dayjs(f.dates[0])) : undefined,
    dateTo: f.dates?.[1] ? toDbTimestamp(dayjs(f.dates[1])) : undefined,
    dateField: "dataCreazione",
  };
});

function preselectDateRange({ from, to }: { from: Date; to: Date }) {
  filters.value.dates = [from, to];
}

const filter = refDebounced(filterBody, 400);
const hasFilters = computed(() =>
  Object.values(filterBody.value).some((v) => v !== undefined),
);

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
} = useNcSearchInfinite(filter, sort, 25);

// Tutte le pagine caricate finora, in un'unica lista
const non_conformita = computed(
  () => result.value?.pages.flatMap((p) => p.content ?? []) ?? [],
);

// Contenitore scrollabile interno della DataTable (presente con `scrollable`)
const table = useTemplateRef<{ $el: HTMLElement }>("table");
const scrollContainer = computed(() =>
  table.value?.$el.querySelector<HTMLElement>(".p-datatable-table-container"),
);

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

const optionsTipo = [
  { label: "Esterna", value: TipoNonConformita.ESTERNA },
  { label: "Interna", value: TipoNonConformita.INTERNA },
];
</script>
<template>
  <DataTable
    ref="table"
    :value="non_conformita"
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
      <div class="flex flex-wrap gap-3">
        <Select
          v-model="filters.tipo"
          :options="optionsTipo"
          defaultValue="dataOrdine"
          placeholder="Tipo non conformità"
          optionLabel="label"
          optionValue="value"
          :showClear="false"
          class="w-48!"
          :fluid="false"
        />

        <DatePicker
          v-model="filters.dates"
          selectionMode="range"
          placeholder="Data inseriemnto"
          :manualInput="false"
          :showButtonBar="true"
          :numberOfMonths="2"
          class="w-60!"
          :fluid="false"
        >
          <template #buttonbar="{ todayCallback, clearCallback }">
            <c-date-picker-button-bar
              @preselectDateRange="preselectDateRange"
              @today="() => todayCallback"
              @clear="() => clearCallback"
            />
          </template>
        </DatePicker>

        <Select
          v-model="filters.cliente"
          :options="clienti"
          optionLabel="denominazione"
          optionValue="id"
          placeholder="Cliente"
          filter
          showClear
          fluid
          class="w-60"
          multiple
          checkmark
        />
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
    <Column field="causale" header="Causale" sortable>
      <template #body="{ data }">
        <span v-if="data.causale">{{ data.causale.descrizione }}</span>
      </template>
    </Column>
    <Column field="tipo" header="Tipo" sortable>
      <template #body="{ data }">
        <Tag
          v-if="data.tipo"
          :value="capitalize(data.tipo)"
          :class="
            data.tipo === TipoNonConformita.INTERNA
              ? 'bg-blue-50! dark:bg-blue-950! text-blue-700! dark:text-blue-300!'
              : 'bg-yellow-50! dark:bg-yellow-950! text-yellow-700! dark:text-yellow-300!'
          "
        ></Tag>
      </template>
    </Column>
    <Column field="codiceInternoNC" header="Codice NC interno" sortable>
      <template #body="{ data }">
        <span v-if="data.codiceInternoNC">{{ data.codiceInternoNC }}</span>
      </template>
    </Column>
    <Column field="codiceClienteNC" header="Codice NC cliente" sortable>
      <template #body="{ data }">
        <span v-if="data.codiceClienteNC">{{ data.codiceClienteNC }}</span>
      </template>
    </Column>
    <Column
      field="notaInterna"
      header="Nota interna"
      sortable
      class="min-w-25! max-w-48!"
    >
      <template #body="{ data }">
        <span v-if="data.notaInterna">
          <TruncatedCell :text="data.notaInterna"
        /></span>
      </template>
    </Column>
    <Column
      field="notaCliente"
      header="Nota cliente"
      sortable
      class="min-w-25! max-w-48!"
    >
      <template #body="{ data }">
        <span v-if="data.notaCLiente">
          <TruncatedCell :text="data.notaCliente"
        /></span>
      </template>
    </Column>
    <Column field="dataCreazione" header="Data inserimento" sortable>
      <template #body="{ data }">
        <span v-if="data.dataCreazione">
          {{ useDateFormat(data.dataCreazione, "DD/MM/YYYY") }}
        </span>
      </template>
    </Column>
    <Column field="articolo.codiceArticolo" header="Codice articolo" sortable>
      <template #body="{ data }">
        <span v-if="data.articolo.codiceArticolo">{{
          data.articolo.codiceArticolo
        }}</span>
      </template>
    </Column>
    <Column field="userCreazione.fullName" header="Inserito da" sortable>
      <template #body="{ data }">
        <span v-if="data.userCreazione.fullName">{{
          data.userCreazione.fullName
        }}</span>
      </template>
    </Column>
    <template #footer>
      <div class="text-sm text-muted-color">
        <span v-if="isFetchingNextPage">Caricamento…</span>
        <span v-else>
          {{ non_conformita.length }} di
          {{ result?.pages[0]?.page?.totalElements ?? 0 }} non conformità
        </span>
      </div>
    </template>
  </DataTable>
</template>
<style scoped></style>
