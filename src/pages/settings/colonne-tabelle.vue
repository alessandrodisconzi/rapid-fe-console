<script setup lang="ts">
import CreaColonneTabellaDialog from "@/components/colonne-tabelle/CreaColonneTabellaDialog.vue";
import { Plus } from "@primeicons/vue";
import { useDialog } from "primevue/usedialog";

const dialog = useDialog();

const handleAdd = () => {
  dialog.open(CreaColonneTabellaDialog, {
    props: {
      header: "Nuova configurazione colonne",
      modal: true,
      closable: true,
      style: { width: "50rem" },
      breakpoints: { "1024px": "95vw" },
    },
  });
};
</script>

<template>
  <div class="p-4">
    <Card>
      <template #title>
        <div class="flex justify-between">
          <div>Colonne tabelle</div>
          <Button @click="handleAdd">
            <Plus />
            Nuova configurazione
          </Button>
        </div>
      </template>
      <template #content>
        <ColonneTabelleDataTable />
      </template>
    </Card>
  </div>
</template>
