<script setup lang="ts">
import { FilterSlash } from "@primeicons/vue";
import { Faker, it } from "@faker-js/faker";

const emptyFilters = () => ({
  dates: [] as Date[] | null,
  clienteId: undefined as number | undefined,
});

const filters = ref(emptyFilters());
const resetFilters = () => (filters.value = emptyFilters());

const { data: clienti } = useClienti();

const query = computed(() => {
  return {
    dateFrom: filters.value.dates?.[0]
      ? toDbDate(dayjs(filters.value.dates[0]))
      : undefined,
    dateTo: filters.value.dates?.[1]
      ? toDbDate(dayjs(filters.value.dates[1]))
      : undefined,
    clienteId: filters.value.clienteId,
  };
});

const filter = refDebounced(query, 400);
const hasFilters = computed(() =>
  Object.values(query.value).some((v) => v !== undefined),
);

function preselectDateRange({ from, to }: { from: Date; to: Date }) {
  filters.value.dates = [from, to];
}

const { data: result, isPending, isFetching } = useStatsProduzione(filter);

// TODO: dati finti (faker) finché il backend non espone % non conformità e tempo medio
const fake = new Faker({ locale: [it] });
const seedFromString = (s: string) =>
  [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 0);

const rows = computed(() =>
  (result.value?.codici ?? []).map((row) => {
    fake.seed(seedFromString(String(row.codice)));
    return {
      ...row,
      percentualeNonConformita: fake.number.float({
        min: 0,
        max: 15,
        fractionDigits: 2,
      }),
      tempoMedioLavorazione: fake.number.int({ min: 30, max: 9000 }), // minuti
    };
  }),
);
</script>
<template>
  <DataTable
    ref="table"
    :value="rows"
    removableSort
    stripedRows
    scrollable
    scrollHeight="calc(100vh - 18rem)"
    :loading="isPending || isFetching"
  >
    <template #header>
      <div class="flex flex-wrap gap-3">
        <InputGroup class="w-auto!">
          <DatePicker
            v-model="filters.dates"
            selectionMode="range"
            placeholder="Seleziona un intervallo di date"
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
        </InputGroup>
        <Select
          v-model="filters.clienteId"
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
    <Column field="codice" header="Codice Articolo" sortable />
    <Column field="totale" header="Pezzi" sortable />
    <!-- <Column field="percentuale" header="Percentuale">
      <template #body="slotProps">
        {{ slotProps.data.percentuale.toFixed(2) }}%
      </template>
    </Column> -->
    <Column field="percentualeNonConformita" header="% Non conformità" sortable>
      <template #body="{ data }">
        {{ data.percentualeNonConformita.toFixed(2) }}%
      </template>
    </Column>
    <Column
      field="tempoMedioLavorazione"
      header="Tempo medio lavorazione"
      sortable
    >
      <template #body="{ data }">
        {{ formatDuration(data.tempoMedioLavorazione, "minuti", "compact") }}
      </template>
    </Column>
    <template #footer>
      <span v-if="isPending || isFetching">Caricamento…</span>
      <span v-else class="font-medium">
        <span v-if="result?.totaleProdotti === 0">Nessun risultato</span>
        <span v-else>Totale prodotti: {{ result?.totaleProdotti }}</span>
      </span>
      <!-- <div class="flex justify-between">
        <div class="font-medium">Totale</div>
        <div class="font-medium">{{ result?.totaleProdotti ?? 0 }}</div>
      </div> -->
    </template>
  </DataTable>
</template>
<style scoped></style>
