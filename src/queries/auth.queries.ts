import type {
  AuthenticationRequest,
  RegistrationRequest,
  ResetPasswordDto,
} from "@/services/api-schema";
import { authService } from "@/services/_generated/auth.service";
import { ApiError } from "@/services/_shared/unwrap";
import { keys } from "./keys";
import { useApiMutation } from "./_shared";

export const useLogin = () =>
  useApiMutation(
    (body: AuthenticationRequest) => authService.login(body),
    "Credenziali non valide",
  );

// callback: pagina dell'app utenti in cui confermare l'account e impostare la password
export const useRegister = () =>
  useApiMutation(
    (body: Omit<RegistrationRequest, "callback">) =>
      authService.register({
        ...body,
        callback: encodeBase64(
          `${import.meta.env.VITE_APP_REGISTER_CALLBACK_URL}`,
        ),
        cliente: false,
      }),
    "Errore nella registrazione dell'utente",
    [keys.users.all],
  );

export const useResetPasswordRequest = () =>
  useApiMutation(
    (v: { email: string; callback: string }) =>
      authService.resetRequest(v.email, v.callback),
    "Errore nella richiesta di reset password",
  );

export const useResetPasswordValidation = () =>
  useApiMutation(
    (body: ResetPasswordDto) => authService.resetValidation(body),
    "Errore nella validazione del reset password",
  );

/** La password attuale indicata dall'utente non è quella giusta. */
export class PasswordAttualeErrataError extends Error {}

/**
 * Cambio della propria password. `reset-validation` agisce sull'utente del token ma non
 * chiede la password attuale: la si verifica prima con un login, di cui si ignora il token.
 * Anche qui i tentativi errati contano per il blocco dell'account.
 */
export const useChangeMyPassword = () =>
  useApiMutation(
    async ({
      username,
      currentPassword,
      password,
      controlPassword,
    }: ResetPasswordDto & { username: string; currentPassword: string }) => {
      try {
        await authService.login({ username, password: currentPassword });
      } catch (error) {
        if (error instanceof ApiError && error.status === 401)
          throw new PasswordAttualeErrataError();
        throw error;
      }
      return authService.resetValidation({ password, controlPassword });
    },
    "Errore nel cambio della password",
  );

export const useImpersonate = () =>
  useApiMutation(
    (id: number) => authService.findByImpersonate(id),
    "Errore nell'impersonificazione",
  );
