import {h} from "../dom.js"

/** Opens a dialog on top of the page, or over all of it. createContent gets a function that closes it. */
export function openModal(createContent, {onClosed, fullScreen = false} = {}) {
    const dialog = h("dialog", {
        class: fullScreen && "full-screen",
        onclose: () => {
            dialog.remove()
            onClosed?.()
        },
        onclick: (event) => event.target === dialog && dialog.close(), // Tap outside
    })
    const close = () => dialog.close()

    dialog.append(h("div", {class: "dialog-content"},
        createContent(close),
        h("button", {class: "close", type: "button", "aria-label": "Close", autofocus: fullScreen, onclick: close}, "×"),
    ))
    document.body.append(dialog)
    dialog.showModal()
}
