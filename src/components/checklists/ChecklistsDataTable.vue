<script setup lang="ts">
import type { DataTableSortMeta } from "primevue/datatable";

// L'elenco arriva completo dal backend: l'ordinamento è eseguito in locale
const multiSortMeta = ref<DataTableSortMeta[]>([]);

const { data: result, isPending } = useChecklistTemplates();
</script>
<template>
  <DataTable
    :value="result"
    sortMode="multiple"
    removableSort
    v-model:multiSortMeta="multiSortMeta"
    stripedRows
    scrollable
    scrollHeight="calc(100vh - 18rem)"
    :loading="isPending"
  >
    <Column field="cliente.codice" header="Codice cliente" sortable />
    <Column field="cliente.denominazione" header="Cliente" sortable />
  </DataTable>
</template>
