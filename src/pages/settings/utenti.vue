<script setup lang="ts">
import NuovoUtenteDialog from "@/components/utenti/NuovoUtenteDialog.vue";
import { Plus } from "@primeicons/vue";
import { useDialog } from "primevue/usedialog";

const dialog = useDialog();

const handleAddUser = () => {
  dialog.open(NuovoUtenteDialog, {
    props: {
      header: "Nuovo Utente",
      modal: true,
      closable: true,
      style: { width: "25vw" },
    },
  });
};
</script>
<template>
  <div class="p-4">
    <Card>
      <template #title>
        <div class="flex justify-between">
          <div>Utenti</div>
          <Button @click="handleAddUser">
            <Plus />
            Nuovo utente
          </Button>
        </div>
      </template>
      <template #content>
        <UtentiDataTable />
      </template>
    </Card>
  </div>
</template>
<style scoped></style>
