<script setup lang="ts">
import { Download, Eye, Trash } from "@primeicons/vue";
import { type DocumentoRow } from "./documenti";

defineProps<{
  documenti: DocumentoRow[];
  canDelete: (doc: DocumentoRow) => boolean;
  /** Mostra la colonna del tipo (utile quando sono visualizzati tutti i tipi) */
  showTipo?: boolean;
  scrollHeight?: string;
}>();

defineEmits<{
  open: [doc: DocumentoRow];
  download: [doc: DocumentoRow];
  delete: [event: Event, doc: DocumentoRow];
}>();
</script>
<template>
  <DataTable
    :value="documenti"
    dataKey="id"
    sortField="dataCreazione"
    :sortOrder="-1"
    removableSort
    stripedRows
    scrollable
    :scrollHeight="scrollHeight"
    size="small"
    rowHover
    class="cursor-pointer"
    @row-click="$emit('open', $event.data)"
  >
    <Column field="nomeFile" header="Nome" sortable>
      <template #body="{ data }">
        <div class="flex min-w-0 items-center gap-2">
          <component
            :is="iconaFile(data.nomeFile).icon"
            :class="iconaFile(data.nomeFile).color"
            class="shrink-0"
          />
          <span class="truncate">{{ data.nomeFile }}</span>
        </div>
      </template>
    </Column>
    <Column v-if="showTipo" field="tipo.descrizione" header="Tipo" sortable />
    <Column
      field="dimensione"
      header="Dimensione"
      sortable
      class="w-32 text-right"
    >
      <template #body="{ data }">{{
        formatDimensione(data.dimensione)
      }}</template>
    </Column>
    <Column field="userCreazione" header="Caricato da" sortable class="w-48" />
    <Column field="dataCreazione" header="Data" sortable class="w-44">
      <template #body="{ data }">{{
        formatDataOra(data.dataCreazione)
      }}</template>
    </Column>
    <Column class="w-36">
      <template #body="{ data }">
        <div class="flex justify-end">
          <Button
            iconOnly
            severity="secondary"
            rounded
            size="small"
            variant="text"
            v-tooltip="'Anteprima'"
            aria-label="Anteprima"
            @click.stop="$emit('open', data)"
          >
            <Eye />
          </Button>
          <Button
            iconOnly
            severity="secondary"
            rounded
            size="small"
            variant="text"
            v-tooltip="'Scarica'"
            aria-label="Scarica"
            @click.stop="$emit('download', data)"
          >
            <Download />
          </Button>
          <Button
            v-if="canDelete(data)"
            iconOnly
            severity="danger"
            rounded
            size="small"
            variant="text"
            v-tooltip="'Elimina'"
            aria-label="Elimina"
            @click.stop="$emit('delete', $event, data)"
          >
            <Trash />
          </Button>
        </div>
      </template>
    </Column>
  </DataTable>
</template>
