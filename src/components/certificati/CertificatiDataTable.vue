<script setup lang="ts">
import type { DataTableSortMeta } from "primevue/datatable";
import { TemplateCategoria } from "@/services/api-schema";

// L'elenco arriva completo dal backend: l'ordinamento è eseguito in locale
const multiSortMeta = ref<DataTableSortMeta[]>([]);

const { data: result, isPending } = useTemplates(TemplateCategoria.DOC_CONFORMITA);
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
    <Column field="titolo" header="Titolo" sortable />
    <Column field="locale" header="Lingua" sortable />
    <Column field="templateDocumenti.length" header="Associazioni" sortable />
    <Column field="dataCreazione" header="Data creazione" sortable>
      <template #body="{ data }">
        <span v-if="data.dataCreazione">
          {{ useDateFormat(data.dataCreazione, "DD/MM/YYYY") }}
        </span>
      </template>
    </Column>
    <Column field="dataModifica" header="Ultima modifica" sortable>
      <template #body="{ data }">
        <span v-if="data.dataModifica">
          {{ useDateFormat(data.dataModifica, "DD/MM/YYYY") }}
        </span>
      </template>
    </Column>
  </DataTable>
</template>
