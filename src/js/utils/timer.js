import { createDebug } from "../debug.js";
import { exists } from "./dom.js";

const LOCAL_DEBUG = false;
const debug = createDebug(LOCAL_DEBUG);

// 75 -> "01:15" ; au-delà d'une heure : 3725 -> "1:02:05"
export function formatDuration(totalSeconds) {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const mm = String(minutes).padStart(2, "0");
    const ss = String(seconds).padStart(2, "0");

    return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
}

// Lance un chronomètre qui écrit le temps écoulé dans `element`, chaque seconde.
// Renvoie une fonction qui l'arrête et renvoie le nombre de secondes écoulées.
//   const stopTimer = startTimer(sessionTimer);
//   ...
//   const duration = stopTimer();
export function startTimer(element) {
    if (!exists(element)) {
        debug("startTimer : élément introuvable");
        return () => 0;
    }

    // on compare à l'heure de départ plutôt que d'ajouter 1 à chaque tick :
    // setInterval peut prendre du retard (onglet en arrière-plan), l'heure non
    const startTime = Date.now();

    function getElapsedSeconds() {
        return Math.floor((Date.now() - startTime) / 1000);
    }

    function update() {
        element.textContent = formatDuration(getElapsedSeconds());
    }

    update(); // affiche "00:00" tout de suite, sans attendre la première seconde
    const intervalId = setInterval(update, 1000);

    return function stopTimer() {
        clearInterval(intervalId);
        const elapsed = getElapsedSeconds();
        debug("timer arrêté après", elapsed, "s");
        return elapsed;
    };
}
