//AI made
import { createDebug } from "../debug.js";

const LOCAL_DEBUG = false;
const debug = createDebug(LOCAL_DEBUG);

debug("Chargement testData.js");

import { foldersArray, saveFolders } from "../services/storage/storageFolders.js";
import { flashcardsArray, saveFlashcards } from "../services/storage/storageFlashcards.js";

//--------------------
//données de test (dossiers + flashcards)
//--------------------
// Toutes les données créées ici ont isTest: true, pour pouvoir les retirer
// avec clearTestData() sans toucher à tes vraies flashcards.
// Module non chargé par défaut : pour l'utiliser, l'importer dans main.js, par ex.
//   import { seedTestData } from "./testData/testData.js";
//   seedTestData();
// Une fois importé, aussi accessible depuis la console : AXE.seedTestData() / AXE.clearTestData()

// L'arbre de test, écrit imbriqué pour être lisible :
// chaque dossier a un nom, des cartes [recto, verso] et des sous-dossiers
const TEST_TREE = [
    { name: "Maths", cards: [
        ["Valeur approchée de π", "3,14159"],
        ["Qu'est-ce qu'un nombre premier ?", "Un entier qui a exactement deux diviseurs : 1 et lui-même"]
    ], folders: [
        { name: "Algèbre", cards: [
            ["Développer (a + b)²", "a² + 2ab + b²"],
            ["Factoriser 3x + 6", "3(x + 2)"],
            ["a^m × a^n", "a^(m + n)"],
            ["(a^m)^n", "a^(m × n)"]
        ], folders: [
            { name: "Équations", cards: [
                ["Résoudre 2x + 3 = 11", "x = 4"],
                ["Qu'est-ce qu'une équation du premier degré ?", "Une équation de la forme ax + b = 0, avec a ≠ 0"],
                ["Résoudre 5x - 7 = 3x + 1", "x = 4"]
            ], folders: [
                { name: "Second degré", cards: [
                    ["Formule du discriminant", "Δ = b² - 4ac"],
                    ["Si Δ > 0", "Deux solutions : (-b ± √Δ) / 2a"],
                    ["Si Δ = 0", "Une solution double : -b / 2a"],
                    ["Si Δ < 0", "Aucune solution réelle"]
                ], folders: [
                    { name: "Exercices corrigés", cards: [
                        ["Résoudre x² - 5x + 6 = 0", "x = 2 ou x = 3"],
                        ["Résoudre x² + 2x + 1 = 0", "x = -1 (solution double)"],
                        ["Résoudre x² + x + 1 = 0", "Δ = -3 : aucune solution réelle"]
                    ], folders: [] }
                ] },
                { name: "Systèmes", cards: [
                    ["Deux méthodes pour résoudre un système", "Substitution et combinaison"],
                    ["Résoudre x + y = 5 et x - y = 1", "x = 3, y = 2"]
                ], folders: [] }
            ] },
            { name: "Identités remarquables", cards: [
                ["(a - b)²", "a² - 2ab + b²"],
                ["(a + b)(a - b)", "a² - b²"],
                ["Factoriser x² - 9", "(x - 3)(x + 3)"]
            ], folders: [] },
            { name: "Fonctions", cards: [
                ["Forme d'une fonction affine", "f(x) = ax + b"],
                ["Que représente a dans f(x) = ax + b ?", "Le coefficient directeur (la pente)"]
            ], folders: [
                { name: "Dérivées", cards: [
                    ["Dérivée de xⁿ", "n × xⁿ⁻¹"],
                    ["Dérivée de 1/x", "-1/x²"],
                    ["Dérivée de √x", "1 / (2√x)"],
                    ["Dérivée de u × v", "u'v + uv'"],
                    ["Dérivée de u / v", "(u'v - uv') / v²"]
                ], folders: [] },
                { name: "Exponentielle et logarithme", cards: [
                    ["Dérivée de eˣ", "eˣ"],
                    ["ln(a × b)", "ln(a) + ln(b)"],
                    ["ln(1)", "0"],
                    ["e⁰", "1"]
                ], folders: [] }
            ] }
        ] },
        { name: "Géométrie", cards: [
            ["Théorème de Pythagore", "Dans un triangle rectangle : a² + b² = c² (c = hypoténuse)"],
            ["Aire d'un disque", "π × r²"],
            ["Périmètre d'un cercle", "2 × π × r"],
            ["Somme des angles d'un triangle", "180°"]
        ], folders: [
            { name: "Trigonométrie", cards: [
                ["SOH CAH TOA", "sin = opposé / hypoténuse, cos = adjacent / hypoténuse, tan = opposé / adjacent"],
                ["cos² x + sin² x", "1"],
                ["sin(30°)", "1/2"],
                ["cos(60°)", "1/2"],
                ["tan(45°)", "1"]
            ], folders: [] },
            { name: "Volumes", cards: [
                ["Volume d'un cube", "c³"],
                ["Volume d'une sphère", "(4/3) × π × r³"],
                ["Volume d'un cylindre", "π × r² × h"],
                ["Volume d'un cône", "(1/3) × π × r² × h"]
            ], folders: [] },
            { name: "Vecteurs", cards: [
                ["Norme du vecteur (x ; y)", "√(x² + y²)"],
                ["Deux vecteurs colinéaires", "xy' - x'y = 0"]
            ], folders: [] }
        ] },
        { name: "Probabilités", cards: [
            ["P(A) + P(non A)", "1"],
            ["P(A ∪ B)", "P(A) + P(B) - P(A ∩ B)"],
            ["Deux événements indépendants", "P(A ∩ B) = P(A) × P(B)"]
        ], folders: [] }
    ] },
    { name: "Histoire", cards: [
        ["Date de la chute de l'Empire romain d'Occident", "476"]
    ], folders: [
        { name: "Moyen Âge", cards: [
            ["Sacre de Charlemagne", "800"],
            ["Bataille d'Hastings", "1066"],
            ["Début de la guerre de Cent Ans", "1337"],
            ["Mort de Jeanne d'Arc", "1431, à Rouen"]
        ], folders: [] },
        { name: "Époque moderne", cards: [
            ["Découverte de l'Amérique par Christophe Colomb", "1492"],
            ["Édit de Nantes", "1598"]
        ], folders: [
            { name: "Louis XIV", cards: [
                ["Surnom de Louis XIV", "Le Roi-Soleil"],
                ["Durée de son règne", "72 ans (1643-1715)"],
                ["Château qu'il fait agrandir", "Versailles"]
            ], folders: [] }
        ] },
        { name: "Révolution française", cards: [
            ["Date de la prise de la Bastille", "14 juillet 1789"],
            ["Que proclame la DDHC ?", "Les droits naturels de l'Homme : liberté, propriété, sûreté, résistance à l'oppression"],
            ["Date de l'abolition des privilèges", "Nuit du 4 août 1789"],
            ["Exécution de Louis XVI", "21 janvier 1793"]
        ], folders: [
            { name: "Personnages", cards: [
                ["Robespierre", "Figure de la Terreur, guillotiné en 1794"],
                ["Danton", "Révolutionnaire, ministre de la Justice, guillotiné en 1794"],
                ["Marie-Antoinette", "Reine de France, guillotinée en 1793"]
            ], folders: [] }
        ] },
        { name: "XIXe siècle", cards: [
            ["Sacre de Napoléon Ier", "2 décembre 1804"],
            ["Bataille de Waterloo", "18 juin 1815"],
            ["Abolition de l'esclavage en France", "1848"]
        ], folders: [] },
        { name: "Guerres mondiales", cards: [], folders: [
            { name: "Première Guerre mondiale", cards: [
                ["Début de la Première Guerre mondiale", "1914"],
                ["Bataille de Verdun", "1916"],
                ["Armistice", "11 novembre 1918"],
                ["Traité qui met fin à la guerre", "Traité de Versailles (1919)"]
            ], folders: [] },
            { name: "Seconde Guerre mondiale", cards: [
                ["Date du débarquement en Normandie", "6 juin 1944"],
                ["Date de l'armistice de la Seconde Guerre mondiale en Europe", "8 mai 1945"],
                ["Appel du 18 juin", "Discours du général de Gaulle à la BBC, 1940"]
            ], folders: [
                { name: "Front de l'Est", cards: [
                    ["Opération Barbarossa", "Invasion de l'URSS par l'Allemagne, juin 1941"],
                    ["Bataille de Stalingrad", "1942-1943, tournant de la guerre"]
                ], folders: [] }
            ] }
        ] },
        { name: "Guerre froide", cards: [
            ["Construction du mur de Berlin", "1961"],
            ["Chute du mur de Berlin", "9 novembre 1989"],
            ["Crise de Cuba", "1962"]
        ], folders: [] }
    ] },
    { name: "Géographie", cards: [], folders: [
        { name: "Capitales", cards: [], folders: [
            { name: "Europe", cards: [
                ["Capitale du Portugal", "Lisbonne"],
                ["Capitale de la Hongrie", "Budapest"],
                ["Capitale de la Norvège", "Oslo"],
                ["Capitale de la Roumanie", "Bucarest"],
                ["Capitale de l'Irlande", "Dublin"]
            ], folders: [] },
            { name: "Asie", cards: [
                ["Capitale du Japon", "Tokyo"],
                ["Capitale de la Corée du Sud", "Séoul"],
                ["Capitale du Vietnam", "Hanoï"],
                ["Capitale de la Mongolie", "Oulan-Bator"]
            ], folders: [] },
            { name: "Afrique", cards: [
                ["Capitale du Kenya", "Nairobi"],
                ["Capitale du Sénégal", "Dakar"],
                ["Capitale de l'Égypte", "Le Caire"]
            ], folders: [] },
            { name: "Amériques", cards: [
                ["Capitale du Canada", "Ottawa"],
                ["Capitale du Brésil", "Brasília"],
                ["Capitale de l'Argentine", "Buenos Aires"],
                ["Capitale du Pérou", "Lima"]
            ], folders: [] }
        ] },
        { name: "Reliefs et fleuves", cards: [
            ["Plus haut sommet du monde", "L'Everest (8 849 m)"],
            ["Plus long fleuve de France", "La Loire"],
            ["Plus haut sommet d'Europe occidentale", "Le mont Blanc"],
            ["Plus grand désert chaud", "Le Sahara"]
        ], folders: [] }
    ] },
    { name: "Anglais", cards: [], folders: [
        { name: "Vocabulaire", cards: [
            ["Une bibliothèque", "A library"],
            ["Un emploi du temps", "A timetable"],
            ["Réussir (un examen)", "To pass (an exam)"]
        ], folders: [
            { name: "Verbes irréguliers", cards: [
                ["To go", "went / gone"],
                ["To take", "took / taken"],
                ["To write", "wrote / written"],
                ["To buy", "bought / bought"],
                ["To think", "thought / thought"],
                ["To begin", "began / begun"],
                ["To choose", "chose / chosen"]
            ], folders: [] },
            { name: "Maison", cards: [
                ["Une chambre", "A bedroom"],
                ["Un évier", "A sink"],
                ["Un grenier", "An attic"]
            ], folders: [] },
            { name: "Faux amis", cards: [
                ["Actually", "En fait (et non « actuellement »)"],
                ["Library", "Bibliothèque (et non « librairie »)"],
                ["Sensible", "Raisonnable (et non « sensible »)"],
                ["Eventually", "Finalement (et non « éventuellement »)"]
            ], folders: [] }
        ] },
        { name: "Grammaire", cards: [], folders: [
            { name: "Temps", cards: [
                ["Present perfect : formation", "have/has + participe passé"],
                ["Prétérit : quand l'utiliser ?", "Action terminée à un moment précis du passé"],
                ["Futur avec will", "will + base verbale"]
            ], folders: [
                { name: "Exemples", cards: [
                    ["J'ai déjà vu ce film", "I have already seen this film"],
                    ["Je l'ai vu hier", "I saw it yesterday"]
                ], folders: [] }
            ] }
        ] }
    ] },
    { name: "Espagnol", cards: [
        ["Bonjour", "Hola"],
        ["Merci beaucoup", "Muchas gracias"],
        ["Où est la gare ?", "¿Dónde está la estación?"],
        ["Je ne comprends pas", "No entiendo"]
    ], folders: [
        { name: "Conjugaison", cards: [
            ["Ser — yo", "soy"],
            ["Estar — yo", "estoy"],
            ["Tener — yo", "tengo"]
        ], folders: [] }
    ] },
    { name: "Sciences", cards: [], folders: [
        { name: "Physique", cards: [
            ["Vitesse de la lumière", "≈ 300 000 km/s"],
            ["Formule de la vitesse", "v = d / t"]
        ], folders: [
            { name: "Électricité", cards: [
                ["Loi d'Ohm", "U = R × I"],
                ["Puissance électrique", "P = U × I"],
                ["Unité de la résistance", "L'ohm (Ω)"]
            ], folders: [] },
            { name: "Mécanique", cards: [
                ["Poids d'un objet", "P = m × g"],
                ["Énergie cinétique", "Ec = ½ × m × v²"],
                ["Valeur de g sur Terre", "≈ 9,81 N/kg"]
            ], folders: [] }
        ] },
        { name: "Chimie", cards: [
            ["Symbole du sodium", "Na"],
            ["Symbole du fer", "Fe"],
            ["Formule de l'eau", "H₂O"],
            ["pH d'une solution neutre", "7"]
        ], folders: [
            { name: "Atomes", cards: [
                ["Constituants du noyau", "Protons et neutrons"],
                ["Charge d'un électron", "Négative"],
                ["Numéro atomique Z", "Nombre de protons"]
            ], folders: [] }
        ] },
        { name: "SVT", cards: [
            ["Combien d'os chez l'adulte ?", "206"],
            ["Organite de la photosynthèse", "Le chloroplaste"],
            ["Molécule support de l'information génétique", "L'ADN"]
        ], folders: [
            { name: "Corps humain", cards: [
                ["Nombre de cavités du cœur", "4"],
                ["Plus grand organe du corps", "La peau"]
            ], folders: [] }
        ] }
    ] },
    { name: "Informatique", cards: [], folders: [
        { name: "JavaScript", cards: [
            ["Différence entre let et const", "const ne peut pas être réassignée"],
            ["Que renvoie typeof null ?", "\"object\""],
            ["Méthode pour ajouter à la fin d'un tableau", "push()"]
        ], folders: [
            { name: "DOM", cards: [
                ["Sélectionner un élément par sélecteur CSS", "document.querySelector()"],
                ["Écouter un événement", "element.addEventListener(type, callback)"],
                ["Empêcher le comportement par défaut", "event.preventDefault()"]
            ], folders: [] },
            { name: "Tableaux", cards: [
                ["Transformer chaque élément", "map()"],
                ["Garder certains éléments", "filter()"],
                ["Trouver le premier élément qui correspond", "find()"],
                ["Tester si au moins un élément correspond", "some()"]
            ], folders: [
                { name: "Pièges", cards: [
                    ["sort() sans argument sur [10, 2, 1]", "[1, 10, 2] : tri alphabétique"],
                    ["splice() vs slice()", "splice modifie le tableau, slice renvoie une copie"]
                ], folders: [] }
            ] }
        ] },
        { name: "CSS", cards: [
            ["Centrer avec flexbox", "display: flex; justify-content: center; align-items: center;"],
            ["Différence entre margin et padding", "margin est à l'extérieur de la bordure, padding à l'intérieur"]
        ], folders: [] },
        { name: "Git", cards: [
            ["Créer une branche et s'y placer", "git switch -c nom"],
            ["Voir l'historique", "git log"],
            ["Annuler les modifications d'un fichier", "git restore fichier"]
        ], folders: [] }
    ] },
    { name: "Philosophie", cards: [
        ["« Je pense, donc je suis »", "Descartes"],
        ["Allégorie de la caverne", "Platon"],
        ["« L'homme est condamné à être libre »", "Sartre"]
    ], folders: [] },
    { name: "Musique", cards: [], folders: [] }, // dossier vide, pour tester l'affichage
    { name: "Brouillon", cards: [], folders: [
        { name: "À trier", cards: [], folders: [] } // dossier vide dans un dossier
    ] }
];

