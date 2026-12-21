<script setup lang="ts">
import { InfoCircle, PenToSquare, Plus, Trash } from "@primeicons/vue";
import { useConfirm } from "primevue/useconfirm";
import type { NotaDto, TipoNota } from "@/services/api-schema";
import { type NotaFormValues } from "./NotaForm.vue";

/**
 * Elenco delle note di un'entità (articolo, codice articolo, …) con creazione,
 * modifica ed eliminazione. Il form sostituisce l'elenco finché non si salva o
 * si annulla: le note possono essere lunghe e un'edit inline sarebbe scomoda.
 */
const props = defineProps<{
  tipo: TipoNota;
  entityId: number;
}>();

const { data: note, isPending, isError } = useNote(
  () => props.tipo,
  () => props.entityId,
);

const { isAuthorized } = useAuthorization();
const canWrite = computed(() => isAuthorized(Permessi.NOTA.CREATE));
const canDelete = computed(() => isAuthorized(Permessi.NOTA.DELETE));

// Testo completo nella riga espansa; in tabella resta troncato
const expandedRows = ref<Record<number, boolean>>({});

const formatDate = (nota: NotaDto) => {
  const date = nota.dataModifica ?? nota.dataCreazione;
  return date ? useDateFormat(date, "DD/MM/YYYY HH:mm").value : "";
};

// ── Form ────────────────────────────────────────────────────────────────
const isFormOpen = ref(false);
/** Nota in modifica; `undefined` in creazione */
const editing = ref<NotaDto>();

const openForm = (nota?: NotaDto) => {
  editing.value = nota;
  isFormOpen.value = true;
};
const closeForm = () => (isFormOpen.value = false);

const { mutate: createNota, isPending: isCreating } = useCreateNota();
const { mutate: updateNota, isPending: isUpdating } = useUpdateNota();

const onSubmit = (values: NotaFormValues) => {
  if (editing.value) {
    updateNota(
      { idNota: editing.value.id!, body: { ...editing.value, ...values } },
      {
        onSuccess: () => {
          sendMessageSuccess("La nota è stata aggiornata con successo");
          closeForm();
        },
      },
    );
    return;
  }

  createNota(
    { tipo: props.tipo, id: props.entityId, body: values },
    {
      onSuccess: () => {
        sendMessageSuccess("La nota è stata aggiunta con successo");
        closeForm();
      },
    },
  );
};

// ── Eliminazione ────────────────────────────────────────────────────────
// Gruppo dedicato: senza, si aprirebbe anche il ConfirmPopup della pagina sottostante
const CONFIRM_GROUP = "note";

const confirm = useConfirm();
const { mutate: deleteNota } = useDeleteNota();

const handleDelete = (event: Event, nota: NotaDto) => {
  confirm.require({
    group: CONFIRM_GROUP,
    target: event.currentTarget as HTMLElement,
    message: "Eliminare la nota?",
    icon: InfoCircle,
    rejectProps: { label: "Annulla", severity: "secondary", outlined: true },
    acceptProps: { label: "Elimina", severity: "danger" },
    defaultFocus: "reject",
    accept: () =>
      deleteNota(nota.id!, {
        onSuccess: () => sendMessageSuccess("Nota eliminata"),
      }),
  });
};
</script>
<template>
  <NotaForm
    v-if="isFormOpen"
    :nota="editing"
    :loading="isCreating || isUpdating"
    @submit="onSubmit"
    @dismiss="closeForm"
  />
  <Message v-else-if="isError" severity="error">
    Impossibile caricare le note
  </Message>
  <div v-else class="flex flex-col gap-4">
    <Button v-if="canWrite" class="self-end" @click="openForm()">
      <Plus />
      Nuova nota
    </Button>
    <DataTable
      v-model:expandedRows="expandedRows"
      :value="note"
      dataKey="id"
      sortField="dataCreazione"
      :sortOrder="-1"
      stripedRows
      scrollable
      scrollHeight="50vh"
      :loading="isPending"
    >
      <template #empty>Nessuna nota</template>
      <Column expander class="w-12" />
      <Column field="text" header="Testo" class="max-w-md">
        <template #body="{ data }">
          <TruncatedCell :text="data.text" />
        </template>
      </Column>
      <Column field="userCreazione" header="Autore" sortable />
      <Column field="dataCreazione" header="Data" sortable>
        <template #body="{ data }">
          <span
            v-tooltip="data.dataModifica ? 'Modificata' : undefined"
            class="whitespace-nowrap"
          >
            {{ formatDate(data) }}
          </span>
        </template>
      </Column>
      <Column field="shared" header="Condivisa" sortable>
        <template #body="{ data }">
          <Tag
            :value="data.shared ? 'Sì' : 'No'"
            :severity="data.shared ? 'info' : 'secondary'"
          />
        </template>
      </Column>
      <Column v-if="canWrite || canDelete">
        <template #body="{ data }">
          <div class="flex justify-end">
            <Button
              v-if="canWrite"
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
              v-if="canDelete"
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
      <template #expansion="{ data }">
        <p class="whitespace-pre-wrap wrap-anywhere px-4 py-2">
          {{ data.text }}
        </p>
      </template>
    </DataTable>
  </div>
  <ConfirmPopup :group="CONFIRM_GROUP" />
</template>
<style scoped></style>
