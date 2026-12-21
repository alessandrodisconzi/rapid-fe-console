<script setup lang="ts">
import { ArrowLeft, Eye, Save } from "@primeicons/vue";
import TemplateEditor from "@/components/editor/TemplateEditor.vue";
import { useTemplatePreview } from "@/composable/useTemplatePreview";
import type { TemplateDto } from "@/services/api-schema";

// Il punto nel nome del file evita che la pagina venga annidata in certificati.vue
const route = useRoute("/settings/certificati.[id].modifica");
const router = useRouter();

const templateId = computed(() => {
  const id = Number(route.params.id);
  return Number.isInteger(id) ? id : undefined;
});

const { data: template, isPending, isError } = useTemplate(templateId);
// ── Modulo ──────────────────────────────────────────────────────────────
type Form = Pick<TemplateDto, "titolo" | "template">;

const form = ref<Form>({ titolo: "", template: "" });
const { fields, preview, isGenerating } = useTemplatePreview(
  () => form.value.template,
);
const saved = ref<Form>({ titolo: "", template: "" });

const isDirty = computed(
  () =>
    form.value.titolo !== saved.value.titolo ||
    form.value.template !== saved.value.template,
);

const fromTemplate = (t: TemplateDto): Form => ({
  titolo: t.titolo ?? "",
  template: t.template ?? "",
});

// Un refetch in background (es. focus della finestra) non deve cancellare le modifiche in corso
let loadedId: number | undefined;
watch(
  template,
  (t) => {
    if (!t || (t.id === loadedId && isDirty.value)) return;
    loadedId = t.id;
    form.value = fromTemplate(t);
    saved.value = fromTemplate(t);
  },
  { immediate: true },
);

// ── Salvataggio ─────────────────────────────────────────────────────────
const { mutate: updateTemplate, isPending: isSaving } = useUpdateTemplate();

const save = () => {
  const t = template.value;
  if (!t?.id || !isDirty.value) return;
  const snapshot = { ...form.value };
  updateTemplate(
    { id: t.id, body: { ...t, ...snapshot } },
    {
      onSuccess: () => {
        saved.value = snapshot;
        sendMessageSuccess("Certificato salvato");
      },
    },
  );
};

// ── Modifiche non salvate ───────────────────────────────────────────────
onBeforeRouteLeave(
  () =>
    !isDirty.value ||
    window.confirm("Ci sono modifiche non salvate. Uscire comunque?"),
);

useEventListener(window, "beforeunload", (event) => {
  if (isDirty.value) event.preventDefault();
});

// Ctrl+S salva senza aprire la finestra del browser
useEventListener(window, "keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
    event.preventDefault();
    save();
  }
});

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
            <div>
              Modifica certificato
              <span v-if="template?.codice" class="text-muted-color">
                {{ template.codice }}
              </span>
            </div>
            <Tag v-if="template?.locale" :value="template.locale" severity="secondary" />
            <Tag v-if="isDirty" value="Non salvato" severity="warn" />
          </div>
          <div class="flex gap-2">
            <Button
              severity="secondary"
              variant="outlined"
              :loading="isGenerating"
              :disabled="!template || !form.template"
              @click="preview"
            >
              <Eye />
              Anteprima
            </Button>
            <Button
              :loading="isSaving"
              :disabled="!isDirty"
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
        <Message v-if="isError" severity="error">
          Impossibile caricare il certificato.
        </Message>
        <div v-else-if="isPending" class="flex flex-col gap-4">
          <Skeleton height="2.5rem" width="24rem" />
          <Skeleton height="calc(100vh - 20rem)" />
        </div>
        <div v-else class="flex flex-col gap-4">
          <div class="max-w-xl">
            <CTextField id="titolo" label="Titolo" v-model="form.titolo" dense />
          </div>
          <TemplateEditor
            v-model="form.template"
            :fields="fields"
            class="h-[calc(100vh-22rem)] min-h-96"
          />
        </div>
      </template>
    </Card>
  </div>
</template>
