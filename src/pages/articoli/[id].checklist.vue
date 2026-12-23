<script setup lang="ts">
import {
  ArrowLeft,
  ExclamationTriangle,
  Print,
  Save,
  Undo,
} from "@primeicons/vue";
import type {
  ChecklistArticoloDto,
  ChecklistArticoloRisposta,
} from "@/services/api-schema";
import { checklistTipo } from "@/components/checklists/checklists";
import { saveBlob } from "@/services/_shared/download";

const route = useRoute("/articoli/[id].checklist");
const router = useRouter();

const idArticolo = computed(() => {
  const id = Number(route.params.id);
  return Number.isInteger(id) ? id : undefined;
});

const { data: articolo } = useArticolo(idArticolo);
const {
  data: checklist,
  isSuccess: isChecklistCaricata,
  isError,
} = useChecklistArticolo(idArticolo);

// Senza checklist salvata si parte dalle domande previste per il cliente dell'articolo
const idClienteSeNuova = computed(() =>
  isChecklistCaricata.value && !checklist.value
    ? articolo.value?.cliente?.id
    : undefined,
);
const { data: domande } = useChecklistDomandeByCliente(idClienteSeNuova);

const iniziale = computed<ChecklistArticoloDto | undefined>(() => {
  if (checklist.value) return checklist.value;
  if (idArticolo.value == null || !domande.value) return undefined;
  return {
    idArticolo: idArticolo.value,
    checklist: {
      risposte: domande.value.map((d, i) => ({
        ordine: i + 1,
        tipo: d.tipo,
        obbligatorio: d.obbligatorio,
        domanda: d.domanda,
      })),
    },
  };
});

// ── Bozza ───────────────────────────────────────────────────────────────
// Il form lavora su una copia: i dati della query restano quelli salvati
const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
const draft = ref<ChecklistArticoloDto>();
const saved = ref("");

const isDirty = computed(
  () => !!draft.value && JSON.stringify(draft.value) !== saved.value,
);

const load = (dto: ChecklistArticoloDto) => {
  draft.value = clone(dto);
  saved.value = JSON.stringify(draft.value);
};

// Un refetch in background non deve cancellare le modifiche in corso
watch(
  iniziale,
  (dto) => {
    if (dto && !isDirty.value) load(dto);
  },
  { immediate: true },
);
watch(idArticolo, () => (draft.value = undefined));

const reset = () => iniziale.value && load(iniziale.value);

const risposte = computed(() => draft.value?.checklist?.risposte ?? []);
const stats = computed(() => {
  const obbligatorie = risposte.value.filter((r) => r.obbligatorio);
  return {
    totale: risposte.value.length,
    obbligatorie: obbligatorie.length,
    completate: obbligatorie.filter((r) => r.eseguito && r.verificato).length,
  };
});

// ── Permessi su esecuzione e verifica ───────────────────────────────────
// Regole di rapid-fe: chi ha eseguito (o verificato) una domanda è l'unico che può
// modificarla, salvo l'amministratore. La verifica è possibile solo dopo l'esecuzione.
const { isAuthorized } = useAuthorization();
const { data: me, isAdmin } = useCurrentUser();

const canEseguire = (r: ChecklistArticoloRisposta) => {
  if (isAdmin.value) return true;
  if (!r.userEsecuzione) return isAuthorized(Permessi.CHECKLIST.ESECUZIONE);
  return r.userEsecuzione === me.value?.id;
};

const canVerificare = (r: ChecklistArticoloRisposta) => {
  if (!r.eseguito) return false;
  if (isAdmin.value) return true;
  if (!r.userVerifica) return isAuthorized(Permessi.CHECKLIST.VERIFICA);
  return r.userVerifica === me.value?.id;
};

const setEseguito = (r: ChecklistArticoloRisposta, value: boolean) => {
  r.eseguito = value;
  if (value && !r.userEsecuzione) r.userEsecuzione = me.value?.id;
  else if (!value && r.userEsecuzione === me.value?.id)
    r.userEsecuzione = undefined;
};

const setVerificato = (r: ChecklistArticoloRisposta, value: boolean) => {
  r.verificato = value;
  if (value && !r.userVerifica) r.userVerifica = me.value?.id;
  else if (!value && r.userVerifica === me.value?.id)
    r.userVerifica = undefined;
};

// Esito della verifica: OK e "In verifica" si escludono a vicenda
type Esito = "ok" | "ko";
const ESITI = [
  { value: "ok", label: "OK" },
  { value: "ko", label: "In verifica" },
];
const getEsito = (r: ChecklistArticoloRisposta): Esito | undefined =>
  r.verificaOk ? "ok" : r.verificaKo ? "ko" : undefined;
const setEsito = (r: ChecklistArticoloRisposta, esito?: Esito) => {
  r.verificaOk = esito === "ok";
  r.verificaKo = esito === "ko";
};

// ── Salvataggio e stampa ────────────────────────────────────────────────
const { mutate: create, isPending: isCreating } = useCreateChecklistArticolo();
const { mutate: update, isPending: isUpdating } = useUpdateChecklistArticolo();
const isSaving = computed(() => isCreating.value || isUpdating.value);

const save = () => {
  const body = draft.value;
  if (!body || !isDirty.value || isSaving.value) return;

  const onSuccess = (salvata: ChecklistArticoloDto) => {
    load(salvata);
    sendMessageSuccess("Checklist salvata");
  };
  if (body.id) update({ id: body.id, body }, { onSuccess });
  else create(body, { onSuccess });
};

