<script setup lang="ts">
import { ArrowLeft, Eye, Save } from "@primeicons/vue";
import TemplateEditor from "@/components/editor/TemplateEditor.vue";
import { useTemplatePreview } from "@/composable/useTemplatePreview";
import { TemplateCategoria, type TemplateDto } from "@/services/api-schema";

const CATEGORIA = TemplateCategoria.DOC_CONFORMITA;

/** Lingue proposte: il backend accetta qualsiasi locale Java (`it_IT`, `en_GB`, ...) */
const LOCALI = ["it_IT", "en_GB", "de_DE", "fr_FR", "es_ES"];

const router = useRouter();

const form = ref({ codice: "", titolo: "", locale: "it_IT", template: "" });
const { fields, preview, isGenerating } = useTemplatePreview(
  () => form.value.template,
);

const isDirty = computed(
  () =>
    !!(form.value.codice || form.value.titolo || form.value.template) ||
    form.value.locale !== "it_IT",
);

// ── Validazione ─────────────────────────────────────────────────────────
const submitted = ref(false);

// Il backend rifiuta un secondo template con lo stesso codice e la stessa lingua
const { data: templates } = useTemplates(CATEGORIA);
const isDuplicato = computed(() => {
  const codice = form.value.codice.trim().toLowerCase();
  const locale = form.value.locale.trim();
  return (
    !!codice &&
    (templates.value ?? []).some(
      (t) => t.codice?.toLowerCase() === codice && t.locale === locale,
    )
  );
});

const errori = computed(() => ({
  codice: !form.value.codice.trim()
    ? "Il codice è obbligatorio"
    : isDuplicato.value
      ? "Esiste già un certificato con questo codice e questa lingua"
      : undefined,
  titolo: !form.value.titolo.trim() ? "Il titolo è obbligatorio" : undefined,
  locale: !form.value.locale.trim() ? "La lingua è obbligatoria" : undefined,
}));

const isValid = computed(() => Object.values(errori.value).every((e) => !e));

// ── Creazione ───────────────────────────────────────────────────────────
const { mutate: createTemplate, isPending: isSaving } = useCreateTemplate();
let created = false;

const save = () => {
  submitted.value = true;
  if (!isValid.value || isSaving.value) return;
  const body: TemplateDto = {
    categoria: CATEGORIA,
    codice: form.value.codice.trim(),
    titolo: form.value.titolo.trim(),
    locale: form.value.locale.trim(),
    template: form.value.template,
  };
  createTemplate(body, {
    onSuccess: (template) => {
      created = true;
      sendMessageSuccess("Certificato creato");
      // Dopo la creazione si continua nella pagina di modifica
      if (template?.id)
        router.replace({
          name: "/settings/certificati.[id].modifica",
          params: { id: template.id },
        });
      else router.replace("/settings/certificati");
    },
  });
};

// ── Modifiche non salvate ───────────────────────────────────────────────
onBeforeRouteLeave(
  () =>
    created ||
    !isDirty.value ||
    window.confirm("Il certificato non è stato salvato. Uscire comunque?"),
);

useEventListener(window, "beforeunload", (event) => {
  if (!created && isDirty.value) event.preventDefault();
});

useEventListener(window, "keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
    event.preventDefault();
    save();
  }
});

// Enter nei campi di testo salva; nell'editor va a capo
const onEnter = (event: KeyboardEvent) => {
  if ((event.target as HTMLElement).tagName === "INPUT") save();
};

const goBack = () => router.push("/settings/certificati");
</script>

<template>
  <div class="p-4">
    <Card>
      <template #title>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <Button
              iconOnly
              severity="secondary"
              rounded
              size="small"
              variant="text"
              aria-label="Torna ai certificati"
              @click="goBack"
            >
              <ArrowLeft />
            </Button>
            <div>Nuovo certificato</div>
          </div>
          <div class="flex gap-2">
            <Button
              severity="secondary"
              variant="outlined"
              :loading="isGenerating"
              :disabled="!form.template"
              @click="preview"
            >
              <Eye />
              Anteprima
            </Button>
            <Button
              :loading="isSaving"
              :disabled="submitted && !isValid"
              v-tooltip.bottom="'Ctrl+S'"
              @click="save"
            >
              <Save />
              Salva
            </Button>
          </div>
        </div>
      </template>
      <template #content>
        <div class="flex flex-col gap-4" @keydown.enter="onEnter">
          <div class="grid gap-4 md:grid-cols-[12rem_1fr_10rem]">
            <CTextField
              id="codice"
              label="Codice"
              v-model="form.codice"
              required
              autofocus
              dense
              :error="submitted ? errori.codice : undefined"
            />
            <CTextField
              id="titolo"
              label="Titolo"
              v-model="form.titolo"
              required
              dense
              :error="submitted ? errori.titolo : undefined"
            />
            <CSelect
              id="locale"
              label="Lingua"
              v-model="form.locale"
              :options="LOCALI"
              editable
              required
              dense
              :error="submitted ? errori.locale : undefined"
            />
          </div>
          <TemplateEditor
            v-model="form.template"
            :fields="fields"
            class="h-[calc(100vh-24rem)] min-h-96"
          />
        </div>
      </template>
    </Card>
  </div>
</template>
