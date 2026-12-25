document.addEventListener('click', event => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const effect = document.createElement('span');
  effect.className = 'click-effect';
  const themeClasses = [
    'light-theme',
    'black-hole-theme',
    'crimson-moon-theme',
    'sakura-blossom-theme',
    'midnight-blues-theme'
  ];
  const activeTheme = themeClasses.find(theme => document.body.classList.contains(theme));
  if (activeTheme) effect.classList.add(`theme-${activeTheme.replace('-theme', '')}`);
  effect.style.left = `${event.clientX}px`;
  effect.style.top = `${event.clientY}px`;

  const ring = document.createElement('span');
  ring.className = 'click-effect-ring';
  effect.appendChild(ring);

  const secondaryRing = document.createElement('span');
  secondaryRing.className = 'click-effect-ring-secondary';
  effect.appendChild(secondaryRing);

  const flash = document.createElement('span');
  flash.className = 'click-effect-flash';
  effect.appendChild(flash);

  for (let index = 0; index < 4; index++) {
    const bracket = document.createElement('span');
    const angle = (Math.PI / 2) * index + Math.PI / 4;
    bracket.className = 'click-effect-bracket';
    bracket.style.setProperty('--bracket-angle', `${index * 90}deg`);
    bracket.style.setProperty('--bracket-start-x', `${Math.cos(angle) * 7}px`);
    bracket.style.setProperty('--bracket-start-y', `${Math.sin(angle) * 7}px`);
    bracket.style.setProperty('--bracket-end-x', `${Math.cos(angle) * 25}px`);
    bracket.style.setProperty('--bracket-end-y', `${Math.sin(angle) * 25}px`);
    bracket.style.left = '-4px';
    bracket.style.top = '-4px';
    effect.appendChild(bracket);
  }

  for (let index = 0; index < 8; index++) {
    const particle = document.createElement('span');
    const angle = (Math.PI * 2 * index) / 8;
    const distance = index % 2 === 0 ? 27 : 20;
    particle.className = `click-effect-particle${index % 3 === 0 ? ' accent' : ''}`;
    particle.style.setProperty('--particle-x', `${Math.cos(angle) * distance}px`);
    particle.style.setProperty('--particle-y', `${Math.sin(angle) * distance}px`);
    particle.style.left = '-2px';
    particle.style.top = '-2px';
    effect.appendChild(particle);
  }

  for (let index = 0; index < 4; index++) {
    const spark = document.createElement('span');
    const angle = (Math.PI / 2) * index + Math.PI / 4;
    spark.className = 'click-effect-spark';
    spark.style.setProperty('--spark-x', `${Math.cos(angle) * 21}px`);
    spark.style.setProperty('--spark-y', `${Math.sin(angle) * 21}px`);
    spark.style.setProperty('--spark-angle', `${(index * 90) + 135}deg`);
    spark.style.left = '-1px';
    spark.style.top = '-18px';
    effect.appendChild(spark);
  }

  const themedParticles = {
    'sakura-blossom-theme': { type: 'sakura-petal', count: 7, distance: [24, 48] },
    'midnight-blues-theme': { type: 'water-drop', count: 6, distance: [22, 43] },
    'crimson-moon-theme': { type: 'moon-ember', count: 7, distance: [24, 47] },
    'black-hole-theme': { type: 'cosmic-shard', count: 7, distance: [26, 50] },
    'light-theme': { type: 'light-glint', count: 5, distance: [20, 38] }
  }[activeTheme];

  if (themedParticles) {
    for (let index = 0; index < themedParticles.count; index++) {
      const angle = (Math.PI * 2 * index) / themedParticles.count + (Math.random() - 0.5) * 0.35;
      const distance = themedParticles.distance[0] + Math.random() * (themedParticles.distance[1] - themedParticles.distance[0]);
      const particle = document.createElement('span');
      particle.className = `click-theme-particle ${themedParticles.type}`;
      particle.style.setProperty('--theme-x', `${Math.cos(angle) * distance}px`);
      particle.style.setProperty('--theme-y', `${Math.sin(angle) * distance}px`);
      particle.style.setProperty('--theme-spin', `${Math.round(Math.random() * 240 - 120)}deg`);
      particle.style.animationDelay = `${Math.random() * 65}ms`;
      effect.appendChild(particle);
    }
  }

  if (activeTheme === 'midnight-blues-theme') {
    for (let index = 0; index < 4; index++) {
      const angle = (Math.PI * 2 * index) / 4 + Math.PI / 4 + (Math.random() - 0.5) * 0.3;
      const distance = 30 + Math.random() * 20;
      const triangle = document.createElement('span');
      triangle.className = 'click-theme-particle midnight-triangle';
      triangle.style.setProperty('--theme-x', `${Math.cos(angle) * distance}px`);
      triangle.style.setProperty('--theme-y', `${Math.sin(angle) * distance}px`);
      triangle.style.setProperty('--theme-spin', `${Math.round(Math.random() * 300 - 150)}deg`);
      triangle.style.animationDelay = `${Math.random() * 45}ms`;
      effect.appendChild(triangle);
    }
  }

  document.body.appendChild(effect);
  ring.addEventListener('animationend', () => effect.remove(), { once: true });
});
