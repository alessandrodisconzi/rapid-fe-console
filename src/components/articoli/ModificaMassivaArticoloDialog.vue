<script setup lang="ts">
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import type { Ref } from "vue";
import type { ArticoloDto, ArticoloMinimalDto } from "@/services/api-schema";
import { usePatchArticoli } from "@/queries/articoli.queries";

// Fornito da <DynamicDialog />; gli articoli arrivano da dialog.open(..., { data: { articoli } })
const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");
const articoli: ArticoloMinimalDto[] = dialogRef?.value.data?.articoli ?? [];

const { isAuthorized } = useAuthorization();

// ── Campi (stessi permessi della modifica singola) ──────────────────────
type CampoData =
  | "dataOrdine"
  | "dataConsegnaRichiesta"
  | "dataConsegnaStimata"
  | "dataConsegnaConfermata"
  | "dataConsegnaEffettiva"
  | "dataConsegnaMassima";

const DC = Permessi.ARTICOLO.DATA_CONSEGNA;
const campi = computed(() => {
  const generico = isAuthorized(Permessi.ARTICOLO.UPDATE);
  const elenco: { key: CampoData; label: string; visibile: boolean }[] = [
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
    },
    {
      key: "dataConsegnaConfermata",
      label: "Data Consegna Confermata",
      visibile: generico,
    },
    {
      key: "dataConsegnaEffettiva",
      label: "Data Consegna Effettiva",
      visibile: generico,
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

const date = reactive<Partial<Record<CampoData, Date | null>>>({});

// Il PATCH ignora i campi assenti: si mandano solo le date compilate
const body = computed(() => {
  const b: ArticoloDto = {};
  for (const { key } of campi.value) {
    const d = date[key];
    if (d) b[key] = toDbDate(d);
  }
  return b;
});
const nessunaModifica = computed(() => Object.keys(body.value).length === 0);

// ── Salvataggio ─────────────────────────────────────────────────────────
const { mutate: patchArticoli, isPending: isSaving } = usePatchArticoli();

const onSave = () => {
  if (nessunaModifica.value) return;

  patchArticoli(
    {
      ids: articoli.map((a) => a.id).filter((id) => id != null),
      body: body.value,
    },
    {
      onSuccess: ({ riusciti, falliti }) => {
        if (falliti > 0)
          sendMessageWarning(
            `${riusciti} articoli aggiornati, ${falliti} non aggiornati`,
          );
        else
          sendMessageSuccess(
            riusciti === 1
              ? "Articolo aggiornato"
              : `${riusciti} articoli aggiornati`,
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
      {{ articoli.map((a) => a.matricola).join(", ") }}
    </p>

    <Message severity="info" size="small">
      Le date compilate sostituiscono quelle di tutti gli articoli selezionati. I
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
          :disabled="isSaving"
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
