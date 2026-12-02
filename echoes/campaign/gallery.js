const asset = path => new URL(path, import.meta.url).href;

const objects = {
  bracelet: {
    short: 'Bead bracelet', name: 'Bracelet of Wah', number: '40.3.4', id: '545180',
    place: 'Thebes', date: 'c. 1981–1975 BCE', period: 'Middle Kingdom · Dynasty 12',
    material: 'Faience and linen', photo: './assets/bracelet.webp',
    alt: 'Two rows of slim blue tube beads between pale, twisted linen ties.',
    bridge: 'The bracelet you strung at Lahun is a workshop reconstruction. Its historical comparison comes from Wah’s burial at Thebes.',
    details: [
      ['Tube beads', 'Blue faience tubes lie side by side in narrow rows. Their glazed surfaces catch the light.'],
      ['Linen ties', 'Linen extends beyond the beads at both ends, turning short groups of rigid beads into a flexible ornament.'],
      ['Burial position', 'Excavators found Wah’s bracelets over his lower arms, inside the linen wrappings. Their placement tells us how they served in burial.']
    ]
  },
  inlay: {
    short: 'Royal pectoral', name: 'Pectoral of Sithathoryunet', number: '16.1.3a, b', id: '544232',
    place: 'Lahun', date: 'c. 1887–1878 BCE', period: 'Middle Kingdom · Dynasty 12',
    material: 'Gold and gemstone inlays', photo: '../game/assets/artifact/pendant.webp',
    alt: 'Two inlaid falcons face the royal cartouche above a small kneeling figure.',
    bridge: 'Your inlay exercise borrowed one part of a much larger design. On the surviving pectoral, gold walls outline the individual stones and divide the image into signs.',
    details: [
      ['Royal name', 'The central oval encloses the throne name of Senwosret II. A jewel found with the princess names the king.'],
      ['Twin falcons', 'The falcons face inward on either side of the name. The museum identifies them with the sun god.'],
      ['Time below', 'Below the cartouche, the kneeling god Heh holds palm ribs. Together these signs promise the king immense spans of time.']
    ]
  },
  collar: {
    short: 'Floral collar', name: 'Broad collar with floral beads', number: '40.2.5', id: '549199',
    place: 'Egypt · Amarna period', date: 'c. 1347–1330 BCE', period: 'New Kingdom · Dynasty 18',
    material: 'Molded faience', photo: './assets/collar.webp',
    alt: 'A curved collar with white lotus-petal beads outside rows of red and green dates and smaller cornflowers.',
    bridge: 'Over five centuries after the pectoral, faience workers shaped plants in miniature. The complete collar is recorded from Egypt. Separate beads excavated at Amarna connect the craft to workshops there.',
    details: [
      ['Plant forms', 'A row of white lotus petals edges the collar. Date and cornflower beads carry the garden inward toward the neck.'],
      ['Stringing', 'Small ring beads link neighboring rows. The present stringing is modern, so this arrangement includes a later reconstruction.'],
      ['Workshop evidence', 'Beads from Amarna’s North Suburb carry little loops for stringing. Finds of molds nearby help identify an area of manufacture.']
    ]
  }
};

