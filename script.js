// Function to apply theme-specific bar styles
function applyVisualizerBarTheme(theme) {
  const visualizer = document.getElementById('visualizer');
  
  if (!visualizer) return;

  // Remove any old theme classes
  visualizer.classList.remove('black-hole', 'crimson-moon', 'sakura-blossom', 'midnight-blues');

  // Apply the new theme class
  if (theme === 'black-hole') {
    visualizer.classList.add('black-hole');
  } else if (theme === 'crimson-moon') {
    visualizer.classList.add('crimson-moon');
  } else if (theme === 'sakura-blossom') {
    visualizer.classList.add('sakura-blossom');
  } else if (theme === 'midnight-blues') {
    visualizer.classList.add('midnight-blues');
  }
}

// Modify the changeTheme function to apply the visualizer theme
function changeTheme(theme) {
  document.body.className = '';
  document.body.classList.add(theme + '-theme');
  localStorage.setItem('theme', theme);

  // Apply visualizer theme
  applyVisualizerBarTheme(theme);
}

// Black Hole //

function changeTheme(theme) {
  // Reset the body class and apply the new theme
  document.body.className = '';
  document.body.classList.add(theme + '-theme');
  localStorage.setItem('theme', theme);

  // Show or hide the GIF based on the theme
  const gif = document.getElementById('black-hole-gif');
  if (gif) {
    if (theme === 'black-hole') {
      gif.style.display = 'block';  // Show GIF
    } else {
      gif.style.display = 'none';   // Hide GIF
    }
  }
}

// Sakura Blossom //

function applySakuraTheme(theme) {
  const sakuraTree = document.getElementById('sakura-tree');
  const isSakura = theme === 'sakura-blossom';

  // Apply or remove opacity based on theme selection
  if (sakuraTree) {
    if (isSakura) {
      // Fade the tree in when Sakura Blossom theme is selected
      sakuraTree.style.opacity = '1';
      sakuraTree.style.display = 'block';
    } else {
      // Fade the tree out when theme is switched away from Sakura Blossom
      sakuraTree.style.opacity = '0';
    }
  }
  
  // Handle the petals and leaves similarly
  const petals = document.querySelector('.sakura-petals');
  const leaves = document.querySelector('.sakura-leaves');

  if (petals) {
    petals.style.opacity = isSakura ? '1' : '0';
  }

  if (leaves) {
    leaves.style.opacity = isSakura ? '1' : '0';
  }
}

function swapSakuraZIndex() {
  const petals = document.querySelector('.sakura-petals');
  const leaves = document.querySelector('.sakura-leaves');

  if (!petals || !leaves) return;

  const petalsZ = parseInt(window.getComputedStyle(petals).zIndex) || -2;

  if (petalsZ === -2) {
    petals.style.zIndex = -3;
    leaves.style.zIndex = -2;
  } else {
    petals.style.zIndex = -2;
    leaves.style.zIndex = -3;
  }
}

setInterval(swapSakuraZIndex, 2000);

// Crimson Moon //

function changeTheme(theme) {
  document.body.className = '';
  document.body.classList.add(theme + '-theme');
  localStorage.setItem('theme', theme);

  // 🌕 Toggle moon visibility based on Crimson Moon theme
  const moon = document.getElementById('moon');
  if (moon) {
    moon.style.opacity = (theme === 'crimson-moon') ? '1' : '0';
  }
  if (theme !== 'crimson-moon') {
    document.querySelectorAll('.moon-pulse-ring').forEach(ring => ring.remove());
    window.activeMoonPulseRing = null;
  }

  // 🌸 Trigger sakura
  if (typeof applySakuraTheme === 'function') {
    applySakuraTheme(theme);
  }
}

let particleAnimationId = null;

// Settings //

function changeFontSize(size) {
  document.body.style.fontSize = size + 'px';
  localStorage.setItem('fontSize', size);
}

function changeLanguage(language) {
  localStorage.setItem('language', language);
  translatePage(language);
  // In the future, this function could be expanded to translate the UI
  // For now, it just stores the user's language preference
}

document.addEventListener('DOMContentLoaded', function() {
  initSettings();
});

function translatePage(language) {
  document.querySelectorAll('[data-translate]').forEach(element => {
    const key = element.getAttribute('data-translate');
    element.textContent = typeof translateText === 'function' ? translateText(key, language) : (translations[language]?.[key] || key);
  });
  document.querySelectorAll('[data-translate-placeholder]').forEach(element => {
    const key = element.getAttribute('data-translate-placeholder');
    element.setAttribute('placeholder', typeof translateText === 'function' ? translateText(key, language) : key);
  });
  document.querySelectorAll('[data-translate-aria-label]').forEach(element => {
    const key = element.getAttribute('data-translate-aria-label');
    element.setAttribute('aria-label', typeof translateText === 'function' ? translateText(key, language) : key);
  });
}
function initSettings() {
  const savedTheme = localStorage.getItem('theme');
  const savedFontSize = localStorage.getItem('fontSize');
  const savedLanguage = localStorage.getItem('language');

  if (savedTheme) {
    changeTheme(savedTheme);
  }

  if (savedFontSize) {
    changeFontSize(savedFontSize);
  }

  if (savedLanguage) {
    translatePage(savedLanguage);
  }

  updateUsernameDisplay();
}

