<script setup lang="ts">
import type { DataTableSortMeta } from "primevue/datatable";

// L'elenco arriva completo dal backend: l'ordinamento è eseguito in locale
const multiSortMeta = ref<DataTableSortMeta[]>([]);

const { data: result, isPending } = useClienti();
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
    <Column field="codice" header="Codice" sortable />
    <Column field="denominazione" header="Denominazione" sortable />
    <Column field="partitaIva" header="Partita IVA" sortable />
    <Column field="codiceFiscale" header="Codice fiscale" sortable />
    <Column field="email" header="Email" sortable />
    <Column field="users" header="Utenti associati" sortable>
      <template #body="{ data }">
        {{ data?.users?.length }}
      </template>
    </Column>
    <Column field="ordini" header="Ordini" sortable />
    <Column field="destinazioni" header="Destinazioni" sortable />
  </DataTable>
</template>
