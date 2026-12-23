<script setup lang="ts">
import { CloudUpload, Times } from "@primeicons/vue";
import type {
  FileUploadRemoveEvent,
  FileUploadSelectEvent,
} from "primevue/fileupload";
import {
  TipoNonConformita,
  type ArticoloNonConformitaDto,
  type ArticoloNonConformitaRequestDto,
} from "@/services/api-schema";

export type NonConformitaFormValues = {
  body: ArticoloNonConformitaRequestDto;
  /** Allegati da caricare come documenti DOC_NC dell'articolo */
  files: File[];
};

const props = defineProps<{
  idArticolo: number;
  /** N.C. da modificare; se assente il form è per la creazione */
  nc?: ArticoloNonConformitaDto;
  /** Salvataggio in corso, gestito da chi usa il form */
  loading?: boolean;
}>();

const emit = defineEmits<{
  submit: [values: NonConformitaFormValues];
  dismiss: [];
}>();

const isEdit = computed(() => !!props.nc);

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const TIPI = [
  { value: TipoNonConformita.ESTERNA, label: "Esterna" },
  { value: TipoNonConformita.INTERNA, label: "Interna" },
];

// ── Opzioni ─────────────────────────────────────────────────────────────
const { data: causali, isPending: isLoadingCausali } = useCausaliNc(true);
// In modifica la causale salvata resta selezionabile anche se nel frattempo è stata disattivata
const causaliOptions = computed(() => {
  const list = causali.value ?? [];
  const attuale = props.nc?.causale;
  return attuale?.id != null && !list.some((c) => c.id === attuale.id)
    ? [attuale, ...list]
    : list;
});

const { data: users, isPending: isLoadingUsers } = useMinimalUsers({
  enabled: true,
});
const userOptions = computed(() =>
  (users.value ?? [])
    .filter((u) => u.id != null && !u.cliente)
    .map((u) => ({ value: u.id!, label: u.fullName || u.username || "" }))
    .sort((a, b) => a.label.localeCompare(b.label)),
);

const { isAuthorized } = useAuthorization();
const canAllegare = computed(() =>
  isAuthorized(Permessi.DOCUMENTI.DOC_NC.CREATE),
);

// ── Campi ───────────────────────────────────────────────────────────────
const tipo = ref<TipoNonConformita>(props.nc?.tipo ?? TipoNonConformita.ESTERNA);
const causaleId = ref<number | undefined>(props.nc?.causale?.id);
const codiceClienteNC = ref(props.nc?.codiceClienteNC ?? "");
const notaCliente = ref(props.nc?.notaCliente ?? "");
const notaInterna = ref(props.nc?.notaInterna ?? "");
const operatori = ref<number[]>(
  (props.nc?.operatori ?? [])
    .map((o) => o.operatore?.id)
    .filter((id) => id != null),
);
const files = ref<File[]>([]);

// In creazione si propongono gli operatori che hanno lavorato sull'articolo (dai cartellini)
const { data: operatoriArticolo } = useCartelliniUsersByArticolo(() =>
  isEdit.value ? undefined : props.idArticolo,
);
watch(
  operatoriArticolo,
  (list) => {
    if (list && !operatori.value.length)
      operatori.value = list.map((u) => u.id).filter((id) => id != null);
  },
  { immediate: true },
);

const onSelect = (e: FileUploadSelectEvent) => (files.value = [...e.files]);
const onRemove = (e: FileUploadRemoveEvent) => (files.value = [...e.files]);

// ── Validazione e invio ─────────────────────────────────────────────────
// Gli errori compaiono dopo il primo tentativo di salvataggio
const submitted = ref(false);
const errors = computed(() => {
  if (!submitted.value) return {};
  return {
    causaleId:
      causaleId.value == null ? "La causale è obbligatoria" : undefined,
  };
});

const onSubmit = () => {
  submitted.value = true;
  if (Object.values(errors.value).some(Boolean)) return;

  emit("submit", {
    body: {
      id: props.nc?.id,
      articolo: props.idArticolo,
      tipo: tipo.value,
      causaleId: causaleId.value,
      // Il codice del cliente ha senso solo per le N.C. esterne
      codiceClienteNC:
        tipo.value === TipoNonConformita.ESTERNA
          ? codiceClienteNC.value.trim() || undefined
          : undefined,
      notaCliente: notaCliente.value.trim() || undefined,
      notaInterna: notaInterna.value.trim() || undefined,
      operatori: operatori.value,
    },
    files: files.value,
  });
};

