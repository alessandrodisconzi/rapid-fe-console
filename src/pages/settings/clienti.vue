<script setup lang="ts">
import CreaClienteDialog from "@/components/clienti/CreaClienteDialog.vue";
import { Plus } from "@primeicons/vue";
import { useDialog } from "primevue/usedialog";

const dialog = useDialog();

const handleAddCliente = () => {
  dialog.open(CreaClienteDialog, {
    props: {
      header: "Nuovo Cliente",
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
          <div>Clienti</div>
          <Button @click="handleAddCliente">
            <Plus />
            Nuovo cliente
          </Button>
        </div>
      </template>
      <template #content>
        <ClientiDataTable />
      </template>
    </Card>
  </div>
</template>
