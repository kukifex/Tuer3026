/* Tuer 3026 - saetze.js: every sentence the game can speak. tools/stimme makes the clips from this list, tests/t-stimme.js checks that none is missing. */
import { MISSIONEN, PANNENSATZ, LOB, DANK } from './missionen.js';
import { GEFAHR } from './gefahren.js';
import { STURM } from './objekte.js';
import { WELTEN } from './welten.js';
export const alleSaetze = () => [...new Set([...MISSIONEN.map(m => m.sagt), ...Object.values(PANNENSATZ), ...LOB, ...DANK, ...Object.values(GEFAHR).map(g => g.satz), ...Object.values(STURM).map(s => s.satz), 'Methanregen! Tropft da etwas?', 'Heute brauche ich eine ganz besondere Tür. Schaffst du das?', ...Object.values(WELTEN).flatMap(w => [w.echt, w.erdacht]), 'Alle Aufträge geschafft! Du bist der beste Türenbauer der Galaxis!', 'Fast! Eine Stelle braucht besseren Schutz.', 'Oje! Einige Stellen brauchen besseren Schutz.', 'Geschafft! Das ganze Haus steht noch. Und wie schön es leuchtet!', 'Tippe auf eine leere Stelle. Dort kommt eine Tür oder ein Fenster hin.'])];
