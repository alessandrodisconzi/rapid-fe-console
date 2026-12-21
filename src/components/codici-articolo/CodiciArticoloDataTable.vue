<script setup lang="ts">
import type { DataTableSortMeta } from "primevue/datatable";
import type {
  CodiceArticoloDto,
  CodiceArticoloMinimalDto,
} from "@/services/api-schema";
import { TipoNota } from "@/services/api-schema";
import NoteDataTable from "@/components/note/NoteDataTable.vue";
import {
  FileEdit,
  Folder,
  InfoCircle,
  PenToSquare,
  Trash,
} from "@primeicons/vue";
import { useConfirm } from "primevue/useconfirm";
import { useDialog } from "primevue/usedialog";
import ModificaCodiceArticoloDialog from "./ModificaCodiceArticoloDialog.vue";

// ── Filtri di ricerca ───────────────────────────────────────────────────
const cliente = ref<number | null>(null);
const { data: clienti, isPending: isPendingClienti } = useClienti();

// Body per il backend: solo i campi valorizzati (CodiceArticoloDTO come filtro per esempio)
const filter = computed<CodiceArticoloDto>(() => ({
  cliente: cliente.value != null ? { id: cliente.value } : undefined,
}));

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
} = useCodiciArticoloSearchInfinite(filter, sort, 25);

// Tutte le pagine caricate finora, in un'unica lista
const codiciArticolo = computed(
  () => result.value?.pages.flatMap((p) => p.content ?? []) ?? [],
);

// Contenitore scrollabile interno della DataTable (presente con `scrollable`)
const table = useTemplateRef<{ $el: HTMLElement }>("table");
const scrollContainer = computed(() =>
  table.value?.$el.querySelector<HTMLElement>(".p-datatable-table-container"),
);

// Cambiando ordinamento o filtro la lista riparte da pagina 0: torna in cima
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

const router = useRouter();
const dialog = useDialog();
const { isAuthorized } = useAuthorization();

const dialogProps = {
  modal: true,
  closable: true,
  style: { width: "60rem" },
  breakpoints: { "1024px": "95vw" },
};

const handleEdit = (codiceArticolo: CodiceArticoloMinimalDto) => {
  dialog.open(ModificaCodiceArticoloDialog, {
    data: { codiceArticolo },
    props: {
      ...dialogProps,
      header: "Modifica codice articolo",
      style: { width: "30rem" },
    },
  });
};

const handleDocumenti = (codiceArticolo: CodiceArticoloMinimalDto) => {
  router.push({
    name: "/settings/codici-articolo.[id].documenti",
    params: { id: codiceArticolo.id! },
  });
};

const handleNote = (codiceArticolo: CodiceArticoloMinimalDto) => {
  dialog.open(NoteDataTable, {
    // `emits` viene passato al componente con v-bind: vale anche per le prop
    emits: { tipo: TipoNota.COD_ARTICOLO, entityId: codiceArticolo.id },
    props: { ...dialogProps, header: `Note: ${codiceArticolo.codice}` },
  });
};

// ── Eliminazione ────────────────────────────────────────────────────────
const confirm = useConfirm();
const { mutate: deleteCodiceArticolo } = useDeleteCodiceArticolo();
/** Codice di cui si stanno contando gli articoli collegati */
const checkingId = ref<number>();

const countArticoli = async (codiceArticoloId: number) => {
  const result = await articoliService.findAll(
    { codiceArticolo: { id: [codiceArticoloId] } },
    { size: 1 },
  );
  return result.page?.totalElements ?? 0;
};

// Il backend non gestisce l'eliminazione di un codice con articoli collegati:
// li conta dopo la conferma e, se ce ne sono, avvisa invece di eliminare
const deleteIfUnused = async (codiceArticolo: CodiceArticoloMinimalDto) => {
  checkingId.value = codiceArticolo.id;
  let articoli: number;
  try {
    articoli = await countArticoli(codiceArticolo.id!);
  } catch {
    sendMessageError("Impossibile verificare gli articoli collegati");
    return;
  } finally {
    checkingId.value = undefined;
  }

  if (articoli > 0) {
    sendMessageWarning(
      `${codiceArticolo.codice} ha ${articoli === 1 ? "un articolo collegato" : `${articoli} articoli collegati`} e non può essere eliminato`,
    );
    return;
  }

  deleteCodiceArticolo(codiceArticolo.id!, {
    onSuccess: () => sendMessageSuccess("Codice articolo eliminato"),
  });
};

const handleDelete = (
  event: Event,
  codiceArticolo: CodiceArticoloMinimalDto,
) => {
  confirm.require({
    target: event.currentTarget as HTMLElement,
    message: `Eliminare il codice articolo ${codiceArticolo.codice}?`,
    icon: InfoCircle,
    rejectProps: { label: "Annulla", severity: "secondary", outlined: true },
    acceptProps: { label: "Elimina", severity: "danger" },
    defaultFocus: "reject",
    accept: () => deleteIfUnused(codiceArticolo),
  });
};
</script>
<template>
  <DataTable
    ref="table"
    :value="codiciArticolo"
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
      <Select
        v-model="cliente"
        :options="clienti ?? []"
        optionLabel="denominazione"
        optionValue="id"
        placeholder="Cliente"
        filter
        showClear
        class="w-60"
        :loading="isPendingClienti"
      />
    </template>
    <Column field="codice" header="Codice" sortable />
    <Column field="codiceLungo" header="Codice lungo" sortable />
    <Column field="descrizione" header="Descrizione" sortable class="max-w-96!">
      <template #body="{ data }">
        <TruncatedCell :text="data.descrizione" />
      </template>
    </Column>
    <Column
      field="descrizioneEstesa"
      header="Descrizione estesa"
      sortable
      class="max-w-96!"
    >
      <template #body="{ data }">
        <TruncatedCell :text="data.descrizioneEstesa" />
      </template>
    </Column>
    <Column field="cliente" header="Cliente" sortable />
    <Column field="generaConformita" header="Genera conformità" sortable>
      <template #body="{ data }">
        <Tag
          :value="data.generaConformita ? 'Sì' : 'No'"
          :severity="data.generaConformita ? 'success' : 'secondary'"
        />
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
          severity="secondary"
          rounded
          size="small"
          variant="text"
          :loading="checkingId === data.id"
          @click="handleDelete($event, data)"
          v-tooltip="'Elimina'"
        >
          <Trash></Trash>
        </Button>
      </template>
    </Column>
    <template #footer>
      <div class="text-sm text-muted-color">
        <span v-if="isFetchingNextPage">Caricamento…</span>
        <span v-else>
          {{ codiciArticolo.length }} di
          {{ result?.pages[0]?.page?.totalElements ?? 0 }} codici articolo
        </span>
      </div>
    </template>
  </DataTable>
  <ConfirmPopup />
</template>
