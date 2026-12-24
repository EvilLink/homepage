'use strict';

// Estante: abre e fecha os livros.

const books = findAll('.book');
const bats = find('.bats');
let visitorMoved = false;

// Um livro aberto por vez. O movimento é todo do CSS; aqui só muda quem está aberto.
function openBook(target) {
  for (const book of books) {
    const isOpen = book === target;
    book.classList.toggle('is-open', isOpen);
    find('.page', book).inert = !isOpen;
    find('.spine', book).setAttribute('aria-expanded', String(isOpen));
  }
  // Ler o offsetWidth entre tirar e pôr a classe faz a revoada recomeçar a cada livro.
  bats.classList.remove('is-loose');
  if (target) { void bats.offsetWidth; bats.classList.add('is-loose'); }
}

// O navegador pode bloquear o armazenamento. Sem ele, a estante só esquece qual era o livro.
function rememberBook(index) {
  try { sessionStorage.setItem('last-book', index); } catch { /* segue sem lembrar */ }
}
function recallBook() {
  try { return Number(sessionStorage.getItem('last-book')); } catch { return 0; }
}

for (const book of books) {
  book.addEventListener('click', event => {
    if (event.target.closest('a')) return;
    const isOpen = book.classList.contains('is-open');
    // Aberto, o livro volta pelo botão, pela capa, pela lombada ou pelo vão que ele deixou na estante.
    if (isOpen && event.target !== book && !event.target.closest('.spine, .page-close, .cover')) return;

    visitorMoved = true;
    openBook(isOpen ? null : book);
    rememberBook(books.indexOf(book));
    // Em tela larga a lombada some quando o livro se levanta: o foco segue para a página e, ao fechar, volta para ela.
    find(isOpen ? '.spine' : '.page', book).focus({ preventScroll: true });
  });
}

// O livro que abre na chegada. Quem vem de uma tela encontra o livro dela, mesmo que tenha entrado no site direto por
// lá; ao recarregar a página, vale o último que o visitante abriu.
function bookOnArrival() {
  const [visit] = performance.getEntriesByType('navigation');
  const origin = books.findIndex(book => findAll('a', book).some(link => link.href === document.referrer));
  if (visit?.type === 'navigate' && origin >= 0) rememberBook(origin);
  return books[recallBook()] ?? books[0];
}

// Na volta com transição, a tela encolhe até virar o livro, que precisa estar aberto antes de a estante aparecer.
// Pelo botão voltar do navegador, a estante pode reaparecer como estava, já com ele aberto.
addEventListener('pagereveal', event => {
  if (!event.viewTransition || find('.book.is-open')) return;
  visitorMoved = true;
  const bookcase = find('.bookcase');
  bookcase.classList.add('is-still');
  openBook(bookOnArrival());
  event.viewTransition.finished.finally(() => bookcase.classList.remove('is-still'));
});

// Sem transição, um livro abre sozinho para mostrar que a estante é o menu.
openBook(null);
setTimeout(() => { if (!visitorMoved) openBook(bookOnArrival()); }, 650);
