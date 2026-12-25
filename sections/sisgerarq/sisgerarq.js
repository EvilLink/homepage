'use strict';

// SisGerArq: dois exemplos, o castelo dos setores e o armário do Arquivo.

// O castelo: o que uma conta vê. Ela guarda os subsetores liberados, e quem tem algum vê o módulo do setor.

const castle = find('.castle');
const towers = findAll('.tower', castle);
const sectorOf = tower => find('h3', tower).textContent;

// No HTML, os subsetores são uma lista comum, que vale também sem JavaScript. Aqui, cada janela vira um botão.
const rooms = findAll('.room', castle).map(item => {
  const button = createElement('button', {
    type: 'button',
    className: item.className,
    ariaPressed: item.matches('.is-ready'),
    ariaLabel: `${item.textContent}, ${sectorOf(item.closest('.tower'))}`, // há janelas de mesmo nome em torres diferentes
  }, ...item.childNodes);
  item.className = '';
  item.append(button);
  return button;
});

const isLit = room => room.ariaPressed === 'true';
const formatList = names => new Intl.ListFormat('pt-BR').format(names);

function describeAccess() {
  const visible = towers
    .map(tower => ({ sector: sectorOf(tower), names: findAll('.room', tower).filter(isLit).map(room => room.textContent) }))
    .filter(({ names }) => names.length);

  if (!visible.length) return ['Esta conta não vê nenhum módulo', 'A pessoa entra, mas só alcança os próprios dados.'];
  const count = visible.length < towers.length ? `${visible.length} dos ${towers.length}` : `os ${towers.length}`;
  const detail = rooms.every(isLit)
    ? 'É assim com a conta de administrador, sem precisar liberar nada.'
    : visible.map(({ sector, names }) => `${sector}, com ${formatList(names)}.`).join(' ');
  return [`Esta conta vê ${count} módulos`, detail];
}

function renderAccess() {
  const [count, detail] = describeAccess();
  find('.access-count', castle).textContent = count;
  find('.access-detail', castle).textContent = detail;
}

// order: a vez da janela, para que o "Acender todas" vá de uma em uma.
function light(room, isOn, order = 0) {
  room.style.setProperty('--turn', `${order * 35}ms`);
  room.ariaPressed = isOn;
}

for (const room of rooms) {
  room.addEventListener('click', () => {
    light(room, !isLit(room));
    renderAccess();
  });
}
for (const button of findAll('[data-light]', castle)) {
  button.addEventListener('click', () => {
    rooms.forEach((room, order) => light(room, button.dataset.light, order));
    renderAccess();
  });
}
renderAccess();

// O armário: a pasta é preenchida fora dele e só ganha o lugar quando enche.

const DOCUMENTS_PER_PASTA = 8;
const PASTAS_PER_GAVETA = 6;
const GAVETAS_PER_ARMARIO = 4;
const PASTAS_PER_ARMARIO = PASTAS_PER_GAVETA * GAVETAS_PER_ARMARIO;

function locate(documentNumber) {
  const pasta = Math.floor((documentNumber - 1) / DOCUMENTS_PER_PASTA);
  return {
    armario: Math.floor(pasta / PASTAS_PER_ARMARIO) + 1,
    gaveta: Math.floor(pasta / PASTAS_PER_GAVETA) % GAVETAS_PER_ARMARIO + 1,
    pasta: pasta % PASTAS_PER_GAVETA + 1,
    position: (documentNumber - 1) % DOCUMENTS_PER_PASTA + 1,
  };
}

const storage = find('.storage');
const storagePastas = Array.from({ length: PASTAS_PER_ARMARIO }, () => createElement('div', { className: 'storage-pasta' }));
let storedDocuments = 19;

for (let start = 0; start < PASTAS_PER_ARMARIO; start += PASTAS_PER_GAVETA) {
  find('.storage-armario', storage).append(
    createElement('div', { className: 'storage-gaveta' }, ...storagePastas.slice(start, start + PASTAS_PER_GAVETA)));
}

function describePasta(position) {
  if (position === 1) return 'A pasta anterior foi guardada. Este é o lugar da próxima.';
  if (position === DOCUMENTS_PER_PASTA) return 'A pasta encheu e é guardada neste lugar.';
  return `${position} de ${DOCUMENTS_PER_PASTA} documentos. A pasta vem para cá quando encher.`;
}

function renderStorage() {
  const address = locate(storedDocuments);
  const firstPasta = (address.armario - 1) * PASTAS_PER_ARMARIO;
  const currentPasta = (address.gaveta - 1) * PASTAS_PER_GAVETA + address.pasta - 1;

  storagePastas.forEach((element, index) => {
    const inside = storedDocuments - (firstPasta + index) * DOCUMENTS_PER_PASTA;
    element.style.setProperty('--fill', Math.min(Math.max(inside, 0), DOCUMENTS_PER_PASTA) / DOCUMENTS_PER_PASTA);
    element.classList.toggle('is-current', index === currentPasta);
    element.classList.toggle('is-full', inside === DOCUMENTS_PER_PASTA);
  });
  find('.address', storage).textContent = `Armário ${address.armario}, gaveta ${address.gaveta}, pasta ${address.pasta}`;
  find('.address-note', storage).textContent = describePasta(address.position);
}

for (const button of findAll('[data-add]', storage)) {
  button.addEventListener('click', () => {
    storedDocuments += Number(button.dataset.add);
    renderStorage();
  });
}
renderStorage();
