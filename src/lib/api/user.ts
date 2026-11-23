import { getCookie } from "../utils";
import { apiFetch } from "./client";

export type User = {
  id: number;
  name: string;
  email: string;
  createdAt?: string;
  updatedAt?: string;
};

export type UserResponse = {
  success: boolean;
  data: User;
  message?: string;
};

export function parseJwt(token: string): { sub?: number; email?: string } | null {
  try {
    const base64Url = token.split(".")[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

export async function getUserByIdRequest(id: number): Promise<User | null> {
  const token = getCookie("auth_token");
  if (!token) return null;

  try {
    const res = await apiFetch<UserResponse>(`/users/${id}`, {
      method: "GET",
      token,
    });
    return res.data;
  } catch (error) {
    console.error("Error fetching user by id:", error);
    return null;
  }
}
