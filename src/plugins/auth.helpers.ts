export async function getCurrentUser() {
  if (!useAuthenticationStore().token) return undefined;
  return queryClient.query(currentUserQueryOptions());
}

export async function canAccess(permission?: string) {
  if (!permission) return true;
  const me = await getCurrentUser();
  return me?.permissions?.includes(permission) ?? false;
}
