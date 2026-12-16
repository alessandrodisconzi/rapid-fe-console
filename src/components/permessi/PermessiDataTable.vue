<script setup lang="ts">
import type { DataTableSortMeta } from "primevue/datatable";

const { data: result, isPending } = usePermessi();

// L'elenco arriva completo dal backend: l'ordinamento è eseguito in locale.
// La categoria resta sempre il primo criterio, altrimenti i gruppi si spezzano;
// le colonne scelte dall'utente ordinano le righe dentro ogni gruppo.
const categorySort: DataTableSortMeta = { field: "category", order: 1 };
const userSort = ref<DataTableSortMeta[]>([]);
const multiSortMeta = computed<DataTableSortMeta[]>({
  get: () => [categorySort, ...userSort.value],
  set: (meta) => {
    userSort.value = (meta ?? []).filter((m) => m.field !== categorySort.field);
  },
});
</script>
<template>
  <DataTable
    :value="result"
    rowGroupMode="subheader"
    groupRowsBy="category"
    sortMode="multiple"
    removableSort
    v-model:multiSortMeta="multiSortMeta"
    stripedRows
    scrollable
    scrollHeight="calc(100vh - 18rem)"
    :loading="isPending"
  >
    <template #groupheader="{ data }">
      <span class="font-semibold capitalize">
        {{ data.category || "Senza categoria" }}
      </span>
    </template>
    <Column field="name" header="Nome" sortable />
    <Column field="description" header="Descrizione" sortable />
    <Column field="roles" header="Ruoli" sortable />
  </DataTable>
</template>
<style lang="scss" scoped>
.p-datatable-row-group-header {
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  background-color: red;
}
</style>
