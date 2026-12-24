const STORAGE_KEY = "currentLocation"

export function loadLocation() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY))
    } catch {
        return null
    }
}

export function saveLocation(coords) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(coords))
    } catch {
        // Storage can be blocked. The location then lasts until the page is closed.
    }
}

/**
 * Returns {lat, lon}, or null if the address was not found.
 * Uses the public Nominatim server. Usage policy (max 1 request/s, attribution, no autocomplete):
 * https://operations.osmfoundation.org/policies/nominatim/
 */
export async function searchAddress(address) {
    const query = new URLSearchParams({format: "jsonv2", limit: 1, q: address})
    const response = await fetch(`https://nominatim.openstreetmap.org/search?${query}`, {signal: AbortSignal.timeout(10000)})
    if (!response.ok) throw new Error(`Address search failed: HTTP ${response.status}`)

    const [place] = await response.json()
    return place ? {lat: Number(place.lat), lon: Number(place.lon)} : null
}
