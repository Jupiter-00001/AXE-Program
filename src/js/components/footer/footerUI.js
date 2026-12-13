//AI made
// « AXE » du footer en Tech Text : au survol, la lettre passe en pointillés.
// Seul cet effet est gardé : pas de cadre, d'étiquettes, de lignes, d'intro, ni de glisser-déposer.

import { createDebug, getAppName } from "../../debug.js";
import { safeId, safeQuery } from "../../utils/dom.js";
import { TechText } from "../../utils/techText.js";

const LOCAL_DEBUG = false;
const debug = createDebug(LOCAL_DEBUG);

debug("Chargement footerUI.js");


// marge autour du texte : juste la place du contour en pointillés (épaisseur 1.5px, des deux côtés)
const OUTLINE_ROOM = 4;


// à appeler après updateFooter() (qui crée le <span> « AXE »)
export function setupFooterLogo () {
    const name = safeQuery(".footer__version__name");
    if (!name) return;

    new TechText(name, {
        text: window.AXE.NAME,
        fontFamily: '"Clash Grotesk"',
        fontStyle: "italic",
        fontWeight: 600,
        fontSize: 64,
        letterSpacing: 0,
        align: "left",
        autoSize: OUTLINE_ROOM,
        color: "currentColor",      // --ink, la couleur du footer (suit le thème)

        // ce qui compte : la lettre survolée passe en pointillés
        reveal: "letter",

        // tout le reste coupé (sweep tournerait en boucle quand la souris n'est pas là)
        selection: false,
        sweep: false,
        labels: false,
        specks: 0,
        guides: false,
        intro: "none",
        draggable: false,
        clickKick: false
    });
}
//end AI made

// nom et version de l'app dans le footer, date du jour et nom complet d'AXE Program
export function updateFooter() {

    // nom et version de l'app, tirés de window.AXE (debug.js) : « AXE » en gros, « App 2 » plus petit
    const versionText = safeId("footerVersion");
    if (versionText) {
        const name = document.createElement("span");
        name.classList.add("footer__version__name");
        name.textContent = window.AXE.NAME;

        const product = document.createElement("span");
        product.classList.add("footer__version__product");
        product.textContent = `${window.AXE.PRODUCT} ${window.AXE.ITERATION}`;

        versionText.replaceChildren(name, product);
        // le lecteur d'écran lit le nom d'un seul tenant
        versionText.setAttribute("aria-label", getAppName());
    }
    const footerText = safeQuery(".footer__text");
    const yearSpan = safeId("year");
    if (!yearSpan) return;

    //AI made : « Décembre 2026 » (toLocaleDateString donne le mois en minuscule, on met la majuscule)
    const monthYear = new Date().toLocaleDateString('fr-FR', {
        month: 'long',
        year: 'numeric'
    });
    yearSpan.textContent = monthYear.charAt(0).toUpperCase() + monthYear.slice(1);
    //end AI made

    const fullNameSpan = document.createElement("span");
    fullNameSpan.id = "fullname";
    fullNameSpan.textContent = ` - ${window.AXE.FULLNAME}`
    footerText.appendChild(fullNameSpan)
}
