import { 
    createDebug 
} from "../../../debug.js";
import { 
    exists 
} from "../../../utils/dom.js";
import { 
    showErrorPopup 
} from "../../../utils/error.js";
import { 
    startTimer 
} from "../../../utils/timer.js";
import { 
    getAllFlashcardsId,
    getSelectedFlashcardsId 
} from "../selection/selectionUI.js";
import { 
    addIdsToSession, 
    clearSession, 
    session, 
    setSessionAnswer, 
    setSessionIndex
} from "./session.js";
import {
    sessionLaunchButton,
    sessionOverlay,
    sessionCloseButton,
    sessionCardZone,
    sessionCarousel,
    openSessionPopup,
    closeSessionPopup,
    isSessionPopupOpen,
    sessionTimer,
    renderSmallSessionCard,
    displaySessionCard,
    displaySessionEnd,
    highlightSmallSessionCard,
    updateSessionCounter,
    sessionPrevButton,
    sessionNextButton,
    sessionKnownButton,
    sessionUnknownButton
} from "./sessionUI.js";

const LOCAL_DEBUG = true;
const debug = createDebug(LOCAL_DEBUG);
let stopTimer = null;

export function setupSessionPopup() {

    if (!exists(sessionLaunchButton) || !exists(sessionOverlay)) return;

    sessionLaunchButton.addEventListener("click", () => {
        const selectedIds = getSelectedFlashcardsId();
        const flashcardsIds = selectedIds.length === 0 ? getAllFlashcardsId() : selectedIds;

        if (flashcardsIds.length === 0) {
            showErrorPopup("Aucune flashcard dans ce dossier : créez-en une pour lancer une session")
            return
        }
        openSessionPopup();
        startSession(flashcardsIds);
    });
    sessionCloseButton.addEventListener("click", () => {
        closeSessionPopup();
        closeSession()
    });

    // clic sur le fond flouté, en dehors de la popup
    sessionOverlay.addEventListener("click", (event) => {
        if (event.target === sessionOverlay) {
            closeSessionPopup();
            closeSession()
        };
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && isSessionPopupOpen()) {
            closeSessionPopup();
            closeSession()
        };
    });

    // retourne la grande carte au clic.
    // Listener délégué sur la zone : la carte est recréée à chaque affichage,
    // un listener posé sur elle disparaîtrait avec elle
    sessionCardZone.addEventListener("click", (event) => {
        const card = event.target.closest(".sessionCard");
        if (!card) return;
        card.classList.toggle("flashcard--flipped");
    });
}

// la molette (verticale) fait défiler le carrousel horizontalement
export function setupSessionCarouselWheel() {
    if (!exists(sessionCarousel)) return;

    sessionCarousel.addEventListener("wheel", (event) => {
        if (event.deltaY === 0) return;
        // passive: false ci-dessous, sinon preventDefault est ignoré
        event.preventDefault();
        sessionCarousel.scrollLeft += event.deltaY;
    }, { passive: false });
}


export function startSession (flashcardsIds) {
    stopTimer = startTimer(sessionTimer);
    
    addIdsToSession(flashcardsIds);

    renderSmallSessionCard(session.ids);
    displaySessionCard(session.ids[0]);
    highlightSmallSessionCard(0);
    updateSessionCounter(0, session.ids.length);
    
}

export function closeSession () {
    if (stopTimer === null) return; // aucune session en cours
    const duration = stopTimer();   // arrête le timer et renvoie les secondes écoulées
    stopTimer = null;

    clearSession();
    debug("session terminée en", duration, "s");
}

export function goToNextCard () {
    
    const newIndex = session.currentIndex + 1

    if (newIndex > session.ids.length) {
        closeSessionPopup();
        closeSession();
        return
    }

    setSessionIndex(newIndex);
    // à l'écran de fin, aucune petite carte n'a cet index : l'entourage est juste retiré
    highlightSmallSessionCard(newIndex);
    updateSessionCounter(newIndex, session.ids.length);

    if (newIndex === session.ids.length) {
        displaySessionEnd(session.ids.length);
        return;
    }

    displaySessionCard(session.ids[session.currentIndex], "next");
}

export function goToPrevCard () {
    const newIndex = session.currentIndex - 1
    if (newIndex < 0) return;

    setSessionIndex(newIndex);
    displaySessionCard(session.ids[session.currentIndex], "prev");
    highlightSmallSessionCard(newIndex);
    updateSessionCounter(newIndex, session.ids.length);

}

export function setupSessionNextCardButton () {
    if (!exists(sessionNextButton)) return

    sessionNextButton.addEventListener("click", () =>{
        goToNextCard()
    });
}


export function setupSessionPrevCardButton () {
    if (!exists(sessionPrevButton)) return

    sessionPrevButton.addEventListener("click", () =>{
        goToPrevCard()
    });
}

// flèches gauche/droite : carte précédente/suivante, seulement quand la session est ouverte
export function setupKeyboardArrowsSession () {

    document.addEventListener("keydown", (event) => {
        if (!isSessionPopupOpen()) return;
        // touche maintenue : on ignore la répétition, sinon on file jusqu'à la fin et la session se ferme
        if (event.repeat) return;

        if (event.key === "ArrowRight") {
            event.preventDefault(); // évite de faire défiler le carrousel en même temps
            goToNextCard();
        } else if (event.key === "ArrowLeft") {
            event.preventDefault();
            goToPrevCard();
        }
    });
}



export function setupAnswersButtons () {
    if (!exists(sessionKnownButton)) return;
    if (!exists(sessionUnknownButton)) return;

    sessionKnownButton.addEventListener("click", () =>{
        const cardId = session.ids[session.currentIndex];
        goToNextCard();

        setSessionAnswer(cardId, true)
        
    })

    sessionUnknownButton.addEventListener("click", () => {
        const cardId = session.ids[session.currentIndex];
        goToNextCard();

        setSessionAnswer(cardId, false)
    })
}