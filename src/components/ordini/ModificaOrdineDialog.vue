<script setup lang="ts">
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import type { Ref } from "vue";
import type { OrdineDto } from "@/services/api-schema";

// Fornito da <DynamicDialog />; l'id arriva da dialog.open(..., { data: { ordineId } }).
// Il PUT sostituisce tutto l'ordine: si parte dal dettaglio, non dalla riga della tabella.
const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");
const ordineId: number | undefined = dialogRef?.value.data?.ordineId;

const { isAdmin } = useCurrentUser();
const { isAuthorized } = useAuthorization();

const { data: ordine, isPending: isLoading } = useOrdine(() => ordineId);

// ── Campi ───────────────────────────────────────────────────────────────
type CampoData =
  | "dataOrdine"
  | "dataConsegnaRichiesta"
  | "dataConsegnaStimata"
  | "dataConsegnaEffettiva"
  | "dataConsegnaMassima";

const rifOrdineCliente = ref("");
const date = reactive<Record<CampoData, Date | null>>({
  dataOrdine: null,
  dataConsegnaRichiesta: null,
  dataConsegnaStimata: null,
  dataConsegnaEffettiva: null,
  dataConsegnaMassima: null,
});

// Il backend usa date "YYYY-MM-DD": il DatePicker lavora con Date
watch(
  ordine,
  (o) => {
    if (!o) return;
    rifOrdineCliente.value = o.rifOrdineCliente ?? "";
    for (const campo of Object.keys(date) as CampoData[]) {
      const v = o[campo];
      date[campo] = v ? fromDbDate(v).toDate() : null;
    }
  },
  { immediate: true },
);

// ── Permessi (gli stessi degli articoli: non ne esistono di specifici) ──
// Un ordine evaso lo modifica solo l'admin
const bloccato = computed(
  () => ordine.value?.stato === "EVASO" && !isAdmin.value,
);
const puoAggiornare = computed(
  () => !bloccato.value && isAuthorized(Permessi.ARTICOLO.UPDATE),
);
const DC = Permessi.ARTICOLO.DATA_CONSEGNA;

const campi = computed(() => {
  const generico = puoAggiornare.value;
  const specifico = (permesso: string) =>
    !bloccato.value && (generico || isAuthorized(permesso));
  // Con una data massima il backend sovrascrive stimata ed effettiva
  const conMassima = !!date.dataConsegnaMassima;
  const elenco: { key: CampoData; label: string; editabile: boolean }[] = [
    { key: "dataOrdine", label: "Data Ordine", editabile: generico },
    {
      key: "dataConsegnaRichiesta",
      label: "Data Consegna Richiesta",
      editabile: specifico(DC.RICHIESTA.UPDATE),
    },
    {
      key: "dataConsegnaStimata",
      label: "Data Consegna Stimata",
      editabile: !conMassima && specifico(DC.STIMATA.UPDATE),
    },
    {
      key: "dataConsegnaEffettiva",
      label: "Data Consegna Effettiva",
      editabile: !conMassima && generico,
    },
  ];
  if (isAuthorized(DC.MASSIMA.READ))
    elenco.push({
      key: "dataConsegnaMassima",
      label: "Data Consegna Massima",
      editabile: specifico(DC.MASSIMA.UPDATE),
    });
  return elenco;
});

const puoSalvare = computed(() => campi.value.some((c) => c.editabile));

// ── Salvataggio ─────────────────────────────────────────────────────────
const { mutate: updateOrdine, isPending: isSaving } = useUpdateOrdine();

const chiudi = (saved = false) => dialogRef?.value.close({ saved });

const onSave = () => {
  if (!ordine.value?.id || !puoSalvare.value) return;

  const body: OrdineDto = {
    ...ordine.value,
    rifOrdineCliente: rifOrdineCliente.value.trim() || undefined,
  };
  for (const campo of Object.keys(date) as CampoData[]) {
    const d = date[campo];
    body[campo] = d ? toDbDate(d) : undefined;
  }

  updateOrdine(
    { id: ordine.value.id, body },
    {
      onSuccess: () => {
        sendMessageSuccess("Ordine aggiornato");
        chiudi(true);
      },
    },
  );
};
</script>
<template>
  <form v-if="ordine" class="flex flex-col" @submit.prevent="onSave">
    <div class="mb-4 flex items-start justify-between gap-4">
      <div class="flex flex-col gap-1">
        <div class="font-semibold">Ordine: {{ ordine.numeroOrdine }}</div>
        <div class="text-sm text-surface-500">
          Cliente: {{ ordine.cliente?.denominazione }} - Articoli:
          {{ ordine.articoli ?? 0 }}
        </div>
      </div>
      <Tag
        v-if="ordine.stato && StatoOrdineUI[ordine.stato]"
        :value="StatoOrdineUI[ordine.stato]!.title"
        :class="StatoOrdineUI[ordine.stato]!.twClass"
        class="uppercase"
      />
    </div>

    <div class="grid grid-cols-1 gap-x-4 lg:grid-cols-2">
      <div class="c-field">
        <Label for="rifOrdineCliente" class="font-semibold"
          >Rif. Ordine Cliente</Label
        >
        <InputText
          id="rifOrdineCliente"
          v-model="rifOrdineCliente"
          :disabled="isSaving || !puoAggiornare"
          fluid
        />
      </div>
      <div v-for="campo in campi" :key="campo.key" class="c-field">
        <Label :for="campo.key" class="font-semibold">{{ campo.label }}</Label>
        <DatePicker
          v-model="date[campo.key]"
          :inputId="campo.key"
          dateFormat="dd/mm/yy"
          :disabled="isSaving || !campo.editabile"
          showIcon
          showButtonBar
          fluid
        />
      </div>
    </div>

    <Message
      v-if="date.dataConsegnaMassima && puoSalvare"
      severity="warn"
      size="small"
      class="mb-4"
    >
      Con una data massima impostata, al salvataggio le date di consegna stimata
      ed effettiva diventano uguali alla massima.
    </Message>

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

  <Message v-else severity="error">Ordine non trovato</Message>
</template>

<style scoped>
.c-field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1rem;
}
</style>