const { mutate: printPdf, isPending: isPrinting } = useChecklistPdf();
const stampa = () =>
  idArticolo.value != null &&
  printPdf(idArticolo.value, {
    onSuccess: (blob) =>
      saveBlob(blob, `checklist-${articolo.value?.matricola ?? "articolo"}.pdf`),
  });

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

const goBack = () => router.push("/articoli");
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
              aria-label="Torna agli articoli"
              @click="goBack"
            >
              <ArrowLeft />
            </Button>
            <div>
              Checklist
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
            <Tag v-if="isDirty" value="Non salvato" severity="warn" />
          </div>
          <div class="flex gap-2">
            <Button
              v-if="checklist?.id"
              severity="secondary"
              variant="outlined"
              :loading="isPrinting"
              :disabled="isDirty"
              v-tooltip.bottom="isDirty ? 'Salva prima di stampare' : undefined"
              @click="stampa"
            >
              <Print />
              Stampa
            </Button>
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
        <div v-if="draft" class="flex gap-2 pt-1">
          <Tag :value="`${stats.totale} domande`" severity="secondary" />
          <Tag
            :value="`${stats.completate} / ${stats.obbligatorie} obbligatorie completate`"
            :severity="
              stats.completate === stats.obbligatorie ? 'success' : 'secondary'
            "
          />
        </div>
      </template>
      <template #content>
        <Message v-if="isError || idArticolo === undefined" severity="error">
          Impossibile caricare la checklist.
        </Message>
        <div v-else-if="!draft" class="flex flex-col gap-2">
          <Skeleton v-for="n in 4" :key="n" height="8rem" />
        </div>
        <Message v-else-if="!risposte.length" severity="info">
          Nessuna domanda prevista per il cliente di questo articolo.
        </Message>
        <div v-else class="flex flex-col gap-3">
          <div
            v-for="r in risposte"
            :key="r.ordine"
            class="border-surface rounded-border border p-4"
          >
            <div class="mb-3 flex items-start gap-3">
              <Tag
                :value="checklistTipo(r.tipo).label"
                :severity="checklistTipo(r.tipo).severity"
                class="shrink-0"
              />
              <span :class="{ 'font-semibold': r.obbligatorio }">
                {{ r.domanda
                }}<span v-if="r.obbligatorio" class="text-red-500">*</span>
              </span>
            </div>

            <div class="grid gap-4 md:grid-cols-2">
              <!-- Esecuzione -->
              <div class="flex flex-col gap-2">
                <div class="flex items-center gap-2">
                  <Checkbox
                    :modelValue="!!r.eseguito"
                    :inputId="`eseguito-${r.ordine}`"
                    binary
                    :disabled="!canEseguire(r) || isSaving"
                    @update:modelValue="setEseguito(r, $event)"
                  />
                  <label :for="`eseguito-${r.ordine}`">Eseguito</label>
                  <Tag
                    v-if="r.idNotaEsecuzioneNC"
                    severity="warn"
                    class="ml-auto"
                    v-tooltip="'Dalla nota di esecuzione è stata aperta una N.C.'"
                  >
                    <ExclamationTriangle />
                    N.C.
                  </Tag>
                </div>
                <Textarea
                  v-model="r.notaEsecuzione"
                  rows="2"
                  autoResize
                  fluid
                  placeholder="Nota esecuzione"
                  :disabled="!canEseguire(r) || isSaving"
                />
              </div>

              <!-- Verifica -->
              <div class="flex flex-col gap-2">
                <div class="flex flex-wrap items-center gap-3">
                  <SelectButton
                    :modelValue="getEsito(r)"
                    :options="ESITI"
                    optionLabel="label"
                    optionValue="value"
                    size="small"
                    :disabled="!canVerificare(r) || isSaving"
                    @update:modelValue="setEsito(r, $event)"
                  />
                  <div class="flex items-center gap-2">
                    <Checkbox
                      :modelValue="!!r.verificato"
                      :inputId="`verificato-${r.ordine}`"
                      binary
                      :disabled="!canVerificare(r) || isSaving"
                      @update:modelValue="setVerificato(r, $event)"
                    />
                    <label :for="`verificato-${r.ordine}`">Verificato</label>
                  </div>
                  <Tag
                    v-if="r.idNotaVerificaNC"
                    severity="warn"
                    class="ml-auto"
                    v-tooltip="'Dalla nota di verifica è stata aperta una N.C.'"
                  >
                    <ExclamationTriangle />
                    N.C.
                  </Tag>
                </div>
                <Textarea
                  v-model="r.notaVerifica"
                  rows="2"
                  autoResize
                  fluid
                  placeholder="Nota verifica"
                  :disabled="!canVerificare(r) || isSaving"
                />
                <div class="flex items-center gap-2">
                  <Checkbox
                    v-model="r.stampaNota"
                    :inputId="`stampaNota-${r.ordine}`"
                    binary
                    :disabled="!canVerificare(r) || isSaving"
                  />
                  <label :for="`stampaNota-${r.ordine}`" class="text-sm">
                    Stampa la nota di verifica
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div class="flex flex-col gap-2">
            <Label for="notaFinale" class="font-semibold">Note finali</Label>
            <Textarea
              id="notaFinale"
              v-model="draft.notaFinale"
              rows="3"
              autoResize
              fluid
              :disabled="isSaving"
            />
          </div>
        </div>
      </template>
    </Card>
  </div>
</template>