// Load saved settings
document.addEventListener('DOMContentLoaded', function() {
  const savedTheme = localStorage.getItem('theme');
  const savedFontSize = localStorage.getItem('fontSize');
  const savedLanguage = localStorage.getItem('language');

  if (savedTheme) {
    // Only try to set the select value if the element exists
    const themeSelect = document.getElementById('themeSelect');
    if (themeSelect) {
      themeSelect.value = savedTheme;
    }
    changeTheme(savedTheme);
  }

  if (savedFontSize) {
    // Only try to set the range value if the element exists
    const fontSizeRange = document.getElementById('fontSizeRange');
    if (fontSizeRange) {
      fontSizeRange.value = savedFontSize;
    }
    changeFontSize(savedFontSize);
  }

  if (savedLanguage) {
    // Only try to set the select value if the element exists
    const languageSelect = document.getElementById('languageSelect');
    if (languageSelect) {
      languageSelect.value = savedLanguage;
      translatePage(savedLanguage);
    }
  }

  document.addEventListener('DOMContentLoaded', function() {
    // Get the saved language from localStorage
    const savedLanguage = localStorage.getItem('language');

    // Apply the saved language to all pages
    if (savedLanguage) {
      translatePage(savedLanguage);
    }
  });

  function changeLanguage(language) {
    localStorage.setItem('language', language);
    translatePage(language);
  }
  
  const snowLayer = document.getElementById('snow-layer');
  const numParticles = 100;
  const particles = [];

  for (let i = 0; i < numParticles; i++) {
    const snowflake = document.createElement('div');
    snowflake.classList.add('snowflake');
    snowflake.style.left = `${Math.random() * 100}vw`;
    snowflake.style.top = `${Math.random() * 100}vh`;
    snowflake.style.opacity = Math.random();
    snowflake.dataset.speed = 0.3 + Math.random() * 0.7;
    snowLayer.appendChild(snowflake);
    particles.push(snowflake);
  }

  document.addEventListener('mousemove', (e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * 30;
    const y = (e.clientY / window.innerHeight - 0.5) * 30;
    particles.forEach(p => {
      const speed = parseFloat(p.dataset.speed);
      p.style.transform = `translate(${x * speed}px, ${y * speed}px)`;
    });
  });

  // Falling animation
  function animateSnow() {
    particles.forEach(p => {
      let top = parseFloat(p.style.top);
      top += 0.3 * parseFloat(p.dataset.speed);
      if (top > 100) top = -5;
      p.style.top = `${top}vh`;
    });
    requestAnimationFrame(animateSnow);
  }
  
  animateSnow();

  // Parallax functionality
  document.addEventListener('mousemove', (e) => {
    const layers = document.querySelectorAll('.parallax-layer:not(.moon-pulse-ring)');
    const x = (e.clientX / window.innerWidth - 0.5) * 2;
    const y = (e.clientY / window.innerHeight - 0.5) * 2;

    layers.forEach(layer => {
      const speed = parseFloat(layer.dataset.speed);
      const moveX = x * speed * 20;
      const moveY = y * speed * 20;
      layer.style.setProperty('--parallax-x', `${moveX}px`);
      layer.style.setProperty('--parallax-y', `${moveY}px`);
    });
    updateActivePulseParallax(x, y);
  });
  
  document.addEventListener('mousemove', function(e) {
    const layers = document.querySelectorAll('.parallax-layer:not(.moon-pulse-ring)');
    const x = (e.clientX / window.innerWidth - 0.5) * 2;
    const y = (e.clientY / window.innerHeight - 0.5) * 2;

    layers.forEach(layer => {
      const speed = parseFloat(layer.dataset.speed);
      const moveX = x * speed * 20;
      const moveY = y * speed * 20;

      layer.style.setProperty('--parallax-x', `${moveX}px`);
      layer.style.setProperty('--parallax-y', `${moveY}px`);
    });
    updateActivePulseParallax(x, y);
  });

  function updateActivePulseParallax(x, y) {
    const ring = window.activeMoonPulseRing;
    if (!ring?.isConnected) return;
    ring.style.setProperty('--parallax-x', `${x * 0.8 * 20}px`);
    ring.style.setProperty('--parallax-y', `${y * 0.8 * 20}px`);
  }
  
  function saveUsername() {
    const usernameInput = document.getElementById('usernameInput');
    const username = usernameInput.value.trim();
    const saveStatus = document.getElementById('saveStatus');

    if (!username) {
        saveStatus.textContent = 'Username cannot be empty';
        return;
    }

    saveStatus.textContent = 'Saving...';

    setTimeout(() => {
        localStorage.setItem('username', username); // Correctly save the username to localStorage
        saveStatus.textContent = 'Saved Successfully';
        setTimeout(() => saveStatus.textContent = '', 2000); // Clear the message after 2 seconds
        updateUsernameDisplay(); // Update the display after saving
    }, 1000); // Simulate a delay
  }
  function updateUsernameDisplay() {
    const usernameDisplay = document.getElementById('usernameDisplay');
    const savedUsername = localStorage.getItem('username') || 'Guest'; // Fallback to 'Guest' if no username is saved
    usernameDisplay.textContent = `Username: ${savedUsername}`;
  }
  // Call updateUsernameDisplay on page load to show the saved username
  document.addEventListener('DOMContentLoaded', updateUsernameDisplay);
  document.addEventListener('DOMContentLoaded', function() {
    const savedUsername = localStorage.getItem('username');
    const usernameInput = document.getElementById('usernameInput');
    if (usernameInput) {
      usernameInput.value = savedUsername || '';
    }

    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      const saveButton = document.querySelector('.btn-primary');
      if (savedTheme === 'crimson-moon') {
        saveButton.classList.add('btn-outline-secondary');
        saveButton.classList.remove('btn-primary');
      }
    }
  });

  // Apply typing animation to headings if not on settings page
  if (!document.body.id || document.body.id !== 'settings-page') {
    // Select headings in a specific order
    // First all h1, then all h2, then all h3
    const h1Headings = document.querySelectorAll('h1');
    const h2Headings = document.querySelectorAll('h2');
    const h3Headings = document.querySelectorAll('h3');

    // Combine them in the order you want
    const headings = [...h1Headings, ...h2Headings, ...h3Headings];

    // Alternatively, if you want specific headings to animate in a custom order,
    // you could select them individually by ID or other attributes

    headings.forEach((heading, headingIndex) => {
      // Save original text
      const originalText = heading.textContent;
      // Clear the heading
      heading.textContent = '';
      // Create a span with the typing animation class
      const animatedSpan = document.createElement('span');
      animatedSpan.classList.add('typing-animation');
      heading.appendChild(animatedSpan);

      // Create individual spans for each character
      const chars = originalText.split('');

      // Add each character with a delay - you can adjust these timing values
      const charDelay = 3; // Character appearance delay in ms (higher = slower)
      const headingDelay = 1500; // Delay between headings in ms

      chars.forEach((char, index) => {
        setTimeout(() => {
          const charSpan = document.createElement('span');
          charSpan.textContent = char;
          charSpan.style.animationDelay = `${index * 0.05}s`;
          animatedSpan.appendChild(charSpan);
        }, index * charDelay + headingIndex * headingDelay); // Add delay between headings
      });
    });
  }
});

// Elements
const audioEl = document.getElementById('audioPlayer');
const songImg = document.querySelector('.song-details img');
const songTitle = document.querySelector('.song-details strong');
const songLength = document.getElementById('songLength');
const composerCell = document.getElementById('composer');
const albumCell = document.getElementById('album');
const loopButton = document.querySelector('.audio-buttons button');
const randomButton = document.getElementById('randomButton');
let isLooping = false;
let isRandom = false;

let randomHistory = [];
let randomHistoryIndex = -1;
let currentSongIndex = 1;

function formatSongField(value) {
  return String(value ?? '').replace(/_/g, "'");
}

// Function to load song
function loadSong(index) {
  const selected = songData[`song${index}`];

  if (selected) {
    currentSongIndex = index;
    window.currentSongEffects = selected.effects || {};
    window.currentSongLyrics = selected.lyrics || [];

    audioEl.src = selected.src;
    songImg.hidden = true;
    songImg.onload = () => { songImg.hidden = false; };
    songImg.onerror = () => { songImg.hidden = true; };
    if (selected.image) {
      songImg.src = selected.image;
    } else {
      songImg.removeAttribute('src');
    }
    songTitle.textContent = formatSongField(selected.title);
    songLength.textContent = selected.length;
    composerCell.innerHTML = `<a href="${selected.composerLink}" target="_blank">${formatSongField(selected.composer)}</a>`;
    albumCell.textContent = formatSongField(selected.album);
    updateSongLyrics();
    window.dispatchEvent(new Event('radioSongChanged'));

    const bgVideo = document.getElementById("songBackground");
    if (selected.video) {
      bgVideo.src = selected.video;
      bgVideo.muted = true;      // Always silent
      bgVideo.loop = true;
      bgVideo.playsInline = true;
      bgVideo.currentTime = audioEl.currentTime;
      bgVideo.oncanplay = () => {
                bgVideo.play().catch(console.error);
      };
      bgVideo.style.opacity = "1";
    } else {
      bgVideo.pause();
      bgVideo.removeAttribute("src");
      bgVideo.load();            // Frees the old video
      bgVideo.style.opacity = "0";
    }

    audioEl.load();
    audioEl.play();
  }
}

audioEl.addEventListener("play", () => {
    const bgVideo = document.getElementById("songBackground");
    if (bgVideo.src) {
        bgVideo.play().catch(console.error);
    }
});

audioEl.addEventListener("pause", () => {
    const bgVideo = document.getElementById("songBackground");
    bgVideo.pause();
});

