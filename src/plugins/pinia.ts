import { createPinia } from "pinia";
import { createPersistedState } from "pinia-plugin-persistedstate";
import { debounce } from "ts-debounce";
import { PiniaDebounce } from "@pinia/plugin-debounce";
import { cloneDeep } from "lodash-es";

const pinia = createPinia();
pinia.use(
  createPersistedState({
    storage: sessionStorage,
  }),
);
pinia.use(PiniaDebounce(debounce));
pinia.use(({ store }) => {
  const initialState = cloneDeep(store.$state);
  store.$reset = () => {
    store.$patch(($state) => {
      Object.assign($state, initialState);
    });
  };
});

export default pinia;
