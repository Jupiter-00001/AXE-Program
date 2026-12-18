import { createDebug } from "../../../debug.js";

const LOCAL_DEBUG = false;
const debug = createDebug(LOCAL_DEBUG);

debug("Chargement textStylesEvents.js");

import { exists } from "../../../utils/dom.js";

import {
    createTextStyle,
    cleanFormat,
    isEmptyFormat,
    applyTextStyle
} from "./textStyles.js";

import {
    textStylesBox,
    textStylesToggle,
    textStylesSaveButton,
    textStylesForm,
    textStylesNameInput,
    textStylesList,
    isTextStylesMenuOpen,
    openTextStylesMenu,
    closeTextStylesMenu,
    showTextStyleForm,
    renderTextStyles
} from "./textStylesUI.js";

import {
    textStylesArray,
    addTextStyle,
    getTextStyle,
    deleteTextStyle
} from "../../../services/storage/storageTextStyles.js";

import {
    editors,
    getVisibleFace,
    getEditorRange
} from "../flashcards/flashcardsEditor.js";

import {
    showErrorPopup,
    showSuccessPopup
} from "../../../utils/error.js";


// style lu dans la sélection au clic sur « Enregistrer », en attente de son nom
let pendingFormat = null;


export function setupTextStyles() {
    if (!exists(textStylesBox)) return;

    renderTextStyles(textStylesArray);

    // ouvrir / fermer le menu
    textStylesToggle.addEventListener("click", () => {
        if (isTextStylesMenuOpen()) closeTextStylesMenu();
        else openTextStylesMenu();
    });

    //AI made : sans ça, cliquer sur un bouton du menu retire le focus de l'éditeur
    // et Quill perd la sélection avant qu'on ait pu la lire (le champ du nom, lui, doit pouvoir prendre le focus)
    textStylesBox.addEventListener("mousedown", (e) => {
        if (e.target.closest("button")) e.preventDefault();
    });
    //end AI made

    // lire le style de la sélection, puis demander un nom
    textStylesSaveButton.addEventListener("click", () => {
        const face = getVisibleFace();
        const range = getEditorRange(face);

        if (!range) {
            showErrorPopup("Sélectionnez du texte dans la carte avant d'enregistrer son style.");
            return;
        }

        const format = cleanFormat(editors[face].getFormat(range));

        if (isEmptyFormat(format)) {
            showErrorPopup("Ce texte n'a aucun style à enregistrer (ou mélange plusieurs styles).");
            return;
        }

        pendingFormat = format;
        showTextStyleForm();
    });

    // valider le nom
    textStylesForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = textStylesNameInput.value.trim();

        if (!name) {
            showErrorPopup("Donnez un nom au style.");
            textStylesNameInput.focus();
            return;
        }
        if (!pendingFormat) return;

        addTextStyle(createTextStyle(name, pendingFormat));
        pendingFormat = null;

        renderTextStyles(textStylesArray);
        closeTextStylesMenu();
        editors[getVisibleFace()].focus();
        showSuccessPopup(`Style « ${name} » enregistré.`);
    });

    // appliquer ou supprimer un style (listener délégué : la liste est re-rendue à chaque changement)
    textStylesList.addEventListener("click", (e) => {
        const deleteButton = e.target.closest(".textStyles__delete");
        if (deleteButton) {
            deleteTextStyle(deleteButton.dataset.id);
            renderTextStyles(textStylesArray);
            return;
        }

        const applyButton = e.target.closest(".textStyles__apply");
        if (!applyButton) return;

        const textStyle = getTextStyle(applyButton.dataset.id);
        const face = getVisibleFace();
        const range = getEditorRange(face);
        if (!textStyle || !range) return;

        applyTextStyle(editors[face], range, textStyle.format);
        closeTextStylesMenu();
    });

    // Échap ferme seulement le menu, pas toute la popup (stopPropagation : le listener de document ne le voit pas)
    textStylesBox.addEventListener("keydown", (e) => {
        if (e.key !== "Escape" || !isTextStylesMenuOpen()) return;
        e.stopPropagation();
        closeTextStylesMenu();
        textStylesToggle.focus();
    });

    // un clic ailleurs ferme le menu
    document.addEventListener("click", (e) => {
        if (!isTextStylesMenuOpen()) return;
        if (e.target.closest(".textStyles")) return;
        closeTextStylesMenu();
    });
}
