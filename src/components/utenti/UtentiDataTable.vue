<script setup lang="ts">
import {
  Briefcase,
  Key,
  Lock,
  LockOpen,
  PenToSquare,
  Search,
} from "@primeicons/vue";
import type { DataTableSortMeta } from "primevue/datatable";

import type { UserDto } from "@/services/api-schema";
import AssociaClientiDialog from "./AssociaClientiDialog.vue";
import CambiaPasswordDialog from "./CambiaPasswordDialog.vue";
import ModificaUtenteDialog from "./ModificaUtenteDialog.vue";

const multiSortMeta = ref<DataTableSortMeta[]>([]);

const { data: result, isPending } = useUsers();

const statusLabel = (user: UserDto) => {
  if (user.locked) return "Bloccato";
  return user.active ? "Online" : "Offline";
};

// `status` non esiste nel DTO: lo calcoliamo per poter ordinare la colonna Stato
const users = computed(() =>
  result.value?.map((user) => ({ ...user, status: statusLabel(user) })),
);
type UserRow = UserDto & { status: string };

// ── Ricerca lato client ─────────────────────────────────────────────────
const search = ref("");

// Testo ricercabile: i valori mostrati in tabella, tranne l'ultimo accesso
const searchableText = (user: UserRow) =>
  [
    user.name,
    user.lastName,
    user.username,
    user.email,
    user.role?.description,
    user.status,
  ]
    .filter(Boolean)
    .join("\n")
    .toLowerCase();

// Ogni parola cercata deve comparire in almeno un campo
const filteredUsers = computed(() => {
  const terms = search.value.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return users.value;
  return users.value?.filter((user) => {
    const text = searchableText(user);
    return terms.every((term) => text.includes(term));
  });
});

const avatar = (data: any) => {
  const name = data.name?.substring(0, 1) ?? "";
  const lastName = data.lastName?.substring(0, 1) ?? "";

  return name + lastName;
};

const dialog = useDialog();

const handleEditUser = (user: UserDto) => {
  dialog.open(ModificaUtenteDialog, {
    data: { user },
    props: {
      header: "Modifica Utente",
      modal: true,
      closable: true,
      style: { width: "25vw" },
    },
  });
};

const handleAssociaClienti = (user: UserDto) => {
  dialog.open(AssociaClientiDialog, {
    // `emits` viene passato al componente con v-bind: vale anche per le prop
    emits: { userId: user.id },
    props: {
      header: `Associa clienti: ${user.username}`,
      modal: true,
      closable: true,
      style: { width: "60rem" },
      breakpoints: { "1024px": "95vw" },
    },
  });
};

const handleChangePassword = (user: UserDto) => {
  dialog.open(CambiaPasswordDialog, {
    data: { user },
    props: {
      header: `Cambia password: ${user.username}`,
      modal: true,
      closable: true,
      style: { width: "25vw" },
    },
  });
};

// ── Blocco / sblocco ────────────────────────────────────────────────────
const confirm = useConfirm();
const { data: currentUser } = useCurrentUser();
const { mutate: patchUser, isPending: isLocking } = usePatchUser();
const { mutate: unlockUser, isPending: isUnlocking } = useUnlockUser();

// Bloccando sé stessi non si potrebbe più rientrare per sbloccarsi
const isCurrentUser = (user: UserDto) => user.id === currentUser.value?.id;

const handleLockUnlockUser = (event: MouseEvent, user: UserDto) => {
  if (user.locked) {
    // Non `enabled: true` con la PATCH: non azzera tentativi falliti e scadenze
    unlockUser(user.id!, {
      onSuccess: () =>
        sendMessageSuccess(`L'utente ${user.username} è stato sbloccato`),
    });
    return;
  }

  confirm.require({
    target: event.currentTarget as HTMLElement,
    message: `Bloccare l'utente ${user.username}?`,
    icon: Lock,
    rejectProps: { label: "Annulla", severity: "secondary", outlined: true },
    acceptProps: { label: "Blocca", severity: "danger" },
    defaultFocus: "reject",
    accept: () =>
      patchUser(
        { id: user.id!, body: { enabled: false } },
        {
          onSuccess: () =>
            sendMessageSuccess(`L'utente ${user.username} è stato bloccato`),
        },
      ),
  });
};
</script>
<template>
  <DataTable
    ref="table"
    :value="filteredUsers"
    sortMode="multiple"
    removableSort
    v-model:multiSortMeta="multiSortMeta"
    stripedRows
    scrollable
    scrollHeight="calc(100vh - 18rem)"
    :loading="isPending"
  >
    <template #header>
      <IconField class="w-full sm:w-80">
        <InputIcon><Search /></InputIcon>
        <InputText
          v-model="search"
          type="search"
          placeholder="Cerca utente"
          aria-label="Cerca utente"
          fluid
        />
      </IconField>
    </template>
    <template #empty>Nessun utente trovato</template>
    <Column header="Descrizione">
      <template #body="{ data }">
        <div class="flex items-center">
          <Avatar
            :label="avatar(data)"
            shape="circle"
            class="size-6 shrink-0 text-xs mr-2!"
          />
          <span>{{ data?.name }} {{ data?.lastName }}</span>
        </div>
      </template>
    </Column>
    <Column field="username" header="Username" sortable></Column>
    <Column field="email" header="Email" sortable></Column>
    <Column field="role.description" header="Ruolo" sortable>
      <template #body="{ data }">
        {{ data?.role?.description }}
      </template>
    </Column>
    <Column field="status" header="Stato" sortable>
      <template #body="{ data }">
        <Tag v-if="data.locked" :value="data.status" severity="danger" />
        <Tag
          v-else
          :value="data.status"
          :severity="data?.active ? 'success' : 'secondary'"
        />
      </template>
    </Column>
    <Column field="lastLogin" header="Ultimo Accesso" sortable>
      <template #body="{ data }">
        <span v-if="data.lastLogin">
          {{ dayjs(data.lastLogin).fromNow() }}
        </span>
        <span v-else class="text-surface-400">Mai</span>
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
          @click="handleEditUser(data)"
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
          @click="handleAssociaClienti(data)"
          v-tooltip="'Associa clienti'"
        >
          <Briefcase></Briefcase>
        </Button>
        <Button
          iconOnly
          severity="secondary"
          rounded
          size="small"
          variant="text"
          @click="handleChangePassword(data)"
          v-tooltip="'Cambia password'"
        >
          <Key></Key>
        </Button>
        <Button
          iconOnly
          severity="secondary"
          rounded
          size="small"
          variant="text"
          :aria-label="data.locked ? 'Sblocca utente' : 'Blocca utente'"
          :disabled="
            isLocking || isUnlocking || (!data.locked && isCurrentUser(data))
          "
          @click="handleLockUnlockUser($event, data)"
          v-tooltip="data.locked ? 'Sblocca utente' : 'Blocca utente'"
        >
          <component :is="data.locked ? LockOpen : Lock" />
        </Button>
      </template>
    </Column>
  </DataTable>
  <ConfirmPopup />
</template>
<style scoped></style>
