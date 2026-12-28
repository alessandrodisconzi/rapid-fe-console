<script setup lang="ts">
import { useInfiniteScroll } from "@vueuse/core";
import type { Component } from "vue";
import type { DataTableSortMeta } from "primevue/datatable";
import type {
  ClienteDto,
  OrdineDto,
  OrdineMinimalDto,
} from "@/services/api-schema";
import {
  ExclamationTriangle,
  FilterSlash,
  PenToSquare,
  Tags,
  Times,
  Trash,
} from "@primeicons/vue";
import CambioStatoOrdineDialog from "./CambioStatoOrdineDialog.vue";
import ModificaMassivaOrdineDialog from "./ModificaMassivaOrdineDialog.vue";
import ModificaOrdineDialog from "./ModificaOrdineDialog.vue";

// ── Filtri di ricerca ───────────────────────────────────────────────────
const emptyFilters = () => ({
  numeroOrdine: "",
  rifOrdineCliente: "",
  cliente: null as ClienteDto | null,
  stato: null as string | null,
  dataOrdine: null as Date | null,
});
const filters = ref(emptyFilters());
const resetFilters = () => (filters.value = emptyFilters());

const { data: clienti } = useClienti();
const stati = Object.values(StatoOrdineUI);

// Body per il backend: solo i campi valorizzati (OrdineDTO come filtro per esempio)
const filterBody = computed<OrdineDto>(() => {
  const f = filters.value;
  return {
    numeroOrdine: f.numeroOrdine.trim() || undefined,
    rifOrdineCliente: f.rifOrdineCliente.trim() || undefined,
    cliente: f.cliente ? { id: f.cliente.id } : undefined,
    stato: f.stato ?? undefined,
    dataOrdine: f.dataOrdine
      ? dayjs(f.dataOrdine).format("YYYY-MM-DD")
      : undefined,
  };
});
// Debounce per non lanciare una ricerca a ogni tasto premuto
const filter = refDebounced(filterBody, 400);
const hasFilters = computed(() =>
  Object.values(filterBody.value).some((v) => v !== undefined),
);

// Ordinamento multiplo (Ctrl/Cmd+click per aggiungere colonne), eseguito dal backend
const multiSortMeta = ref<DataTableSortMeta[]>([]);
const sort = computed(() =>
  multiSortMeta.value.map(
    (s) => `${String(s.field)},${s.order === -1 ? "desc" : "asc"}`,
  ),
);

const {
  data: result,
  isPending,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
} = useOrdiniSearchInfinite(filter, sort, 25);

// Tutte le pagine caricate finora, in un'unica lista
const ordini = computed(
  () => result.value?.pages.flatMap((p) => p.content ?? []) ?? [],
);

// Contenitore scrollabile interno della DataTable (presente con `scrollable`)
const table = useTemplateRef<{ $el: HTMLElement }>("table");
const scrollContainer = computed(() =>
  table.value?.$el.querySelector<HTMLElement>(".p-datatable-table-container"),
);

// Cambiando ordinamento o filtri la lista riparte da pagina 0: torna in cima
watch([sort, filter], () => scrollContainer.value?.scrollTo({ top: 0 }));

// Arrivati a 100px dal fondo carica la pagina successiva
useInfiniteScroll(
  scrollContainer,
  async () => {
    if (!isFetchingNextPage.value) await fetchNextPage();
  },
  {
    distance: 100,
    canLoadMore: () => !!hasNextPage.value,
  },
);

// ── Selezione ───────────────────────────────────────────────────────────
// Con lo scroll infinito "seleziona tutto" prende solo le righe già caricate
const selection = ref<OrdineMinimalDto[]>([]);
const clearSelection = () => (selection.value = []);

// Cambiati filtri o ordinamento, la selezione potrebbe contenere righe non più visibili
watch([sort, filter], clearSelection);

// ── Azioni ──────────────────────────────────────────────────────────────
// Azioni massive della barra; cambio stato ed elimina sono le stesse funzioni
// dei pulsanti della riga, chiamate con la sola riga.
type Azione = {
  label: string;
  icon: Component;
  danger?: boolean;
  visible: () => boolean;
  disabled?: (ordini: OrdineMinimalDto[]) => boolean;
  run: (ordini: OrdineMinimalDto[]) => void;
};

