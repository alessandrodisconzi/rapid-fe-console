<script setup lang="ts">
import SidebarIcon from "@primeicons/vue/sidebar";
import Sun from "@primeicons/vue/sun";
import Moon from "@primeicons/vue/moon";
import { ChevronDown, CloudUpload } from "@primeicons/vue";

import { isMenuGroup, type MenuItem } from "@/stores/app";
import CaricaOrdiniDialog from "@/components/ordini/CaricaOrdiniDialog.vue";
import { useDialog } from "primevue/usedialog";

const { current, toggle } = useThemePreset();
const isDark = computed(() => current.value !== "default");

const appStore = useAppStore();
const { navigationSidebar, menu } = storeToRefs(appStore);

const route = useRoute();
const { isMenuItemAuthorized } = useAuthorization();

// Una voce è attiva anche sulle sue sottopagine (es. /ordini/123 → "Ordini")
const isRouteActive = (to: string) =>
  to === "/"
    ? route.path === "/"
    : route.path === to || route.path.startsWith(`${to}/`);

const isItemActive = (item: MenuItem): boolean =>
  isMenuGroup(item)
    ? item.subItems.some((sub) => isRouteActive(sub.to))
    : isRouteActive(item.to);

// Voci visibili in base ai permessi dell'utente (gruppi vuoti nascosti)
const visibleMenu = computed<MenuItem[]>(() =>
  menu.value.filter(isMenuItemAuthorized).flatMap((item): MenuItem[] => {
    if (!isMenuGroup(item)) return [item];
    const subItems = item.subItems.filter(isMenuItemAuthorized);
    return subItems.length ? [{ ...item, subItems }] : [];
  }),
);

// Voce attiva (ed eventuale gruppo padre) per il titolo nell'header
const activeEntry = computed(() => {
  for (const item of menu.value) {
    if (!isMenuGroup(item)) {
      if (isRouteActive(item.to)) return { item };
      continue;
    }
    const sub = item.subItems.find((s) => isRouteActive(s.to));
    if (sub) return { parent: item, item: sub };
  }
  return undefined;
});

// Stato aperto/chiuso dei gruppi: chiusi di default, si aprono quando
// si naviga su una loro sottopagina
const openGroups = ref<Record<string, boolean>>({});
watch(
  () => activeEntry.value?.parent?.key,
  (key) => {
    if (key) openGroups.value[key] = true;
  },
  { immediate: true },
);

const dialog = useDialog();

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
</script>
<template>
  <SidebarLayout class="h-screen relative!">
    <Sidebar
      id="app-sidebar"
      variant="inset"
      collapsible="icon"
      side="left"
      :overlay="false"
      :openOnHover="false"
      v-model:open="navigationSidebar"
    >
      <SidebarSpacer />
      <SidebarAside>
        <SidebarPanel>
          <SidebarHeader>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton class="px-1!">
                  <div
                    class="flex size-6 shrink-0 items-center justify-center rounded-md bg-linear-to-br from-primary-500 to-primary-600 text-white text-xs font-bold leading-none"
                  >
                    R
                  </div>
                  <span class="font-semibold text-sm">Rapid Console</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  <template v-for="item in visibleMenu" :key="item.key">
                    <!-- Gruppo collassabile -->
                    <SidebarMenuItem
                      v-if="isMenuGroup(item)"
                      collapsible
                      :open="openGroups[item.key] ?? false"
                      @update:open="openGroups[item.key] = $event"
                    >
                      <SidebarMenuButton
                        :isActive="isItemActive(item)"
                        :title="item.title"
                      >
                        <component :is="item.icon" />
                        <span>{{ item.title }}</span>
                        <ChevronDown
                          class="ml-auto transition-transform duration-200 [[data-open]>&]:rotate-180"
                        />
                      </SidebarMenuButton>
                      <SidebarMenuSub>
                        <SidebarMenuSubItem
                          v-for="sub in item.subItems"
                          :key="sub.key"
                        >
                          <RouterLink :to="sub.to" custom v-slot="{ navigate }">
                            <SidebarMenuButton
                              :isActive="isRouteActive(sub.to)"
                              @click="navigate"
                            >
                              <span>{{ sub.title }}</span>
                            </SidebarMenuButton>
                          </RouterLink>
                        </SidebarMenuSubItem>
                      </SidebarMenuSub>
                    </SidebarMenuItem>

                    <!-- Link singolo -->
                    <SidebarMenuItem v-else>
                      <RouterLink :to="item.to" custom v-slot="{ navigate }">
                        <SidebarMenuButton
                          :isActive="isRouteActive(item.to)"
                          :title="item.title"
                          @click="navigate"
                        >
                          <component :is="item.icon" />
                          <span>{{ item.title }}</span>
                        </SidebarMenuButton>
                      </RouterLink>
                    </SidebarMenuItem>
                  </template>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>
            <MenuUser />
          </SidebarFooter>
        </SidebarPanel>
      </SidebarAside>
    </Sidebar>
    <SidebarMain>
      <header
        class="flex h-12 justify-between items-center gap-2 border-b border-surface-200 dark:border-surface-700 px-4"
      >
        <div class="flex items-center gap-1">
          <SidebarTrigger
            severity="secondary"
            target="app-sidebar"
            :text="true"
            size="small"
          >
            <SidebarIcon />
          </SidebarTrigger>
          <span v-if="activeEntry" class="flex items-center gap-1.5 text-sm">
            <template v-if="activeEntry.parent">
              <span class="text-surface-500">{{
                activeEntry.parent.title
              }}</span>
              <span class="text-surface-400">/</span>
            </template>
            <span class="font-medium">{{ activeEntry.item.title }}</span>
          </span>
        </div>
        <div class="flex gap-1">
          <Button
            severity="secondary"
            variant="text"
            @click="handleUploadOrdini"
          >
            <CloudUpload />
          </Button>
          <NotificheButton />
          <Button
            severity="secondary"
            variant="text"
            :aria-label="
              isDark ? 'Passa al tema chiaro' : 'Passa al tema scuro'
            "
            @click="toggle"
          >
            <component :is="isDark ? Sun : Moon" />
          </Button>
        </div>
      </header>
      <router-view />
    </SidebarMain>
  </SidebarLayout>
</template>
