'use strict';

const find = (selector, root = document) => root.querySelector(selector);
const findAll = (selector, root = document) => [...root.querySelectorAll(selector)];

function createElement(tag, props = {}, ...children) {
  const element = Object.assign(document.createElement(tag), props);
  element.append(...children);
  return element;
}

/* ---------- Estante ---------- */

const books = findAll('.book');
let visitorMoved = false;

// Um livro aberto por vez. O movimento é todo do CSS; aqui só muda quem está aberto.
function openBook(target) {
  for (const book of books) {
    const isOpen = book === target;
    book.classList.toggle('is-open', isOpen);
    find('.page', book).inert = !isOpen;
    find('.spine', book).setAttribute('aria-expanded', String(isOpen));
  }
}

for (const book of books) {
  book.addEventListener('click', event => {
    if (event.target.closest('a')) return;
    const isOpen = book.classList.contains('is-open');
    // Aberto, o livro volta pelo botão, pela capa, pela lombada ou pelo vão que ele deixou na estante.
    if (isOpen && event.target !== book && !event.target.closest('.spine, .page-close, .cover')) return;

    visitorMoved = true;
    openBook(isOpen ? null : book);
    // Em tela larga a lombada some quando o livro se levanta: o foco segue para a página e, ao fechar, volta para ela.
    find(isOpen ? '.spine' : '.page', book).focus({ preventScroll: true });
  });
}

// O primeiro livro abre sozinho para mostrar que a estante é o menu.
openBook(null);
setTimeout(() => { if (!visitorMoved) openBook(books[0]); }, 650);

/* ---------- SisGerArq: endereço de cada documento ---------- */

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

function renderStorage() {
  const address = locate(storedDocuments);
  const firstPasta = (address.armario - 1) * PASTAS_PER_ARMARIO;
  const currentPasta = (address.gaveta - 1) * PASTAS_PER_GAVETA + address.pasta - 1;

  storagePastas.forEach((element, index) => {
    const inside = storedDocuments - (firstPasta + index) * DOCUMENTS_PER_PASTA;
    element.style.setProperty('--fill', Math.min(Math.max(inside, 0), DOCUMENTS_PER_PASTA) / DOCUMENTS_PER_PASTA);
    element.classList.toggle('is-current', index === currentPasta);
  });
  find('.address', storage).textContent = `Armário ${address.armario}, gaveta ${address.gaveta}, pasta ${address.pasta}`;
  find('.address-note', storage).textContent = address.position === 1
    ? 'A pasta anterior encheu, e o sistema criou esta.'
    : `Documento ${address.position} de ${DOCUMENTS_PER_PASTA} nesta pasta.`;
}

for (const button of findAll('[data-add]', storage)) {
  button.addEventListener('click', () => {
    storedDocuments += Number(button.dataset.add);
    renderStorage();
  });
}
renderStorage();

/* ---------- Churrascator: compra e rateio ---------- */
// Mesmas fórmulas do domínio do aplicativo, com apetite médio e o rateio inteligente por perfil.
// Dinheiro sempre em centavos inteiros.

const PROFILES = [
  { id: 'meat-drink', name: 'Come carne e bebe', weight: 1, eatsMeat: true, drinks: true, pays: true },
  { id: 'meat-only', name: 'Come carne e não bebe', weight: 1, eatsMeat: true, drinks: false, pays: true },
  { id: 'veg-drink', name: 'Vegetariano que bebe', weight: 1, eatsMeat: false, drinks: true, pays: true },
  { id: 'kids', name: 'Criança', weight: 0.5, eatsMeat: true, drinks: false, pays: false },
];

// O desconto mínimo evita que o erro de ponto flutuante compre um pacote a mais.
const roundUpToPackage = (quantity, size) => quantity <= 0 ? 0 : Math.ceil(quantity / size - 1e-9) * size;

function planBarbecue(guests, hours) {
  const duration = Math.max(0.6, 1 + 0.15 * (hours - 4));
  const weightOf = test => guests.filter(test).reduce((sum, guest) => sum + guest.weight, 0);
  const eatsMeat = guest => guest.eatsMeat;
  const eatsVeg = guest => !guest.eatsMeat;
  const drinks = guest => guest.drinks;

  const meatKg = roundUpToPackage(weightOf(eatsMeat) * 0.45 * duration, 0.5);
  const vegKg = roundUpToPackage(weightOf(eatsVeg) * 0.35 * duration, 0.5);
  const beerCans = roundUpToPackage(weightOf(drinks) * 1.5 * duration / 0.35, 12);
  const charcoalKg = Math.max(5, roundUpToPackage(meatKg + vegKg, 5));

  const items = [
    { name: 'Picanha', quantity: meatKg, unit: 'kg', unitCents: 8000, isFor: eatsMeat },
    { name: 'Legumes na brasa', quantity: vegKg, unit: 'kg', unitCents: 2000, isFor: eatsVeg },
    { name: 'Cerveja em lata', quantity: beerCans, unit: 'un', unitCents: 450, isFor: drinks },
    { name: 'Carvão', quantity: charcoalKg, unit: 'kg', unitCents: 700, isFor: () => true },
  ].filter(item => item.quantity > 0)
    .map(item => ({ ...item, cents: Math.round(item.quantity * item.unitCents) }));

  const payers = guests.filter(guest => guest.pays).map(guest => ({ ...guest, owes: 0 }));
  for (const item of items) {
    // Sem ninguém do grupo para pagar (só crianças comendo carne, por exemplo), todos dividem.
    const group = payers.filter(item.isFor);
    const sharers = group.length ? group : payers;
    const base = Math.floor(item.cents / sharers.length);
    const remainder = item.cents - base * sharers.length;
    sharers.forEach((payer, index) => { payer.owes += base + (index < remainder ? 1 : 0); });
  }
  return { items, payers, totalCents: items.reduce((sum, item) => sum + item.cents, 0) };
}

