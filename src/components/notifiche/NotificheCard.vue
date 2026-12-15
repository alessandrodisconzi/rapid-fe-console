<script setup lang="ts">
import { faker } from "@/moks/utils";

const tipiNotifica = [
  "Non conformità",
  "Nota",
  "Info",
  "Anomalia",
  "Attenzione",
];

function createFakeNotification(overrides = {}) {
  return {
    id: faker.string.uuid(),
    title: faker.lorem.words({ min: 2, max: 5 }),
    body: faker.lorem.sentence(),
    sender: faker.person.fullName(),
    avatar: faker.image.avatar(),
    read: faker.datatype.boolean(),
    tipo: faker.helpers.arrayElement(tipiNotifica),
    createdAt: faker.date.recent({ days: 7 }),

    ...overrides,
  };
}

const notifications = faker.helpers.multiple(
  (_value: unknown, _index: number) => createFakeNotification(),
  {
    count: 10,
  },
);

const severityTipo = (tipo: string | undefined) => {
  if (tipo == "Non conformità") {
    return "primary";
  }

  if (tipo == "Nota") {
    return "success";
  }

  if (tipo == "Info") {
    return "info";
  }

  if (tipo == "Anomalia") {
    return "danger";
  }

  if (tipo == "Attenzione") {
    return "warn";
  }
};
</script>
<template>
  <Card class="max-w-220!">
    <template #title>
      <div class="flex justify-between">
        <div>Avvisi</div>
      </div>
    </template>
    <template #content>
      <DataTable
        :value="notifications"
        scrollable
        scrollHeight="calc(100vh - 18rem)"
      >
        <Column field="notifica">
          <template #body="{ data }">
            <div class="flex gap-3">
              <div>
                {{ useDateFormat(data.createdAt, "DD MMM") }}
              </div>
              <div class="flex justify-between w-full">
                <div>
                  <div class="font-medium">{{ data.title }}</div>
                  <div>{{ data.body }}</div>
                </div>
                <Tag
                  class="flex-wrap self-center"
                  :severity="severityTipo(data.tipo)"
                  ><span class="text-xs!">{{ data.tipo }}</span></Tag
                >
              </div>
            </div>
          </template>
        </Column>
      </DataTable>
    </template>
  </Card>
</template>
<style scoped></style>
