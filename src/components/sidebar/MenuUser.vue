<script setup lang="ts">
import { Bell, Folder, SignOut, User } from "@primeicons/vue";
import type Menu from "primevue/menu";

const router = useRouter();

const { me, logout } = useAuthentication();

const avatar = computed(() => {
  const name = me.value?.name?.substring(0, 1) ?? "";
  const lastName = me.value?.lastName?.substring(0, 1) ?? "";

  return name + lastName;
});

const menu = ref();
const items = ref([
  {
    separator: true,
  },
  {
    label: "Account",
    icon: User,
    command: () => {
      router.push("/profilo/account");
    },
  },
  {
    label: "I miei documenti",
    icon: Folder,
    command: () => {
      router.push("/profilo/documenti");
    },
  },
  {
    label: "Notifiche",
    icon: Bell,
    command: () => {
      router.push("/notifiche");
    },
  },
  {
    label: "Esci",
    icon: SignOut,
    command: () => {
      logout();
    },
  },
]);

const toggle = (event: Event) => {
  menu.value.toggle(event);
};
</script>
<template>
  <SidebarMenu>
    <SidebarMenuItem>
      <Menu ref="menu" :model="items" popup class="w-40!">
        <template #start>
          <div class="p-2!">
            <Avatar
              :label="avatar"
              shape="circle"
              class="size-6 shrink-0 text-xs mr-2!"
            />
            <span>{{ me?.name }} {{ me?.lastName }}</span>
            <span class="text-muted-color text-xs ml-8">{{ me?.email }}</span>
          </div>
        </template>
      </Menu>
      <SidebarMenuButton class="p-1!" @click="toggle">
        <Avatar
          :label="avatar"
          shape="circle"
          class="size-6 shrink-0 text-xs"
        />
        <span>{{ me?.name }} {{ me?.lastName }}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  </SidebarMenu>
</template>
<style scoped></style>
