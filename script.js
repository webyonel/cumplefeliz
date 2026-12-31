(() => {
  const welcome = document.querySelector('#inicio');
  const messages = document.querySelector('#mensajes');
  const letter = document.querySelector('#carta');
  const reasons = document.querySelector('#razones');
  const finale = document.querySelector('#final');
  const cards = [...document.querySelectorAll('.voice-card')];
  const PLAY_ICON = '<svg class="audio-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M8 5.14v13.72c0 .79.86 1.28 1.54.87l10.9-6.86a1.03 1.03 0 0 0 0-1.74L9.54 4.27A1.03 1.03 0 0 0 8 5.14Z"/></svg>';
  const PAUSE_ICON = '<svg class="audio-icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><rect fill="currentColor" x="4" y="3.5" width="4.4" height="13" rx="1.4"/><rect fill="currentColor" x="11.6" y="3.5" width="4.4" height="13" rx="1.4"/></svg>';

  document.querySelectorAll('.play-button, .group-play-button').forEach(button => {
    button.innerHTML = PLAY_ICON;
  });

  requestAnimationFrame(() => requestAnimationFrame(() => welcome.classList.add('intro-ready')));

  function showMessages() {
    welcome.classList.add('leaving');
    window.setTimeout(() => {
      welcome.classList.remove('active', 'leaving');
      welcome.setAttribute('aria-hidden', 'true');
      window.scrollTo({ top: 0, behavior: 'instant' });
      messages.classList.add('active');
      messages.setAttribute('aria-hidden', 'false');
      requestAnimationFrame(() => messages.classList.add('voice-ready'));
    }, 360);
  }

  document.querySelector('#open-messages').addEventListener('click', showMessages);
  function showLetter() {
    messages.classList.add('leaving');
    cards.forEach(card => {
      card.querySelector('audio').pause();
      setPlaying(card, false);
    });
    window.setTimeout(() => {
      messages.classList.remove('active', 'leaving');
      messages.setAttribute('aria-hidden', 'true');
      window.scrollTo({ top: 0, behavior: 'instant' });
      letter.classList.add('active');
      letter.setAttribute('aria-hidden', 'false');
      requestAnimationFrame(() => letter.classList.add('letter-ready'));
    }, 360);
  }

  document.querySelector('.continue-button').addEventListener('click', showLetter);
  document.querySelector('.back-to-voices').addEventListener('click', () => {
    letter.classList.remove('active');
    letter.setAttribute('aria-hidden', 'true');
    window.scrollTo({ top: 0, behavior: 'instant' });
    messages.classList.add('active');
    messages.setAttribute('aria-hidden', 'false');
  });

  document.querySelector('.continue-reasons').addEventListener('click', () => {
    letter.classList.add('leaving');
    window.setTimeout(() => {
      letter.classList.remove('active', 'leaving');
      letter.setAttribute('aria-hidden', 'true');
      window.scrollTo({ top: 0, behavior: 'instant' });
      reasons.classList.add('active');
      reasons.setAttribute('aria-hidden', 'false');
      requestAnimationFrame(() => reasons.classList.add('reasons-ready'));
    }, 360);
  });

  document.querySelector('.back-to-letter').addEventListener('click', () => {
    reasons.classList.remove('active');
    reasons.setAttribute('aria-hidden', 'true');
    window.scrollTo({ top: 0, behavior: 'instant' });
    letter.classList.add('active');
    letter.setAttribute('aria-hidden', 'false');
  });

  document.querySelector('.continue-final').addEventListener('click', () => {
    reasons.classList.add('leaving');
    window.setTimeout(() => {
      reasons.classList.remove('active', 'leaving');
      reasons.setAttribute('aria-hidden', 'true');
      window.scrollTo({ top: 0, behavior: 'instant' });
      finale.classList.add('active');
      finale.setAttribute('aria-hidden', 'false');
      requestAnimationFrame(() => finale.classList.add('final-ready'));
      updateFinaleGate();
      updateGroupGate();
    }, 360);
  });

  document.querySelector('.back-to-reasons').addEventListener('click', () => {
    finale.classList.remove('active');
    finale.setAttribute('aria-hidden', 'true');
    window.scrollTo({ top: 0, behavior: 'instant' });
    reasons.classList.add('active');
    reasons.setAttribute('aria-hidden', 'false');
  });

  const groupAudio = document.querySelector('#group-audio');
  const groupButton = document.querySelector('#group-play');
  const groupStatus = document.querySelector('#group-audio-status');
  const groupLock = document.querySelector('#group-lock');
  const groupDuration = document.querySelector('#group-duration');
  const groupWaveform = document.querySelector('#group-waveform');
  const groupBars = Array.from({ length: 42 }, (_, index) => {
    const bar = document.createElement('i');
    bar.style.setProperty('--bar', `${7 + ((index * 13 + 5) % 18)}px`);
    groupWaveform.append(bar);
    return bar;
  });
  const releaseDate = new Date(2027, 0, 2, 0, 0, 0);

  function updateGroupGate() {
    const released = Date.now() >= releaseDate.getTime();
    groupLock.hidden = released;
    if (!released) {
      groupButton.disabled = true;
      groupStatus.textContent = 'La sorpresa se desbloquea el 2 de enero de 2027';
      return;
    }
    groupAudio.preload = 'metadata';
    groupStatus.textContent = 'Un recuerdo cantado por todos tus amigos';
    if (groupAudio.readyState < 1) groupAudio.load();
    groupButton.disabled = groupAudio.readyState < 1;
  }

  const finaleCard = document.querySelector('.finale-card');
  const finaleLocked = document.querySelector('#finale-locked');
  const finaleContent = document.querySelector('#finale-content');

  function updateFinaleGate() {
    const unlocked = Date.now() >= releaseDate.getTime();
    finaleCard.classList.toggle('is-unlocked', unlocked);
    finaleLocked.setAttribute('aria-hidden', String(unlocked));
    finaleContent.setAttribute('aria-hidden', String(!unlocked));
  }

  groupAudio.addEventListener('loadedmetadata', () => {
    updateGroupGate();
    groupDuration.textContent = formatTime(groupAudio.duration);
    groupButton.disabled = Date.now() < releaseDate.getTime();
  });
  groupAudio.addEventListener('error', () => {
    if (Date.now() >= releaseDate.getTime()) {
      groupStatus.textContent = 'El audio estará aquí cuando lo subas';
      groupButton.disabled = true;
    }
  });
  groupAudio.addEventListener('timeupdate', () => {
    groupDuration.textContent = formatTime(groupAudio.currentTime);
    const progress = groupAudio.duration ? groupAudio.currentTime / groupAudio.duration : 0;
    groupBars.forEach((bar, index) => bar.classList.toggle('heard', index / groupBars.length <= progress));
  });
  groupAudio.addEventListener('ended', () => setGroupPlaying(false));
  groupButton.addEventListener('click', async () => {
    if (Date.now() < releaseDate.getTime()) return;
    if (groupAudio.paused) {
      try { await groupAudio.play(); setGroupPlaying(true); }
      catch { setGroupPlaying(false); }
    } else {
      groupAudio.pause();
      setGroupPlaying(false);
    }
  });

  function setGroupPlaying(playing) {
    document.querySelector('#group-audio-card').classList.toggle('is-playing', playing);
    groupButton.innerHTML = playing ? PAUSE_ICON : PLAY_ICON;
    groupButton.setAttribute('aria-label', `${playing ? 'Pausar' : 'Reproducir'} canción del grupo`);
  }

  updateFinaleGate();
  updateGroupGate();

  cards.forEach(card => {
    const audio = card.querySelector('audio');
    const button = card.querySelector('.play-button');
    const duration = card.querySelector('.duration');
    const waveform = card.querySelector('.waveform');
    const bars = Array.from({ length: 30 }, (_, index) => {
      const bar = document.createElement('i');
      bar.style.setProperty('--bar', `${7 + ((index * 17 + card.dataset.name.length * 11) % 18)}px`);
      waveform.append(bar);
      return bar;
    });

    audio.addEventListener('loadedmetadata', () => {
      button.disabled = false;
      card.classList.add('has-audio');
      if (Number.isFinite(audio.duration)) {
        duration.textContent = formatTime(audio.duration);
      } else {
        const checkDuration = () => {
          if (!Number.isFinite(audio.duration)) return;
          audio.removeEventListener('durationchange', checkDuration);
          audio.removeEventListener('timeupdate', checkDuration);
          duration.textContent = formatTime(audio.duration);
          audio.currentTime = 0;
        };
        audio.addEventListener('durationchange', checkDuration);
        audio.addEventListener('timeupdate', checkDuration);
        audio.currentTime = 1e101;
      }
    });
    audio.addEventListener('error', () => {
      button.disabled = true;
      card.classList.remove('has-audio');
    });
    audio.addEventListener('timeupdate', () => {
      duration.textContent = formatTime(audio.currentTime);
      const progress = audio.duration ? audio.currentTime / audio.duration : 0;
      bars.forEach((bar, index) => bar.classList.toggle('heard', index / bars.length <= progress));
    });
    audio.addEventListener('ended', () => setPlaying(card, false));
    button.addEventListener('click', async () => {
      if (audio.paused) {
        cards.forEach(other => {
          const otherAudio = other.querySelector('audio');
          otherAudio.pause();
          setPlaying(other, false);
        });
        try {
          await audio.play();
          setPlaying(card, true);
        } catch { setPlaying(card, false); }
      } else {
        audio.pause();
        setPlaying(card, false);
      }
    });
    if (audio.readyState >= 1) audio.dispatchEvent(new Event('loadedmetadata'));
  });

  function setPlaying(card, playing) {
    card.classList.toggle('is-playing', playing);
    const button = card.querySelector('.play-button');
    button.innerHTML = playing ? PAUSE_ICON : PLAY_ICON;
    button.setAttribute('aria-label', `${playing ? 'Pausar' : 'Reproducir'} audio de ${card.dataset.name}`);
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return '—:—';
    return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
  }

  const confettiColors = ['#602596', '#7d5a9e', '#a78bfa', '#f0abfc', '#f9a8d4', '#fcd34d', '#ffffff'];
  const PHOTO_TAPS = 5;

  function burstConfetti(host, originX, originY, amount) {
    for (let i = 0; i < amount; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      const size = 4 + Math.random() * 5;
      piece.style.background = confettiColors[Math.floor(Math.random() * confettiColors.length)];
      piece.style.left = `${originX}px`;
      piece.style.top = `${originY}px`;
      piece.style.width = `${size}px`;
      piece.style.height = `${Math.random() < .25 ? size : size * (1.2 + Math.random())}px`;
      piece.style.borderRadius = Math.random() < .3 ? '50%' : '1.5px';
      host.appendChild(piece);
      const angle = Math.random() * Math.PI * 2;
      const distance = 35 + Math.random() * 110;
      const dx = Math.cos(angle) * distance;
      const dy = Math.sin(angle) * distance - 25;
      const rotation = (Math.random() * 2 - 1) * 300;
      const animation = piece.animate([
        { transform: 'translate(-50%, -50%) translate(0, 0) rotate(0deg) scale(1)', opacity: 1 },
        { transform: `translate(-50%, -50%) translate(${dx * .55}px, ${dy * .55}px) rotate(${rotation * .55}deg) scale(.9)`, opacity: .95, offset: .45 },
        { transform: `translate(-50%, -50%) translate(${dx}px, ${dy + 70}px) rotate(${rotation}deg) scale(.3)`, opacity: 0 }
      ], { duration: 650 + Math.random() * 350, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
      animation.onfinish = () => piece.remove();
    }
  }

  document.querySelectorAll('.letter-photo').forEach(photo => {
    const veil = photo.querySelector('.photo-veil');
    const dots = [...photo.querySelectorAll('.photo-veil-dots i')];
    if (!veil) return;
    let taps = 0;
    let opened = false;

    veil.addEventListener('click', event => {
      if (opened) return;
      const photoRect = photo.getBoundingClientRect();
      const styles = getComputedStyle(photo);
      const borderLeft = parseFloat(styles.borderLeftWidth) || 0;
      const borderTop = parseFloat(styles.borderTopWidth) || 0;
      const isKeyboard = event.clientX === 0 && event.clientY === 0;
      const x = isKeyboard ? photo.clientWidth / 2 : event.clientX - photoRect.left - borderLeft;
      const y = isKeyboard ? photo.clientHeight / 2 : event.clientY - photoRect.top - borderTop;

      taps += 1;
      const isFinal = taps >= PHOTO_TAPS;
      dots.forEach((dot, index) => dot.classList.toggle('is-filled', index < taps));

      window.clearTimeout(photo._tapTimer);
      photo.classList.remove('is-tapped');
      void photo.offsetWidth;
      photo.classList.add('is-tapped');
      photo._tapTimer = window.setTimeout(() => photo.classList.remove('is-tapped'), 300);

      if (isFinal) {
        burstConfetti(photo, x, y, 16);
        burstConfetti(photo, photo.clientWidth / 2, photo.clientHeight / 2, 44);
        opened = true;
        photo.classList.add('is-open');
        veil.setAttribute('aria-label', 'Foto abierta');
        veil.disabled = true;
      } else {
        burstConfetti(photo, x, y, 13);
        const remaining = PHOTO_TAPS - taps;
        veil.setAttribute('aria-label', `Toca ${remaining} ${remaining === 1 ? 'vez' : 'veces'} más para abrir esta foto`);
      }
    });
  });

  const reasonCards = [...document.querySelectorAll('.reasons-list > li')];
  reasonCards.forEach((item, index) => {
    const reasonText = item.textContent.trim();
    item.classList.add('reason-card');
    item.innerHTML = `
      <button class="reason-card-inner" type="button" aria-expanded="false" aria-label="Razón ${index + 1}: toca para revelar">
        <span class="reason-face reason-front" aria-hidden="true">
          <span class="reason-number"></span>
          <span class="reason-front-copy"><strong>Revelar razón</strong><small>Toca para descubrirla</small></span>
          <span class="reason-front-sparkle" aria-hidden="true">✦</span>
        </span>
        <span class="reason-face reason-back" aria-hidden="true">
          <span class="reason-number"></span>
          <span class="reason-text"></span>
        </span>
      </button>`;
    item.querySelector('.reason-text').textContent = reasonText;
  });

  let openReasonIndex = -1;
  function setReasonOpen(index, open) {
    const card = reasonCards[index];
    const button = card.querySelector('.reason-card-inner');
    card.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', String(open));
    const reasonText = card.querySelector('.reason-text').textContent;
    button.setAttribute('aria-label', open
      ? `Razón ${index + 1}: ${reasonText}`
      : `Razón ${index + 1}: toca para revelar`);
  }

  reasonCards.forEach((card, index) => {
    card.querySelector('.reason-card-inner').addEventListener('click', () => {
      if (openReasonIndex === index) {
        setReasonOpen(index, false);
        openReasonIndex = -1;
        return;
      }
      if (openReasonIndex !== -1) setReasonOpen(openReasonIndex, false);
      setReasonOpen(index, true);
      openReasonIndex = index;
    });
  });

})();
