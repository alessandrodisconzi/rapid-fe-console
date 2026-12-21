<script setup lang="ts">
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import type { Ref } from "vue";
import type { CodiceArticoloMinimalDto } from "@/services/api-schema";
import { type CodiceArticoloFormValues } from "./CodiceArticoloForm.vue";

// Fornito da <DynamicDialog />; il codice arriva da dialog.open(..., { data: { codiceArticolo } })
const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");
const codiceArticolo: CodiceArticoloMinimalDto =
  dialogRef?.value.data.codiceArticolo;

// Il PUT sostituisce tutti i campi e richiede `clienteId`, ma il backend
// restituisce solo il nome del cliente (anche nel dettaglio): l'id si ricava
// dall'elenco clienti
const { data: clienti, isPending, isError } = useClienti();
const clienteId = computed(
  () =>
    clienti.value?.find(
      (c) =>
        c.denominazione === codiceArticolo.cliente ||
        c.codice === codiceArticolo.cliente,
    )?.id,
);

const { mutate: updateCodiceArticolo, isPending: isSaving } =
  useUpdateCodiceArticolo();

const onSubmit = (values: CodiceArticoloFormValues) =>
  updateCodiceArticolo(
    {
      id: codiceArticolo.id!,
      body: {
        clienteId: clienteId.value!,
        ...values,
      },
    },
    {
      onSuccess: () => {
        sendMessageSuccess("Il codice articolo è stato aggiornato con successo");
        dialogRef?.value.close();
      },
    },
  );
</script>
<template>
  <div v-if="isPending" class="flex justify-center py-12">
    <ProgressSpinner />
  </div>
  <Message v-else-if="isError || clienteId == null" severity="error">
    Impossibile determinare il cliente del codice articolo
  </Message>
  <CodiceArticoloForm
    v-else
    :codiceArticolo="codiceArticolo"
    :loading="isSaving"
    @submit="onSubmit"
    @dismiss="dialogRef?.close()"
  />
</template>
<style scoped></style>
