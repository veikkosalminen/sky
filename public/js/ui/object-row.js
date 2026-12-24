import {h} from "../dom.js"
import {compassDirection, wholeDegrees} from "../format.js"
import {moonMap, skyMap} from "./sky-map.js"
import {openTelescope} from "./telescope-view.js"

const MAP_SIZE = 44

export function objectRow(object) {
    const {name, kind, img, points, description, links} = object
    const isLunar = object.type === "lunar"
    const photo = h("img", {src: img, alt: "", loading: "lazy", onerror: () => photo.remove()})

    return h("li", {class: "object"},
        h("div", {class: "photo"}, photo),
        h("div", {class: "details"},
            h("h2", null, name, kind && h("span", {class: "kind"}, kind)),
            h("p", {class: "facts"}, (isLunar ? lunarFacts(object) : skyFacts(object)).map((fact) => h("span", null, fact))),
            description && h("p", null, description),
            h("p", {class: "links"}, links.map(({label, url}) => h("a", {href: url}, label))),
        ),
        h("div", {class: "side"},
            isLunar
                ? moonMap(object, MAP_SIZE)
                : h("button", {class: "map", "aria-label": `Show ${name} on the sky map`, onclick: () => openTelescope(object)},
                    skyMap({goal: object.altaz, size: MAP_SIZE})),
            h("span", {class: "points", title: "Points, 0–10"}, points.toFixed(1)),
        ),
    )
}

function skyFacts({altaz, magnitude, type}) {
    return [
        altaz.alt < 0 ? "Below horizon" : `${wholeDegrees(altaz.alt)} up`,
        `${compassDirection(altaz.az)} ${wholeDegrees(altaz.az)}`,
        // The library does not give usable magnitudes for planets
        ...(type === "planet" ? [] : [`mag ${magnitude}`]),
    ]
}

function lunarFacts({lat, lon}) {
    return [
        `${Math.abs(lat).toFixed(1)}° ${lat < 0 ? "S" : "N"}`,
        `${Math.abs(lon).toFixed(1)}° ${lon < 0 ? "W" : "E"}`,
    ]
}
