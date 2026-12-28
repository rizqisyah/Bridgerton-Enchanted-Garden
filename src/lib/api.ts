const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'
/*
 * Only used when the URL carries no slug segment at all -- normally the last path segment
 * wins. It was 'tema-elegan-putih', the PREVIOUS template's slug, so a deploy that forgot
 * VITE_DEFAULT_SLUG fetched the wrong wedding. Set VITE_DEFAULT_SLUG per deployment.
 */
const DEFAULT_SLUG = import.meta.env.VITE_DEFAULT_SLUG || 'tema-bridgerton'

/*
 * DESIGN MODE (the default): the app renders Frame 243/244's own content and never
 * touches the backend. Declared here, at the boundary, rather than in a composable,
 * so no component can reach past it -- RsvpSection imports submitRsvp directly, and
 * a guard that lived only in useWedding would have let its POST through to
 * production. Set VITE_LIVE_DATA=1 to talk to the real API.
 */
export const DESIGN_MODE = !import.meta.env.VITE_LIVE_DATA

function getSlugSegments(): string[] {
  const baseSegments = (import.meta.env.BASE_URL || '/').split('/').filter(Boolean)
  const segments = window.location.pathname.split('/').filter(Boolean)
  return baseSegments.length &&
    segments.length >= baseSegments.length &&
    baseSegments.every((seg, i) => segments[i].toLowerCase() === seg.toLowerCase())
    ? segments.slice(baseSegments.length)
    : segments
}

export function hasExplicitSlug(): boolean {
  return getSlugSegments().length > 0
}

export function resolveSlug(): string {
  const rest = getSlugSegments()
  return rest.length ? rest[rest.length - 1] : DEFAULT_SLUG
}

async function request(path: string, options: RequestInit = {}): Promise<any> {
  let res: Response
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options,
    })
  } catch (networkError: any) {
    throw new Error(`Network error: ${networkError.message}`)
  }

  let payload: any = null
  try {
    payload = await res.json()
  } catch {
    // Non-JSON response
  }

  if (!res.ok || (payload && payload.success === false)) {
    const message = (payload && payload.message) || `Request failed (${res.status})`
    // `code` lets callers tell a device lock (DEVICE_LOCKED) from any other failure
    throw Object.assign(new Error(message), { code: payload?.code as string | undefined })
  }

  return payload
}

/*
 * This build's own theme code, from the folder it is built for ('/TemaBridgerton/'). The backend
 * refuses a wedding that belongs to another theme, so a slug cannot open under the wrong theme.
 */
const THEME_CODE = import.meta.env.BASE_URL.split('/').filter(Boolean).pop() || ''

export async function getHome(slug: string, to = ''): Promise<any> {
  const params = new URLSearchParams()
  if (to) params.set('to', to)
  if (THEME_CODE) params.set('theme', THEME_CODE)
  const query = params.size ? `?${params}` : ''
  const payload = await request(`/v1/service/menu/getHome/${encodeURIComponent(slug)}${query}`)
  return payload?.data ?? null
}

export async function submitRsvp(slug: string, body: any): Promise<any> {
  if (DESIGN_MODE) {
    throw new Error('Design mode: undangan ini belum terhubung ke server.')
  }
  return request(`/v1/service/menu/hadir2/${encodeURIComponent(slug)}`, {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export async function submitUcapan(slug: string, body: any): Promise<any> {
  if (DESIGN_MODE) {
    throw new Error('Design mode: undangan ini belum terhubung ke server.')
  }
  return request(`/v1/service/menu/ucapan/${encodeURIComponent(slug)}`, {
    method: 'POST',
    body: JSON.stringify(body),
  })
}
