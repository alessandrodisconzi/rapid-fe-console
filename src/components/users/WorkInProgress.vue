<script setup lang="ts">
import { faker } from "@/moks/utils";
import type Tag from "primevue/tag";

const { data: result, isPending } = useUsers();

const users = computed(() => {
  return result.value
    ?.filter((u) => !u.locked && !u.cliente)
    .map((u) => {
      return {
        ...u,
        active: faker.datatype.boolean(),
        matricola: faker.commerce.isbn(),
        articolo: faker.commerce.productName(),
      };
    }) as any[];
});
</script>
<template>
  <Card class="max-w-220!">
    <template #title>
      <div class="flex justify-between">
        <div>Work in progress</div>
      </div>
    </template>
    <template #content>
      <DataTable
        :value="users"
        :loading="isPending"
        scrollable
        scrollHeight="calc(100vh - 18rem)"
      >
        <Column field="descrizione" header="Operatore">
          <template #body="{ data }">
            <span>{{ data.lastName }} {{ data.name }}</span>
          </template>
        </Column>
        <Column field="active" header="Status" class="w-28!">
          <template #body="{ data }">
            <Tag :severity="data.active ? 'success' : 'secondary'">{{
              data.active ? "Online" : "Offline"
            }}</Tag>
          </template>
        </Column>
        <Column header="In Lavorazione">
          <template #body="{ data }">
            <span>{{ data.matricola }} - {{ data.articolo }}</span>
          </template>
        </Column>
      </DataTable>
    </template>
  </Card>
</template>
<style scoped></style>
