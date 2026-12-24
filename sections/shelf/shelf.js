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

// Um livro abre sozinho para mostrar que a estante é o menu: o primeiro ou, ao voltar de uma tela, o último que o
// visitante abriu.
openBook(null);
setTimeout(() => { if (!visitorMoved) openBook(books[recallBook()] ?? books[0]); }, 650);
