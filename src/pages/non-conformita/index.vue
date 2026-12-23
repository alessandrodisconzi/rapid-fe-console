<script setup lang="ts">
import CausaliNcDialog from "@/components/non-conformita/CausaliNcDialog.vue";
import { Cog, Plus } from "@primeicons/vue";
import { useDialog } from "primevue/usedialog";

const dialog = useDialog();

const handleCausali = () => {
  dialog.open(CausaliNcDialog, {
    props: {
      header: "Gestione causali",
      modal: true,
      closable: true,
      style: { width: "34rem" },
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
          <div>Non Conformità</div>
          <div class="flex gap-2">
            <Button severity="secondary" @click="handleCausali">
              <Cog />
              Causali
            </Button>
            <Button @click="">
              <Plus />
              Aggiungi
            </Button>
          </div>
        </div>
      </template>
      <template #content>
        <NonConformitaDataTable />
      </template>
    </Card>
  </div>
</template>
<style scoped></style>
