'use strict';

// Fim da página: BRUNNETT e EVILLINK se invertem.
// Os dois nomes têm oito letras. Cada par é uma peça só, com uma letra em pé e a outra espelhada embaixo:
// girar a peça em torno da linha troca as duas de lugar.
const mirror = find('.mirror');
const mirrorLetters = find('.mirror-letters', mirror);

mirrorLetters.innerHTML = [...'BRUNNETT'].map((letter, index) => `
  <svg class="mirror-pair" viewBox="0 0 100 200" style="--wave:${index * 55}ms">
    <rect width="100.6" height="100" fill="var(--night)"/><rect y="100" width="100.6" height="100" fill="var(--crimson)"/>
    <text x="50" y="100" fill="var(--crimson)">${letter}</text>
    <g transform="translate(0 200) scale(1 -1)"><text x="50" y="100" fill="var(--night)">${'EVILLINK'[index]}</text></g>
  </svg>`).join('');

for (const pair of mirrorLetters.children) {
  let timer;
  pair.addEventListener('pointerenter', () => { clearTimeout(timer); pair.classList.add('is-turned'); });
  pair.addEventListener('pointerleave', () => { timer = setTimeout(() => pair.classList.remove('is-turned'), 420); });
}
find('.mirror-flip', mirror).addEventListener('click', () => mirror.classList.toggle('is-flipped'));
