<script setup lang="ts">
import { ArrowLeft, Save, Undo } from "@primeicons/vue";
import ChecklistDomandeEditor from "@/components/checklists/ChecklistDomandeEditor.vue";
import {
  toChecklistDomandaDraft,
  toChecklistDomandeDto,
  type ChecklistDomandaDraft,
} from "@/components/checklists/checklists";
import type { ChecklistDomandaDto } from "@/services/api-schema";

// Il punto nel nome del file evita che la pagina venga annidata in checklists.vue
const route = useRoute("/settings/checklists.[id].modifica");
const router = useRouter();

const checklistId = computed(() => {
  const id = Number(route.params.id);
  return Number.isInteger(id) ? id : undefined;
});

const { data: domande, isPending, isError } =
  useChecklistDomandeByTemplate(checklistId);

// Il template (con il cliente) arriva dall'elenco, già in cache se si proviene da lì
const { data: templates } = useChecklistTemplates();
const template = computed(() =>
  templates.value?.find((t) => t.id === checklistId.value),
);

// ── Bozza ───────────────────────────────────────────────────────────────
const drafts = ref<ChecklistDomandaDraft[]>([]);
const saved = ref<string>("[]");

const serialize = (list: ChecklistDomandaDraft[]) =>
  JSON.stringify(toChecklistDomandeDto(list));

const isDirty = computed(() => serialize(drafts.value) !== saved.value);

const load = (list: ChecklistDomandaDto[]) => {
  drafts.value = list.map(toChecklistDomandaDraft);
  saved.value = serialize(drafts.value);
  showErrors.value = false;
};

// Un refetch in background (es. focus della finestra) non deve cancellare le modifiche in corso
watch(
  domande,
  (list) => {
    if (list && !isDirty.value) load(list);
  },
  { immediate: true },
);

const reset = () => domande.value && load(domande.value);

const stats = computed(() => ({
  totale: drafts.value.length,
  obbligatorie: drafts.value.filter((d) => d.obbligatorio).length,
}));

// ── Salvataggio ─────────────────────────────────────────────────────────
const showErrors = ref(false);
const { mutate: updateDomande, isPending: isSaving } =
  useUpdateChecklistDomande();

const save = () => {
  const idTemplate = checklistId.value;
  if (idTemplate === undefined || !isDirty.value || isSaving.value) return;

  if (drafts.value.some((d) => !d.domanda.trim())) {
    showErrors.value = true;
    sendMessageWarning("Compila il testo di tutte le domande");
    return;
  }

  const snapshot = serialize(drafts.value);
  updateDomande(
    { idTemplate, body: { domande: toChecklistDomandeDto(drafts.value) } },
    {
      onSuccess: () => {
        saved.value = snapshot;
        showErrors.value = false;
        sendMessageSuccess("Checklist salvata");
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

const goBack = () => router.push("/settings/checklists");
</script>

<template>
  <div class="p-4">
    <Card>
      <template #title>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-2">
            <Button
              iconOnly
              severity="secondary"
              rounded
              size="small"
              variant="text"
              aria-label="Torna alle checklist"
              @click="goBack"
            >
              <ArrowLeft />
            </Button>
            <div>
              Modifica checklist
              <span v-if="template" class="text-muted-color">
                {{
                  template.cliente
                    ? `${template.cliente.codice} · ${template.cliente.denominazione}`
                    : "Predefinita"
                }}
              </span>
            </div>
            <Tag v-if="isDirty" value="Non salvato" severity="warn" />
          </div>
          <div class="flex gap-2">
            <Button
              severity="secondary"
              variant="outlined"
              :disabled="!isDirty || isSaving"
              @click="reset"
            >
              <Undo />
              Annulla modifiche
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
      <template #subtitle>
        <div v-if="!isPending && !isError" class="flex gap-2 pt-1">
          <Tag :value="`${stats.totale} domande`" severity="secondary" />
          <Tag
            :value="`${stats.obbligatorie} obbligatorie`"
            severity="secondary"
          />
        </div>
      </template>
      <template #content>
        <Message v-if="isError || checklistId === undefined" severity="error">
          Impossibile caricare la checklist.
        </Message>
        <div v-else-if="isPending" class="flex flex-col gap-2">
          <Skeleton v-for="n in 6" :key="n" height="3.25rem" />
        </div>
        <ChecklistDomandeEditor
          v-else
          v-model="drafts"
          :showErrors="showErrors"
          :disabled="isSaving"
        />
      </template>
    </Card>
  </div>
</template>
