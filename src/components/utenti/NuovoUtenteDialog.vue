<script setup lang="ts">
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import type { Ref } from "vue";
import { type UtenteFormValues } from "./UtenteForm.vue";

// Fornito da <DynamicDialog />: istanza della dialog che contiene questo componente
const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");

const { mutate: registerUser, isPending: isSaving } = useRegister();

const onSubmit = (values: UtenteFormValues) =>
  registerUser(values, {
    onSuccess: () => {
      sendMessageSuccess("L'utente è stato creato con successo");
      dialogRef?.value.close();
    },
  });
</script>
<template>
  <UtenteForm
    :loading="isSaving"
    @submit="onSubmit"
    @dismiss="dialogRef?.close()"
  />
</template>
<style scoped></style>
