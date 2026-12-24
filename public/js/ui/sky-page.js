import {getMoonAndSun} from "../astronomy.js"
import {h} from "../dom.js"
import {dateInputValue, headerDate, roundBy, timeInputValue} from "../format.js"
import {FILTERS, SECTOR_NAMES} from "../objects.js"
import {openModal} from "./modal.js"
import {objectCard} from "./object-card.js"
import {sectorIcon} from "./sky-map.js"

const nextOf = (items, current) => items[(items.indexOf(current) + 1) % items.length]

/** onChange gets the changed values: {date}, {filter} or {sector} */
export function skyPage({view, objects, filter, sector, onChange, onChangeLocation}) {
    const currentFilter = FILTERS.find(({name}) => name === filter)

    return h("section", {class: "section"},
        h("div", {class: "container"},
            h("h1", {class: "title"},
                h("span", {onclick: () => openDatePicker(view.date, (date) => onChange({date}))}, headerDate(view.date)),
            ),
            h("div", null, moonAndSunText(view)),
            h("nav", {class: "level is-mobile"},
                h("div", {class: "level-left"},
                    h("p", {class: "subtitle"},
                        h("a", {title: "Change location", onclick: onChangeLocation},
                            `📍 ${roundBy(view.lat, 3)}° ${roundBy(view.lon, 3)}°`),
                    ),
                ),
                h("div", {class: "level-right"},
                    sectorIcon({sector, onclick: () => onChange({sector: nextOf(SECTOR_NAMES, sector)})}),
                    h("button", {class: "is-ghost button is-small", onclick: () => onChange({filter: nextOf(FILTERS, currentFilter).name})},
                        currentFilter.label),
                ),
            ),
            h("div", {class: "columns is-multiline"},
                objects.map((object) => h("div", {class: "column is-one-quarter"}, objectCard(object))),
            ),
        ),
    )
}

function moonAndSunText(view) {
    const {phaseIcon, illumination, moonAlt, sunAlt} = getMoonAndSun(view)
    return `${phaseIcon} ${Math.round(illumination * 100)}% 👆 ${Math.round(moonAlt)}° ☀️ ${Math.round(sunAlt)}°`
}

function openDatePicker(date, onSelect) {
    openModal((close) => {
        const day = h("input", {class: "input", type: "date", required: true, value: dateInputValue(date), "aria-label": "Date"})
        const time = h("input", {class: "input", type: "time", required: true, value: timeInputValue(date), "aria-label": "Time"})

        const submit = (event) => {
            event.preventDefault()
            close()
            onSelect(new Date(`${day.value}T${time.value}`))
        }

        return h("form", {class: "box", onsubmit: submit},
            h("div", {class: "columns is-mobile"},
                h("div", {class: "column"}, day),
                h("div", {class: "column"}, time),
            ),
            h("button", {class: "button"}, "Set"),
        )
    })
}