// Non esistono permessi specifici per gli ordini: valgono quelli degli articoli
const { isAuthorized } = useAuthorization();
const { isAdmin } = useAuthentication();
const dialog = useDialog();
const confirm = useConfirm();

// Un ordine evaso può essere modificato solo da un amministratore
const conEvasiBloccati = (ordini: OrdineMinimalDto[]) =>
  !isAdmin.value && ordini.some((o) => o.stato === "EVASO");

const handleEdit = (ordine: OrdineMinimalDto) => {
  dialog.open(ModificaOrdineDialog, {
    data: { ordineId: ordine.id },
    props: {
      header: `Modifica ordine: ${ordine.numeroOrdine ?? ""}`,
      modal: true,
      closable: true,
      style: { width: "60rem" },
      breakpoints: { "1024px": "95vw" },
    },
  });
};

const apriModificaMassiva = (ordini: OrdineMinimalDto[]) => {
  dialog.open(ModificaMassivaOrdineDialog, {
    data: { ordini },
    props: {
      header:
        ordini.length === 1
          ? `Modifica ordine: ${ordini[0]?.numeroOrdine ?? ""}`
          : `Modifica ${ordini.length} ordini`,
      modal: true,
      closable: true,
      style: { width: "50rem" },
      breakpoints: { "1024px": "95vw" },
    },
    onClose: (opt) => {
      if (opt?.data?.saved) clearSelection();
    },
  });
};

const apriCambioStato = (ordini: OrdineMinimalDto[]) => {
  dialog.open(CambioStatoOrdineDialog, {
    data: { ordini },
    props: {
      header:
        ordini.length === 1
          ? `Cambio stato: ${ordini[0]?.numeroOrdine ?? ""}`
          : `Cambio stato di ${ordini.length} ordini`,
      modal: true,
      closable: true,
      style: { width: "30rem" },
      breakpoints: { "640px": "95vw" },
    },
    onClose: (opt) => {
      if (opt?.data?.saved) clearSelection();
    },
  });
};

const CONFIRM_GROUP = "elimina-ordini";
const daEliminare = ref<OrdineMinimalDto[]>([]);

const { mutate: deleteOrdini } = useDeleteOrdini();
const confermaElimina = (ordini: OrdineMinimalDto[]) => {
  daEliminare.value = ordini;
  confirm.require({
    group: CONFIRM_GROUP,
    header:
      ordini.length === 1 ? "Elimina ordine" : `Elimina ${ordini.length} ordini`,
    // Il testo vero è nello slot #message, che elenca i numeri d'ordine
    message: "",
    rejectProps: { label: "Annulla", severity: "secondary", outlined: true },
    acceptProps: { label: "Elimina", severity: "danger" },
    // Su un'azione irreversibile Invio non deve confermare
    defaultFocus: "reject",
    accept: () => {
      const ids = ordini.map((o) => o.id).filter((id) => id != null);
      deleteOrdini(ids, {
        onSuccess: ({ riusciti, falliti }) => {
          clearSelection();
          if (falliti > 0)
            sendMessageWarning(
              `${riusciti} ordini cancellati, ${falliti} non cancellati`,
            );
          else
            sendMessageSuccess(
              riusciti === 1
                ? "Ordine cancellato"
                : `${riusciti} ordini cancellati`,
            );
        },
      });
    },
  });
};

