<script setup lang="ts">
import { FilterSlash } from "@primeicons/vue";
import type { ParetoItem } from "../ui/charts/ParetoChart.vue";
import type { TipoNonConformita } from "@/services/api-schema.ts";

const emptyFilters = () => ({
  dates: [] as Date[] | null,
  tipo: undefined as TipoNonConformita | undefined,
  clienteId: undefined as number | undefined,
  codiceArticoloId: undefined as number | undefined,
  operatoreId: undefined as number | undefined,
});

const filters = ref(emptyFilters());
const resetFilters = () => (filters.value = emptyFilters());

const { data: clienti } = useClienti();
const { data: users } = useUsers();
const { data: codiciArticolo } = useCodiciArticolo();

const query = computed(() => {
  return {
    dateFrom: filters.value.dates?.[0]
      ? toDbDate(dayjs(filters.value.dates[0]))
      : undefined,
    dateTo: filters.value.dates?.[1]
      ? toDbDate(dayjs(filters.value.dates[1]))
      : undefined,
    tipo: filters.value.tipo,
    clienteId: filters.value.clienteId,
    codiceArticoloId: filters.value.codiceArticoloId,
    operatoreId: filters.value.operatoreId,
  };
});

const filter = refDebounced(query, 400);
const hasFilters = computed(() =>
  Object.values(query.value).some((v) => v !== undefined),
);

const { data: result } = useNcStatsPareto(filter);

const perCausale = computed(() => {
  return result.value?.causali?.map((c) => {
    return {
      label: c.descrizione,
      value: c.totale,
    };
  }) as ParetoItem[];
});

function preselectDateRange({ from, to }: { from: Date; to: Date }) {
  filters.value.dates = [from, to];
}
</script>
<template>
  <div class="flex flex-wrap gap-3">
    <DatePicker
      v-model="filters.dates"
      selectionMode="range"
      placeholder="Data evasione"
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
    <Select
      v-model="filters.tipo"
      :options="[TipoNonConformita.ESTERNA, TipoNonConformita.INTERNA]"
      :optionLabel="
        (t) => (t === TipoNonConformita.ESTERNA ? 'Esterna' : 'Interna')
      "
      :optionValue="(t) => t"
      placeholder="Tipo"
      filter
      showClear
      class="flex-1 max-w-72"
    />
    <Select
      v-model="filters.clienteId"
      :options="clienti ?? []"
      :optionLabel="(c) => `${c.denominazione}`"
      :option-value="(c) => c.id"
      placeholder="Cliente"
      filter
      showClear
      class="flex-1 max-w-72"
    />
    <Select
      v-model="filters.operatoreId"
      :options="users ?? []"
      :optionLabel="(user) => `${user.name} ${user.lastName}`"
      :option-value="(user) => user.id"
      placeholder="Utente"
      filter
      showClear
      class="flex-1 max-w-72"
    />
    <Select
      v-model="filters.codiceArticoloId"
      :options="codiciArticolo ?? []"
      :optionLabel="(c) => `${c.descrizione}`"
      :option-value="(c) => c.id"
      placeholder="Codice articolo"
      filter
      showClear
      class="flex-1 max-w-72"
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
  <ParetoChart
    v-if="perCausale"
    :items="perCausale"
    value-label="Non conformità"
  />
</template>
<style scoped></style>
