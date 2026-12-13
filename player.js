const audio = document.getElementById('audio');
const playerPlayPauseBtn = document.getElementById('playerPlayPauseBtn');
const playerPrevBtn = document.getElementById('playerPrevBtn');
const playerNextBtn = document.getElementById('playerNextBtn');
const playerCurrentTitle = document.getElementById('playerCurrentTitle');
const tracks = document.querySelectorAll('#playerPlaylist li');

const playerPlayPauseIcon = document.getElementById('playerPlayPauseIcon');
const PATH_PLAY = 'M8 5v14l11-7z';
const PATH_PAUSE = 'M6 19h4V5H6v14zm8-14v14h4V5h-4z';

let isPlayerVisible = false;
const playerTitleCollect = document.getElementsByClassName('track-title');
const playerTitle = playerTitleCollect[0];
const playerControlCollect = document.getElementsByClassName('player-controls');
const playerControl = playerControlCollect[0];
if (playerTitle && playerControl) {
  isPlayerVisible = window.getComputedStyle(playerTitle).display !== 'none' && window.getComputedStyle(playerControl).display.display !== 'none';
}

let playerCurrentIndex = 0;
let isAudioPlaying = false;

function loadTrack(index) {
  tracks.forEach(item => item.classList.remove('active'));
  tracks[index].classList.add('active');

  audio.src = tracks[index].dataset.src;
//   playerCurrentTitle.textContent = tracks[index].textContent;
  playerCurrentTitle.innerHTML = tracks[index].innerHTML;
}

function playAudio() {
  audio.play();
  isAudioPlaying = true;
//   playerPlayPauseBtn.textContent = '⏸';
  playerPlayPauseIcon.setAttribute('d', PATH_PAUSE);
}

// Пауза без сброса прогресса
function pauseAudio() {
  audio.pause();
  isAudioPlaying = false;
//   playerPlayPauseBtn.textContent = '▶';
  playerPlayPauseIcon.setAttribute('d', PATH_PLAY);
}

// Загружаем первый трек без запуска
if (isPlayerVisible) {
  loadTrack(playerCurrentIndex);
}

// Кнопка Плей / Пауза
playerPlayPauseBtn.addEventListener('click', () => {
  if (isAudioPlaying) {
    pauseAudio();
  } else {
    playAudio();
  }
});

// Кнопка Назад
playerPrevBtn.addEventListener('click', () => {
  playerCurrentIndex = (playerCurrentIndex - 1 + tracks.length) % tracks.length;
  loadTrack(playerCurrentIndex);
  if (isAudioPlaying) playAudio();
});

// Кнопка Вперед
playerNextBtn.addEventListener('click', () => {
  playerCurrentIndex = (playerCurrentIndex + 1) % tracks.length;
  loadTrack(playerCurrentIndex);
  if (isAudioPlaying) playAudio();
});

// Автопереход на следующий трек по окончании текущего
audio.addEventListener('ended', () => {
  playerCurrentIndex = (playerCurrentIndex + 1) % tracks.length;
  loadTrack(playerCurrentIndex);
  playAudio();
});

// Выбор трека кликом по списку
tracks.forEach((track, index) => {
  track.addEventListener('click', () => {
    playerCurrentIndex = index;
    loadTrack(playerCurrentIndex);
    playAudio();
  });
});


// Флаг для отслеживания, запущен ли трек через внешнюю кнопку
let isExternalSinglePlay = false;

function playTrack(num) {
  if (typeof num === 'undefined') return;

  isExternalSinglePlay = true;

  // Обновляем название, показываем элементы и запускаем трек
  playerTitle.style.display = 'block';
  playerControl.style.display = 'flex';
  // Отключаем кнопки перемотки
  playerPrevBtn.disabled = true;
  playerNextBtn.disabled = true;

  playerCurrentIndex = num;
  loadTrack(num);
  playAudio();

  // Перехватываем завершение трека
  // (используем capture: true, чтобы сработать РАНЬШЕ автопереключения)
  const handleSingleTrackEnd = (event) => {
    if (!isExternalSinglePlay) return;

    // Останавливаем стандартный переход к следующей песне
    event.stopImmediatePropagation();
    pauseAudio();
    audio.currentTime = 0;

    // Скрываем элементы обратно, только если они изначально были скрыты
    if (!isPlayerVisible) {
      playerTitle.style.display = 'none';
      playerControl.style.display = 'none';
    }

    isExternalSinglePlay = false;
    audio.removeEventListener('ended', handleSingleTrackEnd, true);
  };

  // Навешиваем обработчик на фазу перехвата
  audio.removeEventListener('ended', handleSingleTrackEnd, true);
  audio.addEventListener('ended', handleSingleTrackEnd, true);
}
