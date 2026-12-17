import { createDebug } from "../../debug.js";

const LOCAL_DEBUG = false;
const debug = createDebug(LOCAL_DEBUG);

debug("Chargement dashboard.js");


//AI made
import { 
    updateHabit 
} from "../../services/storage/storageHabits.js";
import {
    safeQuery,
    safeQueryAll,
    safeId
} from "./../../utils/dom.js"

import {
    isSameDay
} from "./../../utils/date.js"

import { renderRecalls, recallPlace, renderMoreCard, clearRecalls, getCardCapacity } from "./dashboardUI.js";
//AI made
import { renderDashboardStats, renderWeeklyChart, renderTodayScore, getChartDayCount } from "./dashboardUI.js";

// ---- Deux lignes de cartes maximum, puis une carte « + N autres » ----

// la grille est-elle dépliée (toutes les habitudes visibles) ?
let isExpanded = false;

export function toggleExpanded () {
    isExpanded = !isExpanded;
}

//AI made
// ids des habitudes visibles (repliée), dans l'ordre, au dernier rendu.
// On s'en sert pour que l'affichage reste stable : une carte qu'on vient de cocher reste visible
// (sinon elle filerait dans la zone cachée sous la souris) jusqu'au rechargement de la page.
let visibleIds = [];

// ids des cartes qui restent visibles une fois la grille repliée (cf. playCardsExit)
export function getVisibleIds () {
    return visibleIds;
}

// capacity = nombre de places pour des cartes d'habitude sur les deux premières lignes
export function splitVisibleAndHidden (dueHabits, doneHabits, capacity) {
    // ordre de priorité pour être visible : à faire d'abord, faites ensuite.
    // les faites sont donc les premières à partir dans la zone cachée
    const ordered = [...dueHabits, ...doneHabits];

    // tout tient dans les deux lignes : pas besoin de carte « + N autres »
    if (ordered.length <= capacity) {
        visibleIds = ordered.map(habit => habit.id);
        return { visible: ordered, hidden: [] };
    }

    // sinon, la dernière place est prise par la carte « + N autres »
    const slots = Math.max(0, capacity - 1);

    // 1. on garde les cartes visibles du rendu précédent (dans le même ordre), si elles existent encore
    const visible = [];
    for (let id of visibleIds) {
        const habit = ordered.find(h => h.id === id);
        if (habit) visible.push(habit);
    }

    // 2. on complète les places libres dans l'ordre de priorité
    for (let habit of ordered) {
        if (visible.length >= slots) break;
        if (!visible.includes(habit)) visible.push(habit);
    }

    // 3. au-delà des places, les dernières partent dans la zone cachée
    visible.length = Math.min(visible.length, slots);
    visibleIds = visible.map(habit => habit.id);

    const hidden = ordered.filter(habit => !visible.includes(habit));

    return { visible, hidden };
}
//end AI made

