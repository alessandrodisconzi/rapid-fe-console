<script setup lang="ts">
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import type { Ref } from "vue";
import type { OrdineMinimalDto } from "@/services/api-schema";
import { useChangeStatoOrdini } from "@/queries/ordini.queries";

// Fornito da <DynamicDialog />; gli ordini arrivano da dialog.open(..., { data: { ordini } })
const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");
const ordini: OrdineMinimalDto[] = dialogRef?.value.data?.ordini ?? [];

const stati = Object.values(StatoOrdineUI);
const stato = ref<string | undefined>(
  ordini.length === 1 ? ordini[0]?.stato : undefined,
);

// Chi è già nello stato scelto non va toccato: il PUT può cambiare anche le date
const daAggiornare = computed(() =>
  stato.value
    ? ordini.filter((o) => o.id != null && o.stato !== stato.value)
    : [],
);

// Il backend non ha un endpoint per il solo stato: il PUT dell'ordine, se c'è una
// data massima, la copia anche su stimata ed effettiva
const dateSovrascritte = computed(() =>
  daAggiornare.value.filter(
    ({ dataConsegnaMassima, dataConsegnaStimata, dataConsegnaEffettiva }) =>
      !!dataConsegnaMassima &&
      (dataConsegnaStimata !== dataConsegnaMassima ||
        dataConsegnaEffettiva !== dataConsegnaMassima),
  ),
);

const { mutate: changeStato, isPending: isSaving } = useChangeStatoOrdini();

const onSave = () => {
  if (!stato.value || daAggiornare.value.length === 0) return;

  changeStato(
    {
      ids: daAggiornare.value.map((o) => o.id as number),
      stato: stato.value,
    },
    {
      onSuccess: ({ riusciti, falliti }) => {
        if (falliti > 0)
          sendMessageWarning(
            `Stato aggiornato per ${riusciti} ordini, non aggiornato per ${falliti}`,
          );
        else
          sendMessageSuccess(
            riusciti === 1
              ? "Stato aggiornato"
              : `Stato aggiornato per ${riusciti} ordini`,
          );
        dialogRef?.value.close({ saved: true });
      },
    },
  );
};
</script>
<template>
  <div class="flex flex-col gap-4">
    <c-select
      id="stato"
      label="Nuovo stato"
      required
      dense
      v-model="stato"
      :options="stati"
      optionLabel="title"
      optionValue="value"
      placeholder="Seleziona lo stato"
      :disabled="isSaving"
      checkmark
    >
      <template #option="{ option }">
        <Tag :value="option.title" :class="option.twClass" />
      </template>
    </c-select>

    <Message v-if="dateSovrascritte.length" severity="warn" size="small">
      <template v-if="ordini.length === 1">
        L'ordine ha una data massima: cambiando stato, le date di consegna
        stimata ed effettiva diventano uguali alla massima.
      </template>
      <template v-else>
        Cambiando stato, le date di consegna stimata ed effettiva diventano
        uguali alla massima per gli ordini:
        {{ dateSovrascritte.map((o) => o.numeroOrdine).join(", ") }}
      </template>
    </Message>

    <div class="flex justify-end gap-2">
      <Button severity="secondary" @click="dialogRef?.close()">Annulla</Button>
      <Button
        label="Salva"
        :disabled="daAggiornare.length === 0"
        :loading="isSaving"
        @click="onSave"
      />
    </div>
  </div>
</template>
