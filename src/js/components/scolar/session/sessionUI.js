import { createDebug } from "../../../debug.js";
import { safeQuery, exists } from "../../../utils/dom.js";
import { getFlashcard } from "../../../services/storage/storageFlashcards.js";
import { deltaToText, deltaToHTML } from "../flashcards/flashcardsUI.js";

const LOCAL_DEBUG = false;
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
export const sessionAnswers = safeQuery(".sessionAnswers");
export const sessionCounterCurrent = safeQuery(".sessionCounter__current");
export const sessionCounterTotal = safeQuery(".sessionCounter__total");

// compteur "10 / 29" du header. index part de 0 : la 1re carte affiche 1.
// À l'écran de fin (index === total), le compteur reste sur la dernière carte : "29 / 29"
export function updateSessionCounter (index, total) {
    if (!exists(sessionCounterCurrent) || !exists(sessionCounterTotal)) return;

    sessionCounterCurrent.textContent = Math.min(index + 1, total);
    sessionCounterTotal.textContent = `/ ${total}`;
}

// boutons de réponse : cachés à l'écran de fin, visibles sur une carte
function toggleSessionAnswers (visible) {
    if (!exists(sessionAnswers)) return;
    sessionAnswers.classList.toggle("sessionAnswers--hidden", !visible);
}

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

// entoure la petite carte de la flashcard affichée et la fait défiler au centre du carrousel.
// Un index sans petite carte (écran de fin) retire simplement l'entourage
export function highlightSmallSessionCard (index) {
    if (!exists(sessionCarousel)) return;

    const previous = sessionCarousel.querySelector(".sessionMini--current");
    if (previous) previous.classList.remove("sessionMini--current");

    const current = sessionCarousel.querySelector(`[data-session-index="${index}"]`);
    if (!current) return;

    current.classList.add("sessionMini--current");
    // block: "nearest" : ne fait défiler que le carrousel, pas la popup
    current.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
}

// pastille verte / rouge sur la petite carte d'une flashcard à laquelle on a répondu.
// state : "known" ou "unknown" (remplace une réponse précédente sur la même carte)
export function markSmallSessionCard (index, state) {
    if (!exists(sessionCarousel)) return;

    const smallCard = sessionCarousel.querySelector(`[data-session-index="${index}"]`);
    if (!smallCard) return;

    smallCard.classList.remove("sessionMini--known", "sessionMini--unknown");
    smallCard.classList.add(`sessionMini--${state}`);
}

// Remplace le contenu de la zone de la carte en le faisant défiler comme un carrousel :
// l'ancien contenu sort d'un côté pendant que le nouveau entre de l'autre.
// direction : "next" (vers la gauche), "prev" (vers la droite) ou null (remplacement direct)
function swapSessionContent (newElement, direction) {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const oldElement = sessionCardZone.querySelector(":scope > :not(.sessionSlide--leaving)");

    if (direction === null || reduceMotion || oldElement === null) {
        sessionCardZone.replaceChildren(newElement);
        return;
    }

    // navigation rapide : un contenu encore en train de sortir est retiré tout de suite
    sessionCardZone.querySelectorAll(".sessionSlide--leaving").forEach(element => element.remove());

    // l'ancien contenu sort (il peut être encore en train d'entrer : on retire ses classes d'entrée)
    oldElement.classList.remove("sessionSlide--enterNext", "sessionSlide--enterPrev");
    oldElement.classList.add("sessionSlide--leaving", direction === "next" ? "sessionSlide--leaveNext" : "sessionSlide--leavePrev");
    oldElement.addEventListener("animationend", () => oldElement.remove(), { once: true });

    newElement.classList.add(direction === "next" ? "sessionSlide--enterNext" : "sessionSlide--enterPrev");
    sessionCardZone.appendChild(newElement);
}

// affiche une flashcard en grand dans la zone de la carte (remplace la précédente).
// direction : "next", "prev" ou null (pas d'animation, ex. au lancement)
export function displaySessionCard (flashcardId, direction = null) {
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
    swapSessionContent(card, direction);
    toggleSessionAnswers(true); // ex. retour en arrière depuis l'écran de fin
    // id de la carte affichée, lisible avec sessionCardZone.dataset.actualFlashcardId
    // (data-actual-flashcard-id dans le HTML)
    sessionCardZone.dataset.actualFlashcardId = flashcardId;
    debug("carte affichée", flashcardId);
}


// écran de fin, à la place de la grande carte (après "suivant" sur la dernière flashcard).
// score : { known, unknown }, le nombre de réponses de chaque sorte (cf. getSessionScore)
export function displaySessionEnd (cardCount, score) {
    if (!exists(sessionCardZone)) return;

    const end = document.createElement("div");
    end.classList.add("sessionEnd");

    const title = document.createElement("h2");
    title.classList.add("sessionEnd__title");
    title.textContent = "Fin de session";

    const text = document.createElement("p");
    text.classList.add("sessionEnd__text");
    text.textContent = cardCount > 1
        ? `Vous avez vu les ${cardCount} flashcards.`
        : "Vous avez vu la flashcard.";

    end.append(title, text);

    // score, seulement si l'utilisateur a répondu à au moins une carte
    if (score.known + score.unknown > 0) {
        const scoreLine = document.createElement("p");
        scoreLine.classList.add("sessionEnd__score");

        const known = document.createElement("span");
        known.classList.add("sessionEnd__scoreItem", "sessionEnd__scoreItem--known");
        known.textContent = `${score.known} ${score.known > 1 ? "sues" : "sue"}`;

        const unknown = document.createElement("span");
        unknown.classList.add("sessionEnd__scoreItem", "sessionEnd__scoreItem--unknown");
        unknown.textContent = `${score.unknown} à revoir`;

        scoreLine.append(known, unknown);
        end.appendChild(scoreLine);
    }

    swapSessionContent(end, "next"); // on n'arrive à la fin qu'en avançant
    toggleSessionAnswers(false);
    delete sessionCardZone.dataset.actualFlashcardId; // plus aucune carte affichée
    debug("fin de session affichée");
}
