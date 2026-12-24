'use strict';

// dev-skills: copia o comando de instalação.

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
