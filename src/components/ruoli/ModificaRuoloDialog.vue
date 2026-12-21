<script setup lang="ts">
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import type { Ref } from "vue";
import type { RoleDto } from "@/services/api-schema";
import { type RuoloFormValues } from "./RuoloForm.vue";

// Fornito da <DynamicDialog />; il ruolo arriva da dialog.open(..., { data: { role } })
const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");
const role: RoleDto = dialogRef?.value.data.role;

const { mutate: updateRole, isPending: isSaving } = useUpdateRole();

const onSubmit = (values: RuoloFormValues) =>
  updateRole(
    { id: role.id!, body: values },
    {
      onSuccess: () => {
        sendMessageSuccess("Il ruolo è stato aggiornato con successo");
        dialogRef?.value.close();
      },
    },
  );
</script>
<template>
  <RuoloForm
    :role="role"
    :loading="isSaving"
    @submit="onSubmit"
    @dismiss="dialogRef?.close()"
  />
</template>
<style scoped></style>
