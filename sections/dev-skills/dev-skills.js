'use strict';

// dev-skills: cada botão copia os comandos do seu quadro, um por linha.

for (const button of findAll('[data-copy]')) {
  button.addEventListener('click', async () => {
    const code = find('code', button.closest('.command'));
    try {
      await navigator.clipboard.writeText(findAll('span', code).map(line => line.textContent).join('\n'));
      button.textContent = 'Copiado';
    } catch {
      // Sem acesso à área de transferência: deixa os comandos selecionados para copiar à mão.
      getSelection().selectAllChildren(code);
      button.textContent = 'Use Ctrl+C';
    }
    setTimeout(() => { button.textContent = 'Copiar'; }, 2200);
  });
}
