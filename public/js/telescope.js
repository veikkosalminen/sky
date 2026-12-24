import {telescopeUrl} from "./config.js"
import {roundBy} from "./format.js"

/**
 * Where the telescope points now. The response looks like this:
 * SynScan.HORIZONTAL_COORD.AZ=157.07492351531982422
 * SynScan.HORIZONTAL_COORD.ALT=69.409625530242919922
 */
export async function getTelescopeAltaz() {
    const response = await fetch(`${telescopeUrl}/SynScan.HORIZONTAL_COORD.AZ,SynScan.HORIZONTAL_COORD.ALT`)
    if (!response.ok) throw new Error(`Telescope: HTTP ${response.status}`)

    const text = await response.text()
    const read = (name) => {
        const value = parseFloat(text.match(new RegExp(`\\.${name}=(\\S+)`))?.[1])
        if (Number.isNaN(value)) throw new Error(`Telescope: no ${name} in response`)
        return value
    }
    return {alt: read("ALT"), az: read("AZ")}
}

export function turnTelescope({ra, dec}) {
    return fetch(`${telescopeUrl}/SynScan.EQUATORIAL_EOD_COORD.RA;DEC/${roundBy(ra, 4)};${roundBy(dec, 4)}`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
    })
}
