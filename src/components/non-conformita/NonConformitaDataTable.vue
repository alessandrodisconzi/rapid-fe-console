<script setup lang="ts">
import {
  TipoNonConformita,
  type ArticoloNonConformitaFilter,
  type ArticoloNonConformitaMinimalDto,
} from "@/services/api-schema";
import {
  EllipsisH,
  ExclamationTriangle,
  FilterSlash,
  Folder,
  PenToSquare,
  Send,
  Times,
  Trash,
} from "@primeicons/vue";
import { capitalize } from "lodash-es";
import type { Component } from "vue";
import type { DataTableSortMeta } from "primevue/datatable";
import type MenuComponent from "primevue/menu";
import type { MenuItem } from "primevue/menuitem";
import ModificaNcDialog from "./ModificaNcDialog.vue";
import SegnalaNcDialog from "./SegnalaNcDialog.vue";

// ── Filtri di ricerca ───────────────────────────────────────────────────
const emptyFilters = () => ({
  cliente: null as number[] | null,
  dates: [] as Date[] | null,
  //   dateField: "dataInserimento" as string | undefined,
  tipo: null as TipoNonConformita | null,
});
const filters = ref(emptyFilters());
const resetFilters = () => (filters.value = emptyFilters());

const { data: clienti } = useClienti();

const filterBody = computed<ArticoloNonConformitaFilter>(() => {
  const f = filters.value;

  const ordine =
    f.cliente != null
      ? {
          cliente: f.cliente != null ? { id: f.cliente } : undefined,
        }
      : undefined;

  return {
    articolo: { ordine },
    tipo: f.tipo ? f.tipo : undefined,
    dateFrom: f.dates?.[0] ? toDbTimestamp(dayjs(f.dates[0])) : undefined,
    dateTo: f.dates?.[1] ? toDbTimestamp(dayjs(f.dates[1])) : undefined,
    dateField: "dataCreazione",
  };
});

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
} = useNcSearchInfinite(filter, sort, 25);

