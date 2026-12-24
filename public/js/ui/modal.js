import {h} from "../dom.js"

/** Modal without a close button is used when the user has to answer */
export function modal({onClose}, ...children) {
    return h("div", {class: "modal is-active"},
        h("div", {class: "modal-background", onclick: onClose}),
        h("div", {class: "modal-content"}, ...children),
        onClose && h("button", {class: "modal-close is-large", "aria-label": "close", onclick: onClose}),
    )
}

/** Opens a modal on top of the page. createContent gets a function that closes the modal. */
export function openModal(createContent, {onClosed} = {}) {
    const close = () => {
        element.remove()
        onClosed?.()
    }
    const element = modal({onClose: close}, createContent(close))
    document.body.append(element)
}
