import {h} from "../dom.js"
import {compassDirection, moonCoordinates, wholeDegrees} from "../format.js"
import {moonMap, skyMap} from "./sky-map.js"
import {openObject} from "./object-view.js"

const MAP_SIZE = 44

export function objectRow(object) {
    const {name, kind, isNew, image, points, description, links} = object
    const isLunar = object.type === "lunar"
    const photo = image && h("img", {src: `images/${image.slug}-small.webp`, alt: "", loading: "lazy", onerror: () => photo.remove()})

    const open = (event) => {
        if (!event.target.closest("a")) openObject(object)
    }

    return h("li", {class: "object", onclick: open},
        h("div", {class: "photo"}, photo),
        h("div", {class: "details"},
            h("h2", null, h("button", null, name), isNew && h("span", {class: "new"}, "New"), kind && h("span", {class: "kind"}, kind)),
            h("p", {class: "facts"}, (isLunar ? moonCoordinates(object) : skyFacts(object)).map((fact) => h("span", null, fact))),
            description && h("p", null, description),
            h("p", {class: "links"}, links.map(({label, url}) => h("a", {href: url}, label))),
        ),
        h("div", {class: "side"},
            isLunar ? moonMap(object, MAP_SIZE) : skyMap({goal: object.altaz, size: MAP_SIZE}),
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
