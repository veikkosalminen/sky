import {telescopeUrl} from "../config.js"
import {h} from "../dom.js"
import {degreesMinutesSeconds} from "../format.js"
import {getTelescopeAltaz, turnTelescope} from "../telescope.js"
import {openModal} from "./modal.js"
import {skyMap} from "./sky-map.js"

const UPDATE_INTERVAL = 1000

/** Shows where the object is and, if a telescope is configured, where it points and a button to turn it */
export function openTelescope(object) {
    const map = h("div")
    const position = h("p", {class: "facts"})
    const button = h("button", {
        class: "primary",
        disabled: true,
        onclick: () => turnTelescope(object.radec).catch(console.error),
    }, "Turn telescope")

    const drawMap = (telescope) => map.replaceChildren(skyMap({goal: object.altaz, telescope, size: 280}))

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

    drawMap()
    openModal(
        () => h("div", {class: "telescope"}, h("h2", null, object.name), map, telescopeUrl && [position, button]),
        {onClosed: () => {
            isOpen = false
            clearTimeout(timer)
        }},
    )
    if (telescopeUrl) update()
}
