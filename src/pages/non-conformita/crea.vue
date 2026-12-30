<script setup lang="ts">
import NonConformitaForm, {
  type NonConformitaFormValues,
} from "@/components/non-conformita/NonConformitaForm.vue";
import { useUploadAllegatiNc } from "@/components/non-conformita/non-conformita";
import { useGoBack } from "@/composable/useGoBack";

// L'articolo arriva in query: /non-conformita/crea?articolo=123
const route = useRoute("/non-conformita/crea");

const idArticolo = computed(() => {
  const id = Number(route.query.articolo);
  return Number.isInteger(id) && id > 0 ? id : undefined;
});

const { data: articolo, isError } = useArticolo(idArticolo);

const { mutateAsync: createNc, isPending: isCreating } = useCreateNc();
const { upload, isPending: isUploading } = useUploadAllegatiNc();
const isSaving = computed(() => isCreating.value || isUploading.value);

// Torna da dove si è arrivati (di solito la tabella articoli)
const goBack = useGoBack("/articoli");

const form = useTemplateRef<{ isDirty: boolean }>("form");
let created = false;

const onSubmit = async ({ body, files }: NonConformitaFormValues) => {
  try {
    await createNc(body);
  } catch {
    return; // errore già notificato dalla mutation
  }
  created = true;

  // La N.C. esiste già: se gli allegati non vanno lo si dice, ma si esce comunque
  if (files.length && idArticolo.value != null) {
    try {
      await upload(idArticolo.value, files);
    } catch {
      sendMessageWarning(
        "N.C. creata, ma gli allegati non sono stati caricati: caricali dai documenti dell'articolo",
      );
      goBack();
      return;
    }
  }

  sendMessageSuccess("Non conformità creata");
  goBack();
};

// ── Modifiche non salvate ───────────────────────────────────────────────
onBeforeRouteLeave(
  () =>
    created ||
    !form.value?.isDirty ||
    window.confirm("Ci sono modifiche non salvate. Uscire comunque?"),
);

useEventListener(window, "beforeunload", (event) => {
  if (!created && form.value?.isDirty) event.preventDefault();
});
</script>

<template>
  <div class="p-4">
    <Card class="mx-auto max-w-4xl">
      <template #title>
        <div class="flex flex-wrap items-center gap-2">
          <BackButton fallback="/articoli" label="Indietro" />
          <div>
            Nuova non conformità
            <span v-if="articolo" class="text-muted-color">
              {{ articolo.matricola }}
              <template v-if="articolo.codiceArticolo?.descrizione">
                · {{ articolo.codiceArticolo.descrizione }}
              </template>
              <template v-if="articolo.cliente?.denominazione">
                · {{ articolo.cliente.denominazione }}
              </template>
            </span>
          </div>
        </div>
      </template>
      <template #content>
        <Message v-if="idArticolo === undefined || isError" severity="error">
          Articolo non trovato: apri la creazione della N.C. dalla tabella
          articoli.
        </Message>
        <NonConformitaForm
          v-else
          ref="form"
          :idArticolo="idArticolo"
          :loading="isSaving"
          @submit="onSubmit"
          @dismiss="goBack"
        />
      </template>
    </Card>
  </div>
</template>

<route lang="yaml">
meta:
  permission: FN_NC_CREATE
</route>
