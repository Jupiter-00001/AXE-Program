import { createDebug } from "../../../debug.js";

const LOCAL_DEBUG = false;
const debug = createDebug(LOCAL_DEBUG);

debug("Chargement textStylesUI.js");

import {
    safeQuery,
    exists
} from "../../../utils/dom.js";


// références du menu des styles (popup flashcard de scolar.html)
export const textStylesBox = safeQuery(".textStyles");
export const textStylesToggle = safeQuery(".textStyles__toggle");
export const textStylesMenu = safeQuery(".textStyles__menu");
export const textStylesSaveButton = safeQuery(".textStyles__saveButton");
export const textStylesForm = safeQuery(".textStyles__form");
export const textStylesNameInput = safeQuery(".textStyles__nameInput");
export const textStylesList = safeQuery(".textStyles__list");
export const textStylesEmpty = safeQuery(".textStyles__empty");

// taille maximale de l'aperçu dans la liste (un style en 48px casserait le menu)
const PREVIEW_MAX_SIZE = 20;


export function isTextStylesMenuOpen() {
    return exists(textStylesMenu) && !textStylesMenu.classList.contains("textStyles__menu--hidden");
}

export function openTextStylesMenu() {
    if (!exists(textStylesMenu)) return;
    textStylesMenu.classList.remove("textStyles__menu--hidden");
    textStylesToggle.setAttribute("aria-expanded", "true");
}

export function closeTextStylesMenu() {
    if (!exists(textStylesMenu)) return;
    textStylesMenu.classList.add("textStyles__menu--hidden");
    textStylesToggle.setAttribute("aria-expanded", "false");
    hideTextStyleForm();
}

export function showTextStyleForm() {
    if (!exists(textStylesForm)) return;
    textStylesForm.classList.remove("textStyles__form--hidden");
    textStylesNameInput.value = "";
    textStylesNameInput.focus();
}

export function hideTextStyleForm() {
    if (!exists(textStylesForm)) return;
    textStylesForm.classList.add("textStyles__form--hidden");
}


// donne au nom du style l'apparence du style lui-même
function applyPreview(element, format) {
    if (format.bold) element.style.fontWeight = "700";
    if (format.italic) element.style.fontStyle = "italic";
    if (format.underline) element.style.textDecoration = "underline";
    if (format.color) element.style.color = format.color;
    if (format.background) element.style.backgroundColor = format.background;
    if (format.size) element.style.fontSize = `${Math.min(parseInt(format.size), PREVIEW_MAX_SIZE)}px`;
}

function renderTextStyle(textStyle) {
    const item = document.createElement("li");
    item.classList.add("textStyles__item");

    const apply = document.createElement("button");
    apply.type = "button";
    apply.classList.add("textStyles__apply");
    apply.dataset.id = textStyle.id;
    apply.title = `Appliquer le style « ${textStyle.name} »`;

    const preview = document.createElement("span");
    preview.classList.add("textStyles__preview");
    preview.textContent = textStyle.name;   // textContent : le nom tapé ne peut pas injecter de HTML
    applyPreview(preview, textStyle.format);
    apply.appendChild(preview);

    const remove = document.createElement("button");
    remove.type = "button";
    remove.classList.add("textStyles__delete");
    remove.dataset.id = textStyle.id;
    remove.setAttribute("aria-label", `Supprimer le style « ${textStyle.name} »`);
    remove.textContent = "×";

    item.append(apply, remove);
    return item;
}

export function renderTextStyles(textStyles) {
    if (!exists(textStylesList)) return;

    textStylesList.replaceChildren(...textStyles.map(renderTextStyle));
    textStylesEmpty.hidden = textStyles.length > 0;
}