audioEl.addEventListener("seeking", () => {
    const bgVideo = document.getElementById("songBackground");
    bgVideo.currentTime = audioEl.currentTime;
});

audioEl.addEventListener("seeked", () => {
    const bgVideo = document.getElementById("songBackground");
    bgVideo.currentTime = audioEl.currentTime;
});

// Dropdown selection
songSelect.addEventListener('change', (e) => {
  const selectedIndex = e.target.value.replace("song", "");
  loadSong(selectedIndex);
});

// Next song
function nextTrack() {
    if (isRandom) {
        playRandomSong();
        return;
    }

    const totalSongs = Object.keys(songData).length;
    currentSongIndex++;
    if (currentSongIndex > totalSongs) {
        currentSongIndex = 1;
    }

    songSelect.value = `song${currentSongIndex}`;
    songSelect.dispatchEvent(new Event('change', { bubbles: true }));
}

// Previous song
function prevTrack() {
    if (isRandom) {
        // If there is a previous random song
        if (randomHistoryIndex > 0) {
            randomHistoryIndex--;
            currentSongIndex = randomHistory[randomHistoryIndex];
            songSelect.value = `song${currentSongIndex}`;
            songSelect.dispatchEvent(new Event('change', { bubbles: true }));
        }
        return;
    }

    const totalSongs = Object.keys(songData).length;
    currentSongIndex--;
    if (currentSongIndex < 1) {
        currentSongIndex = totalSongs;
    }

    songSelect.value = `song${currentSongIndex}`;
    songSelect.dispatchEvent(new Event('change', { bubbles: true }));
}

// Keep hardware media keys connected to the radio, even when the audio
// element does not have focus. Media Session covers OS-level media controls;
// keydown covers browsers that expose dedicated keyboard media keys directly.
if (audioEl) {
  let lastMediaCommandAt = 0;
  const runMediaCommand = callback => {
    const now = performance.now();
    if (now - lastMediaCommandAt < 120) return;
    lastMediaCommandAt = now;
    callback();
  };

  const playRadioAudio = () => audioEl.play().catch(() => {});
  const pauseRadioAudio = () => audioEl.pause();
  const toggleRadioAudio = () => audioEl.paused ? playRadioAudio() : pauseRadioAudio();

  if (navigator.mediaSession && typeof navigator.mediaSession.setActionHandler === 'function') {
    const setMediaAction = (action, callback) => {
      try {
        navigator.mediaSession.setActionHandler(action, () => runMediaCommand(callback));
      } catch (_) {
        // Some browsers expose Media Session but do not support every action.
      }
    };

    setMediaAction('play', playRadioAudio);
    setMediaAction('pause', pauseRadioAudio);
    setMediaAction('nexttrack', nextTrack);
    setMediaAction('previoustrack', prevTrack);
  }

  audioEl.addEventListener('play', () => {
    if (navigator.mediaSession) navigator.mediaSession.playbackState = 'playing';
  });
  audioEl.addEventListener('pause', () => {
    if (navigator.mediaSession) navigator.mediaSession.playbackState = 'paused';
  });

  document.addEventListener('keydown', event => {
    if (event.repeat) return;
    const mediaKey = [event.key, event.code].find(key => key?.startsWith('Media')) || event.key;

    if (mediaKey === 'MediaPlayPause') {
      event.preventDefault();
      runMediaCommand(toggleRadioAudio);
    } else if (mediaKey === 'MediaPlay') {
      event.preventDefault();
      runMediaCommand(playRadioAudio);
    } else if (mediaKey === 'MediaPause') {
      event.preventDefault();
      runMediaCommand(pauseRadioAudio);
    } else if (mediaKey === 'MediaTrackNext' || mediaKey === 'MediaNextTrack') {
      event.preventDefault();
      runMediaCommand(nextTrack);
    } else if (mediaKey === 'MediaTrackPrevious' || mediaKey === 'MediaPreviousTrack') {
      event.preventDefault();
      runMediaCommand(prevTrack);
    }
  });
}

// Loop song
function toggleLoop() {
    isLooping = !isLooping;
    audioPlayer.loop = isLooping;

    if (isLooping) {
        loopButton.style.backgroundColor = '#28a745';
    } else {
        loopButton.style.backgroundColor = '#960018';
    }
} 

// Random song
function randTrack() {
    randomHistory = [];
    randomHistoryIndex = -1;
    isRandom = !isRandom;
    if (isRandom) {
        randomButton.style.backgroundColor = '#28a745'; // enabled
    } else {
        randomButton.style.backgroundColor = '#960018'; // disabled
    }
}

function playRandomSong() {
    const totalSongs = Object.keys(songData).length;
    let randomSong;
    do {
        randomSong = Math.floor(Math.random() * totalSongs) + 1;
    } while (randomSong === currentSongIndex && totalSongs > 1);
    // Save song into history
    randomHistory.push(randomSong);
    randomHistoryIndex = randomHistory.length - 1;
    currentSongIndex = randomSong;
    songSelect.value = `song${currentSongIndex}`;
    songSelect.dispatchEvent(new Event('change', { bubbles: true }));
}

audioPlayer.addEventListener('ended', () => {

    if (isRandom) {
        playRandomSong();
    }

});

document.getElementById('songSearch').addEventListener('input', function () {
  const filter = this.value.trim().toLocaleLowerCase();
  const options = document.querySelectorAll('#songSelect option');

  options.forEach(option => {
    if (!option.value) return;
    const song = songData[option.value];
    const searchableText = [
      formatSongField(option.textContent),
      formatSongField(song?.title),
      formatSongField(song?.composer),
      formatSongField(song?.album)
    ].filter(Boolean).join(' ').toLocaleLowerCase();
    option.hidden = !searchableText.includes(filter);
  });
});

let lastRenderedLyricLine = null;
let activeLyricElement = null;

function cleanLyricWord(word) {
  return String(word)
    .replace(/<[^>]*>/g, '')
    .replace(/[\p{P}\p{S}\s]/gu, '')
    .toLocaleUpperCase();
}

