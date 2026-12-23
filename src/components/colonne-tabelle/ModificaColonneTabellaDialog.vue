<script setup lang="ts">
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import type { Ref } from "vue";
import type {
  TableHeaderDto,
  TableHeaderInputDto,
} from "@/services/api-schema";

// Fornito da <DynamicDialog />; la configurazione arriva da dialog.open(..., { data: { tableHeader } })
const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");
const tableHeader: TableHeaderDto = dialogRef?.value.data.tableHeader;

const { mutate: saveTableHeader, isPending: isSaving } = useSaveTableHeader();

// Il backend non ha un update per id: il POST sovrascrive la configurazione
// con la stessa tabella e lo stesso ruolo/utente
const onSubmit = (values: TableHeaderInputDto) =>
  saveTableHeader(
    {
      ...values,
      table: tableHeader.tableName,
      role: tableHeader.role,
      username: tableHeader.username,
    },
    {
      onSuccess: () => {
        sendMessageSuccess("La configurazione è stata aggiornata con successo");
        dialogRef?.value.close();
      },
    },
  );
</script>
<template>
  <ColonneTabellaForm
    :tableHeader="tableHeader"
    :loading="isSaving"
    @submit="onSubmit"
    @dismiss="dialogRef?.close()"
  />
</template>
<style scoped></style>
