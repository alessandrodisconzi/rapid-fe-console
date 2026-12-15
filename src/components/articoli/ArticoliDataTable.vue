<script setup lang="ts">
import {
  Book,
  Clock,
  EllipsisH,
  ExclamationTriangle,
  FilterSlash,
  ListCheck,
  Tags,
  Trash,
} from "@primeicons/vue";
import type { DataTableSortMeta } from "primevue/datatable";
import type MenuComponent from "primevue/menu";

// ── Filtri di ricerca ───────────────────────────────────────────────────
const emptyFilters = () => ({
  rifOrdineCliente: null as number[] | null,
  cliente: null as number[] | null,
  codiceArticolo: null as number[] | null,
  dates: [] as Date[] | null,
  dateField: "dataOrdine" as string | undefined,
  stato: null as string[] | null,
});
const filters = ref(emptyFilters());
const resetFilters = () => (filters.value = emptyFilters());

const { data: clienti } = useClienti();
const { data: codiciArticolo } = useCodiciArticolo();
const { data: ordini } = useOrdini();
const stati = Object.values(StatoArticoloUI);

const filterBody = computed<ArticoloFilter>(() => {
  const f = filters.value;

  const ordine =
    f.cliente != null || f.rifOrdineCliente != null
      ? {
          cliente: f.cliente != null ? { id: f.cliente } : undefined,
          id: f.rifOrdineCliente != null ? f.rifOrdineCliente : undefined,
        }
      : undefined;

  return {
    ordine,
    codiceArticolo:
      f.codiceArticolo != null ? { id: f.codiceArticolo } : undefined,
    stato: f.stato ? f.stato : undefined,
    dateFrom: f.dates?.[0] ? toDbTimestamp(dayjs(f.dates[0])) : undefined,
    dateTo: f.dates?.[1] ? toDbTimestamp(dayjs(f.dates[1])) : undefined,
    dateField: f.dateField,
  };
});

const optionsDateField = [
  { label: "Data ordine", value: "dataOrdine" },
  { label: "Data consegna richiesta", value: "dataConsegnaRichiesta" },
  { label: "Data consegna confermata", value: "dataConsegnaConfermata" },
  { label: "Data consegna effettiva", value: "dataConsegnaEffettiva" },
  { label: "Data consegna massima", value: "dataConsegnaMassima" },
];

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
} = useArticoliSearchInfinite(filter, sort, 25);

// Tutte le pagine caricate finora, in un'unica lista
const articoli = computed(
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

const menuRef = useTemplateRef<InstanceType<typeof MenuComponent>>("menuRef");
const items = ref([
  { label: "Aggiungi cartellino", icon: Clock },
  { label: "Aggiungi N.C.", icon: ExclamationTriangle },
  { label: "Cambio stato", icon: Tags },
  { label: "Checklist", icon: ListCheck },
  {
    label: "Elimina",
    icon: Trash,
    // `class` finisce sul <li>: il colore va forzato su content/label/icona interni
    class: "**:text-red-500! dark:**:text-red-400!",
  },
]);

function toggleMenu(event: MouseEvent) {
  menuRef.value?.toggle(event);
}
</script>
<template>
  <DataTable
    ref="table"
    :value="articoli"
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
        <InputGroup class="w-auto!">
          <Select
            v-model="filters.dateField"
            :options="optionsDateField"
            defaultValue="dataOrdine"
            placeholder="Campo data"
            optionLabel="label"
            optionValue="value"
            :showClear="false"
            class="border-r-0! w-60!"
            :fluid="false"
          />
          <DatePicker
            v-model="filters.dates"
            selectionMode="range"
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
              /> </template
          ></DatePicker>
        </InputGroup>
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
        <Select
          v-model="filters.codiceArticolo"
          :options="codiciArticolo"
          optionLabel="codice"
          optionValue="id"
          placeholder="Codice Articolo"
          filter
          showClear
          fluid
          class="w-60"
          multiple
          checkmark
        />
        <Select
          v-model="filters.rifOrdineCliente"
          :options="ordini"
          optionLabel="rifOrdineCliente"
          optionValue="id"
          placeholder="Rif. Ordine Cliente"
          filter
          showClear
          fluid
          class="w-60"
          multiple
          checkmark
        />
        <Select
          v-model="filters.stato"
          :options="stati"
          optionLabel="title"
          optionValue="value"
          placeholder="Stato"
          showClear
          fluid
          class="max-w-48"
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
    <Column field="matricola" header="Matricola" sortable />
    <Column field="stato" header="Stato" sortable>
      <template #body="{ data }">
        <Tag
          v-if="data.stato"
          :value="StatoArticoloUI[data.stato]?.title ?? data.stato"
          :class="StatoArticoloUI[data.stato]?.twClass"
        />
      </template>
    </Column>
    <Column field="noteOperative" header="Note Operative" sortable>
      <template #body="{ data }">
        <component :is="data.noteOperative ? Book : undefined" />
      </template>
    </Column>
    <Column field="checklist" header="Checklist" sortable>
      <template #body="{ data }">
        <span v-if="data.checklist">
          {{ data.checklist.risposteObbligatorie }} /
          {{ data.checklist.domandeObbligatorie }}
        </span>
      </template>
    </Column>
    <Column field="codiceArticolo" header="Codice Articolo" sortable />
    <Column field="descrizioneArticolo" header="Descrizione" sortable />
    <Column field="cliente" header="Cliente" sortable />
    <Column field="rifOrdineCliente" header="Rif. Ordine Cliente" sortable />
    <Column field="dataOrdine" header="Data ordine" sortable>
      <template #body="{ data }">
        <span v-if="data.dataOrdine">
          {{ useDateFormat(data.dataOrdine, "DD/MM/YYYY") }}
        </span>
      </template>
    </Column>
    <Column field="documenti" header="Documenti" sortable />
    <Column field="cartellini" header="Tempo lavorazione" sortable>
      <template #body="{ data }">
        <span v-if="data.cartellini">
          {{ formatDuration(data.cartellini, "secondi", "compact") }}
        </span>
      </template>
    </Column>
    <Column>
      <template #body>
        <div class="flex gap-3">
          <Menu ref="menuRef" :model="items" popup class="w-40" />
          <Button
            iconOnly
            v-tooltip="'Opzioni'"
            aria-label="add cartellino"
            rounded
            severity="primary"
            variant="text"
            size="medium"
            @click="toggleMenu"
          >
            <EllipsisH />
          </Button>
          <!-- <Button
            iconOnly
            v-tooltip="'Aggiungi cartellino'"
            aria-label="add cartellino"
            rounded
            severity="primary"
            variant="text"
          >
            <Clock />
          </Button>
          <Button
            iconOnly
            rounded
            v-tooltip="'Aggiungi non conformità'"
            aria-label="add nc"
            class="bg-yellow-50! dark:bg-yellow-950! border-yellow-50! dark:border-yellow-950! text-yellow-700! dark:text-yellow-300!"
            size="small"
          >
            <InfoCircle />
          </Button> -->
        </div>
      </template>
    </Column>
    <template #footer>
      <div class="text-sm text-muted-color">
        <span v-if="isFetchingNextPage">Caricamento…</span>
        <span v-else>
          {{ articoli.length }} di
          {{ result?.pages[0]?.page?.totalElements ?? 0 }} articoli
        </span>
      </div>
    </template>
  </DataTable>
</template>
<style scoped></style>