function updateSongLyrics() {
  const overlay = document.getElementById('song-lyrics-overlay');
  const time = audioEl.currentTime;
  const activeLine = (window.currentSongLyrics || []).find(line =>
    time >= line.start && time < line.start + line.duration
  );

  if (activeLine === lastRenderedLyricLine) return;
  lastRenderedLyricLine = activeLine || null;

  if (activeLyricElement) {
    const exitingLine = activeLyricElement;
    exitingLine.classList.remove('lyric-enter');
    exitingLine.classList.add('lyric-exit');
    exitingLine.addEventListener('animationend', () => exitingLine.remove(), { once: true });
    activeLyricElement = null;
  }

  if (!activeLine?.lyric) return;

  const lyricElement = document.createElement('div');
  lyricElement.className = 'lyric-line lyric-enter';
  activeLyricElement = lyricElement;
  overlay.appendChild(lyricElement);

  const lineEffects = {
    ...(activeLine.effects || activeLine.Effects || {}),
    color: activeLine.color || activeLine.Color,
    gradient: activeLine.gradient || activeLine.Gradient,
    fontFamily: activeLine.fontFamily || activeLine.Font,
    strokeColor: activeLine.strokeColor || activeLine.StrokeColor,
    strokeWidth: activeLine.strokeWidth || activeLine.StrokeWidth
  };
  const sourceWordEffects = activeLine.wordEffects || activeLine.WordEffects || {};
  const wordEffects = new Map(
    Object.entries(sourceWordEffects).map(([word, effects]) => [cleanLyricWord(word), effects])
  );
  const parsed = new DOMParser().parseFromString(activeLine.lyric, 'text/html');
  let letterIndex = 0;

  function styleLetter(letter, effects) {
    const intensity = Math.max(0, Math.min(1, Number(effects.intensity ?? effects.Intensity) || 0));
    const animation = String(effects.animation || effects.Animation || '').toLowerCase();
    const wavy = effects.wavy ?? effects.Wavy ?? animation === 'wavy';
    const effectName = wavy ? 'wavy' : animation;

    letter.classList.add('lyric-letter');
    if (['wavy', 'pulse', 'fade', 'shake', 'rotate'].includes(effectName)) {
      letter.classList.add(`lyric-${effectName}`);
    }
    letter.style.animationDelay = `${letterIndex * -0.035}s`;
    letter.style.setProperty('--lyric-wave-distance', `${-intensity * 18}px`);
    letter.style.setProperty('--lyric-animation-duration', `${Math.max(0.6, 2.2 - intensity)}s`);
    letter.style.color = effects.color || effects.Color || '';
    letter.style.fontFamily = effects.fontFamily || effects.Font || '';

    const gradient = effects.gradient || effects.Gradient;
    if (Array.isArray(gradient) && gradient.length > 1) {
      letter.style.backgroundImage = `linear-gradient(90deg, ${gradient.join(', ')})`;
      letter.classList.add('lyric-gradient');
    } else if (typeof gradient === 'string' && gradient.trim()) {
      letter.style.backgroundImage = gradient;
      letter.classList.add('lyric-gradient');
    }

    const strokeColor = effects.strokeColor || effects.StrokeColor;
    const strokeWidth = effects.strokeWidth || effects.StrokeWidth;
    if (strokeColor && strokeWidth) letter.style.webkitTextStroke = `${strokeWidth} ${strokeColor}`;
    letterIndex += 1;
  }

  const allowedTags = new Set(['b', 'strong', 'i', 'em', 'u', 's', 'span']);
  const characters = [];

  function collectCharacters(source, activeTags = []) {
    if (source.nodeType === Node.TEXT_NODE) {
      Array.from(source.nodeValue).forEach(character => characters.push({ character, activeTags }));
      return;
    }
    if (source.nodeType !== Node.ELEMENT_NODE || ['SCRIPT', 'STYLE'].includes(source.tagName)) return;
    if (source.tagName === 'BR') {
      characters.push({ character: ' ', activeTags });
      return;
    }

    const tagName = source.tagName.toLowerCase();
    const nestedTags = allowedTags.has(tagName) ? [...activeTags, tagName] : activeTags;
    Array.from(source.childNodes).forEach(child => collectCharacters(child, nestedTags));
  }

  collectCharacters(parsed.body);

  function renderWord(wordCharacters) {
    if (!wordCharacters.length) return;
    const word = wordCharacters.map(item => item.character).join('');
    const effects = { ...lineEffects, ...(wordEffects.get(cleanLyricWord(word)) || {}) };
    const wordElement = document.createElement('span');
    wordElement.className = 'lyric-word';

    wordCharacters.forEach(item => {
      let parent = wordElement;
      item.activeTags.forEach(tagName => {
        const tag = document.createElement(tagName);
        parent.appendChild(tag);
        parent = tag;
      });
      const letter = document.createElement('span');
      letter.textContent = item.character;
      styleLetter(letter, effects);
      parent.appendChild(letter);
    });

    lyricElement.appendChild(wordElement);
  }

  let wordCharacters = [];
  characters.forEach(item => {
    if (!/\s/u.test(item.character)) {
      wordCharacters.push(item);
      return;
    }

    renderWord(wordCharacters);
    wordCharacters = [];
    const space = document.createElement('span');
    space.className = 'lyric-letter';
    space.textContent = item.character;
    styleLetter(space, lineEffects);
    lyricElement.appendChild(space);
  });

  renderWord(wordCharacters);
}

audioEl.addEventListener('timeupdate', updateSongLyrics);
audioEl.addEventListener('seeked', updateSongLyrics);

function groupSongsByArtist() {
  const select = document.getElementById('songSelect');
  const placeholder = select.querySelector('option[value=""]');
  const optionsByArtist = new Map();

  select.querySelectorAll('option[value^="song"]').forEach(option => {
    const artist = formatSongField(songData[option.value]?.composer) || 'Unknown artist';
    if (!optionsByArtist.has(artist)) optionsByArtist.set(artist, []);
    optionsByArtist.get(artist).push(option);
  });

  select.replaceChildren(placeholder);
  [...optionsByArtist.keys()].sort((a, b) => a.localeCompare(b)).forEach(artist => {
    const group = document.createElement('optgroup');
    group.label = artist;
    optionsByArtist.get(artist).forEach(option => group.appendChild(option));
    select.appendChild(group);
  });
}

groupSongsByArtist();

function handleSearch(event) {
  event.preventDefault();
  const searchTerm = event.target.querySelector('input[type="search"]').value.toLowerCase();
  const links = document.querySelectorAll('p a');

  links.forEach(link => {
    const linkText = link.textContent.toLowerCase();
    const linkContainer = link.parentElement;
    if (linkText.includes(searchTerm)) {
      linkContainer.style.display = 'block';
    } else {
      linkContainer.style.display = 'none';
    }
  });
}
const osuOverlay = document.getElementById('osu-overlay');
const osuToggle = document.getElementById('rhythm-game-toggle');
const maniaOverlay = document.getElementById('mania-overlay');
const maniaToggle = document.getElementById('mania-game-toggle');
const osuConnections = document.getElementById('osu-connections');
const osuJudgements = document.getElementById('osu-judgements');
const osuScoreDisplay = document.getElementById('osu-score');
const osuComboDisplay = document.getElementById('osu-combo');
const osuAccuracyDisplay = document.getElementById('osu-accuracy');
let osuModeActive = false;
let osuNoteNumber = 0;
let osuScore = 0;
let osuCombo = 0;
let osuJudgedNotes = 0;
let osuAccuracyPoints = 0;
let previousOsuPosition = null;
let previousRadioBeatAt = null;
let estimatedBeatInterval = null;
let nextOsuTargetTime = null;
let lastScheduledOsuSpawnAt = null;
let osuScheduleTimers = [];
let osuAccuracyHistory = [];
let osuResultDisplayed = false;
let activeOsuSlider = null;
let blockingOsuSlider = null;
let pendingOsuNotes = [];
let osuPhrasePattern = null;
let osuPhraseIndex = 0;
let osuPhraseAnchor = null;
let osuComboLength = 4;
const osuPatterns = [
  [[0, 0], [130, 0], [65, 112], [-65, 112]],
  [[0, 0], [115, 80], [0, 155], [-115, 80]],
  [[0, 0], [135, 0], [135, 115], [0, 115]],
  [[0, 0], [-120, 0], [-120, -110], [0, -110]],
  [[0, 0], [0, -130], [115, -65], [115, 65]]
];

