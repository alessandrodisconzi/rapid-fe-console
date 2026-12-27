<script setup lang="ts">
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import type { Ref } from "vue";
import type { OrdineMinimalDto } from "@/services/api-schema";
import { useChangeStatoOrdine } from "@/queries/ordini.queries";

// Fornito da <DynamicDialog />; l'ordine arriva da dialog.open(..., { data: { ordine } })
const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");
const ordine: OrdineMinimalDto | undefined = dialogRef?.value.data?.ordine;

const stati = Object.values(StatoOrdineUI);
const stato = ref<string | undefined>(ordine?.stato);

// Il backend non ha un endpoint per il solo stato: il PUT dell'ordine, se c'è una
// data massima, la copia anche su stimata ed effettiva
const dateSovrascritte = computed(() => {
  const massima = ordine?.dataConsegnaMassima;
  return (
    !!massima &&
    (ordine.dataConsegnaStimata !== massima ||
      ordine.dataConsegnaEffettiva !== massima)
  );
});

const { mutate: changeStato, isPending: isSaving } = useChangeStatoOrdine();

const onSave = () => {
  if (ordine?.id == null || !stato.value) return;

  changeStato(
    { id: ordine.id, stato: stato.value },
    {
      onSuccess: () => {
        sendMessageSuccess("Stato aggiornato");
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

    <Message v-if="dateSovrascritte" severity="warn" size="small">
      L'ordine ha una data massima: cambiando stato, le date di consegna stimata
      ed effettiva diventano uguali alla massima.
    </Message>

    <div class="flex justify-end gap-2">
      <Button severity="secondary" @click="dialogRef?.close()">Annulla</Button>
      <Button
        label="Salva"
        :disabled="!stato || stato === ordine?.stato"
        :loading="isSaving"
        @click="onSave"
      />
    </div>
  </div>
</template>
