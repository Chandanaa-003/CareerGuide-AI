const API_BASE = '/api';

export function getToken(): string | null {
  return localStorage.getItem('careerguide_token');
}

export function setToken(token: string | null) {
  if (token) {
    localStorage.setItem('careerguide_token', token);
  } else {
    localStorage.removeItem('careerguide_token');
  }
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      message = data.detail || data.message || message;
    } catch {
      // ignore json parse failure
    }
    if (res.status === 401) {
      setToken(null);
    }
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}
