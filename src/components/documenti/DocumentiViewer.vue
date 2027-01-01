<script setup lang="ts">
import {
  Inbox,
  InfoCircle,
  List,
  Paperclip,
  Search,
  ThLarge,
} from "@primeicons/vue";

import type { DocumentEntity } from "@/services/api-schema";
import CaricaDocumentiDialog, {
  type CaricaDocumentiData,
} from "./CaricaDocumentiDialog.vue";
import DocumentiGrid from "./DocumentiGrid.vue";
import DocumentiTable from "./DocumentiTable.vue";
import DocumentoPreviewDialog from "./DocumentoPreviewDialog.vue";
import {
  flattenDocumenti,
  useDocumentiPermessi,
  type DocumentiViewMode,
  type DocumentoRow,
} from "./documenti";

const props = withDefaults(
  defineProps<{
    entity: DocumentEntity;
    entityId: number | undefined;
    /** Codici dei tipi da mostrare (TipoDocumento.tipo); assente = tutti */
    tipi?: string[];
    /** Tipo (TipoDocumento.tipo) preselezionato nel filtro, se ci sono documenti di quel tipo */
    tipoIniziale?: string;
    /** Nasconde il pulsante di caricamento */
    readonly?: boolean;
    /** Altezza dell'area scrollabile (griglia e tabella) */
    scrollHeight?: string;
  }>(),
  { scrollHeight: "calc(100vh - 16rem)" },
);

const { canRead, canDelete } = useDocumentiPermessi();

// ── Dati ────────────────────────────────────────────────────────────────
const {
  data: gruppi,
  isPending,
  isLoadingError,
} = useDocumentiByEntity(
  () => props.entity,
  () => props.entityId,
);

const gruppiVisibili = computed(() =>
  (gruppi.value ?? [])
    .filter((g) => canRead(g.tipoDocumento?.tipo))
    .filter(
      (g) =>
        !props.tipi?.length || props.tipi.includes(g.tipoDocumento?.tipo ?? ""),
    )
    .filter((g) => g.documenti?.length)
    .sort((a, b) => (a.tipoDocumento?.id ?? 0) - (b.tipoDocumento?.id ?? 0)),
);

// ── Filtri ──────────────────────────────────────────────────────────────
const idTipo = ref<number | null>(null); // null = tutti i tipi
const ricerca = ref("");
const viewMode = useStorage<DocumentiViewMode>("documenti-view-mode", "grid");

const viewOptions = [
  { value: "grid", icon: ThLarge, label: "Griglia" },
  { value: "list", icon: List, label: "Elenco" },
];

const tipiOptions = computed(() => [
  { id: null, label: "Tutti i tipi", count: documenti.value.length },
  ...gruppiVisibili.value.map((g) => ({
    id: g.tipoDocumento?.id ?? null,
    label: g.tipoDocumento?.descrizione ?? g.tipoDocumento?.tipo ?? "",
    count: g.documenti?.length ?? 0,
  })),
]);

// Se il tipo selezionato non ha più documenti torna a "tutti"
watch(gruppiVisibili, (g) => {
  if (
    idTipo.value != null &&
    !g.some((x) => x.tipoDocumento?.id === idTipo.value)
  )
    idTipo.value = null;
});

// Preselezione: si applica una volta sola, appena arrivano i documenti; poi il filtro è dell'utente
let tipoInizialeApplicato = false;
watch(
  gruppiVisibili,
  (g) => {
    if (tipoInizialeApplicato || !props.tipoIniziale || isPending.value) return;
    tipoInizialeApplicato = true;
    const id = g.find((x) => x.tipoDocumento?.tipo === props.tipoIniziale)
      ?.tipoDocumento?.id;
    if (id != null) idTipo.value = id;
  },
  { immediate: true },
);

const documenti = computed(() => flattenDocumenti(gruppiVisibili.value));

const documentiFiltrati = computed(() => {
  const q = ricerca.value.trim().toLowerCase();
  return documenti.value
    .filter((d) => idTipo.value == null || d.tipo.id === idTipo.value)
    .filter(
      (d) =>
        !q ||
        d.nomeFile?.toLowerCase().includes(q) ||
        d.userCreazione?.toLowerCase().includes(q),
    )
    .sort((a, b) =>
      (b.dataCreazione ?? "").localeCompare(a.dataCreazione ?? ""),
    );
});

const puoEliminare = (doc: DocumentoRow) =>
  !props.readonly && canDelete(doc.tipo.tipo);

