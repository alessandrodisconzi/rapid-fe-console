<script setup lang="ts">
import { Plus, Save, Trash } from "@primeicons/vue";
import {
  MAX_NOME_SQUADRA,
  MAX_ORE,
  MAX_PERCENTUALE,
  nuovaKey,
  toBody,
  toForm,
  valida,
  type ConfigurazioneForm,
  type SquadraForm,
} from "./configurazione";

const {
  data: configurazione,
  isPending,
  isError,
} = useConfigurazionePianificazione();
const { data: clienti, isPending: isPendingClienti } = useClienti();
const { data: utenti, isPending: isPendingUtenti } = useMinimalUsers({
  enabled: true,
});

// ── Modulo ──────────────────────────────────────────────────────────────
const form = ref<ConfigurazioneForm>();
const saved = ref("");

const corrente = computed(() =>
  form.value ? JSON.stringify(toBody(form.value)) : "",
);
const isDirty = computed(() => corrente.value !== saved.value);

// Un refetch in background non deve cancellare le modifiche in corso
watch(
  configurazione,
  (c) => {
    if (!c || (form.value && isDirty.value)) return;
    form.value = toForm(c);
    saved.value = corrente.value;
  },
  { immediate: true },
);

// ── Operatori e clienti ─────────────────────────────────────────────────
const operatori = computed(() =>
  (utenti.value ?? [])
    .filter((u) => u.id != null && !u.cliente)
    .map((u) => ({ value: u.id!, label: u.fullName || u.username || `#${u.id}` }))
    .sort((a, b) => a.label.localeCompare(b.label)),
);
const nomi = computed(
  () => new Map(operatori.value.map((o) => [o.value, o.label])),
);
const nomeOperatore = (id: number) =>
  nomi.value.get(id) ??
  (utenti.value ? `Utente #${id} (non attivo)` : `Utente #${id}`);

const assegnati = computed(
  () =>
    new Set(
      form.value?.squadre.flatMap((s) => s.operatori.map((o) => o.utenteId)),
    ),
);
// Un operatore ha una sola squadra di base
const operatoriLiberi = computed(() =>
  operatori.value.filter((o) => !assegnati.value.has(o.value)),
);
const operatoriInSquadra = computed(() =>
  [...assegnati.value]
    .map((id) => ({ value: id, label: nomeOperatore(id) }))
    .sort((a, b) => a.label.localeCompare(b.label)),
);

const aggiungiOperatore = (squadra: SquadraForm, utenteId: number | null) => {
  if (utenteId != null) squadra.operatori.push({ utenteId, ore: 8 });
};

const effortTotale = (squadra: SquadraForm) =>
  squadra.operatori.reduce((tot, o) => tot + (o.ore ?? 0), 0);

/** Squadre a cui si può prestare l'operatore: tutte tranne la sua */
const destinazioni = (utenteId: number | null) =>
  (form.value?.squadre ?? [])
    .filter((s) => !s.operatori.some((o) => o.utenteId === utenteId))
    .map((s) => ({ value: s.key, label: s.nome.trim() || "Senza nome" }));

// ── Righe ───────────────────────────────────────────────────────────────
const aggiungiSquadra = () =>
  form.value?.squadre.push({
    key: nuovaKey(),
    nome: "",
    operatori: [],
    clienti: [],
  });

const aggiungiChiusura = () =>
  form.value?.chiusure.push({
    key: nuovaKey(),
    descrizione: "",
    dal: null,
    al: null,
  });

const aggiungiVariazione = () =>
  form.value?.variazioni.push({
    key: nuovaKey(),
    utenteId: null,
    destinazione: null,
    dal: null,
    al: null,
    minuti: null,
  });

const rimuoviSquadra = (index: number) => {
  const [rimossa] = form.value!.squadre.splice(index, 1);
  // Un prestito verso la squadra rimossa va rivisto: senza questo diventerebbe
  // un'indisponibilità senza avviso
  form.value!.variazioni = form.value!.variazioni.filter(
    (v) => v.destinazione !== rimossa.key,
  );
};

// ── Salvataggio ─────────────────────────────────────────────────────────
// Gli errori compaiono dopo il primo tentativo di salvataggio
const submitted = ref(false);
const errori = computed<Record<string, string>>(() =>
  submitted.value && form.value
    ? valida(form.value, utenti.value && new Set(nomi.value.keys()))
    : {},
);

const { mutate: salva, isPending: isSaving } =
  useUpdateConfigurazionePianificazione();

const onSubmit = () => {
  if (!form.value || !isDirty.value || isSaving.value) return;
  submitted.value = true;
  if (Object.keys(errori.value).length) {
    sendMessageWarning("Correggi i campi segnalati prima di salvare");
    return;
  }
  const snapshot = corrente.value;
  salva(toBody(form.value), {
    onSuccess: () => {
      saved.value = snapshot;
      submitted.value = false;
      sendMessageSuccess("Configurazione salvata");
    },
  });
};

