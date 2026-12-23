<script setup lang="ts">
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import type { Ref } from "vue";
import type { ArticoloMinimalDto } from "@/services/api-schema";

// Fornito da <DynamicDialog />; gli articoli arrivano da dialog.open(..., { data: { articoli } })
const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");
const articoli: ArticoloMinimalDto[] = dialogRef?.value.data?.articoli ?? [];

// ── Opzioni ─────────────────────────────────────────────────────────────
const { data: me } = useCurrentUser();
const { data: users, isPending: isLoadingUsers } = useMinimalUsers({
  enabled: true,
});
// I cartellini sono lavoro interno: gli utenti dei clienti non si propongono
const userOptions = computed(() =>
  (users.value ?? [])
    .filter((u) => u.id != null && !u.cliente)
    .map((u) => ({ value: u.id!, label: u.fullName || u.username || "" }))
    .sort((a, b) => a.label.localeCompare(b.label)),
);

const { isAuthorized } = useAuthorization();
const tipi = computed(() =>
  [
    {
      value: TipoCartellino.PRODUZIONE,
      label: "Produzione",
      permesso: Permessi.CARTELLINO.PRODUZIONE.ADD,
    },
    {
      value: TipoCartellino.COLLAUDO,
      label: "Collaudo",
      permesso: Permessi.CARTELLINO.COLLAUDO.ADD,
    },
  ].filter((t) => isAuthorized(t.permesso)),
);

// ── Campi ───────────────────────────────────────────────────────────────
// Di default l'utente collegato, appena disponibile
const userId = ref<number | undefined>(me.value?.id);
watch(me, (u) => {
  if (userId.value == null) userId.value = u?.id;
});
const tipoDefault = () =>
  tipi.value.length === 1 ? tipi.value[0]!.value : undefined;
const tipo = ref<TipoCartellino | undefined>(tipoDefault());
const data = ref<Date>(new Date());
const oraInizio = ref<Date>();
const oraFine = ref<Date>();
const maxDate = new Date();

// "Aggiungi ancora": dopo il salvataggio il form torna ai valori iniziali e la dialog resta aperta
const aggiungiAncora = ref(false);
const salvati = ref(0);

const reset = () => {
  userId.value = me.value?.id;
  tipo.value = tipoDefault();
  data.value = new Date();
  oraInizio.value = undefined;
  oraFine.value = undefined;
  submitted.value = false;
};

// Chiudendo dopo almeno un salvataggio, chi ha aperto la dialog lo sa (es. per svuotare la selezione)
const chiudi = () => dialogRef?.value.close({ saved: salvati.value > 0 });

/** Giorno di `data` con l'ora di `ora` */
const combina = (ora: Date) =>
  dayjs(data.value)
    .hour(ora.getHours())
    .minute(ora.getMinutes())
    .second(0)
    .millisecond(0);

// Gli errori compaiono dopo il primo tentativo di salvataggio
const submitted = ref(false);
const errors = computed(() => {
  if (!submitted.value) return {};
  const inizio = oraInizio.value && data.value && combina(oraInizio.value);
  const fine = oraFine.value && data.value && combina(oraFine.value);
  return {
    userId: userId.value == null ? "L'utente è obbligatorio" : undefined,
    tipo: !tipo.value ? "Il tipo è obbligatorio" : undefined,
    data: !data.value ? "La data è obbligatoria" : undefined,
    oraInizio: !oraInizio.value ? "L'ora di inizio è obbligatoria" : undefined,
    oraFine: !oraFine.value
      ? "L'ora di fine è obbligatoria"
      : inizio && fine && !fine.isAfter(inizio)
        ? "L'ora di fine deve essere successiva all'inizio"
        : fine && fine.isAfter(dayjs())
          ? "Il cartellino non può finire nel futuro"
          : undefined,
  };
});

const { mutate: createCartellini, isPending: isSaving } = useCreateCartellini();

