
import { getCookie } from "../utils";
import { apiFetch } from "./client";

export type LineResponse = {
  success: boolean;
  message: string; // o como lo llame tu backend
};

export type LinePayload = {
  name: string;
  boardId: number|undefined;
};
export type Task = {
  id: number;
  // Agrega aquí las demás propiedades cuando las tengas
};

export type Line = {
  id: number;
  name: string;
  position: number;
  createdAt: string;
  updatedAt: string;
  task: Task[];
};


export async function createLineRequest(payload: LinePayload): Promise<LineResponse> {
    const token = getCookie ("auth_token")
  return apiFetch<LineResponse>("/board/line", {
    method: "POST",
    body: JSON.stringify(payload),
    token: token,
  });
}

export async function deleteLineRequest(id: number): Promise<LineResponse> {
  const token = getCookie("auth_token");
  return apiFetch<LineResponse>(`/board/line/${id}`, {
    method: "DELETE",
    token: token,
  });
}

export async function moveLineRequest(id: number, newPosition: number): Promise<LineResponse> {
  const token = getCookie("auth_token");
  return apiFetch<LineResponse>(`/board/line/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ newPosition }),
    token: token,
  });
}

export type UpdateLinePayload = {
  name: string;
  position: number;
};

export async function updateLineRequest(id: number, payload: UpdateLinePayload): Promise<LineResponse> {
  const token = getCookie("auth_token");
  return apiFetch<LineResponse>(`/board/line/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
    token: token,
  });
}

