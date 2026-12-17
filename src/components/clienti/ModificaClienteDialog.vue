<script setup lang="ts">
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import type { Ref } from "vue";
import type { ClienteDto } from "@/services/api-schema";
import { type ClienteFormValues } from "./ClienteForm.vue";

// Fornito da <DynamicDialog />; il cliente arriva da dialog.open(..., { data: { cliente } })
const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");
const cliente: ClienteDto = dialogRef?.value.data.cliente;

const { mutate: updateCliente, isPending: isSaving } = useUpdateCliente();

const onSubmit = (values: ClienteFormValues) =>
  updateCliente(
    { id: cliente.id, body: { id: cliente.id, ...values } },
    {
      onSuccess: () => {
        sendMessageSuccess("Il cliente è stato aggiornato con successo");
        dialogRef?.value.close();
      },
    },
  );
</script>
<template>
  <ClienteForm
    :cliente="cliente"
    :loading="isSaving"
    @submit="onSubmit"
    @dismiss="dialogRef?.close()"
  />
</template>
<style scoped></style>
