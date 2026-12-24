const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

const pad = (number) => String(number).padStart(2, "0")

export const roundBy = (number, decimals) => {
    const rounder = 10 ** decimals
    return Math.round(number * rounder) / rounder
}

export const wholeDegrees = (degrees) => `${Math.floor(degrees)}°`

export const degreesMinutesSeconds = (degrees) => {
    const totalSeconds = Math.round(Math.abs(degrees) * 3600)
    const sign = degrees < 0 ? "-" : ""
    return `${sign}${Math.floor(totalSeconds / 3600)}° ${pad(Math.floor(totalSeconds / 60) % 60)}' ${pad(totalSeconds % 60)}"`
}

const DIRECTIONS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]

/** Azimuth as a compass direction, 185 is "S" */
export const compassDirection = (azimuth) => DIRECTIONS[Math.round(azimuth / 45) % 8]

/** Place on the moon: ["0.7° N", "23.5° E"] */
export const moonCoordinates = ({lat, lon}) => [
    `${Math.abs(lat).toFixed(1)}° ${lat < 0 ? "S" : "N"}`,
    `${Math.abs(lon).toFixed(1)}° ${lon < 0 ? "W" : "E"}`,
]

/** "Today 18:00" or "24.Dec 18:00" */
export const headerDate = (date) => {
    const isToday = date.toDateString() === new Date().toDateString()
    const day = isToday ? "Today" : `${date.getDate()}.${MONTHS[date.getMonth()]}`
    return `${day} ${date.getHours()}:${pad(date.getMinutes())}`
}

/** Values for <input type="date"> and <input type="time">, in local time */
export const dateInputValue = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
export const timeInputValue = (date) => `${pad(date.getHours())}:${pad(date.getMinutes())}`
