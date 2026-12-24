import {h} from "../dom.js"
import {searchAddress} from "../location.js"
import {modal} from "./modal.js"

const EXAMPLE_ADDRESS = "Rue Chanoinesse, 75004 Paris, France"

/** Asks for an address or coordinates and calls onSelect({lat, lon}) */
export function locationForm({onSelect}) {
    const container = h("div")
    const showCoordinates = () => container.replaceChildren(coordinatesForm({onSelect}))
    container.append(addressForm({onSelect, onManual: showCoordinates}))
    return container
}

function addressForm({onSelect, onManual}) {
    const input = h("input", {class: "input", type: "text", placeholder: EXAMPLE_ADDRESS, "aria-label": "Address or city"})
    const error = h("div", {class: "notification is-danger is-light", hidden: true})
    const button = h("button", {class: "button"}, "Search coordinates")

    const showError = (message) => {
        error.textContent = message
        error.hidden = !message
    }

    const search = async (event) => {
        event.preventDefault()
        const address = input.value.trim() || EXAMPLE_ADDRESS
        showError("")
        button.disabled = true
        button.classList.add("is-loading")

        try {
            const coords = await searchAddress(address)
            if (!form.isConnected) return // Switched to manual coordinates while searching
            if (coords) onSelect(coords)
            else showError(`No coordinates found for ${address}`)
        } catch (e) {
            console.error(e)
            showError("Address search is not working right now. Try again later or set coordinates manually.")
        } finally {
            button.disabled = false
            button.classList.remove("is-loading")
        }
    }

    const form = modal({},
        h("form", {class: "box", onsubmit: search},
            h("h2", {class: "title is-2"}, "Give your address or city"),
            h("div", {class: "field"}, input),
            error,
            button,
            h("button", {class: "button is-ghost", type: "button", onclick: onManual}, "Set coordinates manually"),
            h("p", {class: "is-size-7 mt-4"},
                "Address search © ", h("a", {href: "https://www.openstreetmap.org/copyright"}, "OpenStreetMap"), " contributors"),
        ),
    )
    return form
}

function coordinatesForm({onSelect}) {
    const numberInput = (label, max) =>
        h("input", {class: "input", type: "number", step: "any", min: -max, max, required: true, placeholder: label, "aria-label": label})
    const lat = numberInput("Latitude", 90)
    const lon = numberInput("Longitude", 180)

    const submit = (event) => {
        event.preventDefault()
        onSelect({lat: lat.valueAsNumber, lon: lon.valueAsNumber})
    }

    return modal({},
        h("form", {class: "box", onsubmit: submit},
            h("h2", {class: "title is-2"}, "Set your location"),
            h("div", {class: "columns"},
                h("div", {class: "column"}, lat),
                h("div", {class: "column"}, lon),
            ),
            h("button", {class: "button"}, "Set"),
        ),
    )
}
