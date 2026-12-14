const book = document.getElementById('uitgeverij');
const ai = document.getElementById('ai');
const skip = document.querySelector('.skip');

function route() {
  const target = document.querySelector(':target');
  const current = book.contains(target) ? book : ai;
  document.title = current === book
    ? 'Zelf je boek uitgeven met AI | Vartani Uitgeverij'
    : 'AI-assistent voor campings, hotels en reisorganisaties | Vartani AI';
  document.querySelectorAll('[data-route]').forEach(link => {
    if (link.dataset.route === current.id) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  skip.href = '#' + current.id;
  if (target?.matches('details')) target.open = true;
  if (target === current) {
    current.focus({preventScroll: true});
    window.scrollTo(0,0);
  } else if (target) {
    target.scrollIntoView();
  }
}
window.addEventListener('hashchange', route);
document.querySelectorAll('a[href="#ai"],a[href="#uitgeverij"]').forEach(link => {
  link.addEventListener('click', event => {
    if (link.hash === location.hash) {
      event.preventDefault();
      route();
    }
  });
});

for (const group of document.querySelectorAll('[data-choices]')) {
  const buttons = [...group.querySelectorAll('button')];
  function select(choice) {
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button === choice));
      document.getElementById(button.getAttribute('aria-controls')).hidden = button !== choice;
    }
  }
  buttons.forEach(button => button.addEventListener('click', () => {
    select(button);
    const bottom = group.closest('.split').querySelector('.proof').getBoundingClientRect().bottom;
    if (matchMedia('(max-width: 900px)').matches && bottom > innerHeight) {
      window.scrollBy(0, Math.min(bottom - innerHeight + 16, Math.max(group.getBoundingClientRect().top - 16, 0)));
    }
  }));
  select(buttons[0]);
}

for (const quote of document.querySelectorAll('#gidsen blockquote')) {
  const copy = document.createElement('button');
  copy.type = 'button';
  copy.className = 'link copy';
  copy.textContent = 'Kopieer opdracht';
  const status = document.createElement('span');
  status.setAttribute('role','status');
  quote.after(copy,status);
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(quote.textContent);
      status.textContent = 'Gekopieerd';
    } catch {
      window.getSelection().selectAllChildren(quote);
      status.textContent = 'Tekst geselecteerd. Kies ‘Kopiëren’.';
    }
  });
}

function trial({topic,source,scope}) {
  const examples = {
    arrival: '“We komen na sluitingstijd aan. Hoe krijgen we de sleutel?”',
    stay: '“Mag onze hond mee naar het strand bij het park?”',
    change: '“Kunnen we een dag langer blijven en wat kost dat?”'
  };
  const variations = {
    arrival: 'een late aankomst op een feestdag',
    stay: 'een andere periode van het jaar',
    change: 'een accommodatie die de volgende dag al bezet is'
  };
  const sources = {
    web: 'Markeer op de website de zin die het antwoord onderbouwt. Spreek af wie die bijwerkt als de regels veranderen.',
    desk: 'Breng in kaart welke gegevens jullie systeem moet leveren. Test eerst met een fictieve reservering en alleen leestoegang.',
    team: 'Laat een ervaren collega het antwoord en de uitzonderingen opschrijven. Laat een tweede collega de tekst controleren voordat de assistent die gebruikt.'
  };
  const rules = {
    all:'Laat de assistent het algemene antwoord geven en de bron erbij zetten.',
    some:'Noteer welke uitzondering de uitkomst verandert. Laat de assistent daar eerst één gerichte vraag over stellen.',
    one:'Laat de assistent alleen algemene informatie geven tot de boeking veilig is opgezocht. Laat een collega het persoonlijke antwoord controleren.'
  };
  const title = topic === 'change' ? 'Begin met een wijzigingsverzoek' :
    source === 'team' ? 'Leg eerst vast wat jullie al weten' :
    source === 'desk' || scope === 'one' ? 'Test eerst met een proefboeking' :
    scope === 'some' ? 'Begin met één gerichte wedervraag' : 'Begin met één vraag op je website';
  const steps = ['Stel de assistent de volgende vraag. ' + examples[topic], sources[source], rules[scope]];
  if (topic === 'change') steps.push('Behandel een wijziging apart. Controleer samen met je team de prijs en beschikbaarheid. Bevestig de wijziging pas na akkoord van de gast en controle in het boekingssysteem.');
  steps.push('Herhaal de test met ' + variations[topic] + '. Ontbreekt het antwoord? Controleer of de vraag met een korte samenvatting bij de juiste collega terechtkomt.');
  return {title,steps};
}

