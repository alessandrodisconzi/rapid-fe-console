<script setup lang="ts">
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import type { Ref } from "vue";
import { type ClienteFormValues } from "./ClienteForm.vue";

// Fornito da <DynamicDialog />: istanza della dialog che contiene questo componente
const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");

const { mutate: createCliente, isPending: isSaving } = useCreateCliente();

const onSubmit = (values: ClienteFormValues) =>
  createCliente(values, {
    onSuccess: () => {
      sendMessageSuccess("Il cliente è stato creato con successo");
      dialogRef?.value.close();
    },
  });
</script>
<template>
  <ClienteForm
    :loading="isSaving"
    @submit="onSubmit"
    @dismiss="dialogRef?.close()"
  />
</template>
<style scoped></style>
