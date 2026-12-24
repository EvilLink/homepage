'use strict';

// SisGerArq: simulação do endereço de cada documento.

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
