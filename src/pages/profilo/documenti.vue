<script setup lang="ts">
import DocumentiViewer from "@/components/documenti/DocumentiViewer.vue";
import { DocumentEntity } from "@/services/api-schema";

// Solo i documenti dell'utente collegato: per USER il backend ignora entityId
// e usa sempre l'utente del token, sia in lettura sia in caricamento
const { me } = useAuthentication();
</script>

<template>
  <div class="p-4">
    <Card>
      <template #title>
        <div class="flex items-center gap-2">
          <BackButton fallback="/" label="Indietro" />
          <div>I miei documenti</div>
        </div>
      </template>
      <template #content>
        <DocumentiViewer :entity="DocumentEntity.USER" :entityId="me?.id" />
      </template>
    </Card>
  </div>
</template>
<style scoped></style>