// cartes de test rangées directement à la racine
const TEST_ROOT_CARDS = [
    ["Capitale de l'Australie", "Canberra"],
    ["Plus grand océan", "Le Pacifique"],
    ["Auteur des Misérables", "Victor Hugo"],
    ["Nombre de continents", "7 (ou 5 / 6 selon les conventions)"]
];

// Les flashcards sont stockées au format Delta de Quill
function textToDelta(text) {
    return { ops: [{ insert: text + "\n" }] };
}

// Crée une flashcard de test dans un dossier (null = racine)
// id UUID, comme les vraies flashcards (unique même pour des cartes créées dans la même milliseconde)
function createTestFlashcard([front, back], parentId) {
    flashcardsArray.push({
        id: crypto.randomUUID(),
        createdAt: Date.now(),
        content: { front: textToDelta(front), back: textToDelta(back) },
        parentId: parentId,
        isTest: true
    });
}

// Parcourt l'arbre de test et crée chaque dossier avec le bon parentId
// (la fonction s'appelle elle-même pour les sous-dossiers)
function createTestFolders(treeFolders, parentId) {
    for (const treeFolder of treeFolders) {
        const folder = {
            id: crypto.randomUUID(),
            name: treeFolder.name,
            parentId: parentId,
            createdAt: Date.now(),
            editList: [],
            isTest: true
        };
        foldersArray.push(folder);

        for (const card of treeFolder.cards) {
            createTestFlashcard(card, folder.id);
        }

        createTestFolders(treeFolder.folders, folder.id);
    }
}

// Ajoute les données de test (une seule fois : ne fait rien si elles existent déjà)
export function seedTestData() {
    const alreadySeeded = foldersArray.some(folder => folder.isTest);
    if (alreadySeeded) {
        debug("Données de test déjà présentes");
        return;
    }

    createTestFolders(TEST_TREE, null);
    for (const card of TEST_ROOT_CARDS) {
        createTestFlashcard(card, null);
    }

    saveFolders();
    saveFlashcards();
    debug("Données de test ajoutées");
}

// les tableaux importés ne peuvent pas être réassignés ici : on les vide sur place
function removeTestItems(array) {
    for (let i = array.length - 1; i >= 0; i--) {
        if (array[i].isTest) array.splice(i, 1);
    }
}

// Retire uniquement les données de test
export function clearTestData() {
    removeTestItems(foldersArray);
    removeTestItems(flashcardsArray);

    saveFolders();
    saveFlashcards();
}

// accessibles depuis la console du navigateur
window.AXE.seedTestData = seedTestData;
window.AXE.clearTestData = clearTestData;
//end AI made
