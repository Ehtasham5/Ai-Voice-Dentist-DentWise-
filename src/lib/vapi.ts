import Vapi from "@vapi-ai/web";

export const VAPI_ASSISTANT_ID =
  process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID ?? "";

export const VAPI_API_KEY =
  process.env.NEXT_PUBLIC_VAPI_API_KEY ??
  process.env.NEXT_PUBLIC_VAPI_API_ID ??
  "";

export function isVapiConfigured(
  apiKey: string = VAPI_API_KEY,
  assistantId: string = VAPI_ASSISTANT_ID,
): boolean {
  return Boolean(apiKey.trim() && assistantId.trim());
}

export function createVapiClient(apiKey: string = VAPI_API_KEY): Vapi {
  const key = apiKey.trim();
  if (!key) {
    throw new Error(
      "Vapi API key is missing. Set NEXT_PUBLIC_VAPI_API_KEY or NEXT_PUBLIC_VAPI_API_ID.",
    );
  }
  return new Vapi(key);
}

export const vapi =
  typeof window !== "undefined" && VAPI_API_KEY.trim()
    ? new Vapi(VAPI_API_KEY.trim())
    : null;