const onSave = () => {
  submitted.value = true;
  if (Object.values(errors.value).some(Boolean)) return;

  // Il backend crea un cartellino per ogni articolo con un'unica chiamata
  createCartellini(
    {
      articoli: articoli.map((a) => a.id).filter((id) => id != null),
      userId: userId.value,
      tipo: tipo.value,
      tempoInizio: toDbTimestamp(combina(oraInizio.value!)),
      tempoFine: toDbTimestamp(combina(oraFine.value!)),
    },
    {
      onSuccess: () => {
        sendMessageSuccess(
          articoli.length === 1
            ? "Cartellino aggiunto"
            : `Cartellino aggiunto a ${articoli.length} articoli`,
        );
        salvati.value++;
        if (aggiungiAncora.value) reset();
        else chiudi();
      },
    },
  );
};
</script>
<template>
  <form class="flex flex-col" @submit.prevent="onSave">
    <c-select
      id="utente"
      label="Utente"
      required
      v-model="userId"
      :options="userOptions"
      optionLabel="label"
      optionValue="value"
      placeholder="Seleziona l'utente"
      :loading="isLoadingUsers"
      :disabled="isSaving"
      :error="errors.userId"
      filter
      autoFilterFocus
      checkmark
    />

    <div class="c-field">
      <Label class="font-semibold"
        >Tipo cartellino<span class="text-red-500">*</span></Label
      >
      <SelectButton
        v-model="tipo"
        :options="tipi"
        optionLabel="label"
        optionValue="value"
        :allowEmpty="false"
        :disabled="isSaving"
        :invalid="!!errors.tipo"
      />
      <Message
        v-if="errors.tipo"
        severity="error"
        size="small"
        variant="simple"
      >
        {{ errors.tipo }}
      </Message>
    </div>

    <div class="c-field">
      <Label for="data" class="font-semibold"
        >Data<span class="text-red-500">*</span></Label
      >
      <DatePicker
        v-model="data"
        inputId="data"
        dateFormat="dd/mm/yy"
        :maxDate="maxDate"
        :manualInput="false"
        :disabled="isSaving"
        :invalid="!!errors.data"
        showIcon
        fluid
      />
      <Message
        v-if="errors.data"
        severity="error"
        size="small"
        variant="simple"
      >
        {{ errors.data }}
      </Message>
    </div>

    <div class="grid grid-cols-2 gap-4">
      <div class="c-field">
        <Label for="oraInizio" class="font-semibold"
          >Ora inizio<span class="text-red-500">*</span></Label
        >
        <DatePicker
          v-model="oraInizio"
          inputId="oraInizio"
          timeOnly
          hourFormat="24"
          :disabled="isSaving"
          :invalid="!!errors.oraInizio"
          fluid
        />
        <Message
          v-if="errors.oraInizio"
          severity="error"
          size="small"
          variant="simple"
        >
          {{ errors.oraInizio }}
        </Message>
      </div>
      <div class="c-field">
        <Label for="oraFine" class="font-semibold"
          >Ora fine<span class="text-red-500">*</span></Label
        >
        <DatePicker
          v-model="oraFine"
          inputId="oraFine"
          timeOnly
          hourFormat="24"
          :disabled="isSaving"
          :invalid="!!errors.oraFine"
          fluid
        />
        <Message
          v-if="errors.oraFine"
          severity="error"
          size="small"
          variant="simple"
        >
          {{ errors.oraFine }}
        </Message>
      </div>
    </div>

    <div class="flex items-center gap-2">
      <Checkbox
        v-model="aggiungiAncora"
        inputId="aggiungiAncora"
        binary
        :disabled="isSaving"
      />
      <label for="aggiungiAncora" class="mr-auto">Aggiungi ancora</label>
      <Button
        type="button"
        severity="secondary"
        :disabled="isSaving"
        @click="chiudi"
        >Annulla</Button
      >
      <Button type="submit" label="Salva" :loading="isSaving" />
    </div>
  </form>
</template>

<style scoped>
.c-field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1rem;
}
</style>