function publish({stage,genre,format}) {
  const stages = {
    idea:['Geef je losse stukken een volgorde','Schrijf voor elk fragment één zin op een los kaartje. Leg de kaartjes in leesvolgorde. Waar spring je ineens van het ene verhaal naar het andere?'],
    draft:['Lees je eerste versie als een vreemde','Laat een proeflezer per hoofdstuk één passage markeren waar de aandacht verslapt. Vraag wat diegene op dat punt wilde weten.'],
    proof:['Maak een laatste proefronde','Zet je goedgekeurde tekst apart. Controleer in de proef eerst de titels en hoofdstukvolgorde. Noteer correcties met paginanummer of hoofdstuk en zoekzin.']
  };
  const tasks = {
    fiction:'Schrijf de eerste alinea vanuit een ander personage. Welke informatie valt weg? Kies bewust hoeveel je lezer op de eerste bladzijde mag weten.',
    memoir:'Beschrijf een kamer uit je herinnering in vijf zinnen. Onderstreep wat je zelf nog voor je ziet. Markeer apart wat je later van iemand hoorde.',
    guide:'Schrijf op wat je lezer na één hoofdstuk kan doen. Laat iemand de stappen uitvoeren zonder jouw uitleg. Waar loopt die vast?'
  };
  const checks = {
    fiction:'Vergelijk leeftijden, namen en plaatsen in het eerste en laatste hoofdstuk. Klopt de tijd die ertussen is verstreken?',
    memoir:'Lees de passages over andere mensen apart. Welke herkenbare details kun je missen zonder iets van je verhaal te verliezen?',
    guide:'Test de verwijzingen, voorbeelden en stappen in de volgorde waarin je lezer ze tegenkomt.'
  };
  const [title,first] = stages[stage];
  const steps = [first,stage === 'proof' ? checks[genre] : tasks[genre]];
  if (stage === 'proof') steps.push('Schrijf één uitnodigende zin voor je boekpagina. ' + ({fiction:'Welke vraag laat je open?',memoir:'Welk beeld zegt het meest over jouw verhaal?',guide:'Voor welk probleem pakt iemand je boek erbij?'})[genre]);
  else steps.push('' + checks[genre]);
  if (format === 'paper' || format === 'both') steps.push('Vraag de drukker om de maten voor binnenwerk en omslag. Controleer een papieren proef op leesbaarheid, marges en de positie van de rugtitel.');
  if (format === 'digital' || format === 'both') steps.push('Maak een e-bookproef. Open die op een telefoon en een e-reader. Vergroot de letters en test elke link in de inhoudsopgave.');
  if (format === 'later') steps.push('Vraag drie beoogde lezers waar en hoe ze dit boek zouden lezen. Maak voor één hoofdstuk een papieren en een digitale proef en vergelijk die samen.');
  return {title,steps};
}

for (const form of document.querySelectorAll('[data-plan]')) {
  const isBook = form.dataset.plan === 'boek';
  const result = document.getElementById('result').content.firstElementChild.cloneNode(true);
  form.append(result);
  result.hidden = true;
  let text;
  form.addEventListener('change', () => {result.hidden = true});
  form.addEventListener('submit', event => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(form));
    const {title,steps} = isBook ? publish(values) : trial(values);
    result.querySelector('h3').textContent = title;
    result.querySelector('ol').replaceChildren(...steps.map(step => {
      const row = document.createElement('li');
      row.textContent = step;
      return row;
    }));
    text = [isBook ? 'Vartani Uitgeverij | Mijn boekplan' : 'Vartani AI | Proefopzet',title,
      ...steps.map((step,i) => (i+1) + '. ' + step),
      'https://vartanistudio.com/ai/index.html' + (isBook ? '#boekplan' : '#check')].join('\n\n') + "\n";
    result.hidden = false;
    result.focus({preventScroll:true});
    result.scrollIntoView({block:'nearest'});
  });
  result.querySelector('.save').addEventListener('click', () => {
    const file = URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = file;
    link.download = isBook ? 'Vartani-boekplan.txt' : 'Vartani-AI-proefopzet.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(file),30000);
  });
  result.querySelector('.print').addEventListener('click', () => window.print());
}
document.body.classList.add('ready');
route();
