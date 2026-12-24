import {h} from "../dom.js"

/** Opens a dialog on top of the page. createContent gets a function that closes it. */
export function openModal(createContent, {onClosed} = {}) {
    const dialog = h("dialog", {
        onclose: () => {
            dialog.remove()
            onClosed?.()
        },
        onclick: (event) => event.target === dialog && dialog.close(), // Tap outside
    })
    const close = () => dialog.close()

    dialog.append(h("div", {class: "dialog-content"},
        createContent(close),
        h("button", {class: "close", type: "button", "aria-label": "Close", onclick: close}, "×"),
    ))
    document.body.append(dialog)
    dialog.showModal()
}