// ── Modifiche non salvate ───────────────────────────────────────────────
onBeforeRouteLeave(
  () =>
    !isDirty.value ||
    window.confirm("Ci sono modifiche non salvate. Uscire comunque?"),
);

useEventListener(window, "beforeunload", (event) => {
  if (isDirty.value) event.preventDefault();
});
</script>

<template>
  <Message v-if="isError && !form" severity="error">
    Impossibile caricare la configurazione.
  </Message>
  <div v-else-if="isPending || !form" class="flex flex-col gap-4">
    <Skeleton height="2.5rem" width="24rem" />
    <Skeleton height="20rem" />
  </div>
  <form v-else class="flex flex-col gap-8" @submit.prevent="onSubmit">
    <!-- Resta visibile mentre il form scorre -->
    <div
      class="bg-surface-0 dark:bg-surface-900 sticky top-0 z-10 -mb-8 flex items-center justify-end gap-2 pb-2"
    >
      <Tag v-if="isDirty" value="Non salvato" severity="warn" />
      <Button type="submit" :loading="isSaving" :disabled="!isDirty">
        <Save />
        Salva
      </Button>
    </div>

    <section>
      <div class="flex flex-col gap-2">
        <Label for="percentuale" class="font-semibold">
          Cuscinetto tra gli ordini<span class="text-red-500">*</span>
        </Label>
        <InputNumber
          v-model="form.percentuale"
          inputId="percentuale"
          :min="1"
          :max="MAX_PERCENTUALE"
          suffix=" %"
          class="w-40"
          fluid
          :invalid="!!errori.percentuale"
        />
        <small class="text-muted-color">
          Ore di riserva dopo ogni ordine, in percentuale sulle sue ore residue.
        </small>
        <Message
          v-if="errori.percentuale"
          severity="error"
          size="small"
          variant="simple"
        >
          {{ errori.percentuale }}
        </Message>
      </div>
    </section>

    <section class="flex flex-col gap-3">
      <div class="flex items-center justify-between">
        <h3 class="font-semibold">Squadre ({{ form.squadre.length }})</h3>
        <Button
          type="button"
          severity="secondary"
          size="small"
          @click="aggiungiSquadra"
        >
          <Plus />
          Aggiungi squadra
        </Button>
      </div>
      <p v-if="!form.squadre.length" class="text-muted-color text-sm">
        Nessuna squadra: senza squadre gli ordini non vengono pianificati.
      </p>
      <div class="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
        <div
          v-for="(squadra, i) in form.squadre"
          :key="squadra.key"
          class="border-surface flex flex-col gap-4 rounded-md border p-4"
        >
          <div class="flex items-end gap-2">
            <div class="grow">
              <CTextField
                :id="`nome-${squadra.key}`"
                v-model="squadra.nome"
                label="Nome"
                required
                dense
                :maxlength="MAX_NOME_SQUADRA"
              />
            </div>
            <Button
              type="button"
              iconOnly
              severity="secondary"
              variant="text"
              rounded
              aria-label="Rimuovi squadra"
              v-tooltip="'Rimuovi squadra'"
              @click="rimuoviSquadra(i)"
            >
              <Trash />
            </Button>
          </div>
          <div class="flex flex-col gap-2">
            <Label :for="`clienti-${squadra.key}`" class="font-semibold">
              Clienti
            </Label>
            <MultiSelect
              v-model="squadra.clienti"
              :inputId="`clienti-${squadra.key}`"
              :options="clienti"
              optionLabel="denominazione"
              optionValue="id"
              placeholder="Nessun cliente"
              display="chip"
              :loading="isPendingClienti"
              filter
              fluid
            />
          </div>
          <div class="flex flex-col gap-2">
            <div class="flex flex-wrap items-baseline justify-between gap-2">
              <span class="font-semibold">
                Operatori ({{ squadra.operatori.length }})
              </span>
              <span class="text-muted-color text-sm">
                Effort totale: {{ effortTotale(squadra) }} h/giorno
              </span>
            </div>
            <ul
              v-if="squadra.operatori.length"
              class="max-h-72 overflow-auto"
            >
              <li
                v-for="(operatore, j) in squadra.operatori"
                :key="operatore.utenteId"
                class="flex items-center gap-2 py-1"
              >
                <span class="grow truncate">
                  {{ nomeOperatore(operatore.utenteId) }}
                </span>
                <InputNumber
                  v-model="operatore.ore"
                  :min="1"
                  :max="MAX_ORE"
                  suffix=" h/giorno"
                  size="small"
                  class="w-32 shrink-0"
                  fluid
                  :aria-label="`Ore giornaliere di ${nomeOperatore(operatore.utenteId)}`"
                />
                <Button
                  type="button"
                  iconOnly
                  severity="secondary"
                  variant="text"
                  size="small"
                  rounded
                  :aria-label="`Rimuovi ${nomeOperatore(operatore.utenteId)}`"
                  @click="squadra.operatori.splice(j, 1)"
                >
                  <Trash />
                </Button>
              </li>
            </ul>
            <!-- Sempre vuota: la scelta aggiunge subito l'operatore -->
            <Select
              :modelValue="null"
              :options="operatoriLiberi"
              optionLabel="label"
              optionValue="value"
              placeholder="Aggiungi un operatore"
              emptyMessage="Tutti gli operatori hanno già una squadra"
              aria-label="Aggiungi un operatore"
              :loading="isPendingUtenti"
              filter
              fluid
              @update:modelValue="aggiungiOperatore(squadra, $event)"
            />
          </div>
          <Message
            v-if="errori[squadra.key]"
            severity="error"
            size="small"
            variant="simple"
          >
            {{ errori[squadra.key] }}
          </Message>
        </div>
      </div>
    </section>

    <section class="flex flex-col gap-3">
      <div class="flex items-center justify-between">
        <h3 class="font-semibold">Chiusure ({{ form.chiusure.length }})</h3>
        <Button
          type="button"
          severity="secondary"
          size="small"
          @click="aggiungiChiusura"
        >
          <Plus />
          Aggiungi chiusura
        </Button>
      </div>
      <p class="text-muted-color text-sm">
        Patrono, ponti e chiusure collettive. Weekend e festività nazionali sono
        già esclusi.
      </p>
      <div v-for="(chiusura, i) in form.chiusure" :key="chiusura.key">
        <div class="flex flex-wrap items-center gap-2">
          <InputText
            v-model="chiusura.descrizione"
            placeholder="Descrizione"
            aria-label="Descrizione"
            class="w-72"
          />
          <DatePicker
            v-model="chiusura.dal"
            dateFormat="dd/mm/yy"
            placeholder="Dal"
            aria-label="Dal"
            showIcon
            class="w-44"
          />
          <DatePicker
            v-model="chiusura.al"
            dateFormat="dd/mm/yy"
            placeholder="Al (compreso)"
            aria-label="Al (compreso)"
            :minDate="chiusura.dal ?? undefined"
            showIcon
            class="w-44"
          />
          <Button
            type="button"
            iconOnly
            severity="secondary"
            variant="text"
            rounded
            aria-label="Rimuovi chiusura"
            @click="form.chiusure.splice(i, 1)"
          >
            <Trash />
          </Button>
        </div>
        <Message
          v-if="errori[chiusura.key]"
          severity="error"
          size="small"
          variant="simple"
        >
          {{ errori[chiusura.key] }}
        </Message>
      </div>
    </section>

    <section class="flex flex-col gap-3">
      <div class="flex items-center justify-between">
        <h3 class="font-semibold">
          Variazioni operatori ({{ form.variazioni.length }})
        </h3>
        <Button
          type="button"
          severity="secondary"
          size="small"
          :disabled="!assegnati.size"
          @click="aggiungiVariazione"
        >
          <Plus />
          Aggiungi variazione
        </Button>
      </div>
      <p class="text-muted-color text-sm">
        Assenze e prestiti a un'altra squadra. Senza minuti vale l'intera
        giornata.
      </p>
      <div v-for="(variazione, i) in form.variazioni" :key="variazione.key">
        <div class="flex flex-wrap items-center gap-2">
          <Select
            v-model="variazione.utenteId"
            :options="operatoriInSquadra"
            optionLabel="label"
            optionValue="value"
            placeholder="Operatore"
            aria-label="Operatore"
            filter
            class="w-60"
          />
          <Select
            v-model="variazione.destinazione"
            :options="destinazioni(variazione.utenteId)"
            optionLabel="label"
            optionValue="value"
            placeholder="Indisponibile"
            aria-label="Squadra di destinazione"
            emptyMessage="Nessun'altra squadra"
            showClear
            class="w-52"
          />
          <DatePicker
            v-model="variazione.dal"
            dateFormat="dd/mm/yy"
            placeholder="Dal"
            aria-label="Dal"
            showIcon
            class="w-44"
          />
          <DatePicker
            v-model="variazione.al"
            dateFormat="dd/mm/yy"
            placeholder="Al (compreso)"
            aria-label="Al (compreso)"
            :minDate="variazione.dal ?? undefined"
            showIcon
            class="w-44"
          />
          <InputNumber
            v-model="variazione.minuti"
            :min="1"
            :max="MAX_ORE * 60"
            :useGrouping="false"
            suffix=" min/giorno"
            placeholder="Intera giornata"
            aria-label="Minuti al giorno"
            class="w-40"
            fluid
          />
          <Button
            type="button"
            iconOnly
            severity="secondary"
            variant="text"
            rounded
            aria-label="Rimuovi variazione"
            @click="form.variazioni.splice(i, 1)"
          >
            <Trash />
          </Button>
        </div>
        <Message
          v-if="errori[variazione.key]"
          severity="error"
          size="small"
          variant="simple"
        >
          {{ errori[variazione.key] }}
        </Message>
      </div>
    </section>
  </form>
</template>
