
import { getCookie } from "../utils";
import { apiFetch } from "./client";

export type TaskStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "COMPLETED";


export type TaskResponse = {
  success: boolean;
  message: string; // o como lo llame tu backend
};

export type TaskPayload = {
  title: string;
  description: string;
  lineId: number|undefined;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED";
};

// export type Task = {
//   id: number;
//   name: string;
//   description: string;
//   createdAt: string;
//   updatedAt: string;
// };

export type Task = {
  id: number;
  title: string;
  description: string;
  status: TaskStatus;
  lineId: number;
  createdAt: string;
  updatedAt: string;
};


export async function createTaskRequest(payload: TaskPayload): Promise<TaskResponse> {
    const token = getCookie ("auth_token")
  return apiFetch<TaskResponse>("/board/task", {
    method: "POST",
    body: JSON.stringify(payload),
    token: token,
  });
}