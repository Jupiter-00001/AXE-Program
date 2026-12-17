import { createDebug } from "../../../debug.js";
import { getFolderFlashcards, getAllSubFolderIds } from "../../../services/storage/storageFolders.js";

const LOCAL_DEBUG = false;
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

export function setSessionAnswer(flashcardId, state) {
    session.answers[flashcardId] = {
        state: state,      // "known" / "unknown"   
    };
    
    //debug("réponse", flashcardId, session.answers[flashcardId]);
}

// nombre de réponses "known" et "unknown" (les cartes passées avec les flèches ne comptent pas)
export function getSessionScore () {
    const states = Object.values(session.answers).map(answer => answer.state);
    return {
        known: states.filter(state => state === "known").length,
        unknown: states.filter(state => state === "unknown").length
    };
}

// ids des flashcards d'un dossier et de tous ses sous-dossiers, pour lancer une session dessus :
// d'abord celles du dossier, puis celles de chaque sous-dossier (dans l'ordre de l'arborescence)
export function getFolderSessionIds (folderId) {
    const folderIds = [folderId, ...getAllSubFolderIds(folderId)];
    return folderIds.flatMap(id => getFolderFlashcards(id).map(flashcard => flashcard.id));
}
