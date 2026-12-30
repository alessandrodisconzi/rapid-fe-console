<script setup lang="ts">
import {
  Book,
  Clock,
  EllipsisH,
  ExclamationTriangle,
  FileEdit,
  FilterSlash,
  Folder,
  ListCheck,
  PenToSquare,
  Tags,
  Times,
  Trash,
} from "@primeicons/vue";
import type { Component } from "vue";
import type { DataTableSortMeta } from "primevue/datatable";
import type MenuComponent from "primevue/menu";
import type { MenuItem } from "primevue/menuitem";
import type { ArticoloMinimalDto } from "@/services/api-schema";
import ChecklistProgress from "./ChecklistProgress.vue";
import MatricolaCell from "./MatricolaCell.vue";
import NoteArticoloDialog from "./NoteArticoloDialog.vue";
import CambioStatoDialog from "./CambioStatoDialog.vue";
import NuovoCartellinoDialog from "@/components/cartellini/NuovoCartellinoDialog.vue";
import ModificaArticoloDialog from "./ModificaArticoloDialog.vue";
import ModificaMassivaDialog from "./ModificaMassivaArticoloDialog.vue";

// ── Filtri di ricerca ───────────────────────────────────────────────────
const emptyFilters = () => ({
  matricola: "",
  rifOrdineCliente: null as number[] | null,
  cliente: null as number[] | null,
  codiceArticolo: null as number[] | null,
  dates: [] as Date[] | null,
  dateField: "dataOrdine" as string | undefined,
  stato: null as string[] | null,
});
const filters = ref(emptyFilters());
const resetFilters = () => (filters.value = emptyFilters());

// Solo cifre, ma come testo: le matricole superano la precisione di un number.
// Va agganciata in fase di capture, così InputText legge il valore già ripulito.
const soloCifre = (event: Event) => {
  const input = event.target as HTMLInputElement;
  const cifre = input.value.replace(/\D/g, "");
  if (cifre !== input.value) input.value = cifre;
};

const { data: clienti } = useClienti();
const { data: codiciArticolo } = useCodiciArticolo();
const { data: ordini } = useOrdini();
const stati = Object.values(StatoArticoloUI);

const filterBody = computed<ArticoloFilter>(() => {
  const f = filters.value;

  const ordine =
    f.cliente != null || f.rifOrdineCliente != null
      ? {
          cliente: f.cliente != null ? { id: f.cliente } : undefined,
          id: f.rifOrdineCliente != null ? f.rifOrdineCliente : undefined,
        }
      : undefined;

  return {
    // Ricerca parziale: il backend cerca le matricole che contengono il testo
    matricola: f.matricola || undefined,
    ordine,
    codiceArticolo:
      f.codiceArticolo != null ? { id: f.codiceArticolo } : undefined,
    stato: f.stato ? f.stato : undefined,
    dateFrom: f.dates?.[0] ? toDbTimestamp(dayjs(f.dates[0])) : undefined,
    dateTo: f.dates?.[1] ? toDbTimestamp(dayjs(f.dates[1])) : undefined,
    dateField: f.dateField,
  };
});

const optionsDateField = [
  { label: "Data ordine", value: "dataOrdine" },
  { label: "Data consegna richiesta", value: "dataConsegnaRichiesta" },
  { label: "Data consegna confermata", value: "dataConsegnaConfermata" },
  { label: "Data consegna effettiva", value: "dataConsegnaEffettiva" },
  { label: "Data consegna massima", value: "dataConsegnaMassima" },
];

function preselectDateRange({ from, to }: { from: Date; to: Date }) {
  filters.value.dates = [from, to];
}

const filter = refDebounced(filterBody, 400);
const hasFilters = computed(() =>
  Object.values(filterBody.value).some((v) => v !== undefined),
);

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
} = useArticoliSearchInfinite(filter, sort, 25);

// Tutte le pagine caricate finora, in un'unica lista
const articoli = computed(
  () => result.value?.pages.flatMap((p) => p.content ?? []) ?? [],
);

// Contenitore scrollabile interno della DataTable (presente con `scrollable`)
const table = useTemplateRef<{ $el: HTMLElement }>("table");
const scrollContainer = computed(() =>
  table.value?.$el.querySelector<HTMLElement>(".p-datatable-table-container"),
);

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
const selection = ref<ArticoloMinimalDto[]>([]);
const clearSelection = () => (selection.value = []);

// Cambiati filtri o ordinamento, la selezione potrebbe contenere righe non più visibili
watch([sort, filter], clearSelection);

