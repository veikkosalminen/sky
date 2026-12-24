import {h} from "../dom.js"
import {searchAddress} from "../location.js"

const EXAMPLE_ADDRESS = "Rue Chanoinesse, 75004 Paris, France"

/** Asks for an address or coordinates and calls onSelect({lat, lon}) */
export function locationForm({onSelect}) {
    const container = h("div", {class: "location-page"})
    const showCoordinates = () => container.replaceChildren(coordinatesForm({onSelect}))
    container.append(addressForm({onSelect, onManual: showCoordinates}))
    return container
}

function addressForm({onSelect, onManual}) {
    const input = h("input", {type: "text", placeholder: EXAMPLE_ADDRESS, "aria-label": "Address or city"})
    const error = h("div", {class: "error", role: "alert", hidden: true})
    const button = h("button", {class: "primary"}, "Search")

    const showError = (message) => {
        error.textContent = message
        error.hidden = !message
    }

    const search = async (event) => {
        event.preventDefault()
        const address = input.value.trim() || EXAMPLE_ADDRESS
        showError("")
        button.disabled = true
        button.textContent = "Searching…"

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
            button.textContent = "Search"
        }
    }

    const form = h("form", {onsubmit: search},
        h("h1", null, "Where are you observing?"),
        input,
        error,
        h("div", {class: "actions"},
            button,
            h("button", {class: "link", type: "button", onclick: onManual}, "Set coordinates manually"),
        ),
        h("p", {class: "credit"},
            "Address search © ", h("a", {href: "https://www.openstreetmap.org/copyright"}, "OpenStreetMap"), " contributors"),
    )
    return form
}

function coordinatesForm({onSelect}) {
    const numberInput = (label, max) =>
        h("input", {type: "number", step: "any", min: -max, max, required: true, placeholder: label, "aria-label": label})
    const lat = numberInput("Latitude", 90)
    const lon = numberInput("Longitude", 180)

    const submit = (event) => {
        event.preventDefault()
        onSelect({lat: lat.valueAsNumber, lon: lon.valueAsNumber})
    }

    return h("form", {onsubmit: submit},
        h("h1", null, "Where are you observing?"),
        h("div", {class: "fields"}, lat, lon),
        h("div", {class: "actions"}, h("button", {class: "primary"}, "Set location")),
    )
}
