<script setup lang="ts">
import { ArrowLeft, Save } from "@primeicons/vue";
import ChecklistDomandeEditor from "@/components/checklists/ChecklistDomandeEditor.vue";
import {
  newChecklistDomandaDraft,
  toChecklistDomandaDraft,
  toChecklistDomandeDto,
  type ChecklistDomandaDraft,
} from "@/components/checklists/checklists";

// Con `?idTemplate=<id>` la nuova checklist parte dalle domande di quel template (clonazione)
const route = useRoute("/settings/checklists.crea");
const router = useRouter();

const sourceId = computed(() => {
  const id = Number(route.query.idTemplate);
  return Number.isInteger(id) && id > 0 ? id : undefined;
});
const isClone = computed(() => sourceId.value !== undefined);

const {
  data: sourceDomande,
  isPending: isLoadingSource,
  isError: isSourceError,
} = useChecklistDomandeByTemplate(sourceId);

const { data: templates } = useChecklistTemplates();
const sourceTemplate = computed(() =>
  templates.value?.find((t) => t.id === sourceId.value),
);

// ── Cliente ─────────────────────────────────────────────────────────────
// Il backend accetta un solo template per cliente: quelli che lo hanno già non sono selezionabili
const { data: clienti, isPending: isLoadingClienti } = useClienti();
const clientiConChecklist = computed(
  () =>
    new Set(
      (templates.value ?? []).map((t) => t.cliente?.id).filter((id) => id != null),
    ),
);
const clienteOptions = computed(() =>
  (clienti.value ?? []).map((c) => ({
    ...c,
    hasChecklist: clientiConChecklist.value.has(c.id),
  })),
);

const clienteId = ref<number>();

// ── Bozza ───────────────────────────────────────────────────────────────
const drafts = ref<ChecklistDomandaDraft[]>(
  isClone.value ? [] : [newChecklistDomandaDraft()],
);
const initial = ref(JSON.stringify(toChecklistDomandeDto(drafts.value)));

// Le domande del template sorgente si copiano una volta sola: un refetch non sovrascrive la bozza
let loaded = false;
watch(
  sourceDomande,
  (list) => {
    if (!list || loaded) return;
    loaded = true;
    drafts.value = list.map(toChecklistDomandaDraft);
    initial.value = JSON.stringify(toChecklistDomandeDto(drafts.value));
  },
  { immediate: true },
);

const isDirty = computed(
  () =>
    clienteId.value != null ||
    JSON.stringify(toChecklistDomandeDto(drafts.value)) !== initial.value,
);

// ── Validazione ─────────────────────────────────────────────────────────
const submitted = ref(false);

const errori = computed(() => ({
  cliente:
    clienteId.value == null
      ? "Il cliente è obbligatorio"
      : clientiConChecklist.value.has(clienteId.value)
        ? "Questo cliente ha già una checklist"
        : undefined,
  domande: !drafts.value.length
    ? "Aggiungi almeno una domanda"
    : drafts.value.some((d) => !d.domanda.trim())
      ? "Compila il testo di tutte le domande"
      : undefined,
}));

const isValid = computed(() => Object.values(errori.value).every((e) => !e));

// ── Creazione ───────────────────────────────────────────────────────────
const { mutate: createChecklist, isPending: isSaving } =
  useCreateChecklistDomande();
let created = false;

const save = () => {
  submitted.value = true;
  if (isSaving.value) return;
  if (!isValid.value) {
    if (errori.value.domande) sendMessageWarning(errori.value.domande);
    return;
  }
  createChecklist(
    { idCliente: clienteId.value, domande: toChecklistDomandeDto(drafts.value) },
    {
      onSuccess: (domande) => {
        created = true;
        sendMessageSuccess(isClone.value ? "Checklist duplicata" : "Checklist creata");
        // La risposta contiene le domande salvate, con l'id del nuovo template
        const idTemplate = domande?.[0]?.idTemplate;
        if (idTemplate)
          router.replace({
            name: "/settings/checklists.[id].modifica",
            params: { id: idTemplate },
          });
        else router.replace("/settings/checklists");
      },
    },
  );
};

// ── Modifiche non salvate ───────────────────────────────────────────────
onBeforeRouteLeave(
  () =>
    created ||
    !isDirty.value ||
    window.confirm("La checklist non è stata salvata. Uscire comunque?"),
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
              {{ isClone ? "Duplica checklist" : "Nuova checklist" }}
              <span v-if="isClone && sourceTemplate" class="text-muted-color">
                da
                {{
                  sourceTemplate.cliente
                    ? `${sourceTemplate.cliente.codice} · ${sourceTemplate.cliente.denominazione}`
                    : "Predefinita"
                }}
              </span>
            </div>
          </div>
          <Button
            :loading="isSaving"
            :disabled="(submitted && !isValid) || (isClone && isLoadingSource)"
            v-tooltip.bottom="'Ctrl+S'"
            @click="save"
          >
            <Save />
            Salva
          </Button>
        </div>
      </template>
      <template #content>
        <Message v-if="isClone && isSourceError" severity="error">
          Impossibile caricare la checklist da duplicare.
        </Message>
        <div v-else class="flex flex-col gap-6">
          <div class="max-w-xl">
            <CSelect
              id="cliente"
              label="Cliente"
              required
              dense
              v-model="clienteId"
              :options="clienteOptions"
              optionLabel="denominazione"
              optionValue="id"
              optionDisabled="hasChecklist"
              :filterFields="['denominazione', 'codice']"
              placeholder="Seleziona il cliente"
              :loading="isLoadingClienti"
              :disabled="isSaving"
              :error="submitted ? errori.cliente : undefined"
              hint="Ogni cliente può avere una sola checklist: quelli che ne hanno già una non sono selezionabili."
              filter
              autoFilterFocus
              checkmark
            >
              <template #option="{ option }">
                <span class="truncate">{{ option.denominazione }}</span>
                <span class="ml-auto flex items-center gap-2 pl-2">
                  <Tag
                    v-if="option.hasChecklist"
                    value="Ha già una checklist"
                    severity="secondary"
                  />
                  <span class="text-sm opacity-70">{{ option.codice }}</span>
                </span>
              </template>
            </CSelect>
          </div>

          <div class="flex flex-col gap-3">
            <div class="flex items-center gap-2">
              <span class="font-semibold">Domande</span>
              <Tag :value="String(drafts.length)" severity="secondary" rounded />
            </div>
            <div v-if="isClone && isLoadingSource" class="flex flex-col gap-2">
              <Skeleton v-for="n in 6" :key="n" height="3.25rem" />
            </div>
            <ChecklistDomandeEditor
              v-else
              v-model="drafts"
              :showErrors="submitted"
              :disabled="isSaving"
            />
          </div>
        </div>
      </template>
    </Card>
  </div>
</template>