// Tutte le pagine caricate finora, in un'unica lista
const non_conformita = computed(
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

const optionsTipo = [
  { label: "Esterna", value: TipoNonConformita.ESTERNA },
  { label: "Interna", value: TipoNonConformita.INTERNA },
];

// ── Selezione ───────────────────────────────────────────────────────────
// Con lo scroll infinito "seleziona tutto" prende solo le righe già caricate
const selection = ref<ArticoloNonConformitaMinimalDto[]>([]);
const clearSelection = () => (selection.value = []);

// Cambiati filtri o ordinamento, la selezione potrebbe contenere righe non più visibili
watch([sort, filter], clearSelection);

// ── Azioni ──────────────────────────────────────────────────────────────
const { isAuthorized } = useAuthorization();
const dialog = useDialog();
const router = useRouter();
const confirm = useConfirm();

const handleEdit = (nc: ArticoloNonConformitaMinimalDto) => {
  dialog.open(ModificaNcDialog, {
    data: { ncId: nc.id },
    props: {
      header: `Modifica N.C.: ${nc.codiceInternoNC ?? ""}`,
      modal: true,
      closable: true,
      style: { width: "60rem" },
      breakpoints: { "1024px": "95vw" },
    },
  });
};

const handleDocumenti = (nc: ArticoloNonConformitaMinimalDto) => {
  if (nc.id != null) router.push(`/non-conformita/${nc.id}/documenti`);
};

const apriSegnala = (nonConformita: ArticoloNonConformitaMinimalDto[]) => {
  dialog.open(SegnalaNcDialog, {
    data: { nonConformita },
    props: {
      header:
        nonConformita.length === 1
          ? `Segnala N.C.: ${nonConformita[0]?.codiceInternoNC ?? ""}`
          : `Segnala ${nonConformita.length} non conformità`,
      modal: true,
      closable: true,
      style: { width: "34rem" },
      breakpoints: { "640px": "95vw" },
    },
    onClose: (opt) => {
      if (opt?.data?.saved) clearSelection();
    },
  });
};

// Conferma in una modale, non in un popup ancorato: dal menu della riga il
// pulsante di riferimento sparisce con il menu
const CONFIRM_GROUP = "elimina-non-conformita";
const daEliminare = ref<ArticoloNonConformitaMinimalDto[]>([]);

const { mutate: deleteNc } = useDeleteNcMassiva();
const confermaElimina = (nonConformita: ArticoloNonConformitaMinimalDto[]) => {
  daEliminare.value = nonConformita;
  confirm.require({
    group: CONFIRM_GROUP,
    header:
      nonConformita.length === 1
        ? "Elimina non conformità"
        : `Elimina ${nonConformita.length} non conformità`,
    // Il testo vero è nello slot #message, che elenca i codici
    message: "",
    rejectProps: { label: "Annulla", severity: "secondary", outlined: true },
    acceptProps: { label: "Elimina", severity: "danger" },
    // Su un'azione irreversibile Invio non deve confermare
    defaultFocus: "reject",
    accept: () => {
      const ids = nonConformita.map((n) => n.id).filter((id) => id != null);
      deleteNc(ids, {
        onSuccess: ({ riusciti, falliti }) => {
          clearSelection();
          if (falliti > 0)
            sendMessageWarning(
              `${riusciti} non conformità cancellate, ${falliti} non cancellate`,
            );
          else
            sendMessageSuccess(
              riusciti === 1
                ? "Non conformità cancellata"
                : `${riusciti} non conformità cancellate`,
            );
        },
      });
    },
  });
};

// Azioni singole e massive: il menu della riga le chiama con la sola riga, la
// barra con la selezione. Modifica e Documenti sono solo pulsanti della riga.
type Azione = {
  label: string;
  icon: Component;
  danger?: boolean;
  visible: () => boolean;
  run: (nonConformita: ArticoloNonConformitaMinimalDto[]) => void;
};

const azioni: Azione[] = [
  {
    label: "Segnala",
    icon: Send,
    visible: () => isAuthorized(Permessi.NC.UPDATE),
    run: apriSegnala,
  },
  {
    label: "Elimina",
    icon: Trash,
    danger: true,
    visible: () => isAuthorized(Permessi.NC.DELETE),
    run: confermaElimina,
  },
];
const azioniVisibili = computed(() => azioni.filter((a) => a.visible()));

// ── Menu della riga ─────────────────────────────────────────────────────
// Un solo menu per tutta la tabella: le voci si ricostruiscono sulla riga cliccata
const menuRef = useTemplateRef<InstanceType<typeof MenuComponent>>("menuRef");
const menuItems = ref<MenuItem[]>([]);

function toggleMenu(event: Event, nc: ArticoloNonConformitaMinimalDto) {
  menuItems.value = azioniVisibili.value.map((a) => ({
    label: a.label,
    icon: a.icon,
    // `class` finisce sul <li>: il colore va forzato su content/label/icona interni
    class: a.danger ? "**:text-red-500! dark:**:text-red-400!" : undefined,
    command: () => a.run([nc]),
  }));
  menuRef.value?.toggle(event);
}
</script>
<template>
  <DataTable
    ref="table"
    :value="non_conformita"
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
          {{ selection.length === 1 ? "selezionata" : "selezionate" }}
        </span>
        <Button
          v-for="azione in azioniVisibili"
          :key="azione.label"
          type="button"
          variant="outlined"
          size="small"
          :severity="azione.danger ? 'danger' : undefined"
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
        <Select
          v-model="filters.tipo"
          :options="optionsTipo"
          defaultValue="dataOrdine"
          placeholder="Tipo non conformità"
          optionLabel="label"
          optionValue="value"
          :showClear="false"
          class="w-48!"
          :fluid="false"
        />

        <DatePicker
          v-model="filters.dates"
          selectionMode="range"
          placeholder="Data inseriemnto"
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
            />
          </template>
        </DatePicker>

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
    <Column
      v-if="azioniVisibili.length"
      selectionMode="multiple"
      headerStyle="width: 3rem"
    />
    <Column field="matricola" header="Matricola associata" sortable>
      <template #body="{ data }">
        <MatricolaCell :articolo="data.articolo" />
      </template>
    </Column>
    <Column field="causale" header="Causale" sortable>
      <template #body="{ data }">
        <span v-if="data.causale">{{ data.causale.descrizione }}</span>
      </template>
    </Column>
    <Column field="tipo" header="Tipo" sortable>
      <template #body="{ data }">
        <Tag
          v-if="data.tipo"
          :value="capitalize(data.tipo)"
          :class="
            data.tipo === TipoNonConformita.INTERNA
              ? 'bg-blue-50! dark:bg-blue-950! text-blue-700! dark:text-blue-300!'
              : 'bg-yellow-50! dark:bg-yellow-950! text-yellow-700! dark:text-yellow-300!'
          "
        ></Tag>
      </template>
    </Column>
    <Column field="codiceInternoNC" header="Codice NC interno" sortable>
      <template #body="{ data }">
        <span v-if="data.codiceInternoNC">{{ data.codiceInternoNC }}</span>
      </template>
    </Column>
    <Column field="codiceClienteNC" header="Codice NC cliente" sortable>
      <template #body="{ data }">
        <span v-if="data.codiceClienteNC">{{ data.codiceClienteNC }}</span>
      </template>
    </Column>
    <Column
      field="notaInterna"
      header="Nota interna"
      sortable
      class="min-w-25! max-w-48!"
    >
      <template #body="{ data }">
        <span v-if="data.notaInterna">
          <TruncatedCell :text="data.notaInterna"
        /></span>
      </template>
    </Column>
    <Column
      field="notaCliente"
      header="Nota cliente"
      sortable
      class="min-w-25! max-w-48!"
    >
      <template #body="{ data }">
        <span v-if="data.notaCliente">
          <TruncatedCell :text="data.notaCliente"
        /></span>
      </template>
    </Column>
    <Column field="dataCreazione" header="Data inserimento" sortable>
      <template #body="{ data }">
        <span v-if="data.dataCreazione">
          {{ useDateFormat(data.dataCreazione, "DD/MM/YYYY") }}
        </span>
      </template>
    </Column>
    <Column field="articolo.codiceArticolo" header="Codice articolo" sortable>
      <template #body="{ data }">
        <span v-if="data.articolo.codiceArticolo">{{
          data.articolo.codiceArticolo
        }}</span>
      </template>
    </Column>
    <Column field="userCreazione.fullName" header="Inserito da" sortable>
      <template #body="{ data }">
        <span v-if="data.userCreazione.fullName">{{
          data.userCreazione.fullName
        }}</span>
      </template>
    </Column>
    <Column>
      <template #body="{ data }">
        <div class="flex justify-end">
          <Button
            v-if="isAuthorized(Permessi.NC.UPDATE)"
            iconOnly
            severity="secondary"
            rounded
            size="small"
            variant="text"
            aria-label="Modifica"
            v-tooltip="'Modifica'"
            @click="handleEdit(data)"
          >
            <PenToSquare />
          </Button>
          <Button
            v-if="isAuthorized(Permessi.DOCUMENTI.DOC_NC.READ)"
            iconOnly
            severity="secondary"
            rounded
            size="small"
            variant="text"
            aria-label="Documenti"
            v-tooltip="'Documenti'"
            @click="handleDocumenti(data)"
          >
            <Folder />
          </Button>
          <Button
            v-if="azioniVisibili.length"
            iconOnly
            severity="primary"
            rounded
            size="medium"
            variant="text"
            aria-label="Opzioni"
            v-tooltip="'Opzioni'"
            @click="toggleMenu($event, data)"
          >
            <EllipsisH />
          </Button>
        </div>
      </template>
    </Column>
    <template #footer>
      <div class="text-sm text-muted-color">
        <span v-if="isFetchingNextPage">Caricamento…</span>
        <span v-else>
          {{ non_conformita.length }} di
          {{ result?.pages[0]?.page?.totalElements ?? 0 }} non conformità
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
            Vuoi eliminare la non conformità
            <strong>{{ daEliminare[0]?.codiceInternoNC }}</strong
            >?
          </p>
          <template v-else>
            <p>
              Vuoi eliminare
              <strong>{{ daEliminare.length }} non conformità</strong>?
            </p>
            <p class="text-sm text-muted-color max-h-32 overflow-auto">
              {{ daEliminare.map((n) => n.codiceInternoNC).join(", ") }}
            </p>
          </template>
          <p class="text-sm">L'operazione non può essere annullata.</p>
        </div>
      </div>
    </template>
  </ConfirmDialog>
</template>
<style scoped></style>
