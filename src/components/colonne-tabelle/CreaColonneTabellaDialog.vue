<script setup lang="ts">
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import type { Ref } from "vue";
import type { TableHeaderInputDto } from "@/services/api-schema";

// Fornito da <DynamicDialog />: istanza della dialog che contiene questo componente
const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");

const { mutate: saveTableHeader, isPending: isSaving } = useSaveTableHeader();

const onSubmit = (values: TableHeaderInputDto) =>
  saveTableHeader(values, {
    onSuccess: () => {
      sendMessageSuccess("La configurazione è stata creata con successo");
      dialogRef?.value.close();
    },
  });
</script>
<template>
  <ColonneTabellaForm
    :loading="isSaving"
    @submit="onSubmit"
    @dismiss="dialogRef?.close()"
  />
</template>
<style scoped></style>