if (osuOverlay && osuToggle) {
  function updateOsuAccuracy() {
    const accuracy = osuJudgedNotes
      ? (osuAccuracyPoints / (osuJudgedNotes * 300)) * 100
      : 100;
    osuAccuracyDisplay.textContent = `${accuracy.toFixed(2)}%`;
  }

  function showOsuJudgement(text, grade, x, y) {
    const judgement = document.createElement('div');
    judgement.className = `osu-judgement ${grade}`;
    judgement.textContent = typeof translateText === 'function' ? translateText(text) : text;
    judgement.style.left = `${x}px`;
    judgement.style.top = `${y - 48}px`;
    osuJudgements.appendChild(judgement);
    judgement.addEventListener('animationend', () => judgement.remove(), { once: true });
  }

  function updateOsuStats(points, grade, x, y) {
    osuJudgedNotes += 1;
    osuAccuracyPoints += points;
    osuScore += points;

    if (grade === 'miss') {
      osuCombo = 0;
    } else {
      osuCombo += 1;
      osuScore += Math.min(osuCombo - 1, 20) * 10;
    }

    osuScoreDisplay.textContent = osuScore.toLocaleString();
    osuComboDisplay.textContent = osuCombo.toLocaleString();
    updateOsuAccuracy();
    const accuracy = osuJudgedNotes ? (osuAccuracyPoints / (osuJudgedNotes * 300)) * 100 : 100;
    osuAccuracyHistory.push({ time: audioEl.currentTime, accuracy });
    showOsuJudgement(grade === 'miss' ? 'MISS' : grade.toUpperCase(), grade, x, y);
  }

  function failOsuNote(note, x, y) {
    if (!note.isConnected) return;
    clearTimeout(note.missTimer);
    const wasActiveSlider = activeOsuSlider?.note === note;
    const wasBlockingSlider = blockingOsuSlider === note;
    if (wasActiveSlider) {
      cancelAnimationFrame(activeOsuSlider.frame);
      activeOsuSlider = null;
    }
    if (wasBlockingSlider) blockingOsuSlider = null;
    note.sliderPath?.remove();
    note.remove();
    updateOsuStats(0, 'miss', x, y);
    if (wasActiveSlider || wasBlockingSlider) resumeOsuNotesAfterSlider();
  }

  function finishOsuSlider(slider) {
    const { note, x, y, grade, points } = slider;
    if (!note.isConnected) return;
    clearTimeout(note.missTimer);
    note.sliderPath.remove();
    note.remove();
    activeOsuSlider = null;
    blockingOsuSlider = null;
    updateOsuStats(points, grade, x, y);
    resumeOsuNotesAfterSlider();
  }

  function updateOsuSlider(slider) {
    if (activeOsuSlider !== slider || !slider.note.isConnected) return;

    const progress = Math.min(1, (performance.now() - slider.startedAt) / slider.duration);
    const point = slider.path.getPointAtLength(progress * slider.pathLength);
    slider.note.style.left = `${point.x}px`;
    slider.note.style.top = `${point.y}px`;

    const distance = Math.hypot(slider.pointerX - point.x, slider.pointerY - point.y);
    if (distance > 88) {
      failOsuNote(slider.note, slider.x, slider.y);
      return;
    }

    if (progress >= 1) {
      finishOsuSlider(slider);
      return;
    }

    slider.frame = requestAnimationFrame(() => updateOsuSlider(slider));
  }

  function startOsuSlider(note, event, x, y, targetTime) {
    event.preventDefault();
    event.stopPropagation();
    if (activeOsuSlider) return;

    const timingError = performance.now() - targetTime;
    const absoluteError = Math.abs(timingError);
    const windows = [
      [60, 'perfect', 300],
      [120, 'good', 100],
      [180, 'okay', 50],
      [260, 'bad', 10]
    ];
    const grade = windows.find(([windowSize]) => absoluteError <= windowSize);
    if (!grade) {
      failOsuNote(note, x, y);
      return;
    }

    clearTimeout(note.missTimer);
    note.querySelector('.osu-approach-circle')?.remove();
    activeOsuSlider = {
      note,
      x,
      y,
      grade: grade[1],
      points: grade[2],
      path: note.sliderGeometry,
      pathLength: note.sliderGeometry.getTotalLength(),
      startedAt: performance.now(),
      duration: note.sliderDuration,
      pointerId: event.pointerId,
      pointerX: event.clientX,
      pointerY: event.clientY,
      frame: 0
    };
    note.classList.add('slider-active');

    updateOsuSlider(activeOsuSlider);
  }

  function pauseOsuNotesForSlider(sliderNote) {
    osuOverlay.querySelectorAll('.osu-hit-circle').forEach(note => {
      if (note === sliderNote) return;
      clearTimeout(note.missTimer);
      pendingOsuNotes.push({
        approachTime: Number(note.dataset.approachTime) || 900,
        hitWindow: Number(note.dataset.hitWindow) || 260
      });
      note.sliderPath?.remove();
      note.remove();
    });
  }

  function resumeOsuNotesAfterSlider() {
    const nextNote = pendingOsuNotes.shift();
    pendingOsuNotes = [];
    osuScheduleTimers.forEach(window.clearTimeout);
    osuScheduleTimers = [];
    previousRadioBeatAt = null;
    nextOsuTargetTime = null;
    lastScheduledOsuSpawnAt = null;

    if (!nextNote || !osuModeActive) return;
    const approachTime = Math.min(nextNote.approachTime, 1400);
    const targetTime = performance.now() + approachTime;
    spawnOsuNote(targetTime, approachTime, nextNote.hitWindow);
  }

  document.addEventListener('pointermove', event => {
    if (!activeOsuSlider || event.pointerId !== activeOsuSlider.pointerId) return;
    activeOsuSlider.pointerX = event.clientX;
    activeOsuSlider.pointerY = event.clientY;
  });

  function nextOsuPosition(margin) {
    const maxX = Math.max(margin, window.innerWidth - margin);
    const maxY = Math.max(margin, window.innerHeight - margin);

    if (!previousOsuPosition) {
      osuPhraseAnchor = {
        x: margin + Math.random() * (maxX - margin),
        y: Math.max(100, margin) + Math.random() * Math.max(1, maxY - Math.max(100, margin))
      };
      osuPhrasePattern = osuPatterns[Math.floor(Math.random() * osuPatterns.length)];
      osuPhraseIndex = 0;
    } else if (!osuPhrasePattern || osuPhraseIndex >= osuPhrasePattern.length) {
      osuPhraseAnchor = {
        x: Math.min(maxX, Math.max(margin, previousOsuPosition.x + (Math.random() * 380 - 190))),
        y: Math.min(maxY, Math.max(margin, previousOsuPosition.y + (Math.random() * 380 - 190)))
      };
      osuPhrasePattern = osuPatterns[Math.floor(Math.random() * osuPatterns.length)];
      osuPhraseIndex = 0;
    }

    const [offsetX, offsetY] = osuPhrasePattern[osuPhraseIndex];
    osuPhraseIndex += 1;
    return {
      x: Math.min(maxX, Math.max(margin, osuPhraseAnchor.x + offsetX)),
      y: Math.min(maxY, Math.max(margin, osuPhraseAnchor.y + offsetY))
    };
  }

  function spawnOsuNote(targetTime, approachTime, hitWindow) {
    if (!osuModeActive) return;

    const diameter = 88;
    const margin = diameter / 2 + 20;
    const { x, y } = nextOsuPosition(margin);
    const note = document.createElement('button');
    const approach = document.createElement('span');

    note.type = 'button';
    note.className = 'osu-hit-circle';
    note.textContent = String(osuNoteNumber + 1);
    note.setAttribute('aria-label', `Hit circle ${note.textContent}`);
    note.style.left = `${x}px`;
    note.style.top = `${y}px`;
    note.dataset.targetTime = String(targetTime);
    note.dataset.approachTime = String(approachTime);
    note.dataset.hitWindow = String(hitWindow);
    const isSlider = Math.random() < 0.22;
    if (isSlider) {
      const angle = Math.random() * Math.PI * 2;
      const length = 180 + Math.random() * 340;
      const endX = Math.min(window.innerWidth - margin, Math.max(margin, x + Math.cos(angle) * length));
      const endY = Math.min(window.innerHeight - margin, Math.max(margin, y + Math.sin(angle) * length));
      const sliderGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      const sliderBorder = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      const sliderFill = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      const sliderDots = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      const curve = Math.random() < 0.5;
      let pathData;

      if (curve) {
        const bend = (Math.random() * 2 - 1) * 120;
        const controlX = (x + endX) / 2 - Math.sin(angle) * bend;
        const controlY = (y + endY) / 2 + Math.cos(angle) * bend;
        pathData = `M ${x} ${y} Q ${controlX} ${controlY} ${endX} ${endY}`;
      } else {
        pathData = `M ${x} ${y} L ${endX} ${endY}`;
      }

      [sliderBorder, sliderFill, sliderDots].forEach(path => path.setAttribute('d', pathData));
      sliderBorder.classList.add('osu-slider-border');
      sliderFill.classList.add('osu-slider-fill');
      sliderDots.classList.add('osu-slider-dots');
      sliderGroup.append(sliderBorder, sliderFill, sliderDots);
      osuConnections.appendChild(sliderGroup);

      note.sliderPath = sliderGroup;
      note.sliderGeometry = sliderBorder;
      note.sliderEndX = endX;
      note.sliderEndY = endY;
      note.sliderDuration = Math.max(700, Math.min(1800, (estimatedBeatInterval || 500) * 2.6));
    }
    approach.className = 'osu-approach-circle';
    approach.style.animationDuration = `${approachTime}ms`;
    note.appendChild(approach);

    if (previousOsuPosition) {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', previousOsuPosition.x);
      line.setAttribute('y1', previousOsuPosition.y);
      line.setAttribute('x2', x);
      line.setAttribute('y2', y);
      line.classList.add('osu-connection');
      osuConnections.appendChild(line);
      line.classList.add('osu-connection-fade');
      window.setTimeout(() => line.remove(), 650);
    }

    previousOsuPosition = isSlider
      ? { x: note.sliderEndX, y: note.sliderEndY }
      : { x, y };
    if (isSlider) {
      osuPhrasePattern = null;
      osuPhraseIndex = 0;
      osuPhraseAnchor = null;
    }
    osuNoteNumber += 1;
    if (osuNoteNumber >= osuComboLength) {
      osuNoteNumber = 0;
      const comboLengths = [4, 4, 4, 4, 4, 4, 4, 6, 6, 6, 6, 9, 9, 9, 9, 9, 16, 16, 32, 100, 128];
      osuComboLength = comboLengths[Math.floor(Math.random() * comboLengths.length)];
    }

    if (isSlider) {
      note.setAttribute('aria-label', `Hold and follow slider note ${note.textContent}`);
      note.addEventListener('pointerdown', event => startOsuSlider(note, event, x, y, targetTime), { once: true });
    } else {
      note.addEventListener('click', event => {
        event.stopPropagation();
        const timingError = performance.now() - targetTime;
        const absoluteError = Math.abs(timingError);
        let grade = 'miss';
        let points = 0;

        if (absoluteError <= 60) {
          grade = 'perfect';
          points = 300;
        } else if (absoluteError <= 120) {
          grade = 'good';
          points = 100;
        } else if (absoluteError <= 180) {
          grade = 'okay';
          points = 50;
        } else if (absoluteError <= hitWindow) {
          grade = 'bad';
          points = 10;
        }

        note.sliderPath?.remove();
        note.remove();
        updateOsuStats(points, grade, x, y);
      }, { once: true });
    }

    note.missTimer = window.setTimeout(() => failOsuNote(note, x, y), Math.max(0, targetTime + hitWindow - performance.now()));
    osuOverlay.appendChild(note);
    if (isSlider) {
      blockingOsuSlider = note;
      pauseOsuNotesForSlider(note);
    }
  }

  function scheduleOsuNote() {
    if (!osuModeActive) return;
    const now = performance.now();

    if (previousRadioBeatAt !== null) {
      const interval = now - previousRadioBeatAt;
      if (interval >= 250 && interval <= 1500) {
        estimatedBeatInterval = estimatedBeatInterval === null
          ? interval
          : estimatedBeatInterval * 0.7 + interval * 0.3;
        const approachTime = Math.min(2200, Math.max(1400, estimatedBeatInterval * 2.2));
        const hitWindow = 260;
        if (nextOsuTargetTime === null) nextOsuTargetTime = now + estimatedBeatInterval;

        while (nextOsuTargetTime <= now + estimatedBeatInterval * 3) {
          const targetTime = nextOsuTargetTime;
          if (targetTime <= now) {
            nextOsuTargetTime += estimatedBeatInterval;
            continue;
          }

          const desiredSpawnAt = targetTime - approachTime;
          const minimumSpawnGap = Math.min(420, estimatedBeatInterval * 0.55);
          const minimumGapSpawnAt = lastScheduledOsuSpawnAt === null ? now : lastScheduledOsuSpawnAt + minimumSpawnGap;
          const latestSafeSpawnAt = targetTime - 100;
          const spawnAt = Math.max(now, Math.min(Math.max(now, desiredSpawnAt, minimumGapSpawnAt), latestSafeSpawnAt));
          const visibleApproach = Math.max(100, targetTime - spawnAt);
          const spawnDelay = spawnAt - now;
          const timer = window.setTimeout(
            () => {
              if (activeOsuSlider || blockingOsuSlider) {
                pendingOsuNotes.push({ approachTime: visibleApproach, hitWindow });
                return;
              }
              spawnOsuNote(targetTime, visibleApproach, hitWindow);
            },
            spawnDelay
          );
          osuScheduleTimers.push(timer);
          lastScheduledOsuSpawnAt = spawnAt;
          nextOsuTargetTime += estimatedBeatInterval;
        }
      }
    }

    previousRadioBeatAt = now;
  }

  osuToggle.addEventListener('click', () => {
    if (!osuModeActive && maniaModeActive) maniaToggle.click();
    osuModeActive = !osuModeActive;
    osuOverlay.hidden = !osuModeActive;
    document.body.classList.toggle('osu-mode-active', osuModeActive);
    osuToggle.setAttribute('aria-pressed', String(osuModeActive));
    osuConnections.replaceChildren();
    osuJudgements.replaceChildren();
    osuOverlay.querySelectorAll('.osu-hit-circle').forEach(note => {
      clearTimeout(note.missTimer);
      note.sliderPath?.remove();
      note.remove();
    });
    if (activeOsuSlider) cancelAnimationFrame(activeOsuSlider.frame);
    activeOsuSlider = null;
    previousOsuPosition = null;
    osuPhrasePattern = null;
    osuPhraseIndex = 0;
    osuPhraseAnchor = null;
    previousRadioBeatAt = null;
    estimatedBeatInterval = null;
    nextOsuTargetTime = null;
    lastScheduledOsuSpawnAt = null;
    osuScheduleTimers.forEach(window.clearTimeout);
    osuScheduleTimers = [];
    osuAccuracyHistory = [];
    osuResultDisplayed = false;
    document.getElementById('osu-results').hidden = true;

    if (osuModeActive) {
      audioEl.loop = false;
      isLooping = false;
      isRandom = false;
      loopButton.disabled = true;
      randomButton.disabled = true;
      osuNoteNumber = 0;
      osuComboLength = 4;
      osuScore = 0;
      osuCombo = 0;
      osuJudgedNotes = 0;
      osuAccuracyPoints = 0;
      osuScoreDisplay.textContent = '0';
      osuComboDisplay.textContent = '0';
      updateOsuAccuracy();
    } else {
      blockingOsuSlider = null;
      pendingOsuNotes = [];
      loopButton.disabled = maniaModeActive;
      randomButton.disabled = maniaModeActive;
    }
  });

  window.addEventListener('radioBeat', scheduleOsuNote);

  window.addEventListener('radioSongChanged', () => {
    if (!osuModeActive) return;
    osuConnections.replaceChildren();
    osuJudgements.replaceChildren();
    osuOverlay.querySelectorAll('.osu-hit-circle').forEach(note => {
      clearTimeout(note.missTimer);
      note.sliderPath?.remove();
      note.remove();
    });
    if (activeOsuSlider) cancelAnimationFrame(activeOsuSlider.frame);
    activeOsuSlider = null;
    blockingOsuSlider = null;
    pendingOsuNotes = [];
    osuScheduleTimers.forEach(window.clearTimeout);
    osuScheduleTimers = [];
    previousOsuPosition = null;
    osuPhrasePattern = null;
    osuPhraseIndex = 0;
    osuPhraseAnchor = null;
    previousRadioBeatAt = null;
    estimatedBeatInterval = null;
    nextOsuTargetTime = null;
    lastScheduledOsuSpawnAt = null;
    osuNoteNumber = 0;
    osuComboLength = 4;
    osuScore = 0;
    osuCombo = 0;
    osuJudgedNotes = 0;
    osuAccuracyPoints = 0;
    osuAccuracyHistory = [];
    osuScoreDisplay.textContent = '0';
    osuComboDisplay.textContent = '0';
    osuResultDisplayed = false;
    document.getElementById('osu-results').hidden = true;
    updateOsuAccuracy();
  });

  function showOsuResults() {
    if (!osuModeActive || osuResultDisplayed) return;
    osuResultDisplayed = true;
    osuModeActive = false;
    document.body.classList.remove('osu-mode-active');
    osuToggle.setAttribute('aria-pressed', 'false');
    loopButton.disabled = false;
    randomButton.disabled = false;
    osuScheduleTimers.forEach(window.clearTimeout);
    osuScheduleTimers = [];
    osuOverlay.querySelectorAll('.osu-hit-circle').forEach(note => {
      clearTimeout(note.missTimer);
      failOsuNote(note, Number.parseFloat(note.style.left), Number.parseFloat(note.style.top));
    });

    const accuracy = osuJudgedNotes ? (osuAccuracyPoints / (osuJudgedNotes * 300)) * 100 : 100;
    const grade = accuracy >= 99.5 ? 'SS' : accuracy >= 95 ? 'S' : accuracy >= 90 ? 'A' : accuracy >= 80 ? 'B' : accuracy >= 70 ? 'C' : 'D';
    document.getElementById('osu-final-grade').textContent = grade;
    document.getElementById('osu-final-accuracy').textContent = `${accuracy.toFixed(2)}%`;
    document.getElementById('osu-final-score').textContent = osuScore.toLocaleString();

    const chart = document.getElementById('osu-accuracy-chart');
    chart.replaceChildren();
    const duration = Number.isFinite(audioEl.duration) && audioEl.duration > 0 ? audioEl.duration : 1;
    const points = osuAccuracyHistory.map(point => {
      const x = 24 + (Math.min(point.time, duration) / duration) * 552;
      const y = 194 - (point.accuracy / 100) * 170;
      return `${x},${y}`;
    });
    if (points.length === 1) points.push(points[0]);
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    path.setAttribute('points', points.join(' '));
    path.classList.add('osu-chart-line');
    chart.appendChild(path);
    document.getElementById('osu-results').hidden = false;
  }

  audioEl.addEventListener('ended', showOsuResults);
  document.getElementById('osu-results-close').addEventListener('click', () => {
    document.getElementById('osu-results').hidden = true;
    osuOverlay.hidden = true;
    osuToggle.setAttribute('aria-pressed', 'false');
  });

  document.addEventListener('mousemove', event => {
    if (!osuModeActive) return;
    const cursor = document.getElementById('osu-cursor');
    cursor.style.left = `${event.clientX}px`;
    cursor.style.top = `${event.clientY}px`;
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && osuModeActive) osuToggle.click();
  });
}

