<script setup lang="ts">
import { InfoCircle, Refresh } from "@primeicons/vue";
import type { DataTableCellEditCompleteEvent } from "primevue/datatable";
import type { Standard } from "@/services/api-schema";

const { data: standard, isPending, isError } = useStandardPianificazione();

// ── Filtri (l'elenco arriva completo dal backend) ───────────────────────
const testo = ref("");
const soloMancanti = ref(false);

const righe = computed(() => {
  const t = testo.value.trim().toLowerCase();
  return (standard.value ?? []).filter(
    (s) =>
      (!soloMancanti.value || !s.standardOre) &&
      (!t ||
        s.codice?.toLowerCase().includes(t) ||
        s.cliente?.toLowerCase().includes(t)),
  );
});

const formatOre = (secondi?: number) =>
  secondi == null
    ? "—"
    : `${(secondi / 3600).toLocaleString("it-IT", { maximumFractionDigits: 1 })} h`;

// ── Modifica delle ore ──────────────────────────────────────────────────
const { mutate: aggiorna } = useUpdateStandardPianificazione();

const onCellEdit = ({
  data,
  newValue,
}: DataTableCellEditCompleteEvent<Standard>) => {
  // Lo standard si può cambiare ma non svuotare
  if (!newValue || newValue === data.standardOre || data.codiceId == null)
    return;
  aggiorna(
    { id: data.codiceId, ore: newValue },
    {
      onSuccess: () =>
        sendMessageSuccess(`Ore standard di ${data.codice} aggiornate`),
    },
  );
};

// ── Inizializzazione ────────────────────────────────────────────────────
const confirm = useConfirm();
const { mutate: inizializza, isPending: isInizializzando } =
  useInizializzaStandard();

const handleInizializza = (event: Event) =>
  confirm.require({
    target: event.currentTarget as HTMLElement,
    message:
      "Compilare gli standard mancanti con la media storica? Quelli già presenti non cambiano.",
    icon: InfoCircle,
    rejectProps: { label: "Annulla", severity: "secondary", outlined: true },
    acceptProps: { label: "Inizializza" },
    accept: () =>
      inizializza(undefined, {
        onSuccess: (n) =>
          sendMessageSuccess(
            n === 1 ? "1 standard compilato" : `${n} standard compilati`,
          ),
      }),
  });
</script>

<template>
  <Message v-if="isError" severity="error" class="mb-3">
    Impossibile caricare le ore standard.
  </Message>
  <div class="mb-3 flex flex-wrap items-center justify-between gap-3">
    <div class="flex flex-wrap items-center gap-4">
      <InputText
        v-model="testo"
        placeholder="Cerca codice o cliente"
        aria-label="Cerca codice o cliente"
        class="w-72"
      />
      <div class="flex items-center gap-2">
        <Checkbox v-model="soloMancanti" inputId="soloMancanti" binary />
        <Label for="soloMancanti">Solo senza standard</Label>
      </div>
    </div>
    <Button
      severity="secondary"
      :loading="isInizializzando"
      @click="handleInizializza"
    >
      <Refresh />
      Inizializza mancanti
    </Button>
  </div>
  <DataTable
    :value="righe"
    dataKey="codiceId"
    editMode="cell"
    removableSort
    stripedRows
    paginator
    :rows="50"
    :rowsPerPageOptions="[25, 50, 100]"
    scrollable
    scrollHeight="calc(100vh - 26rem)"
    :loading="isPending"
    @cell-edit-complete="onCellEdit"
  >
    <template #empty>Nessun codice articolo trovato.</template>
    <Column field="codice" header="Codice articolo" sortable />
    <Column field="cliente" header="Cliente" sortable />
    <Column field="mediaSecondi" header="Media storica" sortable>
      <template #body="{ data }">{{ formatOre(data.mediaSecondi) }}</template>
    </Column>
    <Column
      field="standardOre"
      header="Ore standard"
      sortable
      class="w-52 cursor-pointer"
    >
      <template #body="{ data }">
        <span v-if="data.standardOre">{{ data.standardOre }} h</span>
        <span v-else class="text-muted-color">Da impostare</span>
      </template>
      <template #editor="{ data, field }">
        <InputNumber
          v-model="data[field]"
          :min="1"
          suffix=" h"
          size="small"
          aria-label="Ore standard"
          autofocus
          fluid
        />
      </template>
    </Column>
  </DataTable>
  <small class="text-muted-color mt-2 block">
    Clicca sulle ore standard per modificarle, Invio per salvare.
  </small>
  <ConfirmPopup />
</template>
