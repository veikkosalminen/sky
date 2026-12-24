const MOON_PHASE_ICONS = ["🌑", "🌒", "🌓", "🌔", "🌕", "🌖", "🌗", "🌘"]

/**
 * Positions of the given bodies ("sun", "moon", "mars"...) seen from a place.
 * Calculated with https://github.com/0xStarcat/Moshier-Ephemeris-JS
 */
export function getEphemeris(bodies, {lat, lon, date}) {
    return new globalThis.Ephemeris.default({
        key: bodies,
        year: date.getUTCFullYear(),
        month: date.getUTCMonth(),
        day: date.getUTCDate(),
        hours: date.getUTCHours(),
        minutes: date.getUTCMinutes(),
        latitude: lat,
        longitude: lon,
        calculateShadows: false,
    })
}

export function getAltaz(body) {
    const {altitude, azimuth} = body.position.altaz.topocentric
    return {alt: altitude, az: azimuth}
}

export function getMoonAndSun(view) {
    const {sun, moon} = getEphemeris(["sun", "moon"], view)
    const phase = moon.position.phaseDecimal // 0 = new moon, 0.5 = full moon

    return {
        sunAlt: getAltaz(sun).alt,
        moonAlt: getAltaz(moon).alt,
        phase,
        illumination: 1 - Math.abs(phase - 0.5) * 2,
        phaseIcon: MOON_PHASE_ICONS[Math.floor(phase * 8) % 8],
    }
}

/** Now if the sun is down, otherwise two hours after sunset (23:00 at the latest) */
export function getObservingTime({lat, lon}) {
    const now = new Date()
    const {sun} = getEphemeris(["sun"], {lat, lon, date: now})
    const sunsetTime = sun.position.altaz.transit.approxSetUT // Missing when the sun does not set
    if (getAltaz(sun).alt < 0 || !sunsetTime) return now

    const sunset = new Date(now)
    sunset.setUTCHours(sunsetTime.hours)
    now.setHours(Math.min(sunset.getHours() + 2, 23), 0)
    return now
}
