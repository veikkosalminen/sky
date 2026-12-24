import {h} from "../dom.js"

const LINE_COLOR = "#0055ab"
const SKY_COLOR = "#061329"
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
export function skyMap({goal, telescope, size, onclick}) {
    const isIcon = size < 100

    return svg(size, {onclick},
        circle(CENTER, CENTER, RADIUS, {stroke: LINE_COLOR, fill: SKY_COLOR, "stroke-width": 10}),
        circle(CENTER, CENTER, 200, {stroke: LINE_COLOR, fill: "none", "stroke-width": 7}),
        line(20, 400, 780, 400, 10),
        line(400, 20, 400, 780, 10),
        line(130, 130, 670, 670, 3),
        line(670, 130, 130, 670, 3),
        circle(...altazToPoint(goal), isIcon ? 30 : 10, {fill: "yellow"}),
        telescope && circle(...altazToPoint(telescope), 5, {fill: "red", stroke: "red"}),
    )
}

/** The moon with a circle around the target */
export function moonIcon({lat, lon}) {
    const position = "position: absolute; left: 0; top: 0"

    return h("div", {style: "position: relative; width: 48px; height: 48px"},
        h("img", {style: position, width: 48, height: 48, alt: "", src: "https://www.solarsystemscope.com/spacepedia/images/handbook/renders/moon.png"}),
        svg(48, {style: position},
            circle(CENTER + lon / 90 * RADIUS, CENTER - lat / 90 * RADIUS, 60, {stroke: "yellow", fill: "none", "stroke-width": 20}),
        ),
    )
}

/** Shows the selected quarter of the sky map, or all of them */
export function sectorIcon({sector, onclick}) {
    const quarters = {NW: [1, -1], SW: [1, 1], SE: [-1, 1], NE: [-1, -1]} // Directions from the center on the map

    return svg(20, {onclick},
        Object.entries(quarters)
            .filter(([name]) => !sector || name === sector)
            .map(([, [x, y]]) => {
                const sweep = x === y ? 1 : 0
                return h("g", null,
                    h("path", {fill: SKY_COLOR, stroke: LINE_COLOR, "stroke-width": 10, d: `M 400 400 h ${x * 380} a 380 380 0 0 ${sweep} ${-x * 380} ${y * 380} Z`}),
                    h("path", {fill: "none", stroke: LINE_COLOR, "stroke-width": 7, d: `M 400 400 h ${x * 200} a 200 200 0 0 ${sweep} ${-x * 200} ${y * 200}`}),
                    line(400, 400, 400 + x * 280, 400 + y * 280, 3),
                )
            }),
    )
}
