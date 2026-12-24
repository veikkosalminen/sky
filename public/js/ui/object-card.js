import {h} from "../dom.js"
import {wholeDegrees} from "../format.js"
import {moonIcon, skyMap} from "./sky-map.js"
import {openTelescope} from "./telescope-view.js"

export function objectCard(object) {
    const {name, img, stars = 1, points, description, links} = object
    const isLunar = object.type === "lunar"

    return h("div", {class: "card"},
        h("div", {class: "card-image"},
            h("figure", {class: "image is-4by4"}, h("img", {src: img, alt: name})),
        ),
        h("div", {class: "card-content"},
            h("div", {class: "media"},
                h("div", {class: "media-left"},
                    h("figure", {class: "image is-48x48"},
                        isLunar ? moonIcon(object) : skyMap({goal: object.altaz, size: 48, onclick: () => openTelescope(object)}),
                    ),
                ),
                h("div", {class: "media-content"},
                    h("p", {class: "title is-4"}, name),
                    h("p", {class: "subtitle is-7"}, isLunar ? `🌘 ${object.phase}` : positionText(object)),
                ),
            ),
            h("div", {class: "content"},
                description,
                links.map(({label, url}) => [" ", h("a", {href: url}, label)]).flat(),
            ),
            h("div", {class: "content"}, `${"⭐️".repeat(stars)} ${Math.floor(points * 10) / 10}`),
        ),
    )
}

function positionText({altaz, magnitude}) {
    const gap = "\u00a0\u00a0 "
    return `👆 ${wholeDegrees(altaz.alt)} ${gap}🧭 ${wholeDegrees(altaz.az)} ${gap}✨ ${magnitude}`
}
