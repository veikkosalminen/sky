import {getObservingTime} from "./astronomy.js"
import {loadLocation, saveLocation} from "./location.js"
import {getBestObjects} from "./objects.js"
import {locationForm} from "./ui/location-form.js"
import {skyPage} from "./ui/sky-page.js"

const root = document.getElementById("root")
const state = {coords: null, date: null, filter: null, sector: null}

function update(changes) {
    Object.assign(state, changes)
    render()
}

function setCoords(coords) {
    saveLocation(coords)
    update({coords, date: coords && getObservingTime(coords), filter: null, sector: null})
}

function render() {
    if (!state.coords) return root.replaceChildren(locationForm({onSelect: setCoords}))

    const view = {...state.coords, date: state.date}
    const focusedId = document.activeElement?.id
    root.replaceChildren(skyPage({
        view,
        objects: getBestObjects(view, state),
        filter: state.filter,
        sector: state.sector,
        onChange: update,
        onChangeLocation: () => setCoords(null),
    }))
    if (focusedId) document.getElementById(focusedId)?.focus()
}

const coords = loadLocation()
update({coords, date: coords && getObservingTime(coords)})
