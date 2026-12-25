import { alleSaetze } from '../js/saetze.js'; await fetch('/_bericht', { method: 'POST', body: JSON.stringify({ fertig: true, saetze: alleSaetze() }) });
