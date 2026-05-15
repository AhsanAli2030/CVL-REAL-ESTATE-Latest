const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export interface AuthUser {
    id: string;
    email: string;
    name: string | null;
    avatarUrl: string | null;
}

/**
 * Get current authenticated user.
 */
export async function getCurrentUser(): Promise<AuthUser | null> {
    try {
        const res = await fetch(`${API_BASE}/api/auth/me`, {
            credentials: 'include',
        });
        if (!res.ok) return null;
        const data = await res.json();
        return data.user;
    } catch {
        return null;
    }
}

/**
 * Redirect to Google OAuth login.
 */
export function redirectToGoogleLogin(): void {
    window.location.href = `${API_BASE}/api/auth/google`;
}

/**
 * Logout and redirect to login page.
 */
export function logout(): void {
    window.location.href = `${API_BASE}/api/auth/logout`;
}

/**
 * Check if user is authenticated.
 */
export async function isAuthenticated(): Promise<boolean> {
    const user = await getCurrentUser();
    return user !== null;
}