export function reactHabit (habitArray) {
    //AI made — reactHabit est appelée sur toutes les pages : rien à rendre hors du dashboard
    if (!recallPlace) return;

    const dueHabits = [];
    const doneHabits = [];

    for (let habit of habitArray) {
        let type = habit.frequency.type;

        const lastExecution = new Date(Number(habit.executions?.at(-1) ?? habit.createdAt)); //si l'habit viens d'étre créé et qu'il n'y a pas encore d'éexecution, alors on utilise la date de création
        const now = new Date();

        // on ne veut sauter l'habit que si elle a une exécution reelle aujourd'hui, pas juste une date de création du jour
        const doneToday = habit.executions?.some(execution => isSameDay(Number(execution), now)) ?? false;
        if (doneToday) {
            doneHabits.push(habit);
            
            continue;
        } 

        let isDueToday = false;

        switch (type) {
            //AI made
            case "interval": {
                const interval = Number(habit.frequency.value);

                const today = new Date();
                const msParDay = 1000 * 60 * 60 * 24;

                // On neutralise les heures pour comparer des jours "propres"
                const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
                const lastExecMidnight = new Date(
                    lastExecution.getFullYear(),
                    lastExecution.getMonth(),
                    lastExecution.getDate()
                );

                const diffJours = Math.round((todayMidnight - lastExecMidnight) / msParDay);

                //AI made — ">=" et non "===" : une habitude en retard reste due jusqu'à ce qu'elle soit faite
                // (avec "===", une échéance manquée la faisait disparaître du dashboard pour toujours)
                isDueToday = diffJours >= interval;

                break;
            }

            case "weekly" : {
                const dayOfWeek = new Date().getDay();

                isDueToday = habit.frequency.value.map(Number).includes(dayOfWeek);
                break;
            }

            case "monthly" : {
                const dayOfMonth = new Date().getDate();

                isDueToday = habit.frequency.value.map(Number).includes(dayOfMonth);
                break;
            }
        }

        if (!isDueToday) continue;
        dueHabits.push(habit);
        //continue veut dire passer a l'iteration suivante dans le for
    }

    // je vide avant de tout re-render, mais seulement les cartes et pastilles générées :
    // les cartes statiques (score, jauge) restent en place
    clearRecalls();

    // répartition entre cartes visibles et cachées (cf. splitVisibleAndHidden)
    const { visible, hidden } = splitVisibleAndHidden(dueHabits, doneHabits, getCardCapacity());

    for (let habit of visible) {
        renderRecalls([habit], doneHabits.includes(habit));
    }

    if (hidden.length !== 0) {
        // dépliée : on affiche aussi les cachées, puis la carte « Réduire »
        if (isExpanded) {
            for (let habit of hidden) {
                renderRecalls([habit], doneHabits.includes(habit));
            }
        }

        const hiddenDoneCount = hidden.filter(habit => doneHabits.includes(habit)).length;
        renderMoreCard(hidden.length, hiddenDoneCount, isExpanded);
    }

    //AI made — effets visuels du redesign (chiffres clés, graphique de la semaine)
    const totalToday = doneHabits.length + dueHabits.length;
    const dailyCounts = computeDailyCompletions(habitArray, 7);
    const weekTotal = dailyCounts.reduce((sum, count) => sum + count, 0);

    renderTodayScore(doneHabits.length, totalToday);
    renderDashboardStats(doneHabits.length, totalToday, weekTotal);
    // hauteur des barres : pourcentage d'habitudes faites, et non leur nombre
    // autant de jours que la largeur du graphique le permet (entre 7 et 90)
    renderWeeklyChart(computeDailyRates(habitArray, getChartDayCount()));

}


//AI made
// nombre d'exécutions (toutes habitudes confondues) par jour, sur les `days` derniers jours (le dernier = aujourd'hui)
export function computeDailyCompletions (habitArray, days) {
    const counts = new Array(days).fill(0);
    const msParDay = 1000 * 60 * 60 * 24;

    const today = new Date();
    const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    for (let habit of habitArray) {
        for (let execution of habit.executions ?? []) {
            const date = new Date(Number(execution));
            const execMidnight = new Date(date.getFullYear(), date.getMonth(), date.getDate());

            const diffJours = Math.round((todayMidnight - execMidnight) / msParDay);

            if (diffJours >= 0 && diffJours < days) counts[days - 1 - diffJours] += 1;
        }
    }

    return counts;
}


// vrai si l'habitude était à faire le jour `day` (minuit), avec les mêmes règles que le dashboard du jour :
//   interval : `value` jours (ou plus) depuis la dernière exécution d'avant ce jour (ou la création)
//   weekly / monthly : le jour fait partie des jours choisis
// Une habitude créée après ce jour n'était pas encore à faire.
function isHabitDueOn (habit, day) {
    if (startOfDay(Number(habit.createdAt)) > day) return false;

    const { type, value } = habit.frequency;

    switch (type) {
        case "interval": {
            // dernière exécution strictement avant ce jour
            const previous = (habit.executions ?? [])
                .map(Number)
                .filter(execution => startOfDay(execution) < day)
                .at(-1) ?? Number(habit.createdAt);

            return diffInDays(previous, day) >= Number(value);
        }

        case "weekly":
            return (value ?? []).map(Number).includes(day.getDay());

        case "monthly":
            return (value ?? []).map(Number).includes(day.getDate());

        default:
            return false;
    }
}