// ── Anteprima ───────────────────────────────────────────────────────────
const previewVisible = ref(false);
const previewIndex = ref(0);
const apriAnteprima = (doc: DocumentoRow) => {
  previewIndex.value = documentiFiltrati.value.findIndex(
    (d) => d.id === doc.id,
  );
  previewVisible.value = true;
};

// ── Azioni ──────────────────────────────────────────────────────────────
const { mutate: download } = useDownloadDocumento();
const scarica = (doc: DocumentoRow) =>
  download(doc.id, {
    onSuccess: (blob) => saveBlob(blob, doc.nomeFile ?? "documento"),
  });

const confirm = useConfirm();
const { mutate: deleteDocumento } = useDeleteDocumento();
const elimina = (event: Event, doc: DocumentoRow) =>
  confirm.require({
    group: "documenti",
    target: event.currentTarget as HTMLElement,
    message: `Eliminare il documento ${doc.nomeFile}?`,
    icon: InfoCircle,
    rejectProps: { label: "Annulla", severity: "secondary", outlined: true },
    acceptProps: { label: "Elimina", severity: "danger" },
    defaultFocus: "reject",
    accept: () =>
      deleteDocumento(doc.id, {
        onSuccess: () => sendMessageSuccess("Documento eliminato"),
      }),
  });

const dialog = useDialog();
const carica = () => {
  if (props.entityId == null) return;
  const data: CaricaDocumentiData = {
    entity: props.entity,
    entityId: props.entityId,
    tipi: props.tipi,
    idTipoDocumento: idTipo.value ?? undefined,
  };
  dialog.open(CaricaDocumentiDialog, {
    data,
    props: {
      header: "Carica documenti",
      modal: true,
      style: { width: "40rem" },
    },
  });
};
</script>
<template>
  <div class="flex flex-col gap-4">
    <!-- Toolbar -->
    <div class="flex items-center gap-2">
      <Select
        v-model="idTipo"
        :options="tipiOptions"
        optionLabel="label"
        optionValue="id"
        class="w-72"
        checkmark
        :loading="isPending"
        aria-label="Tipo documento"
      >
        <template #option="{ option }">
          <span class="flex-1">{{ option.label }}</span>
          <Badge :value="option.count" severity="secondary" class="ml-2" />
        </template>
      </Select>
      <IconField>
        <InputIcon><Search /></InputIcon>
        <InputText
          v-model="ricerca"
          placeholder="Cerca per nome o utente"
          class="w-72"
        />
      </IconField>

      <div class="flex-1" />

      <SelectButton
        v-model="viewMode"
        :options="viewOptions"
        optionValue="value"
        dataKey="value"
        :allowEmpty="false"
        aria-label="Visualizzazione"
      >
        <template #option="{ option }">
          <component :is="option.icon" v-tooltip.bottom="option.label" />
        </template>
      </SelectButton>
      <slot name="toolbar-actions" />
      <Button
        v-if="!readonly"
        label="Carica documenti"
        :disabled="entityId == null"
        @click="carica"
      >
        <template #icon><Paperclip /></template>
      </Button>
    </div>

    <!-- Contenuto -->
    <div v-if="isPending" class="documenti-skeleton">
      <Skeleton v-for="i in 8" :key="i" height="14rem" />
    </div>
    <div
      v-else-if="!documentiFiltrati.length"
      class="text-muted-color flex flex-col items-center gap-2 py-16"
    >
      <Inbox class="h-12! w-12!" />
      <span v-if="isLoadingError">Impossibile caricare i documenti</span>
      <span v-else>{{
        documenti.length
          ? "Nessun documento corrisponde ai filtri"
          : "Nessun documento"
      }}</span>
    </div>
    <div
      v-else-if="viewMode === 'grid'"
      class="overflow-auto p-1"
      :style="{ maxHeight: scrollHeight }"
    >
      <DocumentiGrid
        :documenti="documentiFiltrati"
        :canDelete="puoEliminare"
        @open="apriAnteprima"
        @download="scarica"
        @delete="elimina"
      />
    </div>
    <DocumentiTable
      v-else
      :documenti="documentiFiltrati"
      :canDelete="puoEliminare"
      :showTipo="idTipo == null"
      :scrollHeight="scrollHeight"
      @open="apriAnteprima"
      @download="scarica"
      @delete="elimina"
    />

    <DocumentoPreviewDialog
      v-model:visible="previewVisible"
      v-model:index="previewIndex"
      :documenti="documentiFiltrati"
      @download="scarica"
    />
    <ConfirmPopup group="documenti" />
  </div>
</template>
<style scoped>
.documenti-skeleton {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr));
  gap: 1rem;
}
</style>
