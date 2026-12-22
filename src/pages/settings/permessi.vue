<script setup lang="ts">
import CreaPermessoDialog from "@/components/permessi/CreaPermessoDialog.vue";
import { Plus } from "@primeicons/vue";
import { useDialog } from "primevue/usedialog";

const dialog = useDialog();

const handleAddPermesso = () => {
  dialog.open(CreaPermessoDialog, {
    props: {
      header: "Nuovo permesso",
      modal: true,
      closable: true,
      style: { width: "30rem" },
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
          <div>Permessi</div>
          <Button @click="handleAddPermesso">
            <Plus />
            Nuovo permesso
          </Button>
        </div>
      </template>
      <template #content>
        <PermessiDataTable />
      </template>
    </Card>
  </div>
</template>
