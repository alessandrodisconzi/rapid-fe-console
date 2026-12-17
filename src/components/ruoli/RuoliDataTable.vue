<script setup lang="ts">
import { Copy, InfoCircle, PenToSquare, Trash } from "@primeicons/vue";
import type { DataTableSortMeta } from "primevue/datatable";
import { useConfirm } from "primevue/useconfirm";
import { useDialog } from "primevue/usedialog";
import type { RoleDto } from "@/services/api-schema";
import CreaRuoloDialog from "./CreaRuoloDialog.vue";
import ModificaRuoloDialog from "./ModificaRuoloDialog.vue";

// L'elenco arriva completo dal backend: l'ordinamento è eseguito in locale
const multiSortMeta = ref<DataTableSortMeta[]>([]);

const { data: result, isPending } = useRoles();

const confirm = useConfirm();
const { mutate: deleteRuolo } = useDeleteRole();
const handleDeleteRuolo = (event: Event, roleId: number) => {
  confirm.require({
    target: event.currentTarget as HTMLElement,
    message:
      "Cancellando questo ruolo, cancellerai anche gli utenti ad esso collegati.\r\nSei sicuro?",
    icon: InfoCircle,
    rejectProps: {
      label: "Annulla",
      severity: "secondary",
      outlined: true,
    },
    acceptProps: {
      label: "Conferma",
      severity: "danger",
    },
    accept: () => {
      deleteRuolo(roleId, {
        onSuccess: () => {
          sendMessageSuccess("Ruolo cancellato");
        },
      });
    },
  });
};

const dialog = useDialog();

const dialogProps = {
  modal: true,
  closable: true,
  style: { width: "50rem" },
  breakpoints: { "1024px": "95vw" },
};

const handleEditRuolo = (role: RoleDto) => {
  dialog.open(ModificaRuoloDialog, {
    data: { role },
    props: { ...dialogProps, header: "Modifica Ruolo" },
  });
};

// Apre la dialog di creazione con il form precompilato
const handleCloneRuolo = (role: RoleDto) => {
  dialog.open(CreaRuoloDialog, {
    data: { role },
    props: { ...dialogProps, header: `Clona ruolo: ${role.description}` },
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
    <Column field="description" header="Descrizione" sortable />
    <!-- <Column field="name" header="Nome" sortable /> -->
    <Column field="users" header="Utenti" sortable />
    <Column field="permissions.length" header="Permessi" sortable />
    <Column>
      <template #body="{ data }">
        <Button
          iconOnly
          severity="secondary"
          rounded
          size="small"
          variant="text"
          @click="handleEditRuolo(data)"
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
          @click="handleCloneRuolo(data)"
          v-tooltip="'Clona'"
        >
          <Copy></Copy>
        </Button>
        <Button
          v-if="data.name !== 'ROLE_ADMIN'"
          iconOnly
          severity="secondary"
          rounded
          size="small"
          variant="text"
          @click="handleDeleteRuolo($event, data.id)"
          v-tooltip="'Elimina'"
        >
          <Trash></Trash>
        </Button>
      </template>
    </Column>
  </DataTable>
  <ConfirmPopup />
</template>
