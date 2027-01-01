<script setup lang="ts">
import { Key } from "@primeicons/vue";
import CambiaMiaPasswordDialog from "@/components/profilo/CambiaMiaPasswordDialog.vue";

const { data: me, isPending } = useCurrentUser();

// Sola lettura: il backend permette di modificarli solo a chi ha FN_SETTINGS,
// da Impostazioni > Utenti
const dati = computed(() => [
  { label: "Nome", value: me.value?.name },
  { label: "Cognome", value: me.value?.lastName },
  { label: "Username", value: me.value?.username },
  { label: "Email", value: me.value?.email },
  { label: "Ruolo", value: me.value?.role?.description },
]);

const dialog = useDialog();
const handleChangePassword = () => {
  dialog.open(CambiaMiaPasswordDialog, {
    props: {
      header: "Cambia password",
      modal: true,
      closable: true,
      style: { width: "28rem" },
      breakpoints: { "640px": "95vw" },
    },
  });
};
</script>

<template>
  <div class="p-4">
    <Card class="mx-auto max-w-3xl">
      <template #title>
        <div class="flex items-center gap-2">
          <BackButton fallback="/" label="Indietro" />
          <div>Account</div>
        </div>
      </template>
      <template #content>
        <section>
          <h3 class="mb-3 font-semibold">I tuoi dati</h3>
          <dl class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div v-for="d in dati" :key="d.label">
              <dt class="text-muted-color text-sm">{{ d.label }}</dt>
              <dd>
                <Skeleton v-if="isPending" width="60%" />
                <template v-else>{{ d.value?.trim() || "—" }}</template>
              </dd>
            </div>
          </dl>
          <p class="text-muted-color mt-4 text-sm">
            Per modificare questi dati rivolgiti all'amministratore.
          </p>
        </section>
        <Divider />
        <section class="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 class="font-semibold">Password</h3>
            <p class="text-muted-color text-sm">
              Per cambiarla serve la password attuale.
            </p>
          </div>
          <Button severity="secondary" @click="handleChangePassword">
            <Key />
            Cambia password
          </Button>
        </section>
      </template>
    </Card>
  </div>
</template>
<style scoped></style>
