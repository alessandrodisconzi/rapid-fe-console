import { defineStore, acceptHMRUpdate } from "pinia";

export const useAuthenticationStore = defineStore(
  "authentication",
  () => {
    // const appStore = useAppStore();

    const token = ref<string | undefined>(undefined);
    const pwdRules = ref<string[]>([]);

    const isAuthenticated = computed(() => !!token.value);

    function setToken(t: string) {
      token.value = t;
    }

    function logout() {
      useWebsocketStore().close();
      token.value = undefined;

      //appStore.resetAllStore();

      sessionStorage.clear();

      return true;
    }

    return {
      token,
      pwdRules,
      isAuthenticated,
      setToken,
      logout,
    };
  },
  {
    persist: true,
  },
);

if (import.meta.hot) {
  import.meta.hot.accept(
    acceptHMRUpdate(useAuthenticationStore, import.meta.hot),
  );
}
