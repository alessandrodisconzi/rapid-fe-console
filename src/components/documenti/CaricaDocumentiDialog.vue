<script setup lang="ts">
import { CloudUpload, Times } from "@primeicons/vue";
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import type {
  FileUploadRemoveEvent,
  FileUploadSelectEvent,
} from "primevue/fileupload";
import type { Ref } from "vue";
import type { DocumentEntity } from "@/services/api-schema";
import { useDocumentiPermessi } from "./documenti";

export type CaricaDocumentiData = {
  entity: DocumentEntity;
  entityId: number;
  /** Codici dei tipi ammessi (TipoDocumento.tipo); assente = tutti quelli consentiti */
  tipi?: string[];
  /** Tipo preselezionato */
  idTipoDocumento?: number;
};

const MAX_FILE_SIZE = 10 * 1024 * 1024;

// Fornito da <DynamicDialog />: dialog.open(..., { data: CaricaDocumentiData })
const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");
const data: CaricaDocumentiData = dialogRef?.value.data;

const { canCreate } = useDocumentiPermessi();
const { data: tipiDocumento, isPending: isLoadingTipi } = useTipiDocumento();

const tipiConsentiti = computed(() =>
  (tipiDocumento.value ?? []).filter(
    (t) =>
      canCreate(t.tipo) &&
      (!data.tipi?.length || data.tipi.includes(t.tipo ?? "")),
  ),
);

const idTipoDocumento = ref<number | undefined>(data.idTipoDocumento);
watch(
  tipiConsentiti,
  (tipi) => {
    if (!tipi.some((t) => t.id === idTipoDocumento.value))
      idTipoDocumento.value = tipi[0]?.id;
  },
  { immediate: true },
);

const files = ref<File[]>([]);
const onSelect = (e: FileUploadSelectEvent) => (files.value = [...e.files]);
const onRemove = (e: FileUploadRemoveEvent) => (files.value = [...e.files]);

const { mutate: upload, isPending: isUploading } = useUploadDocumenti();

const onSubmit = () => {
  if (!idTipoDocumento.value || !files.value.length) return;
  upload(
    {
      entity: data.entity,
      entityId: data.entityId,
      idTipoDocumento: idTipoDocumento.value,
      files: files.value,
    },
    {
      onSuccess: () => {
        sendMessageSuccess(
          files.value.length === 1
            ? "Documento caricato"
            : `${files.value.length} documenti caricati`,
        );
        dialogRef?.value.close();
      },
    },
  );
};
</script>
<template>
  <div class="flex flex-col gap-4">
    <c-select
      id="tipoDocumento"
      label="Tipo documento"
      v-model="idTipoDocumento"
      :options="tipiConsentiti"
      optionLabel="descrizione"
      optionValue="id"
      placeholder="Seleziona il tipo"
      :loading="isLoadingTipi"
      :disabled="isUploading"
      filter
      checkmark
      dense
      :error="
        !isLoadingTipi && !tipiConsentiti.length
          ? 'Non hai i permessi per caricare documenti'
          : undefined
      "
    />

    <FileUpload
      name="files"
      multiple
      :maxFileSize="MAX_FILE_SIZE"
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
            v-for="(file, i) of selezionati"
            :key="file.name + file.size"
            class="border-surface flex items-center gap-3 border-b py-2 last:border-b-0"
          >
            <component
              :is="iconaFile(file.name).icon"
              :class="iconaFile(file.name).color"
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
        :disabled="!idTipoDocumento || !files.length"
        @click="onSubmit"
      />
    </div>
  </div>
</template>
