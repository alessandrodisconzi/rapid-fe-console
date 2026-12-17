<script setup lang="ts">
import { InfoCircle, PenToSquare, Plus, Trash } from "@primeicons/vue";
import { useConfirm } from "primevue/useconfirm";
import type { DestinazioneDto } from "@/services/api-schema";
import { type DestinazioneFormValues } from "./DestinazioneForm.vue";

const props = defineProps<{ clienteId: number }>();

const {
  data: destinazioni,
  isPending,
  isError,
} = useDestinazioniByCliente(() => props.clienteId);

// ── Form: sostituisce l'elenco finché non si salva o si annulla ─────────
const isFormOpen = ref(false);
/** Destinazione in modifica; `undefined` in creazione */
const editing = ref<DestinazioneDto>();

const openForm = (destinazione?: DestinazioneDto) => {
  editing.value = destinazione;
  isFormOpen.value = true;
};
const closeForm = () => (isFormOpen.value = false);

const { mutate: createDestinazione, isPending: isCreating } =
  useCreateDestinazione();
const { mutate: updateDestinazione, isPending: isUpdating } =
  useUpdateDestinazione();

const onSubmit = (values: DestinazioneFormValues) => {
  if (editing.value) {
    updateDestinazione(
      // Si parte dalla destinazione esistente: senza `predefinito` il backend lo azzera
      { id: editing.value.id!, body: { ...editing.value, ...values } },
      {
        onSuccess: () => {
          sendMessageSuccess("La destinazione è stata aggiornata con successo");
          closeForm();
        },
      },
    );
    return;
  }

  createDestinazione(
    { idCliente: props.clienteId, body: values },
    {
      onSuccess: () => {
        sendMessageSuccess("La destinazione è stata creata con successo");
        closeForm();
      },
    },
  );
};

// ── Eliminazione ────────────────────────────────────────────────────────
// Gruppo dedicato: senza, si aprirebbe anche il ConfirmPopup della pagina sottostante
const CONFIRM_GROUP = "destinazioni";

const confirm = useConfirm();
const { mutate: deleteDestinazione } = useDeleteDestinazione();

const handleDelete = (event: Event, destinazione: DestinazioneDto) => {
  confirm.require({
    group: CONFIRM_GROUP,
    target: event.currentTarget as HTMLElement,
    message: `Eliminare la destinazione ${destinazione.anagraficaCliente}?`,
    icon: InfoCircle,
    rejectProps: { label: "Annulla", severity: "secondary", outlined: true },
    acceptProps: { label: "Elimina", severity: "danger" },
    defaultFocus: "reject",
    accept: () =>
      deleteDestinazione(destinazione.id!, {
        onSuccess: () => sendMessageSuccess("Destinazione eliminata"),
      }),
  });
};
</script>
<template>
  <DestinazioneForm
    v-if="isFormOpen"
    :destinazione="editing"
    :loading="isCreating || isUpdating"
    @submit="onSubmit"
    @dismiss="closeForm"
  />
  <Message v-else-if="isError" severity="error">
    Impossibile caricare le destinazioni
  </Message>
  <div v-else class="flex flex-col gap-4">
    <Button class="self-end" @click="openForm()">
      <Plus />
      Nuova destinazione
    </Button>
    <DataTable
      :value="destinazioni"
      dataKey="id"
      stripedRows
      scrollable
      scrollHeight="50vh"
      :loading="isPending"
    >
      <template #empty>Nessuna destinazione</template>
      <Column field="anagraficaCliente" header="Destinazione" sortable>
        <template #body="{ data }">
          <div class="flex items-center gap-2">
            <span>{{ data.anagraficaCliente }}</span>
            <Tag v-if="data.predefinito" value="Predefinita" severity="info" />
          </div>
        </template>
      </Column>
      <Column field="indirizzo" header="Indirizzo" sortable />
      <Column field="comune" header="Comune" sortable />
      <Column field="cap" header="CAP" sortable />
      <Column field="provincia" header="Provincia" sortable />
      <Column>
        <template #body="{ data }">
          <div class="flex justify-end">
            <Button
              iconOnly
              severity="secondary"
              rounded
              size="small"
              variant="text"
              @click="openForm(data)"
              v-tooltip="'Modifica'"
            >
              <PenToSquare></PenToSquare>
            </Button>
            <Button
              v-if="!data.predefinito"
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
          </div>
        </template>
      </Column>
    </DataTable>
  </div>
  <ConfirmPopup :group="CONFIRM_GROUP" />
</template>
<style scoped></style>
