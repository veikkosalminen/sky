import {telescopeUrl} from "../config.js"
import {IMAGES} from "../data/images.js"
import {h} from "../dom.js"
import {compassDirection, degreesMinutesSeconds, moonCoordinates, wholeDegrees} from "../format.js"
import {getTelescopeAltaz, turnTelescope} from "../telescope.js"
import {openModal} from "./modal.js"
import {moonMap, skyMap} from "./sky-map.js"

const MAP_SIZE = 280
const UPDATE_INTERVAL = 1000

/** Shows everything about the object on the whole screen */
export function openObject(object) {
    const {name, kind, isNew, image, description, links} = object
    const map = object.type === "lunar" ? {element: moonMap(object, MAP_SIZE)} : telescopeMap(object)
    const photo = image && h("img", {class: "big-photo", src: `images/${image.slug}.webp`, alt: name, onerror: () => photo.remove()})

    openModal(
        () => h("article", {class: "object-view"},
            photo,
            h("div", {class: "body"},
                h("div", null,
                    h("h2", null, name, isNew && h("span", {class: "new"}, "New")),
                    kind && h("p", {class: "kind"}, kind),
                    description && h("p", {class: "description"}, description),
                    h("dl", null, getFacts(object).map(([label, value]) => [h("dt", null, label), h("dd", null, value)])),
                    h("p", {class: "links"}, links.map(({label, url}) => h("a", {href: url}, label))),
                    image && credit("Photo", image),
                    object.type === "lunar" && credit("Moon map", IMAGES["Moon map"]),
                ),
                h("div", {class: "big-map"}, map.element),
            ),
        ),
        {fullScreen: true, onClosed: map.stop},
    )
}

function credit(label, {author, license, source}) {
    return h("p", {class: "credit"}, `${label}: `, h("a", {href: source}, `${author}, ${license}`))
}

function getFacts({type, altaz, magnitude, constellation, NGC, lat, lon}) {
    return [
        ["Altitude", altaz.alt < 0 ? "Below horizon" : wholeDegrees(altaz.alt)],
        ["Direction", `${compassDirection(altaz.az)} ${wholeDegrees(altaz.az)}`],
        type === "lunar" && ["On the moon", moonCoordinates({lat, lon}).join(", ")],
        // The library does not give usable magnitudes for planets
        type !== "lunar" && type !== "planet" && ["Magnitude", magnitude],
        constellation && ["Constellation", constellation],
        NGC && ["NGC", NGC],
    ].filter(Boolean)
}

/** Sky map with the object and, if a telescope is configured, where it points and a button to turn it */
function telescopeMap(object) {
    const map = h("div")
    const drawMap = (telescope) => map.replaceChildren(skyMap({goal: object.altaz, telescope, size: MAP_SIZE}))
    drawMap()
    if (!telescopeUrl) return {element: map}

    const position = h("p", {class: "facts"})
    const button = h("button", {
        class: "primary",
        disabled: true,
        onclick: () => turnTelescope(object.radec).catch(console.error),
    }, "Turn telescope")

    let timer
    let isOpen = true
    const update = async () => {
        try {
            const telescope = await getTelescopeAltaz()
            drawMap(telescope)
            position.replaceChildren(
                h("span", null, `Alt ${degreesMinutesSeconds(telescope.alt)}`),
                h("span", null, `Az ${degreesMinutesSeconds(telescope.az)}`),
            )
            button.disabled = false
        } catch (e) {
            console.error(e)
            button.disabled = true
        }
        if (isOpen) timer = setTimeout(update, UPDATE_INTERVAL)
    }
    update()

    return {
        element: h("div", null, map, position, button),
        stop: () => {
            isOpen = false
            clearTimeout(timer)
        },
    }
}
