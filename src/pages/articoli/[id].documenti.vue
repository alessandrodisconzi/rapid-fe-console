<script setup lang="ts">
import { ExternalLink } from "@primeicons/vue";
import DocumentiViewer from "@/components/documenti/DocumentiViewer.vue";
import { DocumentEntity } from "@/services/api-schema";

// Il punto nel nome del file evita che la pagina venga annidata in articoli
const route = useRoute("/articoli/[id].documenti");
const router = useRouter();

const articoloId = computed(() => {
  const id = Number(route.params.id);
  return Number.isInteger(id) ? id : undefined;
});

const { data: articolo } = useArticolo(articoloId);
const codiceArticoloId = computed(() => articolo.value?.codiceArticolo?.id);
const clienteId = computed(() => articolo.value?.cliente?.id);

// ── Schede ──────────────────────────────────────────────────────────────
// La scheda attiva sta nell'URL (?tab=...): sopravvive al refresh e si può linkare
const schede = ["matricola", "codice", "cliente"] as const;
type Scheda = (typeof schede)[number];

const tab = computed<Scheda>({
  get: () => {
    const t = route.query.tab;
    return schede.includes(t as Scheda) ? (t as Scheda) : "matricola";
  },
  set: (t) =>
    router.replace({
      query: { ...route.query, tab: t === "matricola" ? undefined : t },
    }),
});

// ?tipo=NOTE_OPERATIVE preseleziona il filtro dei documenti del cliente
const tipoCliente = computed(() =>
  typeof route.query.tipo === "string" ? route.query.tipo : undefined,
);

// Le schede occupano spazio in più rispetto al DocumentiViewer da solo
const scrollHeight = "calc(100vh - 20rem)";
</script>

<template>
  <div class="p-4">
    <Card>
      <template #title>
        <div class="flex items-center gap-2">
          <BackButton fallback="/articoli" label="Torna agli articoli" />
          <div>
            Documenti
            <span v-if="articolo" class="text-muted-color">
              {{ articolo.matricola }}
              <template v-if="articolo.codiceArticolo?.descrizione">
                · {{ articolo.codiceArticolo.descrizione }}
              </template>
              <template v-if="articolo.cliente?.denominazione">
                · {{ articolo.cliente.denominazione }}
              </template>
            </span>
          </div>
        </div>
      </template>
      <template #content>
        <!-- lazy: i documenti di una scheda si caricano solo quando la si apre -->
        <Tabs v-model:value="tab" lazy>
          <TabList>
            <Tab value="matricola">Matricola</Tab>
            <Tab value="codice" :disabled="codiceArticoloId == null">
              Codice articolo
            </Tab>
            <Tab value="cliente" :disabled="clienteId == null">Cliente</Tab>
          </TabList>
          <TabPanels>
            <TabPanel value="matricola">
              <DocumentiViewer
                :entity="DocumentEntity.ARTICOLO"
                :entityId="articoloId"
                :scrollHeight="scrollHeight"
              />
            </TabPanel>

            <!-- Codice articolo e cliente sono condivisi da altri articoli:
                 qui solo consultazione, si gestiscono dalle loro pagine -->
            <TabPanel value="codice">
              <div class="mb-2 flex justify-end">
                <RouterLink
                  v-if="codiceArticoloId != null"
                  :to="{
                    name: '/settings/codici-articolo.[id].documenti',
                    params: { id: codiceArticoloId },
                  }"
                  custom
                  v-slot="{ navigate }"
                >
                  <Button
                    severity="secondary"
                    variant="text"
                    size="small"
                    @click="navigate"
                  >
                    <ExternalLink />
                    Gestisci documenti del codice articolo
                  </Button>
                </RouterLink>
              </div>
              <DocumentiViewer
                :entity="DocumentEntity.COD_ARTICOLO"
                :entityId="codiceArticoloId"
                :scrollHeight="scrollHeight"
                readonly
              />
            </TabPanel>
            <TabPanel value="cliente">
              <div class="mb-2 flex justify-end">
                <RouterLink
                  v-if="clienteId != null"
                  :to="{
                    name: '/settings/clienti.[id].documenti',
                    params: { id: clienteId },
                  }"
                  custom
                  v-slot="{ navigate }"
                >
                  <Button
                    severity="secondary"
                    variant="text"
                    size="small"
                    @click="navigate"
                  >
                    <ExternalLink />
                    Gestisci documenti del cliente
                  </Button>
                </RouterLink>
              </div>
              <DocumentiViewer
                :entity="DocumentEntity.CLIENTE"
                :entityId="clienteId"
                :tipoIniziale="tipoCliente"
                :scrollHeight="scrollHeight"
                readonly
              />
            </TabPanel>
          </TabPanels>
        </Tabs>
      </template>
    </Card>
  </div>
</template>
<style scoped></style>
