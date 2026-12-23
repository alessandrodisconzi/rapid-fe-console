<script setup lang="ts">
import type { TableHeaderDto } from "@/services/api-schema";
import { InfoCircle, PenToSquare, Trash } from "@primeicons/vue";
import type { DataTableSortMeta } from "primevue/datatable";
import { useConfirm } from "primevue/useconfirm";
import { useDialog } from "primevue/usedialog";
import { parseCustomization } from "./colonne-tabelle";
import ModificaColonneTabellaDialog from "./ModificaColonneTabellaDialog.vue";

// L'elenco arriva completo dal backend: l'ordinamento è eseguito in locale
const multiSortMeta = ref<DataTableSortMeta[]>([]);

const { data: result, isPending } = useTableHeaders();

const dialog = useDialog();

const handleEdit = (rowData: TableHeaderDto) => {
  dialog.open(ModificaColonneTabellaDialog, {
    data: { tableHeader: rowData },
    props: {
      header: "Modifica configurazione colonne",
      modal: true,
      closable: true,
      style: { width: "50rem" },
      breakpoints: { "1024px": "95vw" },
    },
  });
};

const confirm = useConfirm();
const { mutate: deleteTableHeader } = useDeleteTableHeader();

const handleDelete = (event: Event, rowData: TableHeaderDto) => {
  const destinatario = rowData.username
    ? `l'utente ${rowData.username}`
    : `il ruolo ${rowData.role}`;
  confirm.require({
    target: event.currentTarget as HTMLElement,
    message: `Eliminare la configurazione di ${rowData.tableName} per ${destinatario}?`,
    icon: InfoCircle,
    rejectProps: { label: "Annulla", severity: "secondary", outlined: true },
    acceptProps: { label: "Elimina", severity: "danger" },
    defaultFocus: "reject",
    accept: () =>
      deleteTableHeader(rowData.id!, {
        onSuccess: () => sendMessageSuccess("Configurazione eliminata"),
      }),
  });
};
</script>
<template>
  <DataTable
    :value="result"
    sortMode="multiple"
    removableSort
    v-model:multiSortMeta="multiSortMeta"
    stripedRows
    scrollable
    scrollHeight="calc(100vh - 18rem)"
    :loading="isPending"
  >
    <Column field="tableName" header="Tabella" sortable />
    <Column field="role" header="Ruolo" sortable />
    <Column field="username" header="Utente" sortable />
    <Column
      field="customization"
      header="Colonne visualizzate"
      class="max-w-96!"
    >
      <template #body="{ data }">
        <TruncatedCell
          :text="parseCustomization(data.customization).join(', ')"
        />
      </template>
    </Column>
    <Column class="w-0 whitespace-nowrap">
      <template #body="{ data }">
        <Button
          iconOnly
          severity="secondary"
          rounded
          size="small"
          variant="text"
          @click="handleEdit(data)"
          v-tooltip="'Modifica'"
        >
          <PenToSquare></PenToSquare>
        </Button>
        <Button
          v-if="data.username || data.role"
          iconOnly
          severity="secondary"
          rounded
          size="small"
          variant="text"
          @click="handleDelete($event, data)"
          v-tooltip="'Elimina'"
        >
          <Trash></Trash>
        </Button>
      </template>
    </Column>
  </DataTable>
  <ConfirmPopup />
</template>
