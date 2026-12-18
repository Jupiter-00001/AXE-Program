import { createDebug } from "../../../debug.js";

const LOCAL_DEBUG = false;
const debug = createDebug(LOCAL_DEBUG);

debug("Chargement textStyles.js");


// formats de caractère qu'un style enregistre (ceux de la barre d'outils, cf. scolar.html)
export const INLINE_FORMATS = ["size", "bold", "italic", "underline", "color", "background"];
// format de ligne : il s'applique à toute la ligne, pas seulement aux caractères sélectionnés
export const LINE_FORMATS = ["align"];


export function createTextStyle(name, format) {
    return {
        id: crypto.randomUUID(),
        name: name.trim(),
        format: format,
        createdAt: Date.now()
    };
}


//AI made : ne garde du résultat de quill.getFormat() que ce qu'un style peut enregistrer.
// Quand la sélection mélange plusieurs valeurs (ex. 18px et 24px), Quill renvoie un tableau
// (size: ["18px", "24px"]) : ce format n'a pas de valeur unique, on l'ignore.
export function cleanFormat(format) {
    const clean = {};

    for (const key of [...INLINE_FORMATS, ...LINE_FORMATS]) {
        const value = format[key];
        if (value === undefined || value === null || value === false) continue;
        if (Array.isArray(value)) continue;
        clean[key] = value;
    }

    return clean;
}
//end AI made

export function isEmptyFormat(format) {
    return Object.keys(format).length === 0;
}


//AI made : applique un style. Les formats de caractère absents du style sont retirés (valeur false),
// pour que le texte ressemble exactement au style enregistré au lieu de s'y ajouter.
// L'alignement n'est changé que si le style en a un (sinon on garderait l'alignement actuel).
export function getFormatToApply(format) {
    const toApply = {};

    for (const key of INLINE_FORMATS) {
        toApply[key] = format[key] ?? false;
    }

    if (format.align) toApply.align = format.align;

    return toApply;
}

export function applyTextStyle(editor, range, format) {
    const toApply = getFormatToApply(format);

    if (range.length > 0) {
        // sélection : on met en forme le texte sélectionné, puis on garde la sélection visible
        editor.formatText(range.index, range.length, toApply, "user");
        editor.setSelection(range.index, range.length, "silent");
    } else {
        // simple curseur : quill.format() prépare le style du texte qui va être tapé
        editor.setSelection(range.index, 0, "silent");
        for (const [key, value] of Object.entries(toApply)) {
            editor.format(key, value, "user");
        }
    }
}
//end AI made
