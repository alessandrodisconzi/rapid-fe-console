<script setup lang="ts">
import type { ClienteDto } from "@/services/api-schema";
import DestinazioniDialog from "@/components/destinazioni/DestinazioniDialog.vue";
import {
  Briefcase,
  Folder,
  InfoCircle,
  PenToSquare,
  Trash,
  Truck,
} from "@primeicons/vue";
import type { DataTableSortMeta } from "primevue/datatable";
import { useConfirm } from "primevue/useconfirm";
import { useDialog } from "primevue/usedialog";
import AssociaUtentiDialog from "./AssociaUtentiDialog.vue";
import ModificaClienteDialog from "./ModificaClienteDialog.vue";

// L'elenco arriva completo dal backend: l'ordinamento è eseguito in locale
const multiSortMeta = ref<DataTableSortMeta[]>([]);

const { data: result, isPending } = useClienti();

const router = useRouter();
const dialog = useDialog();

const dialogProps = {
  modal: true,
  closable: true,
  style: { width: "60rem" },
  breakpoints: { "1024px": "95vw" },
};

const handleEdit = (cliente: ClienteDto) => {
  dialog.open(ModificaClienteDialog, {
    data: { cliente },
    props: {
      ...dialogProps,
      header: "Modifica Cliente",
      style: { width: "30rem" },
    },
  });
};

const handleAssociaUtenti = (cliente: ClienteDto) => {
  dialog.open(AssociaUtentiDialog, {
    // `emits` viene passato al componente con v-bind: vale anche per le prop
    emits: { clienteId: cliente.id },
    props: {
      ...dialogProps,
      header: `Associa utenti: ${cliente.denominazione}`,
    },
  });
};

const handleDocumenti = (cliente: ClienteDto) => {
  router.push({
    name: "/settings/clienti.[id].documenti",
    params: { id: cliente.id },
  });
};

const handleDestinazioni = (cliente: ClienteDto) => {
  dialog.open(DestinazioniDialog, {
    emits: { clienteId: cliente.id },
    props: {
      ...dialogProps,
      header: `Destinazioni: ${cliente.denominazione}`,
    },
  });
};

// ── Eliminazione ────────────────────────────────────────────────────────
const { isAuthorized } = useAuthorization();
const confirm = useConfirm();
const { mutate: deleteCliente } = useDeleteCliente();

const handleDelete = (event: Event, cliente: ClienteDto) => {
  // Il backend non gestisce l'eliminazione di un cliente con ordini collegati
  if (cliente.ordini) {
    sendMessageWarning(
      `${cliente.denominazione} ha degli ordini collegati e non può essere eliminato`,
    );
    return;
  }

  confirm.require({
    target: event.currentTarget as HTMLElement,
    message: `Eliminare il cliente ${cliente.denominazione}? Verranno eliminati anche i suoi documenti e le sue destinazioni.`,
    icon: InfoCircle,
    rejectProps: { label: "Annulla", severity: "secondary", outlined: true },
    acceptProps: { label: "Elimina", severity: "danger" },
    defaultFocus: "reject",
    accept: () =>
      deleteCliente(cliente.id, {
        onSuccess: () => sendMessageSuccess("Cliente eliminato"),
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
    <Column field="codice" header="Codice" sortable />
    <Column field="denominazione" header="Denominazione" sortable />
    <Column field="partitaIva" header="Partita IVA" sortable />
    <Column field="codiceFiscale" header="Codice fiscale" sortable />
    <Column field="email" header="Email" sortable />
    <Column field="users" header="Utenti associati" sortable>
      <template #body="{ data }">
        {{ data?.users?.length }}
      </template>
    </Column>
    <Column field="ordini" header="Ordini" sortable />
    <Column field="destinazioni" header="Destinazioni" sortable />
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
          @click="handleAssociaUtenti(data)"
          v-tooltip="'Associa utenti'"
        >
          <Briefcase></Briefcase>
        </Button>
        <Button
          iconOnly
          severity="secondary"
          rounded
          size="small"
          variant="text"
          @click="handleDocumenti(data)"
          v-tooltip="'Documenti'"
        >
          <Folder></Folder>
        </Button>
        <Button
          iconOnly
          severity="secondary"
          rounded
          size="small"
          variant="text"
          @click="handleDestinazioni(data)"
          v-tooltip="'Destinazioni'"
        >
          <Truck></Truck>
        </Button>
        <Button
          v-if="isAuthorized(Permessi.CUSTOMERS_DELETE)"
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
