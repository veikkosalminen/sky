import {getMoonAndSun} from "../astronomy.js"
import {h} from "../dom.js"
import {dateInputValue, headerDate, roundBy, timeInputValue} from "../format.js"
import {FILTERS, SECTORS} from "../objects.js"
import {openModal} from "./modal.js"
import {objectRow} from "./object-row.js"
import {moonPhaseIcon} from "./sky-map.js"

/** onChange gets the changed values: {date}, {filter} or {sector} */
export function skyPage({view, objects, filter, sector, onChange, onChangeLocation}) {
    return h("div", {class: "page"},
        h("header", null,
            h("h1", null,
                h("button", {id: "date", title: "Change time", onclick: () => openDatePicker(view.date, (date) => onChange({date}))},
                    headerDate(view.date)),
            ),
            h("button", {class: "location", title: "Change location", onclick: onChangeLocation},
                `${roundBy(view.lat, 3)}°, ${roundBy(view.lon, 3)}°`),
            moonAndSun(view),
        ),
        h("div", {class: "filters"},
            select({id: "filter", label: "Objects", options: FILTERS, value: filter, onSelect: (filter) => onChange({filter})}),
            select({id: "sector", label: "Direction", options: SECTORS, value: sector, onSelect: (sector) => onChange({sector})}),
        ),
        objects.length
            ? h("ul", {class: "objects"}, objects.map(objectRow))
            : h("p", {class: "empty"}, "Nothing to see here at this time. Try another direction or time."),
    )
}

function select({id, label, options, value, onSelect}) {
    return h("select", {id, "aria-label": label, onchange: (event) => onSelect(options[event.target.selectedIndex].name)},
        options.map((option) => h("option", {selected: option.name === value}, option.label)))
}

function moonAndSun(view) {
    const {phase, illumination, moonAlt, sunAlt} = getMoonAndSun(view)
    const altitude = (degrees) => `${Math.abs(Math.round(degrees))}° ${degrees < 0 ? "below horizon" : "up"}`

    return h("p", {class: "moon-and-sun"},
        moonPhaseIcon(phase),
        h("span", null, `Moon ${Math.round(illumination * 100)}%, ${altitude(moonAlt)}`),
        h("span", null, `Sun ${altitude(sunAlt)}`),
    )
}

function openDatePicker(date, onSelect) {
    openModal((close) => {
        const day = h("input", {type: "date", required: true, value: dateInputValue(date), "aria-label": "Date"})
        const time = h("input", {type: "time", required: true, value: timeInputValue(date), "aria-label": "Time"})

        const submit = (event) => {
            event.preventDefault()
            close()
            onSelect(new Date(`${day.value}T${time.value}`))
        }

        return h("form", {onsubmit: submit},
            h("h2", null, "Observing time"),
            h("div", {class: "fields"}, day, time),
            h("button", {class: "primary"}, "Set time"),
        )
    })
}
