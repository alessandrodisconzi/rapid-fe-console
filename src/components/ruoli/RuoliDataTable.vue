<script setup lang="ts">
import type { DataTableSortMeta } from "primevue/datatable";

// L'elenco arriva completo dal backend: l'ordinamento è eseguito in locale
const multiSortMeta = ref<DataTableSortMeta[]>([]);

const { data: result, isPending } = useRoles();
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
    <Column field="description" header="Descrizione" sortable />
    <!-- <Column field="name" header="Nome" sortable /> -->
    <Column field="users" header="Utenti" sortable />
    <Column field="permissions.length" header="Permessi" sortable />
  </DataTable>
</template>
