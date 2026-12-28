<script setup lang="ts">
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import type { Ref } from "vue";
import type { OrdineDto, OrdineMinimalDto } from "@/services/api-schema";
import { usePatchOrdini } from "@/queries/ordini.queries";

// Fornito da <DynamicDialog />; gli ordini arrivano da dialog.open(..., { data: { ordini } })
const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");
const ordini: OrdineMinimalDto[] = dialogRef?.value.data?.ordini ?? [];

const { isAuthorized } = useAuthorization();

// ── Campi (stessi permessi della modifica singola) ──────────────────────
type CampoData =
  | "dataOrdine"
  | "dataConsegnaRichiesta"
  | "dataConsegnaStimata"
  | "dataConsegnaEffettiva"
  | "dataConsegnaMassima";

const date = reactive<Partial<Record<CampoData, Date | null>>>({});

const DC = Permessi.ARTICOLO.DATA_CONSEGNA;
const campi = computed(() => {
  const generico = isAuthorized(Permessi.ARTICOLO.UPDATE);
  // Con una data massima il backend sovrascrive stimata ed effettiva
  const conMassima = !!date.dataConsegnaMassima;
  const elenco: {
    key: CampoData;
    label: string;
    visibile: boolean;
    disabilitato?: boolean;
  }[] = [
    { key: "dataOrdine", label: "Data Ordine", visibile: generico },
    {
      key: "dataConsegnaRichiesta",
      label: "Data Consegna Richiesta",
      visibile: generico || isAuthorized(DC.RICHIESTA.UPDATE),
    },
    {
      key: "dataConsegnaStimata",
      label: "Data Consegna Stimata",
      visibile: generico || isAuthorized(DC.STIMATA.UPDATE),
      disabilitato: conMassima,
    },
    {
      key: "dataConsegnaEffettiva",
      label: "Data Consegna Effettiva",
      visibile: generico,
      disabilitato: conMassima,
    },
    {
      key: "dataConsegnaMassima",
      label: "Data Consegna Massima",
      visibile:
        isAuthorized(DC.MASSIMA.READ) &&
        (generico || isAuthorized(DC.MASSIMA.UPDATE)),
    },
  ];
  return elenco.filter((c) => c.visibile);
});

// Solo le date compilate: gli altri campi dell'ordine restano invariati
const body = computed(() => {
  const b: OrdineDto = {};
  for (const { key, disabilitato } of campi.value) {
    const d = date[key];
    if (d && !disabilitato) b[key] = toDbDate(d);
  }
  return b;
});
const nessunaModifica = computed(() => Object.keys(body.value).length === 0);

// Ordini che hanno già una massima: a ogni salvataggio il backend la copia su
// stimata ed effettiva, anche se qui si cambia un'altra data
const conMassima = ordini.filter((o) => o.dataConsegnaMassima);

// ── Salvataggio ─────────────────────────────────────────────────────────
const { mutate: patchOrdini, isPending: isSaving } = usePatchOrdini();

const onSave = () => {
  if (nessunaModifica.value) return;

  patchOrdini(
    {
      ids: ordini.map((o) => o.id).filter((id) => id != null),
      body: body.value,
    },
    {
      onSuccess: ({ riusciti, falliti }) => {
        if (falliti > 0)
          sendMessageWarning(
            `${riusciti} ordini aggiornati, ${falliti} non aggiornati`,
          );
        else
          sendMessageSuccess(
            riusciti === 1
              ? "Ordine aggiornato"
              : `${riusciti} ordini aggiornati`,
          );
        dialogRef?.value.close({ saved: true });
      },
    },
  );
};
</script>
<template>
  <form class="flex flex-col gap-4" @submit.prevent="onSave">
    <p class="max-h-24 overflow-auto text-sm text-muted-color">
      {{ ordini.map((o) => o.numeroOrdine).join(", ") }}
    </p>

    <Message severity="info" size="small">
      Le date compilate sostituiscono quelle di tutti gli ordini selezionati. I
      campi vuoti restano invariati.
    </Message>

    <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <div v-for="campo in campi" :key="campo.key" class="flex flex-col gap-2">
        <Label :for="campo.key" class="font-semibold">{{ campo.label }}</Label>
        <DatePicker
          v-model="date[campo.key]"
          :inputId="campo.key"
          dateFormat="dd/mm/yy"
          placeholder="Invariata"
          :disabled="isSaving || campo.disabilitato"
          showIcon
          showButtonBar
          fluid
        />
      </div>
    </div>

    <Message v-if="date.dataConsegnaMassima" severity="warn" size="small">
      Le date di consegna stimata ed effettiva diventano uguali alla massima.
    </Message>
    <Message v-else-if="conMassima.length" severity="warn" size="small">
      Questi ordini hanno già una data massima: al salvataggio le loro date di
      consegna stimata ed effettiva diventano uguali alla massima.
      {{ conMassima.map((o) => o.numeroOrdine).join(", ") }}
    </Message>

    <div class="flex justify-end gap-2">
      <Button
        type="button"
        severity="secondary"
        :disabled="isSaving"
        @click="dialogRef?.close()"
        >Annulla</Button
      >
      <Button
        type="submit"
        label="Salva"
        :disabled="nessunaModifica"
        :loading="isSaving"
      />
    </div>
  </form>
</template>