const maniaScoreDisplay = document.getElementById('mania-score');
const maniaComboDisplay = document.getElementById('mania-combo');
const maniaAccuracyDisplay = document.getElementById('mania-accuracy');
const maniaJudgement = document.getElementById('mania-judgement');
const maniaPlayfield = document.getElementById('mania-playfield');
const maniaLaneElements = maniaOverlay ? [...maniaOverlay.querySelectorAll('.mania-lane')] : [];
const maniaKeys = ['d', 'f', 'j', 'k'];
let maniaModeActive = false;
let maniaScore = 0;
let maniaCombo = 0;
let maniaJudgedNotes = 0;
let maniaAccuracyPoints = 0;
let maniaPreviousBeatAt = null;
let maniaBeatInterval = null;
let maniaNoteTimers = [];
const maniaActiveNotes = new Set();
const maniaHeldNotes = new Map();

if (maniaOverlay && maniaToggle && maniaPlayfield) {
  function updateManiaAccuracy() {
    const accuracy = maniaJudgedNotes
      ? (maniaAccuracyPoints / (maniaJudgedNotes * 300)) * 100
      : 100;
    maniaAccuracyDisplay.textContent = `${accuracy.toFixed(2)}%`;
  }

  function showManiaJudgement(text, grade) {
    maniaJudgement.textContent = typeof translateText === 'function' ? translateText(text) : text;
    maniaJudgement.dataset.grade = grade;
    maniaJudgement.classList.remove('show');
    void maniaJudgement.offsetWidth;
    maniaJudgement.classList.add('show');
  }

  function scoreManiaNote(points, grade) {
    maniaJudgedNotes += 1;
    maniaAccuracyPoints += points;
    maniaScore += points;
    if (grade === 'miss') maniaCombo = 0;
    else {
      maniaCombo += 1;
      maniaScore += Math.min(maniaCombo - 1, 30) * 10;
    }
    maniaScoreDisplay.textContent = maniaScore.toLocaleString();
    maniaComboDisplay.textContent = maniaCombo.toLocaleString();
    updateManiaAccuracy();
    showManiaJudgement(grade === 'miss' ? 'MISS' : grade.toUpperCase(), grade);
  }

  function clearManiaNote(note) {
    if (!note || !maniaActiveNotes.has(note)) return;
    clearTimeout(note.missTimer);
    clearTimeout(note.holdTimer);
    maniaActiveNotes.delete(note);
    note.element.remove();
    if (maniaHeldNotes.get(note.key) === note) maniaHeldNotes.delete(note.key);
  }

  function missManiaNote(note) {
    if (!maniaActiveNotes.has(note)) return;
    clearManiaNote(note);
    scoreManiaNote(0, 'miss');
  }

  function gradeManiaNote(note, timeError) {
    const error = Math.abs(timeError);
    if (error <= 55) return ['perfect', 300];
    if (error <= 105) return ['good', 200];
    if (error <= 165) return ['okay', 100];
    if (error <= 250) return ['bad', 50];
    return null;
  }

  function spawnManiaNote(targetTime, laneIndex, isLong, holdDuration, isSpecial = false) {
    if (!maniaModeActive) return;
    const lane = isSpecial ? maniaPlayfield : maniaLaneElements[laneIndex];
    if (!lane) return;

    const element = document.createElement('div');
    element.className = `mania-note${isLong ? ' long' : ''}${isSpecial ? ' special' : ''}`;
    const laneHeight = maniaPlayfield.clientHeight;
    const hitLineOffset = 70;
    const travelTime = Math.max(500, targetTime - performance.now());
    const availableHeight = Math.max(1, laneHeight - hitLineOffset);
    const fallSpeed = availableHeight / travelTime;
    const requestedHeight = isLong
      ? holdDuration * fallSpeed
      : 30;
    const noteHeight = isLong ? Math.max(80, Math.min(220, requestedHeight)) : 30;
    const actualHoldDuration = isLong ? noteHeight / fallSpeed : 0;
    element.style.setProperty('--fall-time', `${travelTime}ms`);
    element.style.setProperty('--fall-distance', `${availableHeight + (isLong ? noteHeight : 0)}px`);
    element.style.setProperty('--note-height', `${noteHeight}px`);
    element.style.animationDuration = `${travelTime + (isLong ? actualHoldDuration : 0)}ms`;
    if (isLong) element.style.setProperty('--hold-tail-size', `${noteHeight}px`);
    lane.appendChild(element);

    const note = {
      element,
      key: isSpecial ? ' ' : maniaKeys[laneIndex],
      targetTime,
      isLong,
      holdDuration: actualHoldDuration,
      hit: false,
      missTimer: 0,
      holdTimer: 0
    };
    maniaActiveNotes.add(note);
    note.missTimer = window.setTimeout(() => missManiaNote(note), Math.max(0, targetTime + 250 - performance.now()));
  }

  function scheduleManiaNotes() {
    if (!maniaModeActive) return;
    const now = performance.now();
    if (maniaPreviousBeatAt !== null) {
      const interval = now - maniaPreviousBeatAt;
      if (interval >= 250 && interval <= 1500) {
        maniaBeatInterval = maniaBeatInterval === null ? interval : maniaBeatInterval * 0.72 + interval * 0.28;
        const approachTime = Math.max(1200, Math.min(2200, maniaBeatInterval * 2.6));
        const targetTime = now + approachTime;
        const spawnAt = targetTime - approachTime;
        const delay = Math.max(0, spawnAt - now);
        const patternRoll = Math.random();
        const pattern = patternRoll < 0.1 ? 'special'
          : patternRoll < 0.2 ? 'chord'
            : patternRoll < 0.38 ? 'triple'
              : patternRoll < 0.65 ? 'double'
                : 'single';
        const spawnPattern = () => {
          if (!maniaModeActive) return;
          const holdDuration = Math.max(650, Math.min(1900, maniaBeatInterval * (1.5 + Math.random() * 1.6)));
          if (pattern === 'special') {
            spawnManiaNote(targetTime, -1, Math.random() < 0.2, holdDuration, true);
          } else {
            const count = pattern === 'chord' ? 4 : pattern === 'triple' ? 3 : pattern === 'double' ? 2 : 1;
            const lanes = [0, 1, 2, 3];
            for (let index = lanes.length - 1; index > 0; index -= 1) {
              const swapIndex = Math.floor(Math.random() * (index + 1));
              [lanes[index], lanes[swapIndex]] = [lanes[swapIndex], lanes[index]];
            }
            const isLongChord = pattern === 'chord' && Math.random() < 0.2;
            for (const laneIndex of lanes.slice(0, count)) {
              const isLong = pattern === 'chord' ? isLongChord : Math.random() < 0.22;
              spawnManiaNote(targetTime, laneIndex, isLong, isLong ? holdDuration : 0);
            }
          }
        };
        const timer = window.setTimeout(spawnPattern, delay);
        maniaNoteTimers.push(timer);
      }
    }
    maniaPreviousBeatAt = now;
  }

  function startManiaHold(note, grade) {
    note.hit = true;
    note.headGrade = grade;
    clearTimeout(note.missTimer);
    note.element.classList.add('holding');
    maniaHeldNotes.set(note.key, note);
    note.holdTimer = window.setTimeout(() => {
      if (maniaHeldNotes.get(note.key) !== note) return;
      clearManiaNote(note);
      scoreManiaNote(note.headGrade[1], note.headGrade[0]);
    }, Math.max(0, note.targetTime + note.holdDuration - performance.now()));
    showManiaJudgement('HOLD', 'perfect');
  }

  function onManiaKeyDown(event) {
    if (!maniaModeActive || event.repeat) return;
    const key = event.code === 'Space' ? ' ' : event.key.toLowerCase();
    if (![...maniaKeys, ' '].includes(key)) return;
    event.preventDefault();
    if (maniaHeldNotes.has(key)) return;

    const candidate = [...maniaActiveNotes]
      .filter(note => note.key === key && !note.hit)
      .sort((a, b) => a.targetTime - b.targetTime)[0];
    if (!candidate) return;
    const timingError = performance.now() - candidate.targetTime;
    const grade = gradeManiaNote(candidate, timingError);
    if (!grade) {
      if (timingError > 250) missManiaNote(candidate);
      return;
    }

    if (candidate.isLong) {
      startManiaHold(candidate, grade);
    } else {
      clearManiaNote(candidate);
      scoreManiaNote(grade[1], grade[0]);
    }
  }

  function onManiaKeyUp(event) {
    if (!maniaModeActive) return;
    const key = event.code === 'Space' ? ' ' : event.key.toLowerCase();
    const note = maniaHeldNotes.get(key);
    if (!note) return;
    event.preventDefault();
    missManiaNote(note);
  }

  function resetMania() {
    maniaNoteTimers.forEach(window.clearTimeout);
    maniaNoteTimers = [];
    maniaActiveNotes.forEach(note => {
      clearTimeout(note.missTimer);
      clearTimeout(note.holdTimer);
      note.element.remove();
    });
    maniaActiveNotes.clear();
    maniaHeldNotes.clear();
    maniaPreviousBeatAt = null;
    maniaBeatInterval = null;
    maniaJudgedNotes = 0;
    maniaAccuracyPoints = 0;
    maniaScore = 0;
    maniaCombo = 0;
    maniaScoreDisplay.textContent = '0';
    maniaComboDisplay.textContent = '0';
    maniaJudgement.textContent = '';
    maniaJudgement.classList.remove('show');
    updateManiaAccuracy();
  }

  maniaToggle.addEventListener('click', () => {
    if (!maniaModeActive && osuModeActive) osuToggle.click();
    maniaModeActive = !maniaModeActive;
    maniaOverlay.hidden = !maniaModeActive;
    maniaToggle.setAttribute('aria-pressed', String(maniaModeActive));
    document.body.classList.toggle('mania-mode-active', maniaModeActive);
    resetMania();
    if (maniaModeActive) {
      audioEl.loop = false;
      isLooping = false;
      isRandom = false;
      loopButton.disabled = true;
      randomButton.disabled = true;
    } else {
      loopButton.disabled = osuModeActive;
      randomButton.disabled = osuModeActive;
    }
  });

  window.addEventListener('radioBeat', scheduleManiaNotes);
  window.addEventListener('radioSongChanged', resetMania);
  document.addEventListener('keydown', onManiaKeyDown);
  document.addEventListener('keyup', onManiaKeyUp);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && maniaModeActive) maniaToggle.click();
  });
  audioEl.addEventListener('ended', () => {
    if (maniaModeActive) {
      resetMania();
      maniaModeActive = false;
      maniaOverlay.hidden = true;
      maniaToggle.setAttribute('aria-pressed', 'false');
      document.body.classList.remove('mania-mode-active');
      loopButton.disabled = false;
      randomButton.disabled = false;
    }
  });
}

