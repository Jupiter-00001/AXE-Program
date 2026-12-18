//from debug.js
import  "./debug.js";

//AI made
import { setupThemeToggle } from "./components/theme/themeEvents.js";
setupThemeToggle();

//AI made — fond en rayons (après le thème : il lit ses couleurs)
import { setupBackgroundRays } from "./components/background/backgroundUI.js";
setupBackgroundRays();
//end AI made

//from components/footer/footerUI.js

import { updateFooter } from "./components/footer/footerUI.js";

updateFooter();

//AI made — « AXE » du footer en Tech Text (après updateFooter, qui crée le texte)
import { setupFooterLogo } from "./components/footer/footerUI.js";
setupFooterLogo();
// traînées de « AXE » qui suivent la souris dans le header et le footer
import { setupTextTrails } from "./components/trail/trailUI.js";
setupTextTrails();
//end AI made

// bouton de sauvegarde des données, dans le footer
import { setupBackupButton } from "./components/backup/backupEvents.js";
setupBackupButton();

// text roll au survol des pastilles du header
import { setupTextRoll } from "./utils/textRoll.js";
setupTextRoll(".header__menu__link", "Ouvrir");

import {
    getFrequency,
    setupTypePropositionSelection
} from "./components/habits/habits.js"

getFrequency();
setupTypePropositionSelection();

//from event.js
import {
    setupHabitsPopup,
    setupHabitsForm,
    setupPopupTypePicker,
    setupHabitDeleteButton,
    setupHabitEditButton,
    setupPopupDisplayHabitInfo
} from "./components/habits/habitsEvents.js";

setupHabitsPopup();
setupHabitsForm();
setupPopupTypePicker();
setupPopupDisplayHabitInfo();
import {
    setupSearchTypeDropdown,
    setupSearchLaunch,
    setupCloseSearchButton,
    setupPopupOverlay
} from "./components/habits/popupSearch/habitsSearchEvents.js";


setupSearchTypeDropdown();
//AI made
setupSearchLaunch();
//AI made
setupCloseSearchButton();
setupPopupOverlay();



// global/habitsUI.js 
import {
    renderHabits,
    initTabs,
    renderMonthlyDays,
} from "./components/habits/habitsUI.js"


renderHabits();
initTabs();
renderMonthlyDays();




import { 
    loadDeletedHabits, 
    habitArray
} from "./services/storage/storageHabits.js";
loadDeletedHabits();

//AI made — avant tout rendu : remet à 0 les streaks des habitudes dont une échéance a été manquée
import { 
    resetMissedStreaks 
} from "./components/dashboard/dashboard.js";
resetMissedStreaks(habitArray);

import { 
    reactHabit 
} from "./components/dashboard/dashboard.js";

import {
    setupRecallsCheckmarks,
    setupMoreCardEvents
} from "./components/dashboard/dashboardEvents.js";

setupMoreCardEvents();

//AI made
import { 
    setupCheckEffects, 
    setupMidnightRefresh,
    setupWeeklyChartResize,
    setupHabitsGridResize
} from "./components/dashboard/dashboardEvents.js";

setupCheckEffects();


document.addEventListener("DOMContentLoaded", () => {
    setupHabitDeleteButton();
    setupHabitEditButton();
    reactHabit(habitArray);
    setupRecallsCheckmarks();
    //AI made
    setupMidnightRefresh();
    // après reactHabit : le graphique doit déjà exister
    setupWeeklyChartResize();
    setupHabitsGridResize();
});

import { 
    setupRoot 
} from "./components/scolar/scolar.js";
setupRoot();

import {
    actualizeFolderBreadcrumb,
} from "./components/scolar/navigation/navigationUI.js";

actualizeFolderBreadcrumb();
import {
    setupFlashcardPopup,
    setupFlashcardSwitch,
    setupFlashcardSaving,
    setupFlashcardsCommandsButton,
    setupFlashcardEvents,
    setupFlashcardSwitchButton
} from "./components/scolar/flashcards/flashcardsEvents.js";
import {
    setupFolderEvents,
    setupFolderCreation,
    setupFolderSaving,
    setupFolderEdit
} from "./components/scolar/folders/foldersEvents.js";
import {
    setupBreadCrumbButtonEvents,
    setupNavChevrons
} from "./components/scolar/navigation/navigationEvents.js";
import {
    setupElementsEvents,
    setupCut,
    setupPaste,
    setupCopy,
    setupSupr,
    setupEscape,
    setupSelectAll
} from "./components/scolar/selection/selectionEvents.js";
setupFlashcardEvents();
//AI made
setupFlashcardSwitchButton();
//end AI made
setupFlashcardPopup();
setupFlashcardSaving();
setupFlashcardSwitch();
setupFlashcardsCommandsButton();
setupFolderEvents();
setupBreadCrumbButtonEvents();
setupNavChevrons();

setupFolderCreation();
setupFolderSaving();
setupFolderEdit();
setupElementsEvents();
setupCut();
setupPaste();
setupCopy();
setupSupr();
setupEscape();
setupSelectAll();
import { setupEditor } from "./components/scolar/flashcards/flashcardsEditor.js";
setupEditor();
import { setupTextStyles } from "./components/scolar/textStyles/textStylesEvents.js";
setupTextStyles();

import { 
    setupSessionPopup, 
    setupSessionCarouselWheel, 
    setupSessionNextCardButton, 
    setupSessionPrevCardButton,
    setupKeyboardArrowsSession,
    setupAnswersButtons,
    setupSessionMiniCards,
    setupFolderSessionButton
} from "./components/scolar/session/sessionEvents.js";
setupSessionPopup();
setupSessionCarouselWheel();
setupSessionNextCardButton();
setupSessionPrevCardButton();
setupKeyboardArrowsSession();
setupAnswersButtons();
setupSessionMiniCards();
setupFolderSessionButton();
//AI made
import { logStorageSize } from "./services/storage/storageSize.js";
logStorageSize();
//end AI made


