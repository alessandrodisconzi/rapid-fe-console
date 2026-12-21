<script setup lang="ts">
import { InfoCircle, Link, PenToSquare, Trash } from "@primeicons/vue";
import type { DataTableSortMeta } from "primevue/datatable";
import { useConfirm } from "primevue/useconfirm";
import { useDialog } from "primevue/usedialog";
import {
  TemplateCategoria,
  type TemplateDocumentoDto,
  type TemplateDto,
} from "@/services/api-schema";
import AssociaTemplateDialog from "./AssociaTemplateDialog.vue";

const CATEGORIA = TemplateCategoria.DOC_CONFORMITA;

// L'elenco arriva completo dal backend: l'ordinamento è eseguito in locale
const multiSortMeta = ref<DataTableSortMeta[]>([]);
const expandedRows = ref<Record<number, boolean>>({});

const { data: result, isPending } = useTemplates(CATEGORIA);

/** Associazione senza cliente né articolo: il backend la usa quando non ne trova di più specifiche */
const isAssociazioneDefault = (a: TemplateDocumentoDto) =>
  !a.cliente && !a.codiceArticolo;

const isDefault = (template: TemplateDto) =>
  template.templateDocumenti?.some(isAssociazioneDefault) ?? false;

const associazioni = (template: TemplateDto) =>
  (template.templateDocumenti ?? []).filter((a) => !isAssociazioneDefault(a));

// `associazioni` serve come campo per poter ordinare la colonna
const templates = computed(() =>
  result.value?.map((t) => ({ ...t, associazioni: associazioni(t).length })),
);

const router = useRouter();
const dialog = useDialog();

const handleEdit = (_template: TemplateDto) => {
  router.push({
    name: "/settings/certificati.[id].modifica",
    params: { id: _template.id! },
  });
};

const handleAssocia = (template: TemplateDto) => {
  dialog.open(AssociaTemplateDialog, {
    // `emits` viene passato al componente con v-bind: vale anche per le prop
    emits: {
      templateId: template.id,
      categoria: template.categoria ?? CATEGORIA,
    },
    props: {
      header: `Associa cliente/articolo: ${template.titolo ?? template.codice}`,
      modal: true,
      closable: true,
      style: { width: "35rem" },
      breakpoints: { "640px": "95vw" },
    },
  });
};

// ── Eliminazione ────────────────────────────────────────────────────────
const confirm = useConfirm();
const { mutate: deleteTemplate } = useDeleteTemplate();
const { mutate: deleteAssociazione } = useDeleteTemplateDocumento();

const confirmDelete = (event: Event, message: string, accept: () => void) =>
  confirm.require({
    target: event.currentTarget as HTMLElement,
    message,
    icon: InfoCircle,
    rejectProps: { label: "Annulla", severity: "secondary", outlined: true },
    acceptProps: { label: "Elimina", severity: "danger" },
    defaultFocus: "reject",
    accept,
  });

const handleDelete = (event: Event, template: TemplateDto) => {
  const nome = template.titolo ?? template.codice;
  const n = associazioni(template).length;
  // Le associazioni sono eliminate in cascata con il template
  confirmDelete(
    event,
    n
      ? `Eliminare il certificato ${nome}? Verranno eliminate anche le sue ${n} associazioni.`
      : `Eliminare il certificato ${nome}?`,
    () =>
      deleteTemplate(template.id!, {
        onSuccess: () => sendMessageSuccess("Certificato eliminato"),
      }),
  );
};

const handleDeleteAssociazione = (event: Event, a: TemplateDocumentoDto) => {
  const descrizione = [a.cliente?.denominazione, a.codiceArticolo?.descrizione]
    .filter(Boolean)
    .join(" / ");
  confirmDelete(event, `Eliminare l'associazione ${descrizione}?`, () =>
    deleteAssociazione(a.id!, {
      onSuccess: () => sendMessageSuccess("Associazione eliminata"),
    }),
  );
};
</script>
<template>
  <DataTable
    :value="templates"
    dataKey="id"
    v-model:expandedRows="expandedRows"
    sortMode="multiple"
    removableSort
    v-model:multiSortMeta="multiSortMeta"
    stripedRows
    scrollable
    scrollHeight="calc(100vh - 18rem)"
    :loading="isPending"
  >
    <Column expander class="w-12" />
    <Column field="codice" header="Codice" sortable />
    <Column field="titolo" header="Titolo" sortable />
    <Column field="locale" header="Lingua" sortable />
    <Column field="associazioni" header="Associazioni" sortable>
      <template #body="{ data }">
        <Tag v-if="isDefault(data)" value="Default" severity="info" />
        <span v-else>{{ data.associazioni }}</span>
      </template>
    </Column>
    <Column field="dataCreazione" header="Data creazione" sortable>
      <template #body="{ data }">
        <span v-if="data.dataCreazione">
          {{ useDateFormat(data.dataCreazione, "DD/MM/YYYY") }}
        </span>
      </template>
    </Column>
    <Column field="dataModifica" header="Ultima modifica" sortable>
      <template #body="{ data }">
        <span v-if="data.dataModifica">
          {{ useDateFormat(data.dataModifica, "DD/MM/YYYY") }}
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
          @click="handleAssocia(data)"
          v-tooltip="'Associa cliente/articolo'"
        >
          <Link></Link>
        </Button>
        <!-- Il template di default non si elimina: resterebbero articoli senza certificato -->
        <Button
          v-if="!isDefault(data)"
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
    <template #expansion="{ data }">
      <div class="px-4">
        <p v-if="isDefault(data)" class="mb-2 text-sm text-muted-color">
          Template di default: usato quando non c'è un'associazione più
          specifica.
        </p>
        <DataTable
          v-if="associazioni(data).length"
          :value="associazioni(data)"
          dataKey="id"
          size="small"
        >
          <Column field="cliente.denominazione" header="Cliente" />
          <Column header="Articolo">
            <template #body="{ data: a }">
              <span v-if="a.codiceArticolo">
                {{ a.codiceArticolo.descrizione }}
                <span class="text-sm opacity-70">
                  {{ a.codiceArticolo.codice }}
                </span>
              </span>
              <span v-else class="text-muted-color">Tutti gli articoli</span>
            </template>
          </Column>
          <Column class="w-16">
            <template #body="{ data: a }">
              <Button
                iconOnly
                severity="secondary"
                rounded
                size="small"
                variant="text"
                @click="handleDeleteAssociazione($event, a)"
                v-tooltip="'Elimina associazione'"
              >
                <Trash></Trash>
              </Button>
            </template>
          </Column>
        </DataTable>
        <p v-else-if="!isDefault(data)" class="text-sm text-muted-color">
          Nessuna associazione
        </p>
      </div>
    </template>
  </DataTable>
  <ConfirmPopup />
</template>
