export function useAuthentication() {
  const router = useRouter();
  const route = useRoute();
  const authStore = useAuthenticationStore();
  // const appStore = useAppStore();

  const { data: me, isAdmin, isCliente, refetch: refetchMe } = useCurrentUser();

  const { mutateAsync: loginMutate } = useLogin();
  const { mutateAsync: impersonateMutation } = useImpersonate();

  async function login(credentials: AuthenticationRequest) {
    try {
      authStore.setToken(await loginMutate(credentials));
    } catch {
      return;
    }

    const started = await queryClient
      .query(cartelliniStartedQueryOptions())
      .catch(() => []); // un errore qui non deve bloccare il login

    if (started.length) {
      sendMessageWarning("Ci sono degli articoli ancora in lavorazione");
    }

    const redirect = route.query.redirect;
    router.push(
      typeof redirect === "string" &&
        redirect.startsWith("/") &&
        !redirect.startsWith("//")
        ? redirect
        : { path: "/" },
    );
  }

  function logout() {
    authStore.logout();
    router.push("/login");
  }

  async function impersonate(userId: number) {
    const token = await impersonateMutation(userId);
    authStore.setToken(token);

    // appStore.resetAllStore();
    sessionStorage.clear();
    useWebsocketStore().close();
    useWebsocketStore().open();

    // Forzo il caricamento del nuovo utente
    await refetchMe();

    const started = await queryClient
      .query(cartelliniStartedQueryOptions())
      .catch(() => []); // un errore qui non deve bloccare il login

    if (started.length) {
      sendMessageWarning("Ci sono degli articoli ancora in lavorazione");
    }
    router.push("/");
  }

  async function refreshUser() {
    await refetchMe();
    sendMessageSuccess(
      "La tua profilazione è stata aggiornata dall'amministratore di sistema",
    );
  }

  async function refreshPermessi() {
    await refetchMe();
    sendMessageSuccess(
      "La tua profilazione è stata aggiornata dall'amministratore di sistema",
    );
  }

  return {
    me,
    isAdmin,
    isCliente,
    login,
    logout,
    impersonate,
    refreshUser,
    refreshPermessi,
  };
}
