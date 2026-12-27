<script setup lang="ts">
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import type { Ref } from "vue";

// Fornito da <DynamicDialog />; l'id arriva da dialog.open(..., { data: { articoloId } }).
// La tabella ha solo l'ArticoloMinimalDto: l'articolo completo si carica qui.
const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");
const articoloId: number | undefined = dialogRef?.value.data?.articoloId;

const { isAdmin } = useCurrentUser();
const { isAuthorized } = useAuthorization();

const { data: articolo, isPending: isLoading } = useArticolo(() => articoloId);

// ── Campi ───────────────────────────────────────────────────────────────
type CampoData =
  | "dataOrdine"
  | "dataConsegnaRichiesta"
  | "dataConsegnaStimata"
  | "dataConsegnaConfermata"
  | "dataConsegnaEffettiva"
  | "dataConsegnaMassima";

const date = reactive<Record<CampoData, Date | null>>({
  dataOrdine: null,
  dataConsegnaRichiesta: null,
  dataConsegnaStimata: null,
  dataConsegnaConfermata: null,
  dataConsegnaEffettiva: null,
  dataConsegnaMassima: null,
});

// Il backend usa date "YYYY-MM-DD": il DatePicker lavora con Date
watch(
  articolo,
  (a) => {
    if (!a) return;
    for (const campo of Object.keys(date) as CampoData[]) {
      const v = a[campo];
      date[campo] = v ? fromDbDate(v).toDate() : null;
    }
  },
  { immediate: true },
);

// ── Permessi (come ArticoloCard di rapid-fe) ────────────────────────────
// Un articolo evaso lo modifica solo l'admin
const bloccato = computed(
  () => articolo.value?.stato === StatoArticolo.EVASO && !isAdmin.value,
);
const puoAggiornare = computed(
  () => !bloccato.value && isAuthorized(Permessi.ARTICOLO.UPDATE),
);
const DC = Permessi.ARTICOLO.DATA_CONSEGNA;
const mostraMassima = computed(() => isAuthorized(DC.MASSIMA.READ));

const campi = computed(() => {
  const generico = puoAggiornare.value;
  const specifico = (permesso: string) =>
    !bloccato.value && (generico || isAuthorized(permesso));
  return [
    { key: "dataOrdine", label: "Data Ordine", editabile: generico },
    {
      key: "dataConsegnaRichiesta",
      label: "Data Consegna Richiesta",
      editabile: specifico(DC.RICHIESTA.UPDATE),
    },
    {
      key: "dataConsegnaStimata",
      label: "Data Consegna Stimata",
      editabile: specifico(DC.STIMATA.UPDATE),
      evidenzia: true,
    },
    {
      key: "dataConsegnaConfermata",
      label: "Data Consegna Confermata",
      editabile: generico,
    },
    {
      key: "dataConsegnaEffettiva",
      label: "Data Consegna Effettiva",
      editabile: generico,
      evidenzia: true,
    },
    ...(mostraMassima.value
      ? [
          {
            key: "dataConsegnaMassima",
            label: "Data Consegna Massima",
            editabile: specifico(DC.MASSIMA.UPDATE),
          },
        ]
      : []),
  ] as { key: CampoData; label: string; editabile: boolean; evidenzia?: boolean }[];
});

const puoSalvare = computed(() => campi.value.some((c) => c.editabile));

// Con una data massima impostata, stimata ed effettiva vanno tenute d'occhio
const evidenzia = computed(() => !!date.dataConsegnaMassima);

// ── Salvataggio ─────────────────────────────────────────────────────────
const { mutate: updateArticolo, isPending: isSaving } = useUpdateArticolo();

const chiudi = (saved = false) => dialogRef?.value.close({ saved });

const onSave = () => {
  if (!articolo.value?.id || !puoSalvare.value) return;

  const body: ArticoloDto = { ...articolo.value };
  for (const campo of Object.keys(date) as CampoData[]) {
    const d = date[campo];
    body[campo] = d ? toDbDate(d) : undefined;
  }

  updateArticolo(
    { id: articolo.value.id, body },
    {
      onSuccess: () => {
        sendMessageSuccess("Articolo aggiornato");
        chiudi(true);
      },
    },
  );
};
</script>
<template>
  <form v-if="articolo" class="flex flex-col" @submit.prevent="onSave">
    <div class="mb-4 flex items-start justify-between gap-4">
      <div class="flex flex-col gap-1">
        <div class="font-semibold">
          Matricola: {{ articolo.matricola }} - Rif. Ordine Cliente:
          {{ articolo.ordine?.rifOrdineCliente }}
        </div>
        <div class="text-sm text-surface-500">
          Cliente: {{ articolo.ordine?.cliente?.denominazione }} - Articolo:
          {{ articolo.codiceArticolo?.codice }} -
          {{ articolo.codiceArticolo?.descrizione }}
        </div>
        <Tag
          v-if="articolo.quantita && articolo.quantita > 1"
          :value="`Lotto: ${articolo.quantita}`"
          class="w-fit"
          severity="info"
        />
      </div>
      <Tag
        v-if="articolo.stato && StatoArticoloUI[articolo.stato]"
        :value="StatoArticoloUI[articolo.stato]!.title"
        :class="StatoArticoloUI[articolo.stato]!.twClass"
        class="uppercase"
      />
    </div>

    <div class="grid grid-cols-1 gap-x-4 lg:grid-cols-2">
      <div v-for="campo in campi" :key="campo.key" class="c-field">
        <Label :for="campo.key" class="font-semibold">{{ campo.label }}</Label>
        <DatePicker
          v-model="date[campo.key]"
          :inputId="campo.key"
          dateFormat="dd/mm/yy"
          :disabled="isSaving || !campo.editabile"
          :class="{ evidenzia: campo.evidenzia && evidenzia }"
          showIcon
          showButtonBar
          fluid
        />
      </div>
    </div>

    <div class="flex justify-end gap-2">
      <Button
        type="button"
        severity="secondary"
        :disabled="isSaving"
        @click="chiudi()"
        >Annulla</Button
      >
      <Button
        v-if="puoSalvare"
        type="submit"
        label="Salva"
        :loading="isSaving"
      />
    </div>
  </form>

  <div v-else-if="isLoading" class="flex flex-col gap-4">
    <Skeleton height="1.5rem" width="60%" />
    <Skeleton height="1rem" width="40%" />
    <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Skeleton v-for="i in 6" :key="i" height="2.5rem" />
    </div>
  </div>

  <Message v-else severity="error">Articolo non trovato</Message>
</template>

<style scoped>
.c-field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.evidenzia :deep(input) {
  background-color: var(--p-yellow-100);
}
</style>
