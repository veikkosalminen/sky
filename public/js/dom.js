const SVG_TAGS = new Set(["svg", "g", "ellipse", "line", "path"])

/**
 * Creates a DOM element: h("button", {class: "button", onclick: save}, "Save")
 * Functions become event listeners, true/false toggles an attribute,
 * and null/false children are skipped.
 */
export function h(tag, attributes, ...children) {
    const element = SVG_TAGS.has(tag)
        ? document.createElementNS("http://www.w3.org/2000/svg", tag)
        : document.createElement(tag)

    for (const [name, value] of Object.entries(attributes ?? {})) {
        if (typeof value === "function") element.addEventListener(name.replace(/^on/, ""), value)
        else if (value === true) element.setAttribute(name, "")
        else if (value !== false && value != null) element.setAttribute(name, value)
    }

    element.append(...children.flat(Infinity).filter((child) => child != null && child !== false))
    return element
}