// Per chi usa il form: avviso di uscita con modifiche non salvate
const isDirty = computed(
  () =>
    tipo.value !== (props.nc?.tipo ?? TipoNonConformita.ESTERNA) ||
    causaleId.value !== props.nc?.causale?.id ||
    codiceClienteNC.value !== (props.nc?.codiceClienteNC ?? "") ||
    notaCliente.value !== (props.nc?.notaCliente ?? "") ||
    notaInterna.value !== (props.nc?.notaInterna ?? "") ||
    files.value.length > 0,
);
defineExpose({ isDirty });
</script>
<template>
  <form class="flex flex-col" @submit.prevent="onSubmit">
    <div class="grid gap-x-4 md:grid-cols-2">
      <div class="c-field">
        <Label class="font-semibold">Tipo</Label>
        <SelectButton
          v-model="tipo"
          :options="TIPI"
          optionLabel="label"
          optionValue="value"
          :allowEmpty="false"
          :disabled="loading"
        />
      </div>

      <c-text-field
        v-if="tipo === TipoNonConformita.ESTERNA"
        id="codiceClienteNC"
        label="Codice N.C. cliente"
        v-model="codiceClienteNC"
        :disabled="loading"
      />
    </div>

    <c-select
      id="causale"
      label="Causale"
      required
      v-model="causaleId"
      :options="causaliOptions"
      optionLabel="descrizione"
      optionValue="id"
      placeholder="Seleziona la causale"
      :loading="isLoadingCausali"
      :disabled="loading"
      :error="errors.causaleId"
      filter
      autoFilterFocus
      checkmark
    />

    <div class="grid gap-x-4 md:grid-cols-2">
      <div class="c-field">
        <Label for="notaCliente" class="font-semibold">Nota cliente</Label>
        <Textarea
          id="notaCliente"
          v-model="notaCliente"
          rows="4"
          autoResize
          fluid
          class="max-h-[40vh] overflow-y-auto!"
          :disabled="loading"
        />
      </div>

      <div class="c-field">
        <Label for="notaInterna" class="font-semibold">Nota interna</Label>
        <Textarea
          id="notaInterna"
          v-model="notaInterna"
          rows="4"
          autoResize
          fluid
          class="max-h-[40vh] overflow-y-auto!"
          :disabled="loading"
        />
      </div>
    </div>

    <div class="c-field">
      <Label for="operatori" class="font-semibold">Operatori</Label>
      <MultiSelect
        inputId="operatori"
        v-model="operatori"
        :options="userOptions"
        optionLabel="label"
        optionValue="value"
        placeholder="Nessun operatore"
        display="chip"
        :loading="isLoadingUsers"
        :disabled="loading"
        filter
        showClear
        fluid
      />
      <small v-if="!isEdit" class="text-muted-color">
        Proposti quelli che hanno cartellini sull'articolo.
      </small>
    </div>

    <div v-if="canAllegare" class="c-field">
      <Label class="font-semibold">Allegati</Label>
      <FileUpload
        name="files"
        multiple
        accept="image/*,application/pdf"
        :maxFileSize="MAX_FILE_SIZE"
        invalidFileSizeMessage="{0}: il file supera la dimensione massima di {1}"
        invalidFileTypeMessage="{0}: sono ammessi solo immagini e PDF"
        :showUploadButton="false"
        :showCancelButton="false"
        :disabled="loading"
        chooseLabel="Scegli file"
        @select="onSelect"
        @remove="onRemove"
        @clear="files = []"
      >
        <template
          #content="{ files: selezionati, removeFileCallback, messages }"
        >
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
            class="flex max-h-60 flex-col overflow-auto"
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
                :disabled="loading"
                @click="removeFileCallback(i)"
              >
                <Times />
              </Button>
            </div>
          </div>
        </template>
        <template #empty>
          <div class="text-muted-color flex flex-col items-center gap-2 py-4">
            <CloudUpload class="h-8! w-8!" />
            <span>Trascina qui immagini o PDF (max 10 MB ciascuno)</span>
          </div>
        </template>
      </FileUpload>
    </div>

    <div class="flex justify-end gap-2">
      <Button
        type="button"
        severity="secondary"
        :disabled="loading"
        @click="emit('dismiss')"
        >Annulla</Button
      >
      <Button
        type="submit"
        :label="isEdit ? 'Salva modifiche' : 'Crea N.C.'"
        :loading="loading"
      />
    </div>
  </form>
</template>

<style scoped>
.c-field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1rem;
}
</style>