// pourcentage (0 à 100) des habitudes à faire qui ont été faites, par jour, sur les `days` derniers jours
// (le dernier = aujourd'hui). Une habitude faite ce jour-là compte toujours comme « à faire » ce jour-là,
// comme dans le score du jour (fait + à faire). Jour sans aucune habitude à faire : 0.
export function computeDailyRates (habitArray, days) {
    const rates = [];
    const today = startOfDay(Date.now());

    for (let index = 0; index < days; index++) {
        const day = new Date(today);
        day.setDate(today.getDate() - (days - 1 - index));

        let doneCount = 0;
        let dueCount = 0;

        for (let habit of habitArray) {
            const doneThatDay = (habit.executions ?? []).some(execution => diffInDays(Number(execution), day) === 0);

            if (doneThatDay) {
                doneCount++;
                dueCount++;
            } else if (isHabitDueOn(habit, day)) {
                dueCount++;
            }
        }

        rates.push(dueCount === 0 ? 0 : Math.round(doneCount / dueCount * 100));
    }

    return rates;
}



// ---- Remise à zéro des streaks ----

const MS_PER_DAY = 1000 * 60 * 60 * 24;

//AI made
function startOfDay (timestamp) {
    const date = new Date(timestamp);

    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

//AI made
// nombre de jours calendaires entre deux dates (Math.round absorbe les changements d'heure)
function diffInDays (from, to) {
    return Math.round((startOfDay(to) - startOfDay(from)) / MS_PER_DAY);
}


//AI made
// vrai si une échéance de l'habitude tombait sur un jour DÉJÀ TERMINÉ sans avoir été faite.
// Référence : la dernière exécution (ou la création si l'habitude n'a jamais été faite).
// Aujourd'hui ne compte pas : la journée n'est pas finie.
export function hasMissedOccurrence (habit, now = Date.now()) {
    const reference = Number(habit.executions?.at(-1) ?? habit.createdAt);
    const gap = diffInDays(reference, now);

    // aucun jour complet entre la référence et aujourd'hui
    if (gap <= 1) return false;

    const { type, value } = habit.frequency;

    switch (type) {
        case "interval": {
            // échéance à référence + intervalle : manquée si ce jour est passé
            return gap > Number(value);
        }

        case "weekly":
        case "monthly": {
            const days = (value ?? []).map(Number);
            if (days.length === 0) return false;

            // au-delà d'un an, une échéance a forcément été manquée
            if (gap > 366) return true;

            // on passe en revue chaque jour strictement entre la référence et aujourd'hui
            for (let offset = 1; offset < gap; offset++) {
                const day = startOfDay(reference);
                day.setDate(day.getDate() + offset);

                const isDue = type === "weekly"
                    ? days.includes(day.getDay())
                    : days.includes(day.getDate());

                if (isDue) return true;
            }

            return false;
        }

        default:
            return false;
    }
}


//AI made
// remet à 0 (et sauvegarde) le streak des habitudes dont une échéance a été manquée
export function resetMissedStreaks (habitArray, now = Date.now()) {
    let resetCount = 0;

    for (let habit of habitArray) {
        if (Number(habit.streak) === 0) continue;
        if (!hasMissedOccurrence(habit, now)) continue;

        updateHabit(habit.id, { streak: 0 });
        resetCount++;
    }

    debug(`resetMissedStreaks : ${resetCount} streak(s) remis à 0`);

    return resetCount;
}
