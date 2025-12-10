/**
 * API 请求封装
 * 自动带上用户身份信息
 */

/**
 * 获取当前登录用户的 email
 */
export function getCurrentUserEmail(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('registrationEmail');
}

/**
 * 带用户身份的 fetch 封装
 */
export async function fetchWithAuth(
    url: string, 
    options: RequestInit = {}
): Promise<Response> {
    const email = getCurrentUserEmail();
    
    const headers = new Headers(options.headers);
    if (email) {
        headers.set('x-user-email', email);
    }
    
    return fetch(url, {
        ...options,
        headers
    });
}

/**
 * GET 请求
 */
export async function apiGet(url: string): Promise<Response> {
    return fetchWithAuth(url, { method: 'GET' });
}

/**
 * POST 请求
 */
export async function apiPost(url: string, body: any): Promise<Response> {
    return fetchWithAuth(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    });
}
