import axios from "axios";
import { SwaggerException } from "../API/Interno-Microservice-Client/Interno-Microservice-Client";
import { useAlertStore } from "../Global-State-Management/Zusstand/AlertStore/AlertStore";

function readServerMessage(payload: unknown): string | undefined {
  if (!payload) return undefined;
  if (typeof payload === "string") {
    const trimmed = payload.trim();
    if (!trimmed) return undefined;
    try {
      return readServerMessage(JSON.parse(trimmed));
    } catch {
      return trimmed;
    }
  }
  if (typeof payload === "object") {
    const data = payload as Record<string, unknown>;
    const nested =
      data.errorMessage ??
      data.message ??
      data.title ??
      data.detail ??
      data.error;
    if (typeof nested === "string" && nested.trim()) return nested.trim();
  }
  return undefined;
}

export type GetApiErrorOptions = {
  /** When true (default), also show a top-of-page toast. */
  notify?: boolean;
};

export function getApiErrorMessage(
  err: unknown,
  options?: GetApiErrorOptions,
): string {
  let status: number | undefined;
  let message: string | undefined;

  if (axios.isAxiosError(err)) {
    status = err.response?.status;
    message = readServerMessage(err.response?.data) ?? err.message;
  } else if (SwaggerException.isSwaggerException(err)) {
    status = err.status;
    message = readServerMessage(err.response) ?? err.message;
  } else if (err && typeof err === "object") {
    const extra = err as {
      status?: number;
      statusCode?: number;
      message?: string;
      response?: unknown;
      errorMessage?: string;
    };
    status = extra.status ?? extra.statusCode;
    message =
      readServerMessage(extra.response) ??
      extra.errorMessage ??
      extra.message;
  } else if (typeof err === "string") {
    message = err;
  }

  const text =
    status === 500
      ? "Something went wrong"
      : message?.trim() || "Something went wrong";

  if (options?.notify !== false && status !== 401) {
    try {
      useAlertStore.getState().push(text, "error");
    } catch {
      /* store may be unavailable outside React tree */
    }
  }

  return text;
}
