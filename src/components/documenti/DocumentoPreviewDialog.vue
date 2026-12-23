<script setup lang="ts">
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
} from "@primeicons/vue";
import { type DocumentoRow } from "./documenti";

const props = defineProps<{ documenti: DocumentoRow[] }>();
const emit = defineEmits<{ download: [doc: DocumentoRow] }>();

const visible = defineModel<boolean>("visible", { default: false });
/** Indice del documento mostrato all'interno di `documenti` */
const index = defineModel<number>("index", { default: 0 });

const corrente = computed(() => props.documenti[index.value]);

const {
  data: blob,
  isFetching,
  isError,
} = useDocumentoPreview(
  computed(() => (visible.value ? corrente.value?.id : undefined)),
);
const src = useObjectUrl(computed(() => blob.value ?? undefined));

const tipoAnteprima = computed<"image" | "pdf" | "text" | "none">(() => {
  const mime = blob.value?.type ?? "";
  if (mime.startsWith("image/")) return "image";
  if (mime === "application/pdf") return "pdf";
  if (mime.startsWith("text/")) return "text";
  return "none";
});

const haPrecedente = computed(() => index.value > 0);
const haSuccessivo = computed(() => index.value < props.documenti.length - 1);
const precedente = () => haPrecedente.value && index.value--;
const successivo = () => haSuccessivo.value && index.value++;

useEventListener("keydown", (e: KeyboardEvent) => {
  if (!visible.value) return;
  if (e.key === "ArrowLeft") precedente();
  else if (e.key === "ArrowRight") successivo();
});

// Se l'elenco si accorcia (es. eliminazione) l'indice resta valido
watch(
  () => props.documenti.length,
  (n) => {
    if (n === 0) visible.value = false;
    else if (index.value >= n) index.value = n - 1;
  },
);

const apriInNuovaScheda = () => blob.value && openBlob(blob.value);
</script>
<template>
  <Dialog
    v-model:visible="visible"
    modal
    maximizable
    dismissableMask
    :draggable="false"
    :style="{ width: '80vw', height: '90vh' }"
    :contentStyle="{ flex: 1, display: 'flex', minHeight: 0, padding: 0 }"
  >
    <template #header>
      <div v-if="corrente" class="flex min-w-0 items-center gap-3">
        <component
          :is="iconaFile(corrente.nomeFile).icon"
          :class="iconaFile(corrente.nomeFile).color"
          class="shrink-0"
        />
        <div class="min-w-0">
          <div class="truncate font-semibold">{{ corrente.nomeFile }}</div>
          <div class="text-muted-color text-xs">
            {{ corrente.tipo.descrizione }} ·
            {{ formatDimensione(corrente.dimensione) }} ·
            {{ corrente.userCreazione }} ·
            {{ formatDataOra(corrente.dataCreazione) }}
          </div>
        </div>
        <span class="text-muted-color ml-4 shrink-0 text-sm">
          {{ index + 1 }} / {{ documenti.length }}
        </span>
      </div>
    </template>

    <div
      class="relative flex flex-1 items-center justify-center bg-surface-100 dark:bg-surface-950"
    >
      <ProgressSpinner v-if="isFetching" />
      <Message v-else-if="isError" severity="error"
        >Impossibile caricare l'anteprima</Message
      >
      <template v-else-if="src">
        <img
          v-if="tipoAnteprima === 'image'"
          :src="src"
          :alt="corrente?.nomeFile"
          class="max-h-full max-w-full object-contain"
        />
        <iframe
          v-else-if="tipoAnteprima === 'pdf' || tipoAnteprima === 'text'"
          :src="src"
          :title="corrente?.nomeFile"
          class="h-full w-full border-0 bg-white"
        />
        <div v-else class="flex flex-col items-center gap-3">
          <component
            v-if="corrente"
            :is="iconaFile(corrente.nomeFile).icon"
            :class="iconaFile(corrente.nomeFile).color"
            class="h-16! w-16!"
          />
          <div class="text-muted-color">
            Anteprima non disponibile per questo formato
          </div>
          <Button
            v-if="corrente"
            label="Scarica"
            @click="emit('download', corrente)"
          >
            <template #icon><Download /></template>
          </Button>
        </div>
      </template>

      <Button
        v-if="haPrecedente"
        iconOnly
        rounded
        severity="secondary"
        class="absolute! top-1/2 left-4 -translate-y-1/2 shadow"
        aria-label="Precedente"
        @click="precedente"
      >
        <ChevronLeft />
      </Button>
      <Button
        v-if="haSuccessivo"
        iconOnly
        rounded
        severity="secondary"
        class="absolute! top-1/2 right-4 -translate-y-1/2 shadow"
        aria-label="Successivo"
        @click="successivo"
      >
        <ChevronRight />
      </Button>
    </div>

    <template #footer>
      <div class="flex w-full justify-end gap-2 pt-3">
        <Button
          severity="secondary"
          variant="outlined"
          label="Apri in nuova scheda"
          :disabled="!blob"
          @click="apriInNuovaScheda"
        >
          <template #icon><ExternalLink /></template>
        </Button>
        <Button
          v-if="corrente"
          label="Scarica"
          @click="emit('download', corrente)"
        >
          <template #icon><Download /></template>
        </Button>
      </div>
    </template>
  </Dialog>
</template>
