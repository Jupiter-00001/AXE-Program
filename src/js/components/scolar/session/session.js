import { createDebug } from "../../../debug.js";

const LOCAL_DEBUG = true;
const debug = createDebug(LOCAL_DEBUG);

export const session = {
    ids : [],
    currentIndex : 0,
    answers : {}
}

export function addIdsToSession (ids) {
    session.ids = [...ids]
}

export function clearSession () {
    session.ids = [];
    session.currentIndex = 0;
    session.answers = {};
}

export function setSessionIndex (newIndex) {
    session.currentIndex = newIndex
}

export function setSessionAnswer(flashcardId, state, seconds) {
    session.answers[flashcardId] = {
        state: state,      // "known" / "unknown"
        seconds: seconds   // temps de réflexion, pour l'histo futur
    };
    
    //debug("réponse", flashcardId, session.answers[flashcardId]);
}