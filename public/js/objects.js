import {getAltaz, getEphemeris, getMoonAndSun} from "./astronomy.js"
import {getSkyObjects} from "./data/sky-objects.js"
import {parseSexagesimal, radecToAltaz} from "./radec-to-altaz.js"

const MAX_OBJECTS = 30
const MIN_ALTITUDE = 10
const MAX_MAGNITUDE = 8.5

const GALAXIES = ["SG", "EG", "IR", "IG"]
const NEBULAE = ["DN", "PN"]

// Image folders of astropixels.com by object type
const IMAGE_FOLDERS = {
    OC: "openclusters",
    GC: "globularclusters",
    dbl: "stars",
    SG: "galaxies",
    EG: "galaxies",
    IR: "galaxies",
    IG: "galaxies",
    PN: "planetarynebulae",
    DN: "diffusenebulae",
}

const TYPE_NAMES = {
    OC: "Open cluster",
    GC: "Globular cluster",
    dbl: "Double star",
    SG: "Spiral galaxy",
    EG: "Elliptical galaxy",
    IR: "Irregular galaxy",
    IG: "Irregular galaxy",
    PN: "Planetary nebula",
    DN: "Diffuse nebula",
}

const CONSTELLATIONS = {
    AND: "Andromeda", AQR: "Aquarius", AUR: "Auriga", CAP: "Capricornus", CAS: "Cassiopeia", CET: "Cetus",
    CMA: "Canis Major", CNC: "Cancer", COM: "Coma Berenices", CVN: "Canes Venatici", CYG: "Cygnus", GEM: "Gemini",
    HER: "Hercules", HYA: "Hydra", LEO: "Leo", LEP: "Lepus", LYR: "Lyra", MON: "Monoceros", OPH: "Ophiuchus",
    ORI: "Orion", PEG: "Pegasus", PER: "Perseus", PSC: "Pisces", PUP: "Puppis", SCO: "Scorpius", SCT: "Scutum",
    SER: "Serpens", SGE: "Sagitta", SGR: "Sagittarius", TAU: "Taurus", TRI: "Triangulum", UMA: "Ursa Major",
    VIR: "Virgo", VUL: "Vulpecula",
}

export const FILTERS = [
    {name: null, label: "Recommended"},
    {name: "messier", label: "Messier"},
    {name: "galaxies", label: "Galaxies"},
    {name: "planet", label: "Planets"},
    {name: "nebulae", label: "Nebulae"},
    {name: "lunar", label: "Lunar"},
]

// Azimuth ranges
export const SECTORS = [
    {name: null, label: "Whole sky", min: 0, max: 360},
    {name: "NE", label: "Northeast", min: 0, max: 90},
    {name: "SE", label: "Southeast", min: 90, max: 180},
    {name: "SW", label: "Southwest", min: 180, max: 270},
    {name: "NW", label: "Northwest", min: 270, max: 360},
]

/** The best objects to look at, best first. View is {lat, lon, date}. */
export function getBestObjects(view, {filter, sector}) {
    const {messier, others, planets, lunarTargets} = getSkyObjects()
    const moon = getMoonAndSun(view)

    return [
        ...addDeepSkyData([...messier, ...others], view),
        ...addPlanetData(planets, view),
        ...addLunarData(lunarTargets, view),
    ]
        .filter((object) => matchesFilter(object, filter) && isInSector(object, sector))
        .map((object) => ({...object, points: object.type === "lunar" ? getLunarPoints(object, moon) : getPoints(object)}))
        .sort((a, b) => b.points - a.points)
        .slice(0, MAX_OBJECTS)
}

function addDeepSkyData(objects, view) {
    return objects.map((object) => {
        const radec = {ra: parseSexagesimal(object.ra), dec: parseSexagesimal(object.dec)}
        const folder = object.name === "M1" ? "supernovae" : IMAGE_FOLDERS[object.messiertype]

        return {
            ...object,
            radec,
            altaz: radecToAltaz(radec, view),
            constellation: CONSTELLATIONS[object.constellation],
            kind: object.name === "M1" ? "Supernova remnant" : TYPE_NAMES[object.messiertype],
            img: object.img || `https://wsrv.nl/?url=astropixels.com/${folder}/images/${object.name}-01z.jpg`,
            links: getLinks(object, `Messier_${object.name.substring(1)}`, view),
        }
    })
}

function addPlanetData(planets, view) {
    const ephemeris = getEphemeris(planets.map((planet) => planet.name.toLowerCase()), view)

    return planets.map((planet) => {
        const body = ephemeris[planet.name.toLowerCase()]
        const {dRA, dDec} = body.position.altaz.topocentric

        return {
            ...planet,
            radec: {
                ra: dRA.hours + dRA.minutes / 60 + dRA.seconds / 3600,
                dec: dDec.degree + dDec.minutes / 60 + dDec.seconds / 3600,
            },
            altaz: getAltaz(body),
            magnitude: Math.trunc(body.magnitude ?? 0),
            links: getLinks(planet, planet.name, view),
        }
    })
}

function addLunarData(targets, view) {
    const altaz = getAltaz(getEphemeris(["moon"], view).moon)

    return targets.map((target) => ({
        ...target,
        altaz,
        // Moon phase (0-1) when the edge of the shadow is at the target
        phase: Math.round((target.lon + 90) / 180 * 100) / 100,
        links: target.wiki ? [{label: "Wikipedia", url: target.wiki}] : [],
    }))
}

function getLinks({name}, wikiPage, {lat, lon, date}) {
    return [
        {label: "Wikipedia", url: `https://en.wikipedia.org/wiki/${wikiPage}`},
        {label: "Stellarium", url: `https://stellarium-web.org/skysource/${name}?fov=120.00&date=${date.toISOString()}&lat=${lat}&lng=${lon}&elev=0`},
    ]
}

function matchesFilter({type, messiertype, altaz, magnitude}, filter) {
    if (!filter) return altaz.alt > MIN_ALTITUDE && (!magnitude || magnitude < MAX_MAGNITUDE)
    if (filter === "galaxies") return GALAXIES.includes(messiertype)
    if (filter === "nebulae") return NEBULAE.includes(messiertype)
    return type === filter
}

function isInSector({altaz}, sector) {
    const {min, max} = SECTORS.find(({name}) => name === sector)
    return altaz.az >= min && altaz.az < max
}

/** 0-10 points: high, bright and starred objects first */
function getPoints({altaz, magnitude, stars = 0}) {
    const altitude = altaz.alt / 90
    const brightness = (MAX_MAGNITUDE - Math.max(magnitude, 0)) / MAX_MAGNITUDE
    return (0.3 * altitude + 0.2 * brightness + 0.5 * stars / 3) * 10
}

/** 0-10 points: targets near the edge of the shadow first */
function getLunarPoints(target, moon) {
    const shadowPosition = moon.phase > 0.5 ? 1 - (moon.phase - 0.5) * 2 : 1 - moon.phase * 2
    const distance = Math.abs(target.phase - shadowPosition)
    const shadow = Math.max(0.2 - distance, 0) / 0.2
    return (0.7 * shadow + 0.3 * moon.moonAlt / 90) * 10
}
