import { createDebug } from "../../../debug.js";
import { safeQuery, exists } from "../../../utils/dom.js";
import { getFlashcard } from "../../../services/storage/storageFlashcards.js";
import { deltaToText, deltaToHTML } from "../flashcards/flashcardsUI.js";

const LOCAL_DEBUG = true;
const debug = createDebug(LOCAL_DEBUG);

export const sessionLaunchButton = safeQuery(".sessionLaunchButton");
export const sessionOverlay = safeQuery(".overlaySession");
export const sessionCloseButton = safeQuery(".sessionPopup__close");
// la grande carte est recréée à chaque affichage : on garde une référence vers sa zone, pas vers la carte
export const sessionCardZone = safeQuery(".sessionStage__cardZone");
export const sessionPrevButton = safeQuery(".sessionPrev");
export const sessionNextButton = safeQuery(".sessionNext");
export const sessionCarousel = safeQuery(".sessionCarousel");
export const sessionTimer = safeQuery(".sessionTimer__value");
export const sessionKnownButton = safeQuery(".sessionKnownButton");
export const sessionUnknownButton = safeQuery(".sessionUnknownButton");

// viewer Quill invisible, partagé par tout le fichier pour convertir les Delta.
// Créé au premier besoin : Quill n'est chargé que sur scolar.html, alors que ce module est importé partout
let viewer = null;
function getViewer() {
    if (viewer === null) {
        viewer = new Quill(document.createElement("div"), { readOnly: true, modules: { toolbar: false } });
    }
    return viewer;
}

export function openSessionPopup() {
    sessionOverlay.classList.remove("overlaySession--hidden");
    debug("session ouverte");
}

export function closeSessionPopup() {
    sessionOverlay.classList.add("overlaySession--hidden");
    debug("session fermée");
}

export function isSessionPopupOpen() {
    return sessionOverlay !== null
        && !sessionOverlay.classList.contains("overlaySession--hidden");
}


// remplit le carrousel avec une petite carte par flashcard de la session
// (l'index dans la session est mis en dataset, pour showCard)
export function renderSmallSessionCard (idArray) {
    if (!exists(sessionCarousel)) return;

    const viewer = getViewer();
    const smallCards = [];

    idArray.forEach((id, index) => {
        const flashcard = getFlashcard(id);
        if (!flashcard) {
            debug("renderSmallSessionCard : flashcard introuvable", id);
            return; // dans un forEach, return passe juste à la carte suivante
        }

        const smallCard = document.createElement("li");
        const button = document.createElement("button");
        button.type = "button";
        button.classList.add("sessionMini");
        button.dataset.sessionIndex = index;

        const text = deltaToText(viewer, flashcard.content.front);
        button.textContent = text || `Carte ${index + 1}`; // recto sans texte (image seule)
        button.title = button.textContent;                   // texte complet au survol, s'il est coupé

        smallCard.appendChild(button);
        smallCards.push(smallCard);
    });

    // replaceChildren vide le carrousel (cartes de la session d'avant, contenu codé en dur) puis ajoute les nouvelles
    sessionCarousel.replaceChildren(...smallCards);
    debug("petites cartes générées :", smallCards.length);
}

// affiche une flashcard en grand dans la zone de la carte (remplace la précédente)
export function displaySessionCard (flashcardId) {
    if (!exists(sessionCardZone)) return;

    const flashcard = getFlashcard(flashcardId);
    if (!flashcard) {
        debug("displaySessionCard : flashcard introuvable", flashcardId);
        return;
    }

    const viewer = getViewer();

    // même structure que la carte codée en dur de scolar.html (styles .flashcard + .sessionCard)
    const card = document.createElement("article");
    card.classList.add("flashcard", "sessionCard");

    const inner = document.createElement("div");
    inner.classList.add("flashcard__inner");

    const front = document.createElement("div");
    front.classList.add("flashcard__face", "flashcard__face--front");
    front.innerHTML = deltaToHTML(viewer, flashcard.content.front); // déjà nettoyé par DOMPurify

    const back = document.createElement("div");
    back.classList.add("flashcard__face", "flashcard__face--back");
    back.innerHTML = deltaToHTML(viewer, flashcard.content.back);

    inner.append(front, back);
    card.appendChild(inner);

    // nouvelle carte = jamais retournée : pas besoin de retirer flashcard--flipped
    sessionCardZone.replaceChildren(card);
    // id de la carte affichée, lisible avec sessionCardZone.dataset.actualFlashcardId
    // (data-actual-flashcard-id dans le HTML)
    sessionCardZone.dataset.actualFlashcardId = flashcardId;
    debug("carte affichée", flashcardId);
}
