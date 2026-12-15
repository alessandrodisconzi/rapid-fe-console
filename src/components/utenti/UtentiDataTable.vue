<script setup lang="ts">
import type { DataTableSortMeta } from "primevue/datatable";

const multiSortMeta = ref<DataTableSortMeta[]>([]);
// const sort = computed(() =>
//   multiSortMeta.value.map(
//     (s) => `${String(s.field)},${s.order === -1 ? "desc" : "asc"}`,
//   ),
// );

const { data: result, isPending } = useUsers();

const avatar = (data: any) => {
  const name = data.name?.substring(0, 1) ?? "";
  const lastName = data.lastName?.substring(0, 1) ?? "";

  return name + lastName;
};
</script>
<template>
  <DataTable
    ref="table"
    :value="result"
    lazy
    sortMode="multiple"
    removableSort
    v-model:multiSortMeta="multiSortMeta"
    stripedRows
    scrollable
    scrollHeight="calc(100vh - 18rem)"
    :loading="isPending"
  >
    <template #header> </template>
    <Column field="id" header="Descrizione" sortable>
      <template #body="{ data }">
        <div class="flex items-center">
          <Avatar
            :label="avatar(data)"
            shape="circle"
            class="size-6 shrink-0 text-xs mr-2!"
          />
          <span>{{ data?.name }} {{ data?.lastName }}</span>
        </div>
      </template>
    </Column>
    <Column field="username" header="Username" sortable></Column>
    <Column field="email" header="Email" sortable></Column>
    <Column field="role" header="Ruolo" sortable>
      <template #body="{ data }">
        {{ data?.role?.description }}
      </template>
    </Column>
    <Column field="status" header="Stato" sortable>
      <template #body="{ data }">
        <Badge v-if="data.locked" value="Bloccato" severity="danger" />
        <Badge
          v-else
          :value="data?.active ? 'Online' : 'Offline'"
          :severity="data?.active ? 'success' : 'secondary'"
        />
      </template>
    </Column>
    <Column field="lastLogin" header="Ultimo Accesso" sortable>
      <template #body="{ data }">
        {{ dayjs(data.lastLogin).fromNow() }}
      </template>
    </Column>
  </DataTable>
</template>
<style scoped></style>
