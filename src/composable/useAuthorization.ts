import { useAuthentication } from "./useAuthentication";

interface Protected {
  permission?: string;
  permissions?: string[];
}

export function useAuthorization() {
  const { me } = useAuthentication();

  const permissionsSet = computed(() => new Set(me.value?.permissions ?? []));

  const isAuthorized = (permissionName: string) => {
    return permissionsSet.value.has(permissionName);
  };

  const isMenuItemAuthorized = (item: Protected) => {
    if (item.permission) {
      return isAuthorized(item.permission);
    }
    if (item.permissions) {
      return item.permissions.some((p) => isAuthorized(p));
    }
    return true;
  };

  return {
    isAuthorized,
    isMenuItemAuthorized,
    permissionsSet,
  };
}
