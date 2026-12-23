<script setup lang="ts">
import { ArrowLeft } from "@primeicons/vue";
import NonConformitaForm, {
  type NonConformitaFormValues,
} from "@/components/non-conformita/NonConformitaForm.vue";
import { DocumentEntity } from "@/services/api-schema";

// L'articolo arriva in query: /non-conformita/crea?articolo=123
const route = useRoute("/non-conformita/crea");
const router = useRouter();

const idArticolo = computed(() => {
  const id = Number(route.query.articolo);
  return Number.isInteger(id) && id > 0 ? id : undefined;
});

const { data: articolo, isError } = useArticolo(idArticolo);

// Gli allegati della NC sono documenti dell'articolo di tipo DOC_NC
const { data: tipiDocumento } = useTipiDocumento();
const idTipoDocumentoNc = computed(
  () => tipiDocumento.value?.find((t) => t.tipo === "DOC_NC")?.id,
);

const { mutateAsync: createNc, isPending: isCreating } = useCreateNc();
const { mutateAsync: uploadDocumenti, isPending: isUploading } =
  useUploadDocumenti();
const isSaving = computed(() => isCreating.value || isUploading.value);

// Torna da dove si è arrivati (di solito la tabella articoli)
const goBack = () =>
  window.history.state?.back ? router.back() : router.push("/articoli");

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
      if (idTipoDocumentoNc.value == null) throw new Error("Tipo DOC_NC assente");
      await uploadDocumenti({
        entity: DocumentEntity.ARTICOLO,
        entityId: idArticolo.value,
        idTipoDocumento: idTipoDocumentoNc.value,
        files,
      });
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
          <Button
            iconOnly
            severity="secondary"
            rounded
            size="small"
            variant="text"
            aria-label="Indietro"
            @click="goBack"
          >
            <ArrowLeft />
          </Button>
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
