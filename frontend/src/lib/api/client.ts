const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3005";

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

interface ApiFetchOptions extends RequestInit {
  parseJson?: boolean;
}

export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const { parseJson = true, headers, ...rest } = options;

  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
      ...rest,
    });
  } catch {
    throw new ApiError(0, "No se pudo conectar con el servidor.");
  }

  if (!response.ok) {
    let message = "Ocurrió un error al comunicarse con el servidor.";

    try {
      const body = await response.json();
      if (typeof body?.message === "string") {
        message = body.message;
      } else if (Array.isArray(body?.message)) {
        message = body.message.join(" ");
      }
    } catch {
      // El cuerpo de la respuesta no es JSON válido; se usa el mensaje por defecto.
    }

    throw new ApiError(response.status, message);
  }

  if (response.status === HTTP_NO_CONTENT || !parseJson) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

const HTTP_NO_CONTENT = 204;
