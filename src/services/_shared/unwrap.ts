export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly body: unknown,
  ) {
    super(`API error ${status}`);
    this.name = "ApiError";
  }
}

interface FetchResult<T> {
  data?: T;
  error?: unknown;
  response: Response;
}

/** openapi-fetch non lancia sugli errori HTTP: qui li trasformiamo in eccezioni (necessario per TanStack Query). */
export async function unwrap<T>(request: Promise<FetchResult<T>>): Promise<T> {
  const { data, error, response } = await request;
  if (error !== undefined) throw new ApiError(response.status, error);
  return data as T;
}

/** Variante per endpoint senza body di risposta (DELETE, 204, ...). */
export async function unwrapVoid(
  request: Promise<{ error?: unknown; response: Response }>,
): Promise<void> {
  const { error, response } = await request;
  if (error !== undefined) throw new ApiError(response.status, error);
}
