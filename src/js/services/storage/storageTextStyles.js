import { createDebug } from "../../debug.js";

const LOCAL_DEBUG = false;
const debug = createDebug(LOCAL_DEBUG);

debug("Chargement storageTextStyles.js");


const TEXT_STYLES_STORAGE_KEY = "textStylesArray";

const DELETED_TEXT_STYLES_STORAGE_KEY = "deletedTextStylesArray";


//--------------------
//text styles management
//--------------------

// Charger les styles de texte enregistrés (éditeur de flashcards)
export function loadTextStyles() {
    const textStyles = JSON.parse(localStorage.getItem(TEXT_STYLES_STORAGE_KEY)) || [];
    return textStyles.filter(textStyle => textStyle);
}

// Chargement initial
export let textStylesArray = loadTextStyles();

// Sauvegarder
export function saveTextStyles() {
    localStorage.setItem(
        TEXT_STYLES_STORAGE_KEY,
        JSON.stringify(textStylesArray)
    );
}

// Ajouter un style
export function addTextStyle(textStyle) {
    if (!textStyle) return;

    textStylesArray.push(textStyle);

    saveTextStyles();
}

// Récupérer un style par son id
export function getTextStyle(id) {
    return textStylesArray.find(textStyle => textStyle.id === id);
}


// Charger les styles supprimés
export function loadDeletedTextStyles() {
    return JSON.parse(localStorage.getItem(DELETED_TEXT_STYLES_STORAGE_KEY)) || [];
}

// Chargement initial
export let deletedTextStylesArray = loadDeletedTextStyles();

// Sauvegarder les styles supprimés
export function saveDeletedTextStyles() {
    localStorage.setItem(
        DELETED_TEXT_STYLES_STORAGE_KEY,
        JSON.stringify(deletedTextStylesArray)
    );
}

// Supprimer un style : il est archivé dans deletedTextStylesArray plutôt que perdu
export function deleteTextStyle(id) {
    const index = textStylesArray.findIndex(textStyle => textStyle.id === id);
    if (index === -1) return;

    const [deleted] = textStylesArray.splice(index, 1);   // splice : on mute le tableau sur place
    deletedTextStylesArray.push({ ...deleted, deletedAt: Date.now() });

    saveTextStyles();
    saveDeletedTextStyles();
}
