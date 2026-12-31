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

})();
