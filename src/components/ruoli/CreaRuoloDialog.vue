<script setup lang="ts">
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import type { Ref } from "vue";
import type { RoleDto } from "@/services/api-schema";
import { type RuoloFormValues } from "./RuoloForm.vue";

// Fornito da <DynamicDialog />: istanza della dialog che contiene questo componente
const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");
// Presente solo quando si clona: dialog.open(..., { data: { role } })
const role: RoleDto | undefined = dialogRef?.value.data?.role;

const { mutate: createRole, isPending: isSaving } = useCreateRole();

const onSubmit = (values: RuoloFormValues) =>
  createRole(values, {
    onSuccess: () => {
      sendMessageSuccess("Il ruolo è stato creato con successo");
      dialogRef?.value.close();
    },
  });
</script>
<template>
  <RuoliForm
    :role="role"
    clone
    :loading="isSaving"
    @submit="onSubmit"
    @dismiss="dialogRef?.close()"
  />
</template>
<style scoped></style>
