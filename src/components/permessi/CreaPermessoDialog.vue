<script setup lang="ts">
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import type { Ref } from "vue";
import { type PermessoFormValues } from "./PermessoForm.vue";

// Fornito da <DynamicDialog />: istanza della dialog che contiene questo componente
const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");

const { mutate: createPermission, isPending: isSaving } = useCreatePermission();

const onSubmit = (values: PermessoFormValues) =>
  createPermission(values, {
    onSuccess: () => {
      sendMessageSuccess("Il permesso è stato creato con successo");
      dialogRef?.value.close();
    },
  });
</script>
<template>
  <PermessoForm
    :loading="isSaving"
    @submit="onSubmit"
    @dismiss="dialogRef?.close()"
  />
</template>
<style scoped></style>
