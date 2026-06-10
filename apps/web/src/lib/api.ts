import { getToken, removeToken } from "./auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

type ApiFetchOptions = RequestInit & {
  skipAuthRedirect?: boolean;
};

export async function apiFetch(path: string, options?: ApiFetchOptions) {
    const { skipAuthRedirect, ...fetchOptions } = options || {};
    const token = getToken();

    const res = await fetch(`${API_URL}${path}`, {
        ...fetchOptions,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { "Authorization": `Bearer ${token}` } : {}),
            ...fetchOptions?.headers,
        },
    });

    if (res.status === 401 && !skipAuthRedirect) {
        removeToken();
        window.location.href = "/login";
        return;
    }

    try {
        return await res.json();
    } catch {
        return undefined;
    }
}