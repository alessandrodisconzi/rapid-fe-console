<script setup lang="ts">
import type { PermissionDto } from "@/services/api-schema";
import { InfoCircle, PenToSquare, Trash } from "@primeicons/vue";
import type { DataTableSortMeta } from "primevue/datatable";
import { useConfirm } from "primevue/useconfirm";
import { useDialog } from "primevue/usedialog";
import ModificaPermessoDialog from "./ModificaPermessoDialog.vue";

const { data: result, isPending } = usePermessi();

// L'elenco arriva completo dal backend: l'ordinamento è eseguito in locale.
// La categoria resta sempre il primo criterio, altrimenti i gruppi si spezzano;
// le colonne scelte dall'utente ordinano le righe dentro ogni gruppo.
const categorySort: DataTableSortMeta = { field: "category", order: 1 };
const userSort = ref<DataTableSortMeta[]>([]);
const multiSortMeta = computed<DataTableSortMeta[]>({
  get: () => [categorySort, ...userSort.value],
  set: (meta) => {
    userSort.value = (meta ?? []).filter((m) => m.field !== categorySort.field);
  },
});

const dialog = useDialog();
const dialogProps = {
  modal: true,
  closable: true,
  style: { width: "60rem" },
  breakpoints: { "1024px": "95vw" },
};

const handleEdit = (rowData: PermissionDto) => {
  dialog.open(ModificaPermessoDialog, {
    data: { permesso: rowData },
    props: {
      ...dialogProps,
      header: "Modifica permesso",
      style: { width: "30rem" },
    },
  });
};

const confirm = useConfirm();
const { mutate: deletePermission } = useDeletePermission();

const handleDelete = (event: Event, rowData: PermissionDto) => {
  confirm.require({
    target: event.currentTarget as HTMLElement,
    message: `Eliminare il permesso ${rowData.name}?`,
    icon: InfoCircle,
    rejectProps: { label: "Annulla", severity: "secondary", outlined: true },
    acceptProps: { label: "Elimina", severity: "danger" },
    defaultFocus: "reject",
    accept: () =>
      deletePermission(rowData.id!, {
        onSuccess: () => sendMessageSuccess("Permesso eliminato"),
      }),
  });
};
</script>
<template>
  <DataTable
    :value="result"
    rowGroupMode="subheader"
    groupRowsBy="category"
    sortMode="multiple"
    removableSort
    v-model:multiSortMeta="multiSortMeta"
    stripedRows
    scrollable
    scrollHeight="calc(100vh - 18rem)"
    :loading="isPending"
  >
    <template #groupheader="{ data }">
      <span class="font-semibold capitalize">
        {{ data.category || "Senza categoria" }}
      </span>
    </template>
    <Column field="name" header="Nome" sortable />
    <Column field="description" header="Descrizione" sortable />
    <Column field="roles" header="Ruoli" sortable />
    <Column>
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
<style lang="scss" scoped>
.p-datatable-row-group-header {
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  background-color: red;
}
</style>
