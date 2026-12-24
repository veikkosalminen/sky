const RADIANS = Math.PI / 180

const sin = (degrees) => Math.sin(degrees * RADIANS)
const cos = (degrees) => Math.cos(degrees * RADIANS)
const atan2 = (y, x) => Math.atan2(y, x) / RADIANS
const normalize = (value, max) => ((value % max) + max) % max

/** Parses "5:34:00", "-0:49:00" or "+22:01" to a decimal number */
export function parseSexagesimal(text) {
    const [whole, minutes = 0, seconds = 0] = text.replace(/^[+-]/, "").split(":").map(Number)
    const value = whole + minutes / 60 + seconds / 3600
    return text.startsWith("-") ? -value : value
}

/** Julian date at 0 hours UT */
function julianDay(year, month, day) {
    if (month < 3) {
        month += 12
        year -= 1
    }
    const century = Math.floor(year / 100)
    const gregorian = 2 - century + Math.floor(century / 4)
    return Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + day + gregorian - 1524.5
}

/** Local sidereal time in hours. Longitude is positive to the east. */
function siderealTime(date, lon) {
    const t = (julianDay(date.getFullYear(), date.getMonth() + 1, date.getDate()) - 2451545) / 36525
    const greenwich = normalize(100.46061837 + t * (36000.770053608 + t * (0.000387933 - t / 38710000)), 360) / 15
    const minutes = date.getMinutes() + date.getTimezoneOffset() + date.getSeconds() / 60
    return normalize(greenwich + 1.00273790935 * (date.getHours() + minutes / 60) + lon / 15, 24)
}

/** Converts right ascension (hours) and declination (degrees) to altitude and azimuth (0° is north, 90° is east) */
export function radecToAltaz({ra, dec}, {lat, lon, date}) {
    const hourAngle = 15 * (siderealTime(date, lon) - ra)
    const x = cos(hourAngle) * cos(dec)
    const y = sin(hourAngle) * cos(dec)
    const z = sin(dec)

    // Rotate so that z points to the local zenith
    const xHorizon = x * sin(lat) - z * cos(lat)
    const zHorizon = x * cos(lat) + z * sin(lat)

    return {
        alt: atan2(zHorizon, Math.hypot(xHorizon, y)),
        az: normalize(atan2(y, xHorizon) + 180, 360),
    }
}
