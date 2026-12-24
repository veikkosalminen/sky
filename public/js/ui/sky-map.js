import {h} from "../dom.js"

const LINE_COLOR = "#46587c"
const SKY_COLOR = "#1b2640"
const TARGET_COLOR = "#ffd76a"
const CENTER = 400
const RADIUS = 380

const svg = (size, attributes, ...children) =>
    h("svg", {width: size, height: size, viewBox: "0 0 800 800", ...attributes}, ...children)

const circle = (x, y, radius, attributes) => h("ellipse", {cx: x, cy: y, rx: radius, ry: radius, ...attributes})

const line = (x1, y1, x2, y2, width) => h("line", {x1, y1, x2, y2, stroke: LINE_COLOR, "stroke-width": width})

/** The sky seen from below: north is up, east is left and the zenith is in the middle */
function altazToPoint({alt, az}) {
    const radians = Math.PI / 180
    const distance = RADIUS * Math.cos(alt * radians)
    return [CENTER - distance * Math.sin(az * radians), CENTER - distance * Math.cos(az * radians)]
}

/** Map of the sky with the object in yellow and the telescope in red */
export function skyMap({goal, telescope, size}) {
    const isIcon = size < 100

    return svg(size, {},
        circle(CENTER, CENTER, RADIUS, {stroke: LINE_COLOR, fill: SKY_COLOR, "stroke-width": 10}),
        circle(CENTER, CENTER, 200, {stroke: LINE_COLOR, fill: "none", "stroke-width": 7}),
        line(20, 400, 780, 400, 10),
        line(400, 20, 400, 780, 10),
        line(130, 130, 670, 670, 3),
        line(670, 130, 130, 670, 3),
        circle(...altazToPoint(goal), isIcon ? 45 : 14, {fill: TARGET_COLOR}),
        telescope && circle(...altazToPoint(telescope), 9, {fill: "#ff6b5e"}),
    )
}

/** The moon with a circle around the target */
export function moonMap({lat, lon}, size) {
    return h("div", {class: "moon-map", style: `width: ${size}px; height: ${size}px`},
        h("img", {width: size, height: size, alt: "", src: "https://www.solarsystemscope.com/spacepedia/images/handbook/renders/moon.png"}),
        svg(size, {},
            circle(CENTER + lon / 90 * RADIUS, CENTER - lat / 90 * RADIUS, 70, {stroke: TARGET_COLOR, fill: "none", "stroke-width": size < 100 ? 28 : 12}),
        ),
    )
}

/** The moon as it looks from the northern hemisphere. Phase is 0 (new) - 0.5 (full) - 1. */
export function moonPhaseIcon(phase) {
    const waning = phase > 0.5
    const terminator = Math.cos(phase * 2 * Math.PI) // 1 = new, 0 = half, -1 = full
    const lit = `M 0 -${RADIUS} A ${RADIUS} ${RADIUS} 0 0 1 0 ${RADIUS} A ${Math.abs(terminator) * RADIUS} ${RADIUS} 0 0 ${terminator > 0 ? 0 : 1} 0 -${RADIUS}`

    return svg(18, {"aria-hidden": "true"},
        circle(CENTER, CENTER, RADIUS, {fill: LINE_COLOR}),
        h("path", {d: lit, fill: "#f1ead2", transform: `translate(${CENTER} ${CENTER}) scale(${waning ? -1 : 1} 1)`}),
    )
}
