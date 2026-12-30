<script setup lang="ts">
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import type { Ref } from "vue";
import type { ArticoloNonConformitaDto } from "@/services/api-schema";
import NonConformitaForm, {
  type NonConformitaFormValues,
} from "./NonConformitaForm.vue";
import { useUploadAllegatiNc } from "./non-conformita";

// Fornito da <DynamicDialog />; l'id arriva da dialog.open(..., { data: { ncId } }).
// La tabella ha solo il MinimalDto, senza operatori: la N.C. completa si carica qui.
const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");
const ncId: number | undefined = dialogRef?.value.data?.ncId;

const { data, isFetching } = useNc(() => ncId);

// Il form legge la N.C. solo all'apertura: si aspetta il dato aggiornato (non quello
// in cache) e poi non lo si cambia più, per non perdere le modifiche in corso.
const nc = ref<ArticoloNonConformitaDto>();
watchEffect(() => {
  if (!nc.value && !isFetching.value && data.value) nc.value = data.value;
});
const idArticolo = computed(() => nc.value?.articolo?.id);

const { mutateAsync: updateNc, isPending: isUpdating } = useUpdateNc();
const { upload, isPending: isUploading } = useUploadAllegatiNc();
const isSaving = computed(() => isUpdating.value || isUploading.value);

const chiudi = (saved = false) => dialogRef?.value.close({ saved });

const onSubmit = async ({ body, files }: NonConformitaFormValues) => {
  if (ncId == null || idArticolo.value == null) return;
  try {
    await updateNc({ id: ncId, body });
  } catch {
    return; // errore già notificato dalla mutation
  }

  // La N.C. è già salvata: se gli allegati non vanno lo si dice, ma si chiude comunque
  if (files.length) {
    try {
      await upload(idArticolo.value, files);
    } catch {
      sendMessageWarning(
        "N.C. aggiornata, ma gli allegati non sono stati caricati: caricali dai documenti della N.C.",
      );
      chiudi(true);
      return;
    }
  }

  sendMessageSuccess("Non conformità aggiornata");
  chiudi(true);
};
</script>
<template>
  <template v-if="nc && idArticolo != null">
    <div class="text-muted-color mb-4 text-sm">
      Matricola: {{ nc.articolo?.matricola }}
      <template v-if="nc.articolo?.codiceArticolo">
        · Articolo: {{ nc.articolo.codiceArticolo }}
      </template>
      <template v-if="nc.articolo?.cliente">
        · Cliente: {{ nc.articolo.cliente }}
      </template>
    </div>
    <NonConformitaForm
      :idArticolo="idArticolo"
      :nc="nc"
      :loading="isSaving"
      @submit="onSubmit"
      @dismiss="chiudi()"
    />
  </template>

  <div v-else-if="isFetching" class="flex flex-col gap-4">
    <Skeleton height="1rem" width="40%" />
    <Skeleton v-for="i in 4" :key="i" height="3rem" />
  </div>

  <Message v-else severity="error">Non conformità non trovata</Message>
</template>