const formatMoney = cents => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const formatRange = (least, most) => least === most
  ? formatMoney(least)
  : `${formatMoney(least)} a ${(most / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
const formatQuantity = ({ quantity, unit }) => `${quantity.toLocaleString('pt-BR')} ${unit}`;

const barbecue = find('.barbecue');
const receipt = find('.receipt', barbecue);
// Só o total é anunciado ao leitor de tela; o cupom inteiro seria relido a cada clique.
const receiptStatus = find('.receipt-status', barbecue);
const readNumber = id => {
  const input = find(`#${id}`);
  return Math.min(Math.max(Math.round(Number(input.value)) || 0, Number(input.min)), Number(input.max));
};

function createTable(caption, rows, total) {
  const toRow = ([name, ...cells], className) => createElement('tr', { className },
    createElement('th', { scope: 'row', textContent: name }),
    ...cells.map(text => createElement('td', { textContent: text })));
  return createElement('table', {},
    createElement('caption', { textContent: caption }),
    createElement('tbody', {}, ...rows.map(row => toRow(row, '')), toRow(total, 'total')));
}

function renderReceipt() {
  const guests = PROFILES.flatMap(profile => Array(readNumber(profile.id)).fill(profile));
  if (!guests.some(guest => guest.pays)) {
    const warning = 'Falta um adulto para pagar a conta. Acrescente pelo menos um.';
    receipt.replaceChildren(createElement('p', { textContent: warning }));
    receiptStatus.textContent = warning;
    return;
  }

  const { items, payers, totalCents } = planBarbecue(guests, readNumber('hours'));
  const shares = PROFILES.flatMap(({ id, name }) => {
    const owed = payers.filter(payer => payer.id === id).map(payer => payer.owes);
    return owed.length ? [[name, formatRange(Math.min(...owed), Math.max(...owed))]] : [];
  });
  const sharesCents = payers.reduce((sum, payer) => sum + payer.owes, 0);

  receipt.replaceChildren(
    createTable('Lista de compras', items.map(item => [item.name, formatQuantity(item), formatMoney(item.cents)]), ['Total', '', formatMoney(totalCents)]),
    createTable('Cada um paga', shares, ['Soma das partes', formatMoney(sharesCents)]));
  receiptStatus.textContent = `Total de ${formatMoney(totalCents)} para ${guests.length} ${guests.length === 1 ? 'pessoa' : 'pessoas'}.`;
}

for (const stepper of findAll('.stepper', barbecue)) {
  const input = find('input', stepper);
  const name = find('label', stepper).textContent;
  const createButton = (text, label, step) => {
    const button = createElement('button', { type: 'button', textContent: text, ariaLabel: `${label}: ${name}` });
    button.addEventListener('click', () => {
      input.value = readNumber(input.id);
      step();
      renderReceipt();
    });
    return button;
  };
  const control = createElement('div', { className: 'stepper-control' });
  input.replaceWith(control);
  control.append(createButton('−', 'Diminuir', () => input.stepDown()), input, createButton('+', 'Aumentar', () => input.stepUp()));
}
barbecue.addEventListener('input', renderReceipt);
barbecue.addEventListener('change', event => { event.target.value = readNumber(event.target.id); });
barbecue.addEventListener('submit', event => event.preventDefault());
renderReceipt();

/* ---------- dev-skills: copiar o comando ---------- */

const copyButton = find('[data-copy]');
copyButton.addEventListener('click', async () => {
  const code = find('.command code');
  try {
    await navigator.clipboard.writeText(code.textContent);
    copyButton.textContent = 'Copiado';
  } catch {
    // Sem acesso à área de transferência: deixa o comando selecionado para copiar à mão.
    getSelection().selectAllChildren(code);
    copyButton.textContent = 'Use Ctrl+C';
  }
  setTimeout(() => { copyButton.textContent = 'Copiar'; }, 2200);
});

/* ---------- Fim: BRUNNETT e EVILLINK se invertem ---------- */

// Os dois nomes têm oito letras. Cada par é uma peça só, com uma letra em pé e a outra espelhada embaixo:
// girar a peça em torno da linha troca as duas de lugar.
const mirror = find('.mirror');
const mirrorLetters = find('.mirror-letters', mirror);

mirrorLetters.innerHTML = [...'BRUNNETT'].map((letter, index) => `
  <svg class="mirror-pair" viewBox="0 0 100 200" style="--wave:${index * 55}ms">
    <rect width="100.6" height="100" fill="var(--wall)"/><rect y="100" width="100.6" height="100" fill="var(--wine)"/>
    <text x="50" y="100" fill="var(--wine)">${letter}</text>
    <g transform="translate(0 200) scale(1 -1)"><text x="50" y="100" fill="var(--wall)">${'EVILLINK'[index]}</text></g>
  </svg>`).join('');

for (const pair of mirrorLetters.children) {
  let timer;
  pair.addEventListener('pointerenter', () => { clearTimeout(timer); pair.classList.add('is-turned'); });
  pair.addEventListener('pointerleave', () => { timer = setTimeout(() => pair.classList.remove('is-turned'), 420); });
}
find('.mirror-flip', mirror).addEventListener('click', () => mirror.classList.toggle('is-flipped'));
