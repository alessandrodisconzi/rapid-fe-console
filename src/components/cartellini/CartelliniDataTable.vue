<script setup lang="ts">
import {
  ChevronLeft,
  ChevronRight,
  FilterSlash,
  InfoCircle,
  Trash,
} from "@primeicons/vue";
import { capitalize } from "lodash-es";
import type { DataTableSortMeta } from "primevue/datatable";

const emptyFilters = () => ({
  //   articolo: null as ArticoloDto | null,
  user: null as UserDto | null,
  tipo: null as string | null,
  statoCartellino: null as string | null,
  dateField: "tempoInizio",
});
const filters = ref(emptyFilters());
const resetFilters = () => (filters.value = emptyFilters());

const { data: users } = useUsers();

const month = ref<Date>(dayjs().startOf("month").toDate());

const filterBody = computed<CartellinoFilter>(() => {
  const f = filters.value;
  return {
    // articolo: f.articolo ? { id: f.articolo.id } : undefined,
    user: f.user ? { id: f.user.id } : undefined,
    // dateFrom: f.dateFrom ? dayjs(f.dateFrom).format("YYYY-MM-DD") : undefined,
    // dateTo: f.dateTo ? dayjs(f.dateTo).format("YYYY-MM-DD") : undefined,
    dateFrom: toDbTimestamp(dayjs(month.value).startOf("month")),
    dateTo: toDbTimestamp(dayjs(month.value).endOf("month")),
    dateField: f.dateField,
  };
});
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
} = useCartelliniSearchInfinite(filter, sort, 25);

const cartellini = computed(
  () => result.value?.pages.flatMap((p) => p.content ?? []) ?? [],
);

const table = useTemplateRef<{ $el: HTMLElement }>("table");
const scrollContainer = computed(() =>
  table.value?.$el.querySelector<HTMLElement>(".p-datatable-table-container"),
);

watch([sort, filter], () => scrollContainer.value?.scrollTo({ top: 0 }));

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

const confirm = useConfirm();

const { mutateAsync: deleteCartellino } = useDeleteCartellino();
const confirmDelete = (event: Event, cartellino: CartellinoDto) => {
  confirm.require({
    target: event.currentTarget as HTMLElement,
    message: "Vuoi cancellare questo cartellino?",
    icon: InfoCircle,
    rejectProps: {
      label: "Annulla",
      severity: "secondary",
      outlined: true,
    },
    acceptProps: {
      label: "Conferma",
      severity: "danger",
    },
    accept: () => {
      if (cartellino.id) {
        deleteCartellino(cartellino.id, {
          onSuccess: () => {
            sendMessageSuccess("Cartellino cancellato");
          },
        });
      }
    },
  });
};

const previousMonth = () => {
  month.value = dayjs(month.value).subtract(1, "month").toDate();
};
const nextMonth = () => {
  month.value = dayjs(month.value).add(1, "month").toDate();
};
</script>
<template>
  <DataTable
    ref="table"
    :value="cartellini"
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
      <!-- <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6"> -->
      <div class="flex flex-wrap gap-3">
        <Select
          v-model="filters.user"
          :options="users ?? []"
          :optionLabel="(user) => `${user.name} ${user.lastName}`"
          placeholder="Utente"
          filter
          showClear
          class="flex-1 max-w-72"
        />
        <InputGroup class="flex-1 max-w-40">
          <Button
            severity="secondary"
            variant="outlined"
            size="small"
            class="border-r-0"
            @click="previousMonth"
          >
            <ChevronLeft />
          </Button>
          <DatePicker
            v-model="month"
            view="month"
            dateFormat="mm/yy"
            :manualInput="false"
            :maxDate="dayjs().toDate()"
          />
          <Button
            severity="secondary"
            variant="outlined"
            size="small"
            class="border-l-0"
            @click="nextMonth"
            :disabled="dayjs(month).isSame(dayjs().startOf('month'), 'month')"
          >
            <ChevronRight />
          </Button>
        </InputGroup>
        <!-- <DatePicker
          v-model="filters.dateFrom"
          placeholder="Data inizio"
          showClear
          fluid
        />
        <DatePicker
          v-model="filters.dateTo"
          placeholder="Data fine"
          showClear
          fluid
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
    <Column header="Data" sortable>
      <template #body="{ data }">
        <span v-if="data.tempoInizio">
          {{ useDateFormat(data.tempoInizio, "DD/MM/YYYY") }}
        </span>
      </template>
    </Column>
    <Column field="user" header="Utente" sortable />
    <Column field="tempoInizio" header="Tempo Inizio" sortable>
      <template #body="{ data }">
        <span v-if="data.tempoInizio">
          {{ useDateFormat(data.tempoInizio, "HH:mm:ss") }}
        </span>
      </template>
    </Column>
    <Column field="tempoFine" header="Tempo Fine" sortable>
      <template #body="{ data }">
        <span v-if="data.tempoFine">
          {{ useDateFormat(data.tempoFine, "HH:mm:ss") }}
        </span>
      </template>
    </Column>
    <Column field="codiceArticolo" header="Codice Articolo" sortable />
    <Column
      field="descrizioneArticolo"
      header="Descrizione Articolo"
      sortable
    />
    <Column field="tipo" header="Tipo" sortable>
      <template #body="{ data }">
        <Tag
          :value="capitalize(data.tipo)"
          :class="
            data.tipo === 'PRODUZIONE'
              ? 'bg-green-50! dark:bg-green-950! text-green-700! dark:text-green-300!'
              : 'bg-yellow-50! dark:bg-yellow-950! text-yellow-700! dark:text-yellow-300!'
          "
        />
      </template>
    </Column>
    <Column>
      <template #body>
        <Button
          iconOnly
          severity="secondary"
          rounded
          size="small"
          variant="text"
          @click="confirmDelete($event)"
        >
          <Trash></Trash>
        </Button>
      </template>
    </Column>
    <template #footer>
      <div class="text-sm text-muted-color">
        <span v-if="isFetchingNextPage">Caricamento…</span>
        <span v-else>
          {{ cartellini.length }} di
          {{ result?.pages[0]?.page?.totalElements ?? 0 }} cartellini
        </span>
      </div>
    </template>
  </DataTable>
  <ConfirmPopup />
</template>
<style scoped></style>
