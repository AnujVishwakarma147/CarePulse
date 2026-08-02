const COOKIE_NAMES = Object.freeze({
    user: 'carepulse_user_session',
    doctor: 'carepulse_doctor_session',
    admin: 'carepulse_admin_session'
})

const parseCookies = header => Object.fromEntries(
    String(header || '')
        .split(';')
        .map(item => item.trim())
        .filter(Boolean)
        .map(item => {
            const separator = item.indexOf('=')
            const key = separator >= 0 ? item.slice(0, separator) : item
            const value = separator >= 0 ? item.slice(separator + 1) : ''
            try { return [key, decodeURIComponent(value)] } catch { return [key, value] }
        })
)

const cookieSettings = role => {
    const sameSite = String(process.env.COOKIE_SAME_SITE || 'Lax')
    const secure = process.env.NODE_ENV === 'production' || process.env.COOKIE_SECURE === 'true'
    const maxAge = role === 'user' ? 7 * 24 * 60 * 60 : 24 * 60 * 60
    return { sameSite, secure, maxAge }
}

const serializeCookie = (name, value, { sameSite, secure, maxAge }) => [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    `SameSite=${sameSite}`,
    `Max-Age=${maxAge}`,
    secure ? 'Secure' : null
].filter(Boolean).join('; ')

export const setSessionCookie = (res, role, token) => {
    res.append('Set-Cookie', serializeCookie(COOKIE_NAMES[role], token, cookieSettings(role)))
}

export const clearSessionCookie = (res, role) => {
    const settings = cookieSettings(role)
    res.append('Set-Cookie', serializeCookie(COOKIE_NAMES[role], '', { ...settings, maxAge: 0 }))
}

export const getSessionToken = (cookieHeader, role) => parseCookies(cookieHeader)[COOKIE_NAMES[role]] || ''

export const getCookie = (cookieHeader, name) => parseCookies(cookieHeader)[name] || ''

export const setOAuthStateCookie = (res, state) => {
    const secure = process.env.NODE_ENV === 'production' || process.env.COOKIE_SECURE === 'true'
    res.append('Set-Cookie', serializeCookie('carepulse_oauth_state', state, { sameSite: 'Lax', secure, maxAge: 10 * 60 }))
}

export const clearOAuthStateCookie = res => {
    const secure = process.env.NODE_ENV === 'production' || process.env.COOKIE_SECURE === 'true'
    res.append('Set-Cookie', serializeCookie('carepulse_oauth_state', '', { sameSite: 'Lax', secure, maxAge: 0 }))
}

export const getRequestToken = (req, role, legacyHeader) =>
    getSessionToken(req.headers.cookie, role) || req.headers[legacyHeader] || ''
