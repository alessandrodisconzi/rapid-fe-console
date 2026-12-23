<script setup lang="ts">
import { CloudUpload, Times } from "@primeicons/vue";
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import type {
  FileUploadRemoveEvent,
  FileUploadSelectEvent,
} from "primevue/fileupload";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");

const files = ref<File[]>([]);
const lotto = ref<boolean>(false);
const onSelect = (e: FileUploadSelectEvent) => (files.value = [...e.files]);
const onRemove = (e: FileUploadRemoveEvent) => (files.value = [...e.files]);
// Icona calcolata una volta per file (l'indice resta quello di PrimeVue per removeFileCallback)
const conIcona = (lista: File[]) =>
  lista.map((file) => ({ file, icona: iconaFile(file.name) }));

const { mutate: upload, isPending: isUploading } = useImportFiles();

const onSubmit = () => {
  if (!files.value.length) return;
  upload(
    {
      lotto: lotto.value,
      files: files.value,
    },
    {
      onSuccess: () => {
        sendMessageSuccess(
          files.value.length === 1
            ? "File caricato"
            : `${files.value.length} file caricati`,
        );
        dialogRef?.value.close();
      },
    },
  );
};
</script>
<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center gap-2 mb-3">
      <Checkbox
        inputId="lotto"
        v-model="lotto"
        binary
        :disabled="isUploading"
      />
      <Label for="lotto" class="font-semibold"> Lotto </Label>
    </div>
    <FileUpload
      name="files"
      multiple
      :maxFileSize="MAX_FILE_SIZE"
      accept=".csv,text/csv"
      invalidFileSizeMessage="{0}: il file supera la dimensione massima di {1}"
      :showUploadButton="false"
      :showCancelButton="false"
      :disabled="isUploading"
      chooseLabel="Scegli file"
      @select="onSelect"
      @remove="onRemove"
      @clear="files = []"
    >
      <template #content="{ files: selezionati, removeFileCallback, messages }">
        <Message
          v-for="(msg, i) of messages"
          :key="i"
          severity="error"
          size="small"
          class="mb-2"
        >
          {{ msg }}
        </Message>
        <div
          v-if="selezionati.length"
          class="flex max-h-72 flex-col overflow-auto"
        >
          <div
            v-for="({ file, icona }, i) of conIcona(selezionati)"
            :key="file.name + file.size"
            class="border-surface flex items-center gap-3 border-b py-2 last:border-b-0"
          >
            <component
              :is="icona.icon"
              :class="icona.color"
              class="shrink-0"
            />
            <span class="min-w-0 flex-1 truncate">{{ file.name }}</span>
            <span class="text-muted-color shrink-0 text-sm">{{
              formatDimensione(file.size)
            }}</span>
            <Button
              iconOnly
              severity="secondary"
              rounded
              size="small"
              variant="text"
              aria-label="Rimuovi"
              :disabled="isUploading"
              @click="removeFileCallback(i)"
            >
              <Times />
            </Button>
          </div>
        </div>
      </template>
      <template #empty>
        <div class="text-muted-color flex flex-col items-center gap-2 py-6">
          <CloudUpload class="h-10! w-10!" />
          <span>Trascina qui i file da caricare (max 10 MB ciascuno)</span>
        </div>
      </template>
    </FileUpload>

    <div class="flex justify-end gap-2">
      <Button
        severity="secondary"
        :disabled="isUploading"
        @click="dialogRef?.close()"
      >
        Annulla
      </Button>
      <Button
        :label="files.length > 1 ? `Carica ${files.length} file` : 'Carica'"
        :loading="isUploading"
        :disabled="!files.length"
        @click="onSubmit"
      />
    </div>
  </div>
</template>
<style scoped></style>
