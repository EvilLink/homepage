'use strict';

// Churrascator: compra e rateio.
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
