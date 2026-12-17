<script setup lang="ts">
import RuoliDialog from "@/components/ruoli/CreaRuoloDialog.vue";
import { Plus } from "@primeicons/vue";
import { useDialog } from "primevue/usedialog";

const dialog = useDialog();

const handleAddRole = () => {
  dialog.open(RuoliDialog, {
    props: {
      header: "Nuovo Ruolo",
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
          <div>Ruoli</div>
          <Button @click="handleAddRole">
            <Plus />
            Nuovo ruolo
          </Button>
        </div>
      </template>
      <template #content>
        <RuoliDataTable />
      </template>
    </Card>
  </div>
</template>
