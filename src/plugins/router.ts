// Composables
import { createRouter, createWebHistory } from "vue-router";
import { routes, handleHotUpdate } from "vue-router/auto-routes";
import { jwtDecrypt, logger } from "@/utility";
import { currentUserQueryOptions } from "@/queries/users.queries";
import { canAccess } from "./auth.helpers";
import { setupVersionCheck } from "./version-check";

const router = createRouter({
  history: createWebHistory(import.meta.env.VITE_BASE_PATH),
  routes,
});

setupVersionCheck(router);

router.beforeEach((_to, from) => {
  const appStore = useAppStore();
  if (from.name) {
    appStore.setPreviousRoute(from);
  }
});

const isTokenExpired = (token: string) => {
  try {
    const { exp } = jwtDecrypt(token);
    return !!exp && Date.now() >= exp * 1000;
  } catch {
    return true;
  }
};

router.beforeResolve(async (to) => {
  if (to.meta.layout === "public") return;
  const auth = useAuthenticationStore();
  const { status, open } = useWebsocketStore();
  const toLogin = { path: "/login", query: { redirect: to.fullPath } };
  if (!auth.token || isTokenExpired(auth.token)) return toLogin;
  if (status === "CLOSED") open();
  try {
    await queryClient.query({
      ...currentUserQueryOptions(),
      staleTime: "static",
    });
  } catch {
    auth.logout();
    queryClient.clear();
    return toLogin;
  }
  if (!(await canAccess(to.meta.permission as string | undefined))) {
    return { path: "/403" };
  }
});

router.onError((error, to) => {
  logger.error("Router error: ", error.message);
  if (
    error.message.includes("Failed to fetch dynamically imported module") ||
    error.message.includes("Importing a module script failed")
  ) {
    window.location.href = to.fullPath;
  }
});

if (import.meta.hot) {
  handleHotUpdate(router);
}

export default router;
