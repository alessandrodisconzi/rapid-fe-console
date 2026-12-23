<script setup lang="ts">
import type {
  TableHeaderDto,
  TableHeaderInputDto,
} from "@/services/api-schema";
import { parseCustomization, type Destinatario } from "./colonne-tabelle";

/** [disponibili, visualizzate], come i valori di PickList */
type Liste = [string[], string[]];

const props = defineProps<{
  /** Configurazione da modificare; se assente il form è vuoto */
  tableHeader?: TableHeaderDto;
  /** Salvataggio in corso, gestito da chi usa il form */
  loading?: boolean;
}>();

const emit = defineEmits<{
  (e: "submit", values: TableHeaderInputDto): void;
  (e: "dismiss"): void;
}>();

const isEdit = computed(() => !!props.tableHeader);

const {
  data: entities,
  isPending: isPendingEntities,
  isError: isEntitiesError,
} = useTableEntities();
const { data: tableHeaders } = useTableHeaders();
const { data: roles } = useRoles();
const { data: users } = useMinimalUsers({ enabled: true });

const DESTINATARI: { label: string; value: Destinatario }[] = [
  { label: "Ruolo", value: "role" },
  { label: "Utente", value: "username" },
];

// Il salvataggio è un upsert su tabella + ruolo/utente: in modifica questi
// campi identificano la configurazione e non si possono cambiare
const table = ref(props.tableHeader?.tableName);
const destinatario = ref<Destinatario>(
  props.tableHeader?.username ? "username" : "role",
);
const role = ref(props.tableHeader?.role);
const username = ref(props.tableHeader?.username);

const sameName = (a?: string, b?: string) =>
  !!a && !!b && a.toLowerCase() === b.toLowerCase();

const tableOptions = computed(() =>
  (entities.value ?? [])
    .map((e) => e.name)
    .filter((name): name is string => !!name)
    .sort((a, b) => a.localeCompare(b)),
);
const roleOptions = computed(() =>
  (roles.value ?? [])
    .map((r) => r.name)
    .filter((name): name is string => !!name)
    .sort((a, b) => a.localeCompare(b)),
);
const userOptions = computed(() =>
  (users.value ?? [])
    .filter((u) => !!u.username)
    .map((u) => ({
      value: u.username!,
      label: u.fullName ? `${u.fullName} (${u.username})` : u.username!,
    }))
    .sort((a, b) => a.label.localeCompare(b.label)),
);

const entityFields = computed(
  () =>
    entities.value?.find((e) => sameName(e.name, table.value))?.fields ?? [],
);

// Le colonne visualizzate restano nell'ordine scelto (è l'ordine in tabella);
// quelle già salvate ma non più presenti nell'entità restano comunque visibili
const buildColumns = (displayed: string[]): Liste => [
  entityFields.value.filter((f) => !displayed.includes(f)),
  displayed,
];

const columns = ref<Liste>();

// In modifica le liste si costruiscono una sola volta, quando le entità sono
// arrivate (o non sono disponibili), per non perdere gli spostamenti in corso
watchEffect(() => {
  if (!isEdit.value || columns.value || isPendingEntities.value) return;
  columns.value = buildColumns(
    parseCustomization(props.tableHeader?.customization),
  );
});

// In creazione, cambiando tabella si riparte dai campi della nuova entità
watch(table, () => {
  if (isEdit.value) return;
  columns.value = table.value ? buildColumns([]) : undefined;
});

const destinatarioValue = computed(() =>
  destinatario.value === "role" ? role.value : username.value,
);

const isDuplicate = computed(
  () =>
    !isEdit.value &&
    (tableHeaders.value ?? []).some(
      (h) =>
        sameName(h.tableName, table.value) &&
        (destinatario.value === "role"
          ? sameName(h.role, role.value)
          : sameName(h.username, username.value)),
    ),
);