const azioni: Azione[] = [
  {
    label: "Modifica",
    icon: PenToSquare,
    visible: () =>
      [
        Permessi.ARTICOLO.UPDATE,
        Permessi.ARTICOLO.DATA_CONSEGNA.RICHIESTA.UPDATE,
        Permessi.ARTICOLO.DATA_CONSEGNA.STIMATA.UPDATE,
      ].some((p) => isAuthorized(p)) ||
      (isAuthorized(Permessi.ARTICOLO.DATA_CONSEGNA.MASSIMA.READ) &&
        isAuthorized(Permessi.ARTICOLO.DATA_CONSEGNA.MASSIMA.UPDATE)),
    disabled: conEvasiBloccati,
    run: apriModificaMassiva,
  },
  {
    label: "Cambio stato",
    icon: Tags,
    visible: () => isAuthorized(Permessi.ARTICOLO.UPDATE),
    disabled: conEvasiBloccati,
    run: apriCambioStato,
  },
  {
    label: "Elimina",
    icon: Trash,
    danger: true,
    visible: () => isAuthorized(Permessi.ARTICOLO.DELETE),
    run: confermaElimina,
  },
];

const azioniMassive = computed(() => azioni.filter((a) => a.visible()));
</script>
<template>
  <DataTable
    ref="table"
    :value="ordini"
    v-model:selection="selection"
    dataKey="id"
    lazy
    sortMode="multiple"
    removableSort
    v-model:multiSortMeta="multiSortMeta"
    stripedRows
    scrollable
    scrollHeight="calc(100vh - 18rem)"
    :loading="isPending"
  >
    <template #header>
      <!-- Con righe selezionate la barra dei filtri lascia il posto alle azioni massive -->
      <div v-if="selection.length" class="flex flex-wrap items-center gap-3">
        <span class="font-medium">
          {{ selection.length }}
          {{ selection.length === 1 ? "selezionato" : "selezionati" }}
        </span>
        <Button
          v-for="azione in azioniMassive"
          :key="azione.label"
          type="button"
          variant="outlined"
          size="small"
          :severity="azione.danger ? 'danger' : undefined"
          :disabled="azione.disabled?.(selection)"
          @click="azione.run(selection)"
        >
          <component :is="azione.icon" />
          {{ azione.label }}
        </Button>
        <Button
          type="button"
          variant="text"
          severity="secondary"
          size="small"
          class="ml-auto"
          @click="clearSelection"
        >
          <Times />
          Annulla selezione
        </Button>
      </div>
      <div v-else class="flex flex-wrap gap-3">
        <!-- <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6"> -->
        <Select
          v-model="filters.cliente"
          :options="clienti ?? []"
          optionLabel="denominazione"
          placeholder="Cliente"
          filter
          showClear
          fluid
          class="w-60"
        />
        <InputText
          v-model="filters.numeroOrdine"
          placeholder="Numero ordine"
          class="w-48"
        />
        <InputText
          v-model="filters.rifOrdineCliente"
          placeholder="Rif. ordine cliente"
          class="w-48"
        />
        <DatePicker
          v-model="filters.dataOrdine"
          placeholder="Data ordine"
          showClear
          :fluid="false"
          class="w-48!"
        />
        <Select
          v-model="filters.stato"
          :options="stati"
          optionLabel="title"
          optionValue="value"
          placeholder="Stato"
          showClear
          fluid
          class="max-w-48"
        />

        <!-- <Button
          label="Azzera filtri"
          severity="secondary"
          variant="outlined"
          :disabled="!hasFilters"
          @click="resetFilters"
        /> -->
        <Button
          type="button"
          variant="outlined"
          size="small"
          :disabled="!hasFilters"
          @click="resetFilters"
        >
          <FilterSlash />
          Azzera filtri
        </Button>
      </div>
    </template>
    <Column selectionMode="multiple" headerStyle="width: 3rem" />
    <Column field="cliente" header="Cliente" sortable />
    <Column field="numeroOrdine" header="Numero Ordine" sortable />
    <Column field="rifOrdineCliente" header="Rif. Ordine Cliente" sortable />
    <Column field="dataOrdine" header="Data Ordine" sortable>
      <template #body="{ data }">
        <span v-if="data.dataOrdine">
          {{ useDateFormat(data.dataOrdine, "DD/MM/YYYY") }}
        </span>
      </template>
    </Column>
    <Column
      field="dataConsegnaRichiesta"
      header="Data Consegna Richiesta"
      sortable
    >
      <template #body="{ data }">
        <span v-if="data.dataConsegnaRichiesta">
          {{ useDateFormat(data.dataConsegnaRichiesta, "DD/MM/YYYY") }}
        </span>
      </template>
    </Column>
    <Column field="dataConsegnaStimata" header="Data Consegna Stimata" sortable>
      <template #body="{ data }">
        <span v-if="data.dataConsegnaStimata">
          {{ useDateFormat(data.dataConsegnaStimata, "DD/MM/YYYY") }}
        </span>
      </template>
    </Column>
    <Column
      field="dataConsegnaEffettiva"
      header="Data Consegna Effettiva"
      sortable
    >
      <template #body="{ data }">
        <span v-if="data.dataConsegnaEffettiva">
          {{ useDateFormat(data.dataConsegnaEffettiva, "DD/MM/YYYY") }}
        </span>
      </template>
    </Column>
    <Column field="dataConsegnaMassima" header="Data Consegna Massima" sortable>
      <template #body="{ data }">
        <span v-if="data.dataConsegnaMassima">
          {{ useDateFormat(data.dataConsegnaMassima, "DD/MM/YYYY") }}
        </span>
      </template>
    </Column>
    <Column field="stato" header="Stato" sortable>
      <template #body="{ data }">
        <Tag
          v-if="data.stato"
          :value="StatoOrdineUI[data.stato]?.title ?? data.stato"
          :class="StatoOrdineUI[data.stato]?.twClass"
        >
        </Tag>
      </template>
    </Column>
    <Column field="progress" header="Completamento" sortable>
      <template #body="{ data }">
        <ProgressBar
          :value="
            data.articoliTotali
              ? Math.round((data.articoliEvasi / data.articoliTotali) * 100)
              : 0
          "
        />
      </template>
    </Column>
    <Column bodyClass="whitespace-nowrap">
      <template #body="{ data }">
        <Button
          iconOnly
          severity="secondary"
          rounded
          size="small"
          variant="text"
          @click="handleEdit(data)"
          v-tooltip="'Modifica'"
          aria-label="Modifica"
        >
          <PenToSquare />
        </Button>
        <Button
          v-if="isAuthorized(Permessi.ARTICOLO.UPDATE)"
          iconOnly
          severity="secondary"
          rounded
          size="small"
          variant="text"
          :disabled="conEvasiBloccati([data])"
          @click="apriCambioStato([data])"
          v-tooltip="'Cambio stato'"
          aria-label="Cambio stato"
        >
          <Tags />
        </Button>
        <Button
          v-if="isAuthorized(Permessi.ARTICOLO.DELETE)"
          iconOnly
          severity="danger"
          rounded
          size="small"
          variant="text"
          @click="confermaElimina([data])"
          v-tooltip="'Elimina'"
          aria-label="Elimina"
        >
          <Trash />
        </Button>
      </template>
    </Column>
    <template #footer>
      <div class="text-sm text-muted-color">
        <span v-if="isFetchingNextPage">Caricamento…</span>
        <span v-else>
          {{ ordini.length }} di
          {{ result?.pages[0]?.page?.totalElements ?? 0 }} ordini
        </span>
      </div>
    </template>
  </DataTable>
  <ConfirmDialog :group="CONFIRM_GROUP" class="w-120 max-w-[95vw]">
    <template #message>
      <div class="flex gap-4">
        <ExclamationTriangle class="shrink-0 text-red-500 text-2xl" />
        <div class="flex flex-col gap-2">
          <p v-if="daEliminare.length === 1">
            Vuoi eliminare l'ordine
            <strong>{{ daEliminare[0]?.numeroOrdine }}</strong
            >?
          </p>
          <template v-else>
            <p>
              Vuoi eliminare <strong>{{ daEliminare.length }} ordini</strong>?
            </p>
            <p class="text-sm text-muted-color max-h-32 overflow-auto">
              {{ daEliminare.map((o) => o.numeroOrdine).join(", ") }}
            </p>
          </template>
          <p class="text-sm">
            Verranno eliminati anche <strong>tutti gli articoli</strong> e i
            documenti collegati. L'operazione non può essere annullata.
          </p>
        </div>
      </div>
    </template>
  </ConfirmDialog>
</template>
<style scoped></style>
