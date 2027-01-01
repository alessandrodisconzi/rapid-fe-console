<script setup lang="ts">
import ConfigurazioneForm from "@/components/pianificazione/ConfigurazioneForm.vue";
import StandardDataTable from "@/components/pianificazione/StandardDataTable.vue";

// Non nell'URL: un cambio di query rimonta la pagina (vedi layout-wrapper.vue)
// e farebbe perdere le modifiche non salvate
const tab = ref("generale");
</script>

<template>
  <div class="p-4">
    <Card>
      <template #title>
        <div class="flex items-center gap-2">
          <BackButton
            fallback="/pianificazione"
            label="Torna alla pianificazione"
          />
          <div>Configurazione pianificazione</div>
        </div>
      </template>
      <template #content>
        <!-- Non lazy: cambiando scheda le modifiche non salvate restano nel form -->
        <Tabs v-model:value="tab">
          <TabList>
            <Tab value="generale">Generale</Tab>
            <Tab value="standard">Ore standard</Tab>
          </TabList>
          <TabPanels>
            <TabPanel value="generale">
              <!-- Scorre la card, non la pagina: la sidebar è alta quanto la finestra -->
              <div class="h-[calc(100vh-16rem)] overflow-y-auto pr-3">
                <ConfigurazioneForm />
              </div>
            </TabPanel>
            <TabPanel value="standard"><StandardDataTable /></TabPanel>
          </TabPanels>
        </Tabs>
      </template>
    </Card>
  </div>
</template>

<route lang="yaml">
meta:
  permission: FN_SETTINGS
</route>