// ── Azioni ──────────────────────────────────────────────────────────────
// Ogni azione lavora su una lista di articoli: il menu della riga la chiama con
// la sola riga, la barra con la selezione (solo le azioni `massiva`).
type Azione = {
  label: string;
  icon: Component;
  massiva: boolean;
  /** Fuori dal menu della riga (dove c'è già un pulsante dedicato) */
  soloMassiva?: boolean;
  danger?: boolean;
  visible: () => boolean;
  disabled?: (articoli: ArticoloMinimalDto[]) => boolean;
  /** Assente: azione non ancora implementata, mostrata disabilitata */
  run?: (articoli: ArticoloMinimalDto[]) => void;
};

const { isAuthorized } = useAuthorization();
const { isAdmin } = useAuthentication();
const dialog = useDialog();
const router = useRouter();
const confirm = useConfirm();

const apriCambioStato = (articoli: ArticoloMinimalDto[]) => {
  dialog.open(CambioStatoDialog, {
    data: { articoli },
    props: {
      header:
        articoli.length === 1
          ? `Cambio stato: ${articoli[0]?.matricola ?? ""}`
          : `Cambio stato di ${articoli.length} articoli`,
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

const apriModificaMassiva = (articoli: ArticoloMinimalDto[]) => {
  dialog.open(ModificaMassivaDialog, {
    data: { articoli },
    props: {
      header:
        articoli.length === 1
          ? `Modifica articolo: ${articoli[0]?.matricola ?? ""}`
          : `Modifica ${articoli.length} articoli`,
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

const apriNuovoCartellino = (articoli: ArticoloMinimalDto[]) => {
  dialog.open(NuovoCartellinoDialog, {
    data: { articoli },
    props: {
      header:
        articoli.length === 1
          ? `Nuovo cartellino: ${articoli[0]?.matricola ?? ""}`
          : `Nuovo cartellino per ${articoli.length} articoli`,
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

// Cancellazione: operazione delicata, quindi conferma in una modale (non un popup
// ancorato: dal menu della riga il pulsante di riferimento sparisce con il menu)
const CONFIRM_GROUP = "elimina-articoli";
const daEliminare = ref<ArticoloMinimalDto[]>([]);

const { mutate: deleteArticoli } = useDeleteArticoli();
const confermaElimina = (articoli: ArticoloMinimalDto[]) => {
  daEliminare.value = articoli;
  confirm.require({
    group: CONFIRM_GROUP,
    header:
      articoli.length === 1
        ? "Elimina articolo"
        : `Elimina ${articoli.length} articoli`,
    // Il testo vero è nello slot #message, che elenca le matricole
    message: "",
    rejectProps: { label: "Annulla", severity: "secondary", outlined: true },
    acceptProps: { label: "Elimina", severity: "danger" },
    // Su un'azione irreversibile Invio non deve confermare
    defaultFocus: "reject",
    accept: () => {
      const ids = articoli.map((a) => a.id).filter((id) => id != null);
      deleteArticoli(ids, {
        onSuccess: ({ riusciti, falliti }) => {
          clearSelection();
          if (falliti > 0)
            sendMessageWarning(
              `${riusciti} articoli cancellati, ${falliti} non cancellati`,
            );
          else
            sendMessageSuccess(
              riusciti === 1
                ? "Articolo cancellato"
                : `${riusciti} articoli cancellati`,
            );
        },
      });
    },
  });
};

const handleEdit = (articolo: ArticoloMinimalDto) => {
  dialog.open(ModificaArticoloDialog, {
    data: { articoloId: articolo.id },
    props: {
      header: `Modifica articolo: ${articolo.matricola ?? ""}`,
      modal: true,
      closable: true,
      style: { width: "60rem" },
      breakpoints: { "1024px": "95vw" },
    },
  });
};

const handleDocumenti = (articolo: ArticoloMinimalDto) => {
  if (articolo.id != null) router.push(`/articoli/${articolo.id}/documenti`);
};

// Le note operative sono documenti del cliente: scheda Cliente con il filtro già impostato
const handleNoteOperative = (articolo: ArticoloMinimalDto) => {
  if (articolo.id == null) return;
  router.push({
    path: `/articoli/${articolo.id}/documenti`,
    query: { tab: "cliente", tipo: "NOTE_OPERATIVE" },
  });
};

const handleNote = (articolo: ArticoloMinimalDto) => {
  dialog.open(NoteArticoloDialog, {
    data: { articoloId: articolo.id },
    props: {
      header: `Note: ${articolo.matricola ?? ""}`,
      modal: true,
      closable: true,
      style: { width: "60rem" },
      breakpoints: { "1024px": "95vw" },
    },
  });
};

// Un articolo evaso può essere modificato solo da un amministratore
const conEvasiBloccati = (articoli: ArticoloMinimalDto[]) =>
  !isAdmin.value && articoli.some((a) => a.stato === StatoArticolo.EVASO);

const azioni: Azione[] = [
  {
    label: "Modifica",
    icon: PenToSquare,
    massiva: true,
    soloMassiva: true,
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
    label: "Aggiungi cartellino",
    icon: Clock,
    massiva: true,
    visible: () =>
      isAuthorized(Permessi.CARTELLINO.PRODUZIONE.ADD) ||
      isAuthorized(Permessi.CARTELLINO.COLLAUDO.ADD),
    run: apriNuovoCartellino,
  },
  {
    label: "Aggiungi N.C.",
    icon: ExclamationTriangle,
    massiva: false,
    visible: () => isAuthorized(Permessi.NC.CREATE),
    run: ([articolo]) =>
      articolo?.id != null &&
      router.push({
        path: "/non-conformita/crea",
        query: { articolo: articolo.id },
      }),
  },
  {
    label: "Cambio stato",
    icon: Tags,
    massiva: true,
    visible: () => isAuthorized(Permessi.ARTICOLO.UPDATE),
    disabled: conEvasiBloccati,
    run: apriCambioStato,
  },
  {
    label: "Checklist",
    icon: ListCheck,
    massiva: false,
    visible: () => true,
    run: ([articolo]) =>
      articolo?.id != null && router.push(`/articoli/${articolo.id}/checklist`),
  },
  {
    label: "Elimina",
    icon: Trash,
    massiva: true,
    danger: true,
    visible: () => isAuthorized(Permessi.ARTICOLO.DELETE),
    run: confermaElimina,
  },
];

const isDisabled = (azione: Azione, articoli: ArticoloMinimalDto[]) =>
  !azione.run || (azione.disabled?.(articoli) ?? false);

const azioniMassive = computed(() =>
  azioni.filter((a) => a.massiva && a.visible()),
);

// ── Menu della riga ─────────────────────────────────────────────────────
// Un solo menu per tutta la tabella: le voci si ricostruiscono sulla riga cliccata
const menuRef = useTemplateRef<InstanceType<typeof MenuComponent>>("menuRef");
const menuItems = ref<MenuItem[]>([]);

function toggleMenu(event: Event, articolo: ArticoloMinimalDto) {
  menuItems.value = azioni
    .filter((a) => !a.soloMassiva && a.visible())
    .map((a) => ({
      label: a.label,
      icon: a.icon,
      disabled: isDisabled(a, [articolo]),
      // `class` finisce sul <li>: il colore va forzato su content/label/icona interni
      class: a.danger ? "**:text-red-500! dark:**:text-red-400!" : undefined,
      command: () => a.run?.([articolo]),
    }));
  menuRef.value?.toggle(event);
}
</script>
<template>
  <DataTable
    ref="table"
    :value="articoli"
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
          :disabled="isDisabled(azione, selection)"
          @click="azione.run?.(selection)"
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
        <InputGroup class="w-auto!">
          <Select
            v-model="filters.dateField"
            :options="optionsDateField"
            defaultValue="dataOrdine"
            placeholder="Campo data"
            optionLabel="label"
            optionValue="value"
            :showClear="false"
            class="border-r-0! w-60!"
            :fluid="false"
          />
          <DatePicker
            v-model="filters.dates"
            selectionMode="range"
            :manualInput="false"
            :showButtonBar="true"
            :numberOfMonths="2"
            class="w-60!"
            :fluid="false"
          >
            <template #buttonbar="{ todayCallback, clearCallback }">
              <c-date-picker-button-bar
                @preselectDateRange="preselectDateRange"
                @today="() => todayCallback"
                @clear="() => clearCallback"
              /> </template
          ></DatePicker>
        </InputGroup>
        <InputText
          v-model="filters.matricola"
          placeholder="Matricola"
          aria-label="Matricola"
          inputmode="numeric"
          autocomplete="off"
          class="w-48"
          @input.capture="soloCifre"
        />
        <Select
          v-model="filters.cliente"
          :options="clienti"
          optionLabel="denominazione"
          optionValue="id"
          placeholder="Cliente"
          filter
          showClear
          fluid
          class="w-60"
          multiple
          checkmark
        />
        <Select
          v-model="filters.codiceArticolo"
          :options="codiciArticolo"
          optionLabel="codice"
          optionValue="id"
          placeholder="Codice Articolo"
          filter
          showClear
          fluid
          class="w-60"
          multiple
          checkmark
        />
        <Select
          v-model="filters.rifOrdineCliente"
          :options="ordini"
          optionLabel="rifOrdineCliente"
          optionValue="id"
          placeholder="Rif. Ordine Cliente"
          filter
          showClear
          fluid
          class="w-60"
          multiple
          checkmark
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
          multiple
          checkmark
        />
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
    <Column field="matricola" header="Matricola" sortable>
      <template #body="{ data }">
        <MatricolaCell :articolo="data" />
      </template>
    </Column>
    <Column field="stato" header="Stato" sortable>
      <template #body="{ data }">
        <Tag
          v-if="data.stato"
          :value="StatoArticoloUI[data.stato]?.title ?? data.stato"
          :class="StatoArticoloUI[data.stato]?.twClass"
        />
      </template>
    </Column>
    <Column field="noteOperative" header="Note Operative" sortable>
      <template #body="{ data }">
        <Button
          v-if="data.noteOperative"
          iconOnly
          severity="secondary"
          rounded
          size="small"
          variant="text"
          :disabled="!isAuthorized(Permessi.DOCUMENTI.NOTE_OPERATIVE.READ)"
          @click="handleNoteOperative(data)"
          v-tooltip="'Note operative del cliente'"
          aria-label="Note operative del cliente"
        >
          <Book />
        </Button>
      </template>
    </Column>
    <Column field="checklist" header="Checklist" sortable>
      <template #body="{ data }">
        <ChecklistProgress
          v-if="data.id != null"
          :idArticolo="data.id"
          :checklist="data.checklist"
        />
      </template>
    </Column>
    <Column field="codiceArticolo" header="Codice Articolo" sortable />
    <Column
      field="descrizioneArticolo"
      header="Descrizione"
      sortable
      class="min-w-25! max-w-48!"
    >
      <template #body="{ data }">
        <span v-if="data.descrizioneArticolo">
          <TruncatedCell :text="data.descrizioneArticolo"
        /></span>
      </template>
    </Column>
    <Column field="cliente" header="Cliente" sortable />
    <Column field="rifOrdineCliente" header="Rif. Ordine Cliente" sortable />
    <Column field="dataOrdine" header="Data ordine" sortable>
      <template #body="{ data }">
        <span v-if="data.dataOrdine">
          {{ useDateFormat(data.dataOrdine, "DD/MM/YYYY") }}
        </span>
      </template>
    </Column>
    <Column field="documenti" header="Documenti" sortable />
    <Column field="cartellini" header="Tempo lavorazione" sortable>
      <template #body="{ data }">
        <span v-if="data.cartellini">
          {{ formatDuration(data.cartellini, "secondi", "compact") }}
        </span>
      </template>
    </Column>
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
          @click="handleDocumenti(data)"
          v-tooltip="'Documenti'"
        >
          <Folder></Folder>
        </Button>
        <Button
          v-if="isAuthorized(Permessi.NOTA.READ)"
          iconOnly
          severity="secondary"
          rounded
          size="small"
          variant="text"
          @click="handleNote(data)"
          v-tooltip="'Note'"
        >
          <FileEdit></FileEdit>
        </Button>
        <Button
          iconOnly
          v-tooltip="'Opzioni'"
          aria-label="Opzioni"
          rounded
          severity="primary"
          variant="text"
          size="medium"
          @click="toggleMenu($event, data)"
        >
          <EllipsisH />
        </Button>
      </template>
    </Column>
    <template #footer>
      <div class="text-sm text-muted-color">
        <span v-if="isFetchingNextPage">Caricamento…</span>
        <span v-else>
          {{ articoli.length }} di
          {{ result?.pages[0]?.page?.totalElements ?? 0 }} articoli
        </span>
      </div>
    </template>
  </DataTable>
  <Menu ref="menuRef" :model="menuItems" popup class="w-44" />
  <ConfirmDialog :group="CONFIRM_GROUP" class="w-120 max-w-[95vw]">
    <template #message>
      <div class="flex gap-4">
        <ExclamationTriangle class="shrink-0 text-red-500 text-2xl" />
        <div class="flex flex-col gap-2">
          <p v-if="daEliminare.length === 1">
            Vuoi eliminare l'articolo
            <strong>{{ daEliminare[0]?.matricola }}</strong
            >?
          </p>
          <template v-else>
            <p>
              Vuoi eliminare <strong>{{ daEliminare.length }} articoli</strong>?
            </p>
            <p class="text-sm text-muted-color max-h-32 overflow-auto">
              {{ daEliminare.map((a) => a.matricola).join(", ") }}
            </p>
          </template>
          <p class="text-sm">L'operazione non può essere annullata.</p>
        </div>
      </div>
    </template>
  </ConfirmDialog>
</template>
<style scoped></style>
