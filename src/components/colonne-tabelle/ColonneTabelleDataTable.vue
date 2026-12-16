<script setup lang="ts">
import type { DataTableSortMeta } from "primevue/datatable";

// L'elenco arriva completo dal backend: l'ordinamento è eseguito in locale
const multiSortMeta = ref<DataTableSortMeta[]>([]);

const { data: result, isPending } = useTableHeaders();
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
    <Column field="tableName" header="Tabella" sortable />
    <Column field="role" header="Ruolo" sortable />
    <Column field="username" header="Utente" sortable />
    <Column field="customization" header="Colonne visualizzate" class="max-w-96!">
      <template #body="{ data }">
        <TruncatedCell :text="data.customization" />
      </template>
    </Column>
  </DataTable>
</template>