// Gli errori compaiono dopo il primo tentativo di salvataggio
const submitted = ref(false);
const errors = computed(() => {
  if (!submitted.value) return {};
  return {
    table: !table.value ? "La tabella è obbligatoria" : undefined,
    destinatario: !destinatarioValue.value
      ? destinatario.value === "role"
        ? "Il ruolo è obbligatorio"
        : "L'utente è obbligatorio"
      : isDuplicate.value
        ? "Esiste già una configurazione per questa tabella: modifica quella"
        : undefined,
    columns: !columns.value?.[1].length
      ? "Scegli almeno una colonna da visualizzare"
      : undefined,
  };
});

const onSubmit = () => {
  submitted.value = true;
  if (Object.values(errors.value).some(Boolean)) return;

  emit("submit", {
    table: table.value,
    displayedHeaders: columns.value![1],
    ...(destinatario.value === "role"
      ? { role: role.value }
      : { username: username.value }),
  });
};
</script>
<template>
  <form class="flex flex-col w-full" @submit.prevent="onSubmit">
    <div v-if="isEdit" class="flex flex-wrap gap-x-8 gap-y-1 mb-4">
      <div>
        <span class="text-muted-color">Tabella:</span>
        <span class="font-semibold ml-1">{{ tableHeader?.tableName }}</span>
      </div>
      <div>
        <span class="text-muted-color">
          {{ tableHeader?.username ? "Utente:" : "Ruolo:" }}
        </span>
        <span class="font-semibold ml-1">
          {{ tableHeader?.username || tableHeader?.role || "—" }}
        </span>
      </div>
    </div>
    <template v-else>
      <c-select
        id="table"
        v-model="table"
        label="Tabella"
        required
        filter
        :options="tableOptions"
        :loading="isPendingEntities"
        placeholder="Scegli una tabella"
        :error="errors.table"
      />
      <div class="grid grid-cols-[auto_1fr] items-start gap-4">
        <div class="flex flex-col gap-2 mb-4">
          <Label class="font-semibold">Applica a</Label>
          <SelectButton
            v-model="destinatario"
            :options="DESTINATARI"
            optionLabel="label"
            optionValue="value"
            :allowEmpty="false"
          />
        </div>
        <c-select
          v-if="destinatario === 'role'"
          id="role"
          v-model="role"
          label="Ruolo"
          required
          :options="roleOptions"
          placeholder="Scegli un ruolo"
          :error="errors.destinatario"
        />
        <c-select
          v-else
          id="username"
          v-model="username"
          label="Utente"
          required
          filter
          :options="userOptions"
          optionLabel="label"
          optionValue="value"
          placeholder="Scegli un utente"
          :error="errors.destinatario"
        />
      </div>
    </template>

    <div class="flex flex-col gap-2 mb-4">
      <Label class="font-semibold">
        Colonne<span class="text-red-500">*</span>
      </Label>
      <Message
        v-if="isEntitiesError"
        severity="warn"
        size="small"
        variant="simple"
      >
        Impossibile caricare i campi delle tabelle
      </Message>
      <!-- I controlli della lista di destra ordinano le colonne in tabella -->
      <PickList
        v-if="columns"
        v-model="columns"
        :showSourceControls="false"
        scrollHeight="18rem"
      >
        <template #sourceheader>Disponibili ({{ columns[0].length }})</template>
        <template #targetheader>
          Visualizzate ({{ columns[1].length }})
        </template>
        <template #option="{ option }">
          <span class="truncate">{{ option }}</span>
        </template>
      </PickList>
      <div
        v-else-if="isEdit"
        class="flex justify-center py-12"
      >
        <ProgressSpinner />
      </div>
      <small v-else class="text-muted-color">
        Scegli una tabella per vederne le colonne
      </small>
      <Message
        v-if="errors.columns"
        severity="error"
        size="small"
        variant="simple"
      >
        {{ errors.columns }}
      </Message>
    </div>

    <div class="flex justify-end gap-2">
      <Button severity="secondary" @click="emit('dismiss')">Annulla</Button>
      <Button
        type="submit"
        :label="isEdit ? 'Salva' : 'Crea configurazione'"
        :loading="loading"
      />
    </div>
  </form>
</template>
<style scoped></style>
