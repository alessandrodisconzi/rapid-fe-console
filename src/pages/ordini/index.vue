<script setup lang="ts">
import CaricaOrdiniDialog from "@/components/ordini/CaricaOrdiniDialog.vue";
import NuovoOrdineDialog from "@/components/ordini/NuovoOrdineDialog.vue";
import { CloudUpload, Plus } from "@primeicons/vue";

const dialog = useDialog();
const { isAuthorized } = useAuthorization();

const handleUploadOrdini = () => {
  dialog.open(CaricaOrdiniDialog, {
    props: {
      header: "Importa da gestionale",
      modal: true,
      closable: true,
      style: { width: "40rem" },
    },
  });
};

const handleNuovoOrdine = () => {
  dialog.open(NuovoOrdineDialog, {
    props: {
      header: "Nuovo ordine",
      modal: true,
      closable: true,
      style: { width: "80rem" },
      breakpoints: { "1400px": "95vw" },
    },
  });
};
</script>
<template>
  <div class="p-4">
    <Card>
      <template #title>
        <div class="flex justify-between">
          <div>Ordini</div>

          <div class="flex gap-2">
            <Button severity="secondary" @click="handleUploadOrdini">
              <CloudUpload />
              Importa
            </Button>

            <Button
              v-if="isAuthorized(Permessi.ARTICOLO.CREATE)"
              @click="handleNuovoOrdine"
            >
              <Plus />
              Nuovo ordine
            </Button>
          </div>
        </div>
      </template>
      <template #content>
        <OrdiniDataTable />
      </template>
    </Card>
  </div>
</template>
<style scoped></style>