export function mountGallery(container, items, done, saveLabel, labels = {}) {
  const available = [...new Set(items.filter(kind => Object.hasOwn(objects, kind)))];
  const drafts = new Map();
  const saved = { ...labels };
  const node = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  };
  const button = (text, cls, action) => {
    const el = node('button', cls, text);
    el.type = 'button';
    el.addEventListener('click', action);
    return el;
  };
  const root = node('section', 'jg');
  root.setAttribute('aria-label', 'Museum exhibition');
  const header = node('div', 'jg-head');
  const heading = node('div');
  heading.append(node('div', 'jg-overline', 'MUSEUM EXHIBITION'), node('h2', '', 'The maker’s gallery'));
  const stopSpeech = () => window.speechSynthesis?.cancel();
  const close = button('Return to game', 'jg-back', () => { stopSpeech(); done(); });
  header.append(heading, close);
  const nav = node('nav', 'jg-nav');
  nav.setAttribute('aria-label', 'Exhibited works');
  const contents = node('div', 'jg-contents');
  root.append(header, nav, contents);
  container.replaceChildren(root);
  if (!available.length) {
    contents.append(node('p', '', 'Complete a commission to exhibit your first work.'));
    close.focus();
    return;
  }

  let active;
  function show(kind) {
    stopSpeech();
    active = kind;
    const obj = objects[kind];
    for (const tab of nav.children) tab.setAttribute('aria-pressed', String(tab.dataset.kind === kind));
    contents.replaceChildren();
    let draft = drafts.get(kind);
    if (!draft) {
      const old = typeof saved[kind] === 'string' ? saved[kind] : '';
      const selected = new Set(obj.details.flatMap((detail, i) => old.includes(detail[1]) ? [i] : []));
      const caption = old.split('\n\n').slice(1).join('\n\n') || (selected.size ? '' : old);
      draft = { selected, caption };
      drafts.set(kind, draft);
    }

    const display = node('div', 'jg-display');
    const visual = node('figure', 'jg-photo');
    const photo = node('img');
    const photoStatus = node('div', 'jg-photo-status');
    const credit = node('figcaption');
    const evidence = node('a', '', 'Museum object record');
    evidence.target = '_blank'; evidence.rel = 'noopener noreferrer';
    function setPhoto(companion = false) {
      const title = companion ? 'Collar elements excavated at Amarna' : obj.name;
      photo.alt = companion ? 'Separate faience beads molded as bunches of grapes, fruit and flowers, displayed in rows.' : obj.alt;
      photo.hidden = false; photoStatus.hidden = true;
      photo.src = asset(companion ? './assets/collar-elements.webp' : obj.photo);
      credit.replaceChildren(node('span', '', 'The Metropolitan Museum of Art · ' + (companion ? '31.114.2a' : obj.number)), evidence);
      evidence.href = 'https://www.metmuseum.org/art/collection/search/' + (companion ? '549198' : obj.id);
      photoStatus.textContent = title + '. ' + photo.alt + ' Open the museum record to view the photograph.';
    }
    photo.addEventListener('error', () => { photo.hidden = true; photoStatus.hidden = false; });
    setPhoto();
    visual.append(photo, photoStatus, credit);
    display.append(visual);
    if (kind === 'collar') {
      let companion = false;
      const compare = button('Inspect excavated beads', 'jg-compare', () => {
        companion = !companion;
        setPhoto(companion);
        compare.textContent = companion ? 'Inspect assembled collar' : 'Inspect excavated beads';
        compare.setAttribute('aria-pressed', String(companion));
      });
      compare.setAttribute('aria-pressed', 'false');
      display.append(compare);
    }
    const record = node('section', 'jg-record');
    record.append(node('div', 'jg-overline', obj.period), node('h3', '', obj.name),
      node('div', 'jg-meta', obj.place + ' · ' + obj.date),
      node('div', 'jg-medium', obj.material), node('p', 'jg-bridge', obj.bridge));
    const editor = node('section', 'jg-editor');
    const instruction = node('h4', '', 'Choose two details for the wall label');
    const options = node('div', 'jg-options');
    const note = node('textarea');
    note.rows = 2; note.maxLength = 320; note.value = draft.caption;
    const captionLabel = node('label', 'jg-caption', 'Your caption (optional)');
    captionLabel.append(note);
    const status = node('p', 'jg-status');
    status.setAttribute('role', 'status');
    const actions = node('div', 'jg-actions');
    const combine = () => [...draft.selected].sort((a,b) => a-b).map(i => obj.details[i][1]).join(' ')
      + (note.value.trim() ? '\n\n' + note.value.trim() : '');
    const save = button('Hang label', 'jg-save', () => {
      if (draft.selected.size !== 2) return;
      const label = combine();
      saveLabel(kind, label);
      saved[kind] = label;
      sync('Label on display.');
    });
    const speak = button('Listen to label', 'jg-listen', () => {
      stopSpeech();
      const voice = new SpeechSynthesisUtterance(combine());
      voice.lang = 'en'; window.speechSynthesis.speak(voice);
    });
    const speechReady = Boolean(window.speechSynthesis && window.SpeechSynthesisUtterance);
    actions.append(save);
    if (speechReady) actions.append(speak);
    const detailText = node('ul', 'jg-readings');
    const displayed = node('blockquote', 'jg-label');
    function sync(message = '') {
      for (const [i, option] of [...options.children].entries()) {
        const on = draft.selected.has(i);
        option.setAttribute('aria-pressed', String(on));
        option.disabled = !on && draft.selected.size === 2;
      }
      detailText.replaceChildren(...[...draft.selected].sort((a,b) => a-b).map(i => node('li', '', obj.details[i][1])));
      save.disabled = draft.selected.size !== 2 || saved[kind] === combine();
      save.textContent = saved[kind] === combine() && saved[kind] ? 'Label on display' : (saved[kind] ? 'Update label' : 'Hang label');
      speak.disabled = !draft.selected.size;
      status.textContent = message || (draft.selected.size === 2 ? 'Two details selected. Deselect one to change it.' : draft.selected.size + ' of 2 details selected.');
      displayed.hidden = !saved[kind];
      displayed.textContent = saved[kind] || '';
    }
    obj.details.forEach(([title], i) => options.append(button(title, 'jg-chip', () => {
      if (draft.selected.has(i)) draft.selected.delete(i);
      else if (draft.selected.size < 2) draft.selected.add(i);
      sync();
    })));
    note.addEventListener('input', () => { draft.caption = note.value; sync(); });
    editor.append(instruction, options, status, detailText, captionLabel, actions, displayed);
    const notes = node('div', 'jg-notes');
    notes.append(record, editor);
    contents.append(display, notes);
    sync();
  }
  for (const kind of available) {
    const tab = button(objects[kind].short, 'jg-tab', () => { if (kind !== active) show(kind); });
    tab.dataset.kind = kind; nav.append(tab);
  }
  show(available.find(kind => !saved[kind]) || available[0]);
}
