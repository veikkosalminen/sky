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
    const position = h("div", {class: "mb-4"})
    const button = h("button", {
        class: "button is-primary mt-6 is-loading",
        onclick: () => turnTelescope(object.radec).catch(console.error),
    }, "Turn telescope")

    const drawMap = (telescope) => map.replaceChildren(skyMap({goal: object.altaz, telescope, size: 300}))

    let timer
    let isOpen = true
    const update = async () => {
        try {
            const telescope = await getTelescopeAltaz()
            drawMap(telescope)
            position.replaceChildren(
                h("p", null, `ALT: ${degreesMinutesSeconds(telescope.alt)}`),
                h("p", null, `AZ: ${degreesMinutesSeconds(telescope.az)}`),
            )
            button.classList.remove("is-loading")
        } catch (e) {
            console.error(e)
            button.classList.add("is-loading")
        }
        if (isOpen) timer = setTimeout(update, UPDATE_INTERVAL)
    }

    drawMap()
    openModal(
        () => h("div", {class: "is-flex is-flex-direction-column is-align-items-center"}, position, map, telescopeUrl && button),
        {onClosed: () => {
            isOpen = false
            clearTimeout(timer)
        }},
    )
    if (telescopeUrl) update()
}
