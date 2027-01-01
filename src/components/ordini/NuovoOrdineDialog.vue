<script setup lang="ts">
import { Plus, Trash } from "@primeicons/vue";
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import type { Ref } from "vue";
import type { CodiceArticoloMinimalDto } from "@/services/api-schema";

// Fornito da <DynamicDialog />: istanza della dialog che contiene questo componente
const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");

// ── Campi ───────────────────────────────────────────────────────────────
type Riga = {
  /** Identifica la riga nel template: l'indice cambia quando se ne elimina una */
  key: number;
  codiceArticoloId?: number | null;
  destinazioneId?: number | null;
  dataConsegnaRichiesta: Date | null;
  quantita: number | null;
  lotto: boolean;
};

let prossimaKey = 0;
const nuovaRiga = (): Riga => ({
  key: prossimaKey++,
  dataConsegnaRichiesta: null,
  quantita: null,
  lotto: false,
});

const clienteId = ref<number | null>();
const rifOrdineCliente = ref("");
const dataOrdine = ref<Date | null>(new Date());
const righe = ref<Riga[]>([nuovaRiga()]);

// La consegna si può richiedere da domani in poi
const minConsegna = dayjs().add(1, "day").startOf("day").toDate();

const aggiungiRiga = () => righe.value.push(nuovaRiga());
const rimuoviRiga = (index: number) => righe.value.splice(index, 1);

// ── Opzioni ─────────────────────────────────────────────────────────────
const { isCliente } = useCurrentUser();
const { data: clienti, isPending: isLoadingClienti } = useClienti();

// Un utente cliente con un solo cliente associato non ha nulla da scegliere
const clienteFisso = computed(
  () => isCliente.value && clienti.value?.length === 1,
);
watch(
  clienteFisso,
  (fisso) => {
    if (fisso) clienteId.value = clienti.value?.[0]?.id;
  },
  { immediate: true },
);

const {
  data: codici,
  isFetching: isFetchingCodici,
  isPlaceholderData: isCodiciPrecedenti,
} = useCodiciArticoloByFilter(
  () => (clienteId.value != null ? { cliente: { id: clienteId.value } } : {}),
  { page: 0, size: 999999, sort: ["codice,asc"] },
  () => clienteId.value != null,
);

const etichettaCodice = (c: CodiceArticoloMinimalDto) =>
  [c.codice, c.descrizione].filter(Boolean).join(" - ");

// Durante il caricamento la query restituisce ancora i codici del cliente precedente
const codiciOptions = computed(() =>
  isCodiciPrecedenti.value
    ? []
    : (codici.value?.content ?? []).map((c) => ({
        value: c.id,
        label: etichettaCodice(c),
      })),
);

const { data: destinazioni, isFetching: isFetchingDestinazioni } =
  useDestinazioniByCliente(() => clienteId.value ?? undefined);

// Codici e destinazioni appartengono al cliente: cambiandolo non sono più validi
watch(clienteId, () => {
  for (const riga of righe.value) {
    riga.codiceArticoloId = undefined;
    riga.destinazioneId = undefined;
  }
});

// ── Validazione ─────────────────────────────────────────────────────────
// Gli errori compaiono dopo il primo tentativo di salvataggio
const submitted = ref(false);

const erroreConsegna = (data: Date | null) => {
  if (!data) return "La data è obbligatoria";
  if (data < minConsegna) return "La data deve essere successiva a oggi";
};

const errori = computed(() => ({
  cliente: clienteId.value == null ? "Il cliente è obbligatorio" : undefined,
  dataOrdine: !dataOrdine.value ? "La data è obbligatoria" : undefined,
}));

const erroriRiga = (riga: Riga) => ({
  codiceArticolo:
    riga.codiceArticoloId == null ? "L'articolo è obbligatorio" : undefined,
  destinazione:
    riga.destinazioneId == null ? "La destinazione è obbligatoria" : undefined,
  dataConsegnaRichiesta: erroreConsegna(riga.dataConsegnaRichiesta),
  quantita: !riga.quantita ? "Obbligatoria" : undefined,
});

