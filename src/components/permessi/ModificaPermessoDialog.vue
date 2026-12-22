<script setup lang="ts">
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import type { Ref } from "vue";
import type { PermissionDto } from "@/services/api-schema";
import { type PermessoFormValues } from "./PermessoForm.vue";

// Fornito da <DynamicDialog />; il permesso arriva da dialog.open(..., { data: { permesso } })
const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");
const permesso: PermissionDto = dialogRef?.value.data.permesso;

const { mutate: updatePermission, isPending: isSaving } = useUpdatePermission();

const onSubmit = (values: PermessoFormValues) =>
  updatePermission(
    { id: permesso.id!, body: { id: permesso.id, ...values } },
    {
      onSuccess: () => {
        sendMessageSuccess("Il permesso è stato aggiornato con successo");
        dialogRef?.value.close();
      },
    },
  );
</script>
<template>
  <PermessoForm
    :permesso="permesso"
    :loading="isSaving"
    @submit="onSubmit"
    @dismiss="dialogRef?.close()"
  />
</template>
<style scoped></style>
