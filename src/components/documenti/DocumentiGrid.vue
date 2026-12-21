<script setup lang="ts">
import { Download, Trash } from "@primeicons/vue";
import DocumentoThumbnail from "./DocumentoThumbnail.vue";
import {
  formatDataOra,
  formatDimensione,
  iconaFile,
  type DocumentoRow,
} from "./documenti";

defineProps<{
  documenti: DocumentoRow[];
  canDelete: (doc: DocumentoRow) => boolean;
}>();

defineEmits<{
  open: [doc: DocumentoRow];
  download: [doc: DocumentoRow];
  delete: [event: Event, doc: DocumentoRow];
}>();
</script>
<template>
  <div class="documenti-grid">
    <div
      v-for="doc in documenti"
      :key="doc.id"
      class="group border-surface relative flex cursor-pointer flex-col overflow-hidden rounded-lg border transition-shadow hover:shadow-md"
      tabindex="0"
      @click="$emit('open', doc)"
      @keydown.enter="$emit('open', doc)"
    >
      <div class="aspect-4/3">
        <DocumentoThumbnail :id="doc.id" :nomeFile="doc.nomeFile" />
      </div>

      <!-- Azioni visibili al passaggio del mouse -->
      <div
        class="absolute top-2 right-2 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
      >
        <Button
          iconOnly
          severity="secondary"
          rounded
          size="small"
          v-tooltip.bottom="'Scarica'"
          aria-label="Scarica"
          @click.stop="$emit('download', doc)"
        >
          <Download />
        </Button>
        <Button
          v-if="canDelete(doc)"
          iconOnly
          severity="danger"
          rounded
          size="small"
          v-tooltip.bottom="'Elimina'"
          aria-label="Elimina"
          @click.stop="$emit('delete', $event, doc)"
        >
          <Trash />
        </Button>
      </div>

      <div class="border-surface flex items-start gap-2 border-t p-3">
        <component
          :is="iconaFile(doc.nomeFile).icon"
          :class="iconaFile(doc.nomeFile).color"
          class="mt-0.5 shrink-0"
        />
        <div class="min-w-0 flex-1">
          <div
            class="truncate text-sm font-medium"
            v-tooltip.top="doc.nomeFile"
          >
            {{ doc.nomeFile }}
          </div>
          <div class="text-muted-color truncate text-xs">
            {{ formatDataOra(doc.dataCreazione) }} ·
            {{ formatDimensione(doc.dimensione) }}
          </div>
          <div class="text-muted-color truncate text-xs">
            {{ doc.userCreazione }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<style scoped>
.documenti-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr));
  gap: 1rem;
}
</style>