const righeConErrori = computed(() =>
  righe.value.map((riga) => ({ riga, errori: erroriRiga(riga) })),
);

const isValid = computed(() =>
  [errori.value, ...righeConErrori.value.map((r) => r.errori)].every(
    (e) => !Object.values(e).some(Boolean),
  ),
);

// ── Salvataggio ─────────────────────────────────────────────────────────
const { mutate: createOrdine, isPending: isSaving } = useCreateOrdine();

const onSave = () => {
  submitted.value = true;
  if (isSaving.value || !isValid.value) return;

  createOrdine(
    {
      cliente: { id: clienteId.value! },
      rifOrdineCliente: rifOrdineCliente.value.trim() || undefined,
      dataOrdine: toDbDate(dataOrdine.value!),
      articoli: righe.value.map((riga) => ({
        codiceArticolo: { id: riga.codiceArticoloId! },
        destinazione: { id: riga.destinazioneId! },
        dataConsegnaRichiesta: toDbDate(riga.dataConsegnaRichiesta!),
        quantita: riga.quantita!,
        lotto: riga.lotto,
      })),
    },
    {
      onSuccess: () => {
        sendMessageSuccess("Ordine inserito");
        dialogRef?.value.close({ saved: true });
      },
    },
  );
};
</script>
<template>
  <form class="flex flex-col gap-4" novalidate @submit.prevent="onSave">
    <div class="grid grid-cols-1 items-start gap-4 md:grid-cols-3">
      <c-select
        id="cliente"
        v-model="clienteId"
        label="Cliente"
        required
        dense
        :options="clienti ?? []"
        optionLabel="denominazione"
        optionValue="id"
        placeholder="Seleziona il cliente"
        :loading="isLoadingClienti"
        :disabled="isSaving || clienteFisso"
        :error="submitted ? errori.cliente : undefined"
        filter
        autoFilterFocus
      />
      <c-text-field
        id="rifOrdineCliente"
        v-model="rifOrdineCliente"
        label="Rif. Ordine Cliente"
        dense
        :disabled="isSaving"
      />
      <div class="flex flex-col gap-2">
        <Label for="dataOrdine" class="font-semibold"
          >Data Ordine<span class="text-red-500">*</span></Label
        >
        <DatePicker
          v-model="dataOrdine"
          inputId="dataOrdine"
          dateFormat="dd/mm/yy"
          :disabled="isSaving"
          :invalid="submitted && !!errori.dataOrdine"
          showIcon
          fluid
        />
        <Message
          v-if="submitted && errori.dataOrdine"
          severity="error"
          size="small"
          variant="simple"
          >{{ errori.dataOrdine }}</Message
        >
      </div>
    </div>

    <div class="text-lg font-semibold">Articoli</div>

    <div v-if="clienteId == null" class="text-muted-color">
      Seleziona un cliente per inserire gli articoli.
    </div>

    <template v-else>
      <div
        v-for="({ riga, errori: erroriArticolo }, index) in righeConErrori"
        :key="riga.key"
        class="riga border-surface rounded-border grid grid-cols-1 items-start gap-4 border p-4 md:grid-cols-2"
      >
        <c-select
          :id="`codiceArticolo-${riga.key}`"
          v-model="riga.codiceArticoloId"
          label="Articolo"
          required
          dense
          :options="codiciOptions"
          optionLabel="label"
          optionValue="value"
          placeholder="Seleziona l'articolo"
          emptyMessage="Nessun articolo per questo cliente"
          :loading="isFetchingCodici"
          :disabled="isSaving"
          :error="submitted ? erroriArticolo.codiceArticolo : undefined"
          :virtualScrollerOptions="{ itemSize: 42 }"
          filter
          autoFilterFocus
        />
        <c-select
          :id="`destinazione-${riga.key}`"
          v-model="riga.destinazioneId"
          label="Destinazione"
          required
          dense
          :options="destinazioni ?? []"
          optionLabel="anagraficaCliente"
          optionValue="id"
          placeholder="Seleziona la destinazione"
          emptyMessage="Nessuna destinazione per questo cliente"
          :loading="isFetchingDestinazioni"
          :disabled="isSaving"
          :error="submitted ? erroriArticolo.destinazione : undefined"
          filter
          autoFilterFocus
        />
        <div class="flex flex-col gap-2">
          <Label :for="`dataConsegna-${riga.key}`" class="font-semibold"
            >Consegna Richiesta<span class="text-red-500">*</span></Label
          >
          <DatePicker
            v-model="riga.dataConsegnaRichiesta"
            :inputId="`dataConsegna-${riga.key}`"
            dateFormat="dd/mm/yy"
            :minDate="minConsegna"
            :disabled="isSaving"
            :invalid="submitted && !!erroriArticolo.dataConsegnaRichiesta"
            showIcon
            fluid
          />
          <Message
            v-if="submitted && erroriArticolo.dataConsegnaRichiesta"
            severity="error"
            size="small"
            variant="simple"
            >{{ erroriArticolo.dataConsegnaRichiesta }}</Message
          >
        </div>
        <div class="flex flex-col gap-2">
          <Label :for="`quantita-${riga.key}`" class="font-semibold"
            >Quantità<span class="text-red-500">*</span></Label
          >
          <InputNumber
            v-model="riga.quantita"
            :inputId="`quantita-${riga.key}`"
            :min="1"
            :disabled="isSaving"
            :invalid="submitted && !!erroriArticolo.quantita"
            fluid
          />
          <Message
            v-if="submitted && erroriArticolo.quantita"
            severity="error"
            size="small"
            variant="simple"
            >{{ erroriArticolo.quantita }}</Message
          >
        </div>
        <div
          v-tooltip.top="
            'Lotto: un solo articolo con la quantità indicata. Altrimenti viene creato un articolo per ogni pezzo.'
          "
          class="riga-allineata flex items-center gap-2"
        >
          <Checkbox
            v-model="riga.lotto"
            :inputId="`lotto-${riga.key}`"
            binary
            :disabled="isSaving"
          />
          <Label :for="`lotto-${riga.key}`" class="font-semibold">Lotto</Label>
        </div>
        <div class="riga-allineata flex items-center justify-end">
          <Button
            v-if="righe.length > 1"
            type="button"
            iconOnly
            severity="danger"
            variant="text"
            :aria-label="`Rimuovi articolo ${index + 1}`"
            :disabled="isSaving"
            @click="rimuoviRiga(index)"
          >
            <Trash />
          </Button>
        </div>
      </div>

      <Button
        type="button"
        severity="secondary"
        variant="outlined"
        fluid
        :disabled="isSaving"
        @click="aggiungiRiga"
      >
        <Plus />
        Aggiungi articolo
      </Button>
    </template>

    <div class="flex justify-end gap-2">
      <Button
        type="button"
        severity="secondary"
        :disabled="isSaving"
        @click="dialogRef?.close()"
        >Annulla</Button
      >
      <Button type="submit" label="Crea ordine" :loading="isSaving" />
    </div>
  </form>
</template>

<style scoped>
/* Da 1024px ogni articolo sta su una sola riga */
@media (min-width: 1024px) {
  .riga {
    grid-template-columns:
      minmax(0, 3fr) minmax(0, 3fr) minmax(0, 2fr) minmax(0, 1fr)
      auto 2.5rem;
  }
  /* Campi senza etichetta sopra: allineati agli input della riga */
  .riga-allineata {
    margin-top: 1.75rem;
    min-height: 2.25rem;
  }
}
</style>
