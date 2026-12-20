// ===== 0. 온라인 랭킹 서버 설정 =====
const SUPABASE_URL = 'https://pxhxlxrixgaynrraxaeb.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_5iqN1NYavjrxLrDvbJ7AtQ_LEjlClqU';

// ===== 1. 라운드 스케일링 설정 =====
const ROUND_TABLE = [
  { size: 7, ratio: 0.70, time: 42 }, // R1 (49칸, 목표 34)
  { size: 7, ratio: 0.74, time: 41 }, // R2 (49칸, 목표 36)
  { size: 8, ratio: 0.74, time: 50 }, // R3 (64칸, 목표 47)
  { size: 8, ratio: 0.78, time: 48 }, // R4 (64칸, 목표 50)
  { size: 9, ratio: 0.78, time: 56 }, // R5 (81칸, 목표 63)
  { size: 9, ratio: 0.81, time: 53 }, // R6 (81칸, 목표 66)
  { size: 10, ratio: 0.80, time: 60 }, // R7 (100칸, 목표 80)
  { size: 10, ratio: 0.83, time: 57 }  // R8 (100칸, 목표 83)
];

function getRoundConfig(round) {
  if (round <= ROUND_TABLE.length) {
    const base = ROUND_TABLE[round - 1];
    return {
      size: base.size,
      ratio: base.ratio,
      target: Math.round(base.size * base.size * base.ratio),
      time: base.time
    };
  }
  const extra = round - ROUND_TABLE.length;
  const ratio = Math.min(0.92, 0.85 + (extra - 1) * 0.01);
  const time = Math.max(31, +(57 - extra * 2.5).toFixed(1));
  return {
    size: 10,
    ratio,
    target: Math.round(100 * ratio),
    time
  };
}

// ===== 2. 단색 벡터 아이콘 (SVG) =====
function makeIcon(paths) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
}

const CTRL_ICONS = {
  home: makeIcon('<path d="M3 10.5L12 3l9 7.5"/><path d="M5.5 9.5V20h13V9.5"/><path d="M9.5 20v-6h5v6"/>'),
  pause: makeIcon('<rect x="6" y="4.5" width="4" height="15" rx="1"/><rect x="14" y="4.5" width="4" height="15" rx="1"/>'),
  play: makeIcon('<polygon points="7 4.5 19.5 12 7 19.5" fill="currentColor" stroke="none"/>'),
  restart: makeIcon('<path d="M3.5 12a8.5 8.5 0 1 0 2.5-6"/><path d="M3.5 4.5v4.5h4.5"/>'),
  soundOn: makeIcon('<polygon points="4 9.5 8.5 9.5 13.5 5 13.5 19 8.5 14.5 4 14.5"/><path d="M17 9a4.5 4.5 0 0 1 0 6"/><path d="M19.5 6.5a8 8 0 0 1 0 11"/>'),
  soundOff: makeIcon('<polygon points="4 9.5 8.5 9.5 13.5 5 13.5 19 8.5 14.5 4 14.5"/><path d="M17 9.5l5 5M22 9.5l-5 5"/>'),
  refresh: makeIcon('<path d="M20 11a8 8 0 1 0 1.8 5.2"/><path d="M20 4.5V11h-6.5"/>')
};

const ICONS = {
  crossLaser: makeIcon('<path d="M12 3v18M3 12h18"/><circle cx="12" cy="12" r="2.5"/>'),
  areaBomb: makeIcon('<circle cx="12" cy="13" r="6"/><path d="M12 7V4M15.5 5.5l2-2M17.5 9l2.5-.5"/>'),
  sniperBeam: makeIcon('<circle cx="12" cy="12" r="7"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/><circle cx="12" cy="12" r="1.5"/>'),
  nineSlayer: makeIcon('<path d="M19 5L9 15M6 12l6 6M5 19l3-3"/>'),
  smallMagic: makeIcon('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>'),
  chainLightning: makeIcon('<path d="M13 2L4.5 13H12l-1 9 8.5-11H12z"/>'),
  adrenaline: makeIcon('<circle cx="12" cy="13" r="7"/><path d="M12 13V9M9 3h6M17.5 7.5l1.5-1.5"/>'),
  doubleTen: makeIcon('<path d="M12 3l8 6-8 12-8-12 8-6z"/><path d="M4 9h16"/>'),
  numCompress: makeIcon('<path d="M4 12h6m0 0L7 9m3 3l-3 3M20 12h-6m0 0l3-3m-3 3l3 3M12 5v14"/>'),
  dominoIgnite: makeIcon('<rect x="4" y="4" width="7" height="16" rx="1.5"/><rect x="13" y="4" width="7" height="16" rx="1.5"/><circle cx="7.5" cy="9" r="1"/><circle cx="16.5" cy="15" r="1"/>'),
  overclock: makeIcon('<path d="M5 17a7 7 0 1 1 14 0"/><path d="M12 14l4-4"/><circle cx="12" cy="14" r="1.5"/>'),
  diagSlash: makeIcon('<path d="M4 4l16 16M20 4L4 20"/>'),
  cleanup: makeIcon('<path d="M4 20h16M7 16l3-9h4l3 9M12 3v4"/>'),
  crown: makeIcon('<path d="M3 18h18l-2-10-4.5 4L12 6l-2.5 6L5 8z"/>')
};

// ===== 3. 스킬 13종 정의 =====
const SKILLS = {
  crossLaser: {
    id: 'crossLaser',
    name: '십자 레이저',
    icon: ICONS.crossLaser,
    maxLv: 3,
    desc: [
      '3칸 이상 묶어 제거 시 상하좌우 1칸 십자 폭발',
      '3칸 이상 묶어 제거 시 상하좌우 2칸 십자 폭발',
      '3칸 이상 묶어 제거 시 가로·세로 전체 관통!'
    ]
  },
  areaBomb: {
    id: 'areaBomb',
    name: '광역 폭파',
    icon: ICONS.areaBomb,
    maxLv: 3,
    desc: [
      '4칸 이상 묶어 제거 시 중앙 기준 3×3 광역 파괴',
      '4칸 이상 묶으면 3×3 파괴 + 폭발 타일 점수 2배',
      '4칸 이상 묶으면 5×5 초대형 폭발 + 폭발 점수 2배!'
    ]
  },
  sniperBeam: {
    id: 'sniperBeam',
    name: '스나이퍼 빔',
    icon: ICONS.sniperBeam,
    maxLv: 3,
    desc: [
      '드래그 안에 빈칸 3개 이상 포함 시 주변 2칸 추가 저격',
      '빈칸 3개 이상 포함 시 주변 4칸 추가 저격',
      '빈칸이 많을수록 저격 수 증가 (4~최대 8칸 파괴!)'
    ]
  },
  nineSlayer: {
    id: 'nineSlayer',
    name: '9 처형자',
    icon: ICONS.nineSlayer,
    maxLv: 3,
    desc: [
      '제거한 키캡에 맞닿은 숫자 [9] 즉시 함께 처형',
      '제거한 키캡에 맞닿은 [8, 9] 즉시 함께 처형',
      '맞닿은 [8, 9] 처형 + 처형 칸 상하좌우 1칸 연쇄 폭발!'
    ]
  },
  smallMagic: {
    id: 'smallMagic',
    name: '스몰 매직',
    icon: ICONS.smallMagic,
    maxLv: 3,
    desc: [
      '다음 라운드부터 작은 숫자(1~4) 등장 확률 +10%',
      '다음 라운드부터 작은 숫자(1~4) 등장 확률 +20%',
      '다음 라운드부터 작은 숫자(1~4) 등장 확률 +30%!'
    ]
  },
  chainLightning: {
    id: 'chainLightning',
    name: '연쇄 낙뢰',
    icon: ICONS.chainLightning,
    maxLv: 3,
    desc: [
      '3콤보마다 판 위 가장 큰 숫자 1칸에 번개 낙하 파괴',
      '3콤보마다 판 위 가장 큰 숫자 2칸에 번개 낙하 파괴',
      '3콤보마다 가장 큰 숫자 3칸 낙뢰 + 주변 4방향 충격파!'
    ]
  },
  adrenaline: {
    id: 'adrenaline',
    name: '아드레날린',
    icon: ICONS.adrenaline,
    maxLv: 3,
    desc: [
      '5콤보마다 제한 시간 +1.4초 회복 (라운드당 최대 +10초)',
      '4콤보마다 제한 시간 +1.8초 회복 (라운드당 최대 +10초)',
      '3콤보마다 제한 시간 +2.2초 회복 (라운드당 최대 +10초)'
    ]
  },
  doubleTen: {
    id: 'doubleTen',
    name: '더블 텐',
    icon: ICONS.doubleTen,
    maxLv: 3,
    desc: [
      '드래그 합이 정확히 20이어도 제거 가능!',
      '합 20 제거 시 점수 2배 + 선택 주변 1칸 충격파',
      '합 20 제거 시 점수 2배 + 주변 1칸 충격파 + 시간 +1.5초!'
    ]
  },
  numCompress: {
    id: 'numCompress',
    name: '숫자 압축',
    icon: ICONS.numCompress,
    maxLv: 3,
    desc: [
      '큰 숫자(7~9) 포함 제거 시 남은 큰 숫자 1개 절반 압축',
      '큰 숫자(7~9) 포함 제거 시 남은 큰 숫자 2개 절반 압축',
      '남은 큰 숫자 3개 절반 압축 + 압축 칸당 보너스 점수!'
    ]
  },
  dominoIgnite: {
    id: 'dominoIgnite',
    name: '도미노 점화',
    icon: ICONS.dominoIgnite,
    maxLv: 3,
    desc: [
      '스킬 폭발로 [5, 9] 파괴 시 50% 확률로 상하좌우 1칸 연쇄',
      '스킬 폭발로 [5, 9] 파괴 시 100% 상하좌우 1칸 2차 폭발',
      '스킬 폭발로 [5, 9] 파괴 시 100% 3×3 대형 2차 연쇄 폭발!'
    ]
  },
  overclock: {
    id: 'overclock',
    name: '오버클럭',
    icon: ICONS.overclock,
    maxLv: 3,
    desc: [
      '5콤보 이상 유지 시 모든 제거마다 주변 무작위 1칸 파괴',
      '4콤보 이상 유지 시 모든 제거마다 주변 무작위 2칸 파괴',
      '4콤보 이상 유지 시 주변 2칸 파괴 + 타이머 30% 감속!'
    ]
  },
  diagSlash: {
    id: 'diagSlash',
    name: '대각선 베기',
    icon: ICONS.diagSlash,
    maxLv: 3,
    desc: [
      '정사각형 또는 2칸 대각선 묶음 제거 시 양 대각선 2칸 베기',
      '정사각형 또는 2칸 대각선 제거 시 양 대각선 4칸 베기',
      '정사각형 또는 2칸 대각선 제거 시 판 끝까지 X자 전체 관통!'
    ]
  },
  cleanup: {
    id: 'cleanup',
    name: '클린업',
    icon: ICONS.cleanup,
    maxLv: 3,
    desc: [
      '라운드 목표 50% 달성 후 제거마다 인접 1칸 추가 파괴',
      '목표 50% 달성 후 제거마다 인접 2칸 추가 파괴',
      '목표 50% 달성 후 제거마다 인접 3칸 파괴 + 점수 1.5배!'
    ]
  }
};

// ===== 4. DOM 요소 =====
const lcdScreen = document.getElementById('lcd-screen');
const roundDisplay = document.getElementById('round-display');
const timeDisplay = document.getElementById('time-display');
const scoreDisplay = document.getElementById('score-display');
const comboDisplay = document.getElementById('combo-display');

const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');

const homeBtn = document.getElementById('home-btn');
const pauseBtn = document.getElementById('pause-btn');
const topRestartBtn = document.getElementById('top-restart-btn');
const muteBtn = document.getElementById('mute-btn');

const sumBadge = document.getElementById('sum-badge');
const buffBadge = document.getElementById('buff-badge');
const skillBar = document.getElementById('skill-bar');

const boardWrapper = document.getElementById('board-wrapper');
const boardEl = document.getElementById('board');
const fxCanvas = document.getElementById('fx-canvas');
const fxCtx = fxCanvas.getContext('2d');
const selectionBox = document.getElementById('selection-box');

const startOverlay = document.getElementById('start-overlay');
const bestRecordEl = document.getElementById('best-record');
const startBtn = document.getElementById('start-btn');
const shareLinkBtn = document.getElementById('share-link-btn');

const pauseOverlay = document.getElementById('pause-overlay');
const resumeBtn = document.getElementById('resume-btn');
const pauseRestartBtn = document.getElementById('pause-restart-btn');
const pauseHomeBtn = document.getElementById('pause-home-btn');

const draftOverlay = document.getElementById('draft-overlay');
const draftTitle = document.getElementById('draft-title');
const draftSubtitle = document.getElementById('draft-subtitle');
const draftCardsEl = document.getElementById('draft-cards');

const resultOverlay = document.getElementById('result-overlay');
const resultHomeBtn = document.getElementById('result-home-btn');
const copyBtn = document.getElementById('copy-btn');
const restartBtn = document.getElementById('restart-btn');

const rankForm = document.getElementById('rank-form');
const nicknameInput = document.getElementById('nickname-input');
const submitRankBtn = document.getElementById('submit-rank-btn');
const rankSubmitMsg = document.getElementById('rank-submit-msg');

const rankListEl = document.getElementById('rank-list');
const rankModeBadge = document.getElementById('rank-mode-badge');
const refreshRankBtn = document.getElementById('refresh-rank-btn');

// ===== 5. 게임 상태 =====
const COMBO_WINDOW_MS = 2250;
const ADRENALINE_ROUND_CAP = 10.0;
const MAX_CARRYOVER_SEC = 3;
const BEST_STORAGE_KEY = 'ten1000_best_v3';
const LOCAL_RANK_KEY = 'ten1000_local_rankings_v1';
const LAST_NICK_KEY = 'ten1000_last_nick_v1';

let isPlaying = false;
let isPaused = false;
let isTransitioning = false;
let pausedAt = 0;
let hasSubmittedThisRun = false;
let lastSubmittedId = null;

let currentRound = 1;
let gridSize = 7;
let targetClears = 34;
let roundCleared = 0;

let grid = [];
let tileEls = [];
let ownedSkills = {};

let timeLeft = 42;
let timerId = null;
let carryOverTime = 0;
let roundAdrenalineGained = 0;

let score = 0;
let combo = 0;
let lastClearTime = 0;
let maxSingleClear = 0;

// 드래그 상태
let isDragging = false;
let dragStartX = 0;
let dragStartY = 0;
let dragEndX = 0;
let dragEndY = 0;
let selectedCoords = [];
let selectedEmptyCount = 0;
let selectedBounds = null;
let lastSelectedCount = 0;

// ===== 6. 랭킹 서비스 =====
function isOnlineRankingEnabled() {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

function getSupabaseBaseUrl() {
  return SUPABASE_URL.trim().replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '');
}

function getSupabaseHeaders(withJson = false) {
  const headers = {
    apikey: SUPABASE_ANON_KEY
  };
  if (!SUPABASE_ANON_KEY.startsWith('sb_publishable_')) {
    headers.Authorization = `Bearer ${SUPABASE_ANON_KEY}`;
  }
  if (withJson) {
    headers['Content-Type'] = 'application/json';
    headers.Prefer = 'return=representation';
  }
  return headers;
}

const DEFAULT_SEED_RANKS = [
  { id: 'seed-1', nickname: 'TEN_MASTER', round: 10, score: 24800 },
  { id: 'seed-2', nickname: 'KEYCAP_99', round: 8, score: 17450 },
  { id: 'seed-3', nickname: 'CASIO_PRO', round: 6, score: 11200 },
  { id: 'seed-4', nickname: 'SUM_RUNNER', round: 4, score: 6350 },
  { id: 'seed-5', nickname: 'ROOKIE_10', round: 2, score: 2400 }
];

function getLocalRankings() {
  try {
    const raw = localStorage.getItem(LOCAL_RANK_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [...DEFAULT_SEED_RANKS];
}

function saveLocalRankings(list) {
  try {
    localStorage.setItem(LOCAL_RANK_KEY, JSON.stringify(list.slice(0, 20)));
  } catch {}
}

async function fetchRankings() {
  if (isOnlineRankingEnabled()) {
    rankModeBadge.textContent = 'ONLINE';
    rankModeBadge.classList.add('online');
    try {
      const endpoint = `${getSupabaseBaseUrl()}/rest/v1/rankings?select=id,nickname,round,score&order=round.desc,score.desc&limit=10`;
      const res = await fetch(endpoint, {
        headers: getSupabaseHeaders(false)
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      console.error('온라인 랭킹 로드 실패:', err);
      rankModeBadge.textContent = 'OFFLINE';
      rankModeBadge.classList.remove('online');
      return getLocalRankings().slice(0, 10);
    }
  } else {
    rankModeBadge.textContent = 'LOCAL';
    rankModeBadge.classList.remove('online');
    return getLocalRankings()
      .sort((a, b) => (b.round - a.round) || (b.score - a.score))
      .slice(0, 10);
  }
}

async function submitRankingEntry(nickname, roundVal, scoreVal, buildStr) {
  const cleanNick = nickname.trim().slice(0, 10);
  if (!cleanNick) return null;

  try {
    localStorage.setItem(LAST_NICK_KEY, cleanNick);
  } catch {}

  if (isOnlineRankingEnabled()) {
    const endpoint = `${getSupabaseBaseUrl()}/rest/v1/rankings`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: getSupabaseHeaders(true),
      body: JSON.stringify({
        nickname: cleanNick,
        round: roundVal,
        score: scoreVal,
        build: buildStr
      })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const rows = await res.json();
    return rows[0]?.id ?? null;
  } else {
    const list = getLocalRankings();
    const newId = `local-${Date.now()}`;
    list.push({ id: newId, nickname: cleanNick, round: roundVal, score: scoreVal, build: buildStr });
    list.sort((a, b) => (b.round - a.round) || (b.score - a.score));
    saveLocalRankings(list);
    return newId;
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function refreshRankingBoard() {
  rankListEl.innerHTML = '<li class="rank-empty">LOADING...</li>';
  const rows = await fetchRankings();
  if (!rows || rows.length === 0) {
    rankListEl.innerHTML = '<li class="rank-empty">NO RECORDS YET</li>';
    return;
  }

  rankListEl.innerHTML = rows
    .map((row, idx) => {
      const rankNum = idx + 1;
      const topClass = rankNum <= 3 ? `rank-top${rankNum}` : '';
      const meClass = lastSubmittedId && row.id === lastSubmittedId ? 'is-me' : '';
      return `
        <li class="rank-row ${topClass} ${meClass}">
          <span class="rank-pos">${String(rankNum).padStart(2, '0')}</span>
          <span class="rank-name" title="${escapeHtml(row.nickname)}">${escapeHtml(row.nickname)}</span>
          <span class="rank-rnd">R${String(row.round).padStart(2, '0')}</span>
          <span class="rank-score">${Number(row.score).toLocaleString()}</span>
        </li>
      `;
    })
    .join('');
}

// ===== 7. 기계식 계산기 사운드 엔진 =====
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;
let isMuted = false;

function ensureAudio() {
  if (isMuted || !AudioCtx) return null;
  if (!audioCtx) audioCtx = new AudioCtx();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function playKeyTick(matched = false) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(matched ? 1120 : 680, now);
  osc.frequency.exponentialRampToValueAtTime(matched ? 1520 : 260, now + 0.025);

  gain.gain.setValueAtTime(matched ? 0.085 : 0.055, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.035);
}

function playClearThock(comboCount = 1) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;

  const body = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  body.type = 'sine';
  const pitchBoost = Math.min(comboCount - 1, 6) * 14;
  body.frequency.setValueAtTime(210 + pitchBoost, now);
  body.frequency.exponentialRampToValueAtTime(72, now + 0.065);

  bodyGain.gain.setValueAtTime(0.24, now);
  bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

  body.connect(bodyGain);
  bodyGain.connect(ctx.destination);
  body.start(now);
  body.stop(now + 0.08);

  const bufLen = Math.floor(ctx.sampleRate * 0.032);
  const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < bufLen; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.25));
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buf;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1650 + pitchBoost * 15, now);
  filter.Q.setValueAtTime(1.4, now);

  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.18, now);
  nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

  noise.connect(filter);
  filter.connect(nGain);
  nGain.connect(ctx.destination);
  noise.start(now);
}

function playExplosionSound(power = 1) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(130 * power, now);
  osc.frequency.exponentialRampToValueAtTime(34, now + 0.19);
  oscGain.gain.setValueAtTime(0.28, now);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
  osc.connect(oscGain);
  oscGain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.22);

  const bufferSize = Math.floor(ctx.sampleRate * 0.16);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(950, now);

  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.18, now);
  nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

  noise.connect(filter);
  filter.connect(nGain);
  nGain.connect(ctx.destination);
  noise.start(now);
}

function playLaserSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(640, now);
  osc.frequency.exponentialRampToValueAtTime(160, now + 0.13);

  gain.gain.setValueAtTime(0.14, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.15);
}

function playLightningSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(860, now);
  osc.frequency.exponentialRampToValueAtTime(110, now + 0.1);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1400, now);

  gain.gain.setValueAtTime(0.11, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.12);
}

function playClearChime() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const notes = [440.0, 554.4, 659.3];
  notes.forEach((freq, idx) => {
    const t = ctx.currentTime + idx * 0.065;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.13, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.24);
  });
}

// ===== 8. 캔버스 VFX 엔진 =====
const vfx = {
  flyingTiles: [],
  particles: [],
  beams: [],
  rings: [],
  bolts: [],
  texts: []
};

function resizeFxCanvas() {
  const rect = boardWrapper.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  fxCanvas.width = rect.width * dpr;
  fxCanvas.height = rect.height * dpr;
  fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener('resize', resizeFxCanvas);

function getTileLocalRect(r, c) {
  const wrapRect = boardWrapper.getBoundingClientRect();
  const el = tileEls[r]?.[c];
  if (!el) return null;
  const tRect = el.getBoundingClientRect();
  return {
    x: tRect.left - wrapRect.left,
    y: tRect.top - wrapRect.top,
    w: tRect.width,
    h: tRect.height,
    cx: tRect.left - wrapRect.left + tRect.width / 2,
    cy: tRect.top - wrapRect.top + tRect.height / 2
  };
}

function spawnFlyingTile(r, c, value, tint = '#169c56') {
  const rect = getTileLocalRect(r, c);
  if (!rect) return;

  vfx.flyingTiles.push({
    x: rect.cx,
    y: rect.cy,
    w: rect.w,
    h: rect.h,
    vx: (Math.random() - 0.5) * 6.0,
    vy: -4.2 - Math.random() * 3.2,
    angle: 0,
    vAngle: (Math.random() - 0.5) * 0.25,
    alpha: 1,
    value,
    tint
  });

  for (let i = 0; i < 6; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 1.6 + Math.random() * 3.4;
    vfx.particles.push({
      x: rect.cx,
      y: rect.cy,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      size: 2.4 + Math.random() * 2.6,
      color: tint,
      alpha: 1,
      decay: 0.044 + Math.random() * 0.02
    });
  }
}

function spawnBurstParticles(x, y, color, count = 18) {
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 2.2 + Math.random() * 5.8;
    vfx.particles.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      size: 3 + Math.random() * 3.8,
      color,
      alpha: 1,
      decay: 0.032 + Math.random() * 0.02
    });
  }
}

function spawnBeam(x1, y1, x2, y2, color = '#0284c7', width = 9) {
  vfx.beams.push({ x1, y1, x2, y2, color, width, alpha: 1 });
}

function spawnRing(x, y, maxRadius, color = '#df5228') {
  vfx.rings.push({ x, y, r: 8, maxRadius, color, alpha: 1 });
}

function spawnLightningBolt(targetX, targetY) {
  const points = [{ x: targetX + (Math.random() - 0.5) * 44, y: 0 }];
  const steps = 6;
  for (let i = 1; i < steps; i++) {
    const ratio = i / steps;
    points.push({
      x: targetX + (Math.random() - 0.5) * 28,
      y: targetY * ratio
    });
  }
  points.push({ x: targetX, y: targetY });
  vfx.bolts.push({ points, alpha: 1 });
}

function spawnFloatingText(x, y, text, color = '#1f221e', size = 16) {
  vfx.texts.push({ x, y, text, color, size, vy: -1.35, alpha: 1, scale: 1.2 });
}

function triggerShake(heavy = false) {
  boardWrapper.classList.remove('shake-light', 'shake-heavy');
  void boardWrapper.offsetWidth;
  boardWrapper.classList.add(heavy ? 'shake-heavy' : 'shake-light');
}

function renderVfxLoop() {
  const w = boardWrapper.clientWidth;
  const h = boardWrapper.clientHeight;
  fxCtx.clearRect(0, 0, w, h);

  for (let i = vfx.beams.length - 1; i >= 0; i--) {
    const b = vfx.beams[i];
    fxCtx.save();
    fxCtx.globalAlpha = b.alpha;
    fxCtx.lineCap = 'round';
    fxCtx.strokeStyle = b.color;
    fxCtx.lineWidth = b.width * b.alpha;
    fxCtx.beginPath();
    fxCtx.moveTo(b.x1, b.y1);
    fxCtx.lineTo(b.x2, b.y2);
    fxCtx.stroke();

    fxCtx.strokeStyle = '#ffffff';
    fxCtx.lineWidth = Math.max(2, b.width * 0.32 * b.alpha);
    fxCtx.stroke();
    fxCtx.restore();

    b.alpha -= 0.068;
    if (b.alpha <= 0) vfx.beams.splice(i, 1);
  }

  for (let i = vfx.rings.length - 1; i >= 0; i--) {
    const rg = vfx.rings[i];
    fxCtx.save();
    fxCtx.globalAlpha = rg.alpha;
    fxCtx.strokeStyle = rg.color;
    fxCtx.lineWidth = 4 * rg.alpha;
    fxCtx.beginPath();
    fxCtx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
    fxCtx.stroke();
    fxCtx.restore();

    rg.r += (rg.maxRadius - rg.r) * 0.24;
    rg.alpha -= 0.058;
    if (rg.alpha <= 0) vfx.rings.splice(i, 1);
  }

  for (let i = vfx.bolts.length - 1; i >= 0; i--) {
    const bt = vfx.bolts[i];
    fxCtx.save();
    fxCtx.globalAlpha = bt.alpha;
    fxCtx.strokeStyle = '#1f221e';
    fxCtx.lineWidth = 6;
    fxCtx.beginPath();
    bt.points.forEach((p, idx) => (idx === 0 ? fxCtx.moveTo(p.x, p.y) : fxCtx.lineTo(p.x, p.y)));
    fxCtx.stroke();

    fxCtx.strokeStyle = '#facc15';
    fxCtx.lineWidth = 3;
    fxCtx.stroke();
    fxCtx.restore();

    bt.alpha -= 0.072;
    if (bt.alpha <= 0) vfx.bolts.splice(i, 1);
  }

  for (let i = vfx.flyingTiles.length - 1; i >= 0; i--) {
    const ft = vfx.flyingTiles[i];
    ft.x += ft.vx;
    ft.y += ft.vy;
    ft.vy += 0.48;
    ft.angle += ft.vAngle;
    ft.alpha -= 0.034;

    if (ft.alpha <= 0) {
      vfx.flyingTiles.splice(i, 1);
      continue;
    }

    fxCtx.save();
    fxCtx.globalAlpha = ft.alpha;
    fxCtx.translate(ft.x, ft.y);
    fxCtx.rotate(ft.angle);

    fxCtx.fillStyle = 'rgba(28, 30, 27, 0.42)';
    fxCtx.beginPath();
    fxCtx.roundRect(-ft.w / 2, -ft.h / 2 + 3, ft.w, ft.h - 1, 6);
    fxCtx.fill();

    fxCtx.fillStyle = ft.tint;
    fxCtx.beginPath();
    fxCtx.roundRect(-ft.w / 2, -ft.h / 2, ft.w, ft.h - 3, 6);
    fxCtx.fill();

    fxCtx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    fxCtx.lineWidth = 1.5;
    fxCtx.beginPath();
    fxCtx.roundRect(-ft.w / 2 + 3, -ft.h / 2 + 3, ft.w - 6, ft.h - 9, 4);
    fxCtx.stroke();

    fxCtx.fillStyle = '#ffffff';
    fxCtx.font = `800 ${Math.round(ft.w * 0.44)}px "JetBrains Mono", monospace`;
    fxCtx.textAlign = 'center';
    fxCtx.textBaseline = 'middle';
    fxCtx.fillText(String(ft.value), 0, -1);
    fxCtx.restore();
  }

  for (let i = vfx.particles.length - 1; i >= 0; i--) {
    const p = vfx.particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vx *= 0.94;
    p.vy *= 0.94;
    p.alpha -= p.decay;

    if (p.alpha <= 0) {
      vfx.particles.splice(i, 1);
      continue;
    }

    fxCtx.save();
    fxCtx.globalAlpha = p.alpha;
    fxCtx.fillStyle = p.color;
    fxCtx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    fxCtx.restore();
  }

  for (let i = vfx.texts.length - 1; i >= 0; i--) {
    const tx = vfx.texts[i];
    tx.y += tx.vy;
    tx.scale += (1 - tx.scale) * 0.2;
    tx.alpha -= 0.024;

    if (tx.alpha <= 0) {
      vfx.texts.splice(i, 1);
      continue;
    }

    fxCtx.save();
    fxCtx.globalAlpha = tx.alpha;
    fxCtx.translate(tx.x, tx.y);
    fxCtx.scale(tx.scale, tx.scale);
    fxCtx.font = `800 ${tx.size}px "JetBrains Mono", monospace`;
    fxCtx.textAlign = 'center';
    fxCtx.textBaseline = 'middle';
    fxCtx.lineWidth = 4;
    fxCtx.strokeStyle = 'rgba(250, 249, 244, 0.95)';
    fxCtx.strokeText(tx.text, 0, 0);
    fxCtx.fillStyle = tx.color;
    fxCtx.fillText(tx.text, 0, 0);
    fxCtx.restore();
  }

  requestAnimationFrame(renderVfxLoop);
}

// ===== 9. 보드 생성, 렌더링 & 유효 조합 검사 =====
function getSkillLv(id) {
  return ownedSkills[id] || 0;
}

function getRandomNumber() {
  const smallLv = getSkillLv('smallMagic');
  const roundHighPressure = Math.min(0.12, Math.max(0, currentRound - 4) * 0.012);

  let highProb = Math.max(0.11, Math.min(0.40, 0.26 + roundHighPressure - smallLv * 0.05));
  let lowProb = Math.max(0.38, Math.min(0.79, 0.51 + smallLv * 0.10 - roundHighPressure * 0.5));

  if (lowProb + highProb > 0.88) {
    const excess = (lowProb + highProb) - 0.88;
    highProb = Math.max(0.10, highProb - excess);
  }

  const r = Math.random();
  if (r < lowProb) return Math.floor(Math.random() * 4) + 1;
  if (r < 1 - highProb) return Math.floor(Math.random() * 2) + 5;
  return Math.floor(Math.random() * 3) + 7;
}

function generateRoundBoard(size) {
  for (let attempt = 0; attempt < 10; attempt++) {
    grid = [];
    for (let r = 0; r < size; r++) {
      const row = [];
      for (let c = 0; c < size; c++) {
        row.push({ value: getRandomNumber() });
      }
      grid.push(row);
    }
    if (hasValidMove()) return;
  }
}

function hasValidMove() {
  const allow20 = getSkillLv('doubleTen') > 0;
  const maxTarget = allow20 ? 20 : 10;

  const ps = Array.from({ length: gridSize + 1 }, () => new Array(gridSize + 1).fill(0));
  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      const val = grid[r][c] ? grid[r][c].value : 0;
      ps[r + 1][c + 1] = val + ps[r][c + 1] + ps[r + 1][c] - ps[r][c];
    }
  }

  for (let r1 = 0; r1 < gridSize; r1++) {
    for (let r2 = r1; r2 < gridSize; r2++) {
      for (let c1 = 0; c1 < gridSize; c1++) {
        for (let c2 = c1; c2 < gridSize; c2++) {
          const sum = ps[r2 + 1][c2 + 1] - ps[r1][c2 + 1] - ps[r2 + 1][c1] + ps[r1][c1];
          if (sum === 10 || (allow20 && sum === 20)) {
            return true;
          }
          if (sum > maxTarget) break;
        }
      }
    }
  }
  return false;
}

function renderBoard() {
  boardEl.innerHTML = '';
  boardEl.style.gridTemplateColumns = `repeat(${gridSize}, 1fr)`;
  boardEl.style.gridTemplateRows = `repeat(${gridSize}, 1fr)`;

  const fontMap = { 7: '19px', 8: '17px', 9: '15px', 10: '13.5px' };
  boardEl.style.setProperty('--tile-font', fontMap[gridSize] || '13.5px');

  tileEls = [];
  for (let r = 0; r < gridSize; r++) {
    const rowEls = [];
    for (let c = 0; c < gridSize; c++) {
      const div = document.createElement('div');
      applyTileVisual(div, grid[r][c]);
      boardEl.appendChild(div);
      rowEls.push(div);
    }
    tileEls.push(rowEls);
  }
  resizeFxCanvas();
}

function applyTileVisual(el, cell) {
  el.className = 'tile';
  if (!cell) {
    el.classList.add('empty');
    el.innerHTML = '';
  } else {
    el.innerHTML = `<div class="key-cap"><div class="key-top">${cell.value}</div></div>`;
  }
}

function renderSkillBar() {
  const entries = Object.entries(ownedSkills);
  if (entries.length === 0) {
    skillBar.innerHTML = '<span class="skill-empty">EMPTY SLOT (R1 클리어 시 장착)</span>';
    return;
  }
  skillBar.innerHTML = entries
    .map(([id, lv]) => {
      const s = SKILLS[id];
      return `<span class="skill-chip" title="${s.desc[lv - 1]}">${s.icon}<span>${s.name}</span><span class="lv">L${lv}</span></span>`;
    })
    .join('');
}

// ===== 10. 조건 헬퍼 & UI 상태 =====
function isCleanupActive() {
  return getSkillLv('cleanup') > 0 && roundCleared >= Math.ceil(targetClears * 0.5);
}

function isOverclockActive() {
  const lv = getSkillLv('overclock');
  if (lv <= 0) return false;
  const reqCombo = lv === 1 ? 5 : 4;
  return combo >= reqCombo;
}

function isOverclockSlowActive() {
  return getSkillLv('overclock') === 3 && combo >= 4;
}

function isTargetSum(sum) {
  if (sum === 10) return true;
  if (getSkillLv('doubleTen') > 0 && sum === 20) return true;
  return false;
}

function updateBuffBadge() {
  const tags = [];
  if (isOverclockSlowActive()) tags.push('[SLOW]');
  else if (isOverclockActive()) tags.push('[OC]');
  if (isCleanupActive()) tags.push('[CLN]');
  buffBadge.textContent = tags.join(' ');
}

function updatePauseButtonUI() {
  pauseBtn.disabled = !isPlaying || isTransitioning;
  pauseBtn.innerHTML = isPaused ? CTRL_ICONS.play : CTRL_ICONS.pause;
  pauseBtn.title = isPaused ? '계속하기 (P / Esc)' : '일시정지 (P / Esc)';
  pauseBtn.classList.toggle('active', isPaused);
}

function updateMuteButtonUI() {
  muteBtn.innerHTML = isMuted ? CTRL_ICONS.soundOff : CTRL_ICONS.soundOn;
  muteBtn.title = isMuted ? '사운드 켜기' : '사운드 끄기';
  muteBtn.classList.toggle('muted', isMuted);
}

function updateBestRecordBanner() {
  const best = loadBestRecord();
  if (best) {
    bestRecordEl.textContent = `BEST RECORD // R${String(best.round).padStart(2, '0')} · ${best.score.toLocaleString()} PT`;
    bestRecordEl.classList.remove('hidden');
  } else {
    bestRecordEl.classList.add('hidden');
  }
}

// ===== 11. 메인화면, 라운드, 일시정지 & 타이머 흐름 =====
function goToMain() {
  playKeyTick(false);
  clearInterval(timerId);
  isPlaying = false;
  isPaused = false;
  isTransitioning = false;
  isDragging = false;
  ownedSkills = {};
  score = 0;
  combo = 0;
  roundCleared = 0;
  currentRound = 1;
  gridSize = ROUND_TABLE[0].size;
  targetClears = Math.round(gridSize * gridSize * ROUND_TABLE[0].ratio);
  timeLeft = ROUND_TABLE[0].time;

  pauseOverlay.classList.add('hidden');
  draftOverlay.classList.add('hidden');
  resultOverlay.classList.add('hidden');
  startOverlay.classList.remove('hidden');

  resetDragVisuals();
  renderSkillBar();
  generateRoundBoard(gridSize);
  renderBoard();
  updateHUD();
  updatePauseButtonUI();
  updateBestRecordBanner();
}

function startNewRun() {
  ensureAudio();
  playKeyTick(true);
  clearInterval(timerId);

  currentRound = 1;
  score = 0;
  combo = 0;
  lastClearTime = 0;
  maxSingleClear = 0;
  carryOverTime = 0;
  ownedSkills = {};
  isPaused = false;
  isDragging = false;
  hasSubmittedThisRun = false;

  startOverlay.classList.add('hidden');
  pauseOverlay.classList.add('hidden');
  resultOverlay.classList.add('hidden');
  draftOverlay.classList.add('hidden');

  renderSkillBar();
  startRound(1);
}

function startRound(round) {
  currentRound = round;
  const cfg = getRoundConfig(round);
  gridSize = cfg.size;
  targetClears = cfg.target;
  roundCleared = 0;
  roundAdrenalineGained = 0;

  timeLeft = +(cfg.time + carryOverTime).toFixed(1);
  carryOverTime = 0;
  combo = 0;
  lastClearTime = 0;
  isPlaying = true;
  isPaused = false;
  isTransitioning = false;

  generateRoundBoard(gridSize);
  renderBoard();
  updateHUD();
  updatePauseButtonUI();
  resetDragVisuals();

  clearInterval(timerId);
  timerId = setInterval(() => {
    if (!isPlaying || isPaused || isTransitioning) return;

    if (combo > 0 && Date.now() - lastClearTime > COMBO_WINDOW_MS) {
      combo = 0;
      comboDisplay.textContent = '0';
    }

    const tick = isOverclockSlowActive() ? 0.07 : 0.1;
    timeLeft = Math.max(0, +(timeLeft - tick).toFixed(2));
    updateTimeVisual();
    updateBuffBadge();

    if (timeLeft <= 0) {
      endRun();
    }
  }, 100);
}

function togglePause() {
  if (!isPlaying || isTransitioning) return;
  playKeyTick(false);

  if (!isPaused) {
    isPaused = true;
    pausedAt = Date.now();
    isDragging = false;
    resetDragVisuals();
    pauseOverlay.classList.remove('hidden');
  } else {
    isPaused = false;
    if (lastClearTime > 0) {
      lastClearTime += Date.now() - pausedAt;
    }
    pauseOverlay.classList.add('hidden');
  }
  updatePauseButtonUI();
}

function updateHUD() {
  roundDisplay.textContent = String(currentRound).padStart(2, '0');
  scoreDisplay.textContent = score.toLocaleString();
  comboDisplay.textContent = combo;

  const pct = Math.min(100, Math.round((roundCleared / targetClears) * 100));
  progressFill.style.width = `${pct}%`;
  const ratioPct = Math.round(getRoundConfig(currentRound).ratio * 100);
  progressText.textContent = `${String(roundCleared).padStart(2, '0')}/${targetClears} (${ratioPct}%)`;

  updateTimeVisual();
  updateBuffBadge();
}

function updateTimeVisual() {
  timeDisplay.textContent = timeLeft.toFixed(1);
  timeDisplay.classList.toggle('urgent', timeLeft <= 8);
  lcdScreen.classList.toggle('slow-active', isOverclockSlowActive());
}

function handleRoundClear(reason = 'TARGET') {
  if (isTransitioning) return;
  isTransitioning = true;
  isPlaying = false;
  isPaused = false;
  clearInterval(timerId);
  resetDragVisuals();
  updatePauseButtonUI();

  playClearChime();

  const timeBonusScore = Math.round(timeLeft * 30);
  score += timeBonusScore;
  carryOverTime = Math.min(MAX_CARRYOVER_SEC, Math.floor(timeLeft * 0.45));
  updateHUD();

  const w = boardWrapper.clientWidth;
  const h = boardWrapper.clientHeight;
  const banner = reason === 'NO_MOVES'
    ? 'NO MOVES LEFT! CLEAR'
    : `ROUND ${String(currentRound).padStart(2, '0')} CLEAR`;
  spawnFloatingText(w / 2, h / 2, banner, '#169c56', reason === 'NO_MOVES' ? 19 : 22);
  spawnBurstParticles(w / 2, h / 2, '#169c56', 24);

  setTimeout(() => {
    openSkillDraft(timeBonusScore, reason);
  }, 600);
}

function openSkillDraft(timeBonusScore, reason) {
  const pool = Object.values(SKILLS).filter((s) => getSkillLv(s.id) < s.maxLv);
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  const choices = shuffled.slice(0, 3);

  draftTitle.textContent = `ROUND ${String(currentRound + 1).padStart(2, '0')} // 모듈 선택`;
  const reasonNote = reason === 'NO_MOVES' ? '남은 조합 없음 통과 · ' : '';
  draftSubtitle.textContent = `${reasonNote}보너스 +${timeBonusScore}PT · 이월 +${carryOverTime}S`;
  draftCardsEl.innerHTML = '';

  if (choices.length === 0) {
    const btn = document.createElement('button');
    btn.className = 'draft-card';
    btn.innerHTML = `
      <div class="draft-icon">${ICONS.crown}</div>
      <div class="draft-body">
        <div class="draft-header">
          <span class="draft-name">마스터 오버드라이브</span>
          <span class="draft-lv">MAX</span>
        </div>
        <div class="draft-desc">모든 모듈이 최대 레벨입니다! +2,500점 & 다음 라운드 +3초</div>
      </div>
    `;
    btn.onclick = () => {
      score += 2500;
      carryOverTime += 3;
      draftOverlay.classList.add('hidden');
      startRound(currentRound + 1);
    };
    draftCardsEl.appendChild(btn);
  } else {
    choices.forEach((skill) => {
      const curLv = getSkillLv(skill.id);
      const nextLv = curLv + 1;
      const card = document.createElement('button');
      card.className = 'draft-card';
      card.innerHTML = `
        <div class="draft-icon">${skill.icon}</div>
        <div class="draft-body">
          <div class="draft-header">
            <span class="draft-name">${skill.name}</span>
            <span class="draft-lv ${curLv === 0 ? 'new' : ''}">
              ${curLv === 0 ? 'NEW L1' : `L${curLv} → L${nextLv}`}
            </span>
          </div>
          <div class="draft-desc">${skill.desc[nextLv - 1]}</div>
        </div>
      `;
      card.onclick = () => {
        ownedSkills[skill.id] = nextLv;
        playClearThock(4);
        renderSkillBar();
        draftOverlay.classList.add('hidden');
        startRound(currentRound + 1);
      };
      draftCardsEl.appendChild(card);
    });
  }

  draftOverlay.classList.remove('hidden');
}

function endRun() {
  isPlaying = false;
  isPaused = false;
  clearInterval(timerId);
  resetDragVisuals();
  updatePauseButtonUI();

  const best = saveBestRecord(currentRound, score);

  document.getElementById('final-round').textContent = `R${String(currentRound).padStart(2, '0')}`;
  document.getElementById('final-score').textContent = score.toLocaleString();
  document.getElementById('final-max-clear').textContent = `${maxSingleClear} KEYS`;
  document.getElementById('final-best').textContent = `R${String(best.round).padStart(2, '0')} (${best.score.toLocaleString()})`;

  const finalBuildEl = document.getElementById('final-build');
  const entries = Object.entries(ownedSkills);
  if (entries.length === 0) {
    finalBuildEl.innerHTML = '<span class="skill-empty">NONE</span>';
  } else {
    finalBuildEl.innerHTML = entries
      .map(([id, lv]) => `<span class="skill-chip">${SKILLS[id].icon}<span>${SKILLS[id].name}</span><span class="lv">L${lv}</span></span>`)
      .join('');
  }

  hasSubmittedThisRun = false;
  submitRankBtn.disabled = false;
  submitRankBtn.textContent = '등록';
  nicknameInput.disabled = false;
  rankSubmitMsg.classList.add('hidden');
  try {
    nicknameInput.value = localStorage.getItem(LAST_NICK_KEY) || '';
  } catch {}

  resultOverlay.classList.remove('hidden');
}

function loadBestRecord() {
  try {
    const raw = localStorage.getItem(BEST_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveBestRecord(round, newScore) {
  const prev = loadBestRecord();
  let best = { round, score: newScore };
  if (prev && (prev.round > round || (prev.round === round && prev.score >= newScore))) {
    best = prev;
  } else {
    try {
      localStorage.setItem(BEST_STORAGE_KEY, JSON.stringify(best));
    } catch {}
  }
  return best;
}

// ===== 12. 드래그 입력 처리 =====
boardWrapper.addEventListener('pointerdown', (e) => {
  if (!isPlaying || isPaused || isTransitioning) return;
  if (e.target.closest('.overlay')) return;
  ensureAudio();
  isDragging = true;
  lastSelectedCount = 0;
  dragStartX = e.clientX;
  dragStartY = e.clientY;
  dragEndX = e.clientX;
  dragEndY = e.clientY;
  updateSelection(e.clientX, e.clientY);
});

window.addEventListener('pointermove', (e) => {
  if (!isDragging || !isPlaying || isPaused || isTransitioning) return;
  dragEndX = e.clientX;
  dragEndY = e.clientY;
  updateSelection(e.clientX, e.clientY);
});

window.addEventListener('pointerup', () => {
  if (!isDragging) return;
  isDragging = false;
  handleSelectionEnd();
});

window.addEventListener('pointercancel', () => {
  if (!isDragging) return;
  isDragging = false;
  resetDragVisuals();
});

function updateSelection(currentX, currentY) {
  const wrapRect = boardWrapper.getBoundingClientRect();

  const minX = Math.min(dragStartX, currentX);
  const maxX = Math.max(dragStartX, currentX);
  const minY = Math.min(dragStartY, currentY);
  const maxY = Math.max(dragStartY, currentY);

  const boxLeft = Math.max(0, minX - wrapRect.left);
  const boxTop = Math.max(0, minY - wrapRect.top);
  const boxRight = Math.min(wrapRect.width, maxX - wrapRect.left);
  const boxBottom = Math.min(wrapRect.height, maxY - wrapRect.top);

  selectionBox.style.display = 'block';
  selectionBox.style.left = `${boxLeft}px`;
  selectionBox.style.top = `${boxTop}px`;
  selectionBox.style.width = `${Math.max(0, boxRight - boxLeft)}px`;
  selectionBox.style.height = `${Math.max(0, boxBottom - boxTop)}px`;

  selectedCoords = [];
  selectedEmptyCount = 0;
  let sum = 0;
  let minR = gridSize, maxR = -1, minC = gridSize, maxC = -1;

  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      const el = tileEls[r][c];
      el.classList.remove('selected', 'match', 'double-match');

      const tRect = el.getBoundingClientRect();
      const overlaps = !(
        tRect.right < minX ||
        tRect.left > maxX ||
        tRect.bottom < minY ||
        tRect.top > maxY
      );

      if (overlaps) {
        if (r < minR) minR = r;
        if (r > maxR) maxR = r;
        if (c < minC) minC = c;
        if (c > maxC) maxC = c;

        if (grid[r][c]) {
          selectedCoords.push({ r, c });
          sum += grid[r][c].value;
        } else {
          selectedEmptyCount++;
        }
      }
    }
  }

  selectedBounds = maxR >= 0 ? { minR, maxR, minC, maxC } : null;

  const hasDoubleTen = getSkillLv('doubleTen') > 0;
  const matched = isTargetSum(sum) && selectedCoords.length > 0;
  const isDoubleMatch = matched && sum === 20;
  const maxAllowedSum = hasDoubleTen ? 20 : 10;

  if (selectedCoords.length !== lastSelectedCount) {
    if (selectedCoords.length > 0) playKeyTick(matched);
    lastSelectedCount = selectedCoords.length;
  }

  selectedCoords.forEach(({ r, c }) => {
    tileEls[r][c].classList.add('selected');
    if (isDoubleMatch) tileEls[r][c].classList.add('double-match');
    else if (matched) tileEls[r][c].classList.add('match');
  });

  selectionBox.classList.remove('match', 'double-match', 'over');
  sumBadge.classList.remove('match', 'double-match', 'over');

  if (selectedCoords.length === 0) {
    sumBadge.textContent = getIdleHintText();
  } else if (isDoubleMatch) {
    selectionBox.classList.add('double-match');
    sumBadge.classList.add('double-match');
    sumBadge.textContent = `SUM 20 // DOUBLE TEN (${selectedCoords.length})`;
  } else if (matched) {
    selectionBox.classList.add('match');
    sumBadge.classList.add('match');
    sumBadge.textContent = `SUM 10 // EXEC (${selectedCoords.length})`;
  } else if (sum > maxAllowedSum) {
    selectionBox.classList.add('over');
    sumBadge.classList.add('over');
    sumBadge.textContent = `SUM ${sum} // OVERFLOW`;
  } else if (hasDoubleTen && sum > 10) {
    sumBadge.textContent = `SUM ${sum} -> TARGET 20`;
  } else {
    sumBadge.textContent = `SUM ${sum} (${selectedCoords.length} KEYS)`;
  }
}

function getIdleHintText() {
  if (getSkillLv('doubleTen') > 0) return 'DRAG SUM = 10 OR 20';
  return 'DRAG SUM = 10';
}

function resetDragVisuals() {
  selectionBox.style.display = 'none';
  selectionBox.classList.remove('match', 'double-match', 'over');
  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      tileEls[r]?.[c]?.classList.remove('selected', 'match', 'double-match');
    }
  }
  selectedCoords = [];
  selectedEmptyCount = 0;
  selectedBounds = null;
  lastSelectedCount = 0;

  sumBadge.className = 'lcd-status';
  sumBadge.textContent = getIdleHintText();
}

function handleSelectionEnd() {
  const sum = selectedCoords.reduce((acc, { r, c }) => acc + (grid[r][c]?.value || 0), 0);
  const chosen = [...selectedCoords];
  const emptyInside = selectedEmptyCount;
  const bounds = selectedBounds ? { ...selectedBounds } : null;
  const endX = dragEndX;
  const endY = dragEndY;

  resetDragVisuals();

  if (isPlaying && !isPaused && !isTransitioning && chosen.length > 0 && isTargetSum(sum)) {
    resolveClear(chosen, sum, emptyInside, bounds, endX, endY);
  }
}

// ===== 13. 제거 & 13종 스킬 트리거 처리 =====
function destroyCell(r, c, tint, destroyedSet, isSkillHit = false, dominoQueue = null) {
  if (r < 0 || r >= gridSize || c < 0 || c >= gridSize) return false;
  const key = `${r},${c}`;
  if (destroyedSet.has(key) || !grid[r][c]) return false;

  const val = grid[r][c].value;
  destroyedSet.add(key);
  spawnFlyingTile(r, c, val, tint);
  grid[r][c] = null;
  applyTileVisual(tileEls[r][c], null);

  if (isSkillHit && dominoQueue && getSkillLv('dominoIgnite') > 0 && (val === 5 || val === 9)) {
    dominoQueue.push({ r, c, val });
  }
  return true;
}

function getAdjacentCandidates(coords, useEightDirs = true, destroyedSet) {
  const dirs = useEightDirs
    ? [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]]
    : [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const seen = new Set();
  const list = [];

  coords.forEach(({ r, c }) => {
    dirs.forEach(([dr, dc]) => {
      const nr = r + dr;
      const nc = c + dc;
      const key = `${nr},${nc}`;
      if (
        nr >= 0 && nr < gridSize &&
        nc >= 0 && nc < gridSize &&
        !seen.has(key) &&
        !destroyedSet.has(key) &&
        grid[nr][nc]
      ) {
        seen.add(key);
        list.push({ r: nr, c: nc });
      }
    });
  });
  return list;
}

function resolveClear(chosen, clearedSum, emptyInside, bounds, endX, endY) {
  const now = Date.now();
  combo = (now - lastClearTime <= COMBO_WINDOW_MS) ? combo + 1 : 1;
  lastClearTime = now;

  const destroyed = new Set();
  const dominoQueue = [];
  let extraSkillHits = 0;
  let bonusScoreFromSkills = 0;
  let triggeredHeavy = false;
  let scoreMultExtra = 1.0;
  const callouts = [];

  const cleanupActiveNow = isCleanupActive();
  const hadHighTile = chosen.some(({ r, c }) => (grid[r][c]?.value || 0) >= 7);

  let avgR = 0, avgC = 0;
  let anchor = chosen[chosen.length - 1];
  let bestDist = Infinity;

  chosen.forEach(({ r, c }) => {
    avgR += r;
    avgC += c;
    const rect = tileEls[r][c].getBoundingClientRect();
    const d = Math.hypot(rect.left + rect.width / 2 - endX, rect.top + rect.height / 2 - endY);
    if (d < bestDist) {
      bestDist = d;
      anchor = { r, c };
    }
  });

  const centerR = Math.round(avgR / chosen.length);
  const centerC = Math.round(avgC / chosen.length);
  const centerPx = getTileLocalRect(centerR, centerC);

  const mainTint = clearedSum === 20 ? '#d9820b' : '#169c56';
  chosen.forEach(({ r, c }) => destroyCell(r, c, mainTint, destroyed, false, null));
  playClearThock(combo);

  const doubleLv = getSkillLv('doubleTen');
  if (doubleLv > 0 && clearedSum === 20) {
    triggeredHeavy = true;
    playExplosionSound(1.1);
    if (doubleLv >= 2) {
      scoreMultExtra *= 2.0;
      const shockTargets = getAdjacentCandidates(chosen, true, destroyed);
      shockTargets.forEach((t) => {
        if (destroyCell(t.r, t.c, '#d9820b', destroyed, true, dominoQueue)) extraSkillHits++;
      });
      if (centerPx) {
        spawnRing(centerPx.cx, centerPx.cy, centerPx.w * 2.5, '#d9820b');
        spawnBurstParticles(centerPx.cx, centerPx.cy, '#f59e0b', 20);
      }
    }
    if (doubleLv === 3) {
      timeLeft = +(timeLeft + 1.5).toFixed(2);
      callouts.push('DOUBLE 20 +1.5S');
    } else {
      callouts.push('DOUBLE 20');
    }
  }

  const crossLv = getSkillLv('crossLaser');
  if (crossLv > 0 && chosen.length >= 3) {
    triggeredHeavy = true;
    playLaserSound();
    const range = crossLv === 1 ? 1 : crossLv === 2 ? 2 : gridSize;
    const aPx = getTileLocalRect(anchor.r, anchor.c);

    let minC = anchor.c, maxC = anchor.c, minR = anchor.r, maxR = anchor.r;
    for (let d = 1; d <= range; d++) {
      if (anchor.c - d >= 0) { minC = anchor.c - d; if (destroyCell(anchor.r, anchor.c - d, '#0284c7', destroyed, true, dominoQueue)) extraSkillHits++; }
      if (anchor.c + d < gridSize) { maxC = anchor.c + d; if (destroyCell(anchor.r, anchor.c + d, '#0284c7', destroyed, true, dominoQueue)) extraSkillHits++; }
      if (anchor.r - d >= 0) { minR = anchor.r - d; if (destroyCell(anchor.r - d, anchor.c, '#0284c7', destroyed, true, dominoQueue)) extraSkillHits++; }
      if (anchor.r + d < gridSize) { maxR = anchor.r + d; if (destroyCell(anchor.r + d, anchor.c, '#0284c7', destroyed, true, dominoQueue)) extraSkillHits++; }
    }

    const leftPx = getTileLocalRect(anchor.r, minC);
    const rightPx = getTileLocalRect(anchor.r, maxC);
    const topPx = getTileLocalRect(minR, anchor.c);
    const botPx = getTileLocalRect(maxR, anchor.c);

    if (leftPx && rightPx) spawnBeam(leftPx.cx, aPx.cy, rightPx.cx, aPx.cy, '#0284c7', 10);
    if (topPx && botPx) spawnBeam(aPx.cx, topPx.cy, aPx.cx, botPx.cy, '#0284c7', 10);
    callouts.push('CROSS LASER');
  }

  const bombLv = getSkillLv('areaBomb');
  if (bombLv > 0 && chosen.length >= 4) {
    triggeredHeavy = true;
    playExplosionSound(bombLv === 3 ? 1.3 : 1.0);
    const rad = bombLv === 3 ? 2 : 1;
    let bombHits = 0;

    for (let dr = -rad; dr <= rad; dr++) {
      for (let dc = -rad; dc <= rad; dc++) {
        if (destroyCell(centerR + dr, centerC + dc, '#df5228', destroyed, true, dominoQueue)) {
          bombHits++;
          extraSkillHits++;
        }
      }
    }
    if (bombLv >= 2) bonusScoreFromSkills += bombHits * 15;
    if (centerPx) {
      spawnRing(centerPx.cx, centerPx.cy, (rad + 1) * centerPx.w * 1.15, '#df5228');
      spawnBurstParticles(centerPx.cx, centerPx.cy, '#df5228', 24);
    }
    callouts.push(bombLv === 3 ? 'BLAST 5x5' : 'BLAST 3x3');
  }

  const diagLv = getSkillLv('diagSlash');
  const isSquareBox = bounds && (bounds.maxR - bounds.minR === bounds.maxC - bounds.minC) && (bounds.maxR > bounds.minR);
  const isTwoDiag = chosen.length === 2 && chosen[0].r !== chosen[1].r && chosen[0].c !== chosen[1].c;
  if (diagLv > 0 && (isSquareBox || isTwoDiag)) {
    triggeredHeavy = true;
    playLaserSound();
    const range = diagLv === 1 ? 2 : diagLv === 2 ? 4 : gridSize;
    const dirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
    const endpoints = dirs.map(([dr, dc]) => {
      let lastR = centerR, lastC = centerC;
      for (let d = 1; d <= range; d++) {
        const nr = centerR + dr * d;
        const nc = centerC + dc * d;
        if (nr < 0 || nr >= gridSize || nc < 0 || nc >= gridSize) break;
        lastR = nr;
        lastC = nc;
        if (destroyCell(nr, nc, '#0d9488', destroyed, true, dominoQueue)) extraSkillHits++;
      }
      return getTileLocalRect(lastR, lastC);
    });

    if (endpoints[0] && endpoints[3]) spawnBeam(endpoints[0].cx, endpoints[0].cy, endpoints[3].cx, endpoints[3].cy, '#0d9488', 8);
    if (endpoints[1] && endpoints[2]) spawnBeam(endpoints[1].cx, endpoints[1].cy, endpoints[2].cx, endpoints[2].cy, '#0d9488', 8);
    callouts.push('X-SLASH');
  }

  const sniperLv = getSkillLv('sniperBeam');
  if (sniperLv > 0 && emptyInside >= 3 && bounds) {
    const shots = sniperLv === 1 ? 2 : sniperLv === 2 ? 4 : Math.min(8, 4 + Math.floor((emptyInside - 3) / 2));
    const candidates = [];
    for (let r = Math.max(0, bounds.minR - 1); r <= Math.min(gridSize - 1, bounds.maxR + 1); r++) {
      for (let c = Math.max(0, bounds.minC - 1); c <= Math.min(gridSize - 1, bounds.maxC + 1); c++) {
        if (grid[r][c] && !destroyed.has(`${r},${c}`)) candidates.push({ r, c });
      }
    }
    candidates.sort(() => Math.random() - 0.5);
    const targets = candidates.slice(0, shots);
    if (targets.length > 0) {
      triggeredHeavy = true;
      playLaserSound();
      targets.forEach((t) => {
        const tPx = getTileLocalRect(t.r, t.c);
        if (destroyCell(t.r, t.c, '#7c3aed', destroyed, true, dominoQueue)) {
          extraSkillHits++;
          if (centerPx && tPx) spawnBeam(centerPx.cx, centerPx.cy, tPx.cx, tPx.cy, '#7c3aed', 6);
        }
      });
      callouts.push(`SNIPE x${targets.length}`);
    }
  }

  const slayerLv = getSkillLv('nineSlayer');
  if (slayerLv > 0) {
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    const executed = [];
    chosen.forEach(({ r, c }) => {
      dirs.forEach(([dr, dc]) => {
        const nr = r + dr, nc = c + dc;
        const cell = grid[nr]?.[nc];
        if (!cell) return;
        const matchVal = slayerLv === 1 ? cell.value === 9 : (cell.value === 8 || cell.value === 9);
        if (matchVal && destroyCell(nr, nc, '#be123c', destroyed, true, dominoQueue)) {
          executed.push({ r: nr, c: nc });
          extraSkillHits++;
        }
      });
    });

    if (executed.length > 0) {
      playExplosionSound(0.8);
      if (slayerLv === 3) {
        executed.forEach(({ r, c }) => {
          const px = getTileLocalRect(r, c);
          if (px) spawnRing(px.cx, px.cy, px.w * 1.4, '#be123c');
          dirs.forEach(([dr, dc]) => {
            if (destroyCell(r + dr, c + dc, '#e11d48', destroyed, true, dominoQueue)) extraSkillHits++;
          });
        });
      }
      callouts.push(`EXEC x${executed.length}`);
    }
  }

  const boltLv = getSkillLv('chainLightning');
  if (boltLv > 0 && combo % 3 === 0) {
    const remaining = [];
    for (let r = 0; r < gridSize; r++) {
      for (let c = 0; c < gridSize; c++) {
        if (grid[r][c]) remaining.push({ r, c, val: grid[r][c].value });
      }
    }
    remaining.sort((a, b) => b.val - a.val);
    const strikes = remaining.slice(0, boltLv);
    if (strikes.length > 0) {
      triggeredHeavy = true;
      playLightningSound();
      strikes.forEach((st) => {
        const px = getTileLocalRect(st.r, st.c);
        if (px) {
          spawnLightningBolt(px.cx, px.cy);
          spawnBurstParticles(px.cx, px.cy, '#eab308', 14);
        }
        if (destroyCell(st.r, st.c, '#ca8a04', destroyed, true, dominoQueue)) extraSkillHits++;
        if (boltLv === 3) {
          [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dr, dc]) => {
            if (destroyCell(st.r + dr, st.c + dc, '#eab308', destroyed, true, dominoQueue)) extraSkillHits++;
          });
        }
      });
      callouts.push('BOLT STRIKE');
    }
  }

  const ocLv = getSkillLv('overclock');
  if (ocLv > 0 && isOverclockActive()) {
    const count = ocLv === 1 ? 1 : 2;
    const cands = getAdjacentCandidates(chosen, true, destroyed).sort(() => Math.random() - 0.5);
    let hits = 0;
    cands.slice(0, count).forEach((t) => {
      if (destroyCell(t.r, t.c, '#df5228', destroyed, true, dominoQueue)) {
        extraSkillHits++;
        hits++;
      }
    });
    if (hits > 0) callouts.push(`OVERCLOCK +${hits}`);
  }

  const cleanLv = getSkillLv('cleanup');
  if (cleanLv > 0 && cleanupActiveNow) {
    const count = cleanLv;
    let cands = getAdjacentCandidates(chosen, false, destroyed);
    if (cands.length < count) cands = getAdjacentCandidates(chosen, true, destroyed);
    cands.sort(() => Math.random() - 0.5);
    let hits = 0;
    cands.slice(0, count).forEach((t) => {
      if (destroyCell(t.r, t.c, '#169c56', destroyed, true, dominoQueue)) {
        extraSkillHits++;
        hits++;
      }
    });
    if (cleanLv === 3) scoreMultExtra *= 1.5;
    if (hits > 0) callouts.push(`CLEANUP +${hits}`);
  }

  const dominoLv = getSkillLv('dominoIgnite');
  if (dominoLv > 0 && dominoQueue.length > 0) {
    let dominoBlasts = 0;
    const blastDirs = dominoLv === 3
      ? [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]]
      : [[-1, 0], [1, 0], [0, -1], [0, 1]];

    while (dominoQueue.length > 0) {
      const origin = dominoQueue.shift();
      if (dominoLv === 1 && Math.random() > 0.5) continue;

      let hitAny = false;
      blastDirs.forEach(([dr, dc]) => {
        if (destroyCell(origin.r + dr, origin.c + dc, '#ea580c', destroyed, true, dominoQueue)) {
          extraSkillHits++;
          hitAny = true;
        }
      });

      if (hitAny) {
        dominoBlasts++;
        const px = getTileLocalRect(origin.r, origin.c);
        if (px) {
          spawnRing(px.cx, px.cy, px.w * (dominoLv === 3 ? 2.1 : 1.4), '#ea580c');
          spawnBurstParticles(px.cx, px.cy, '#ea580c', 12);
        }
      }
    }

    if (dominoBlasts > 0) {
      triggeredHeavy = true;
      playExplosionSound(1.15);
      callouts.push(`DOMINO x${dominoBlasts}`);
    }
  }

  const compLv = getSkillLv('numCompress');
  if (compLv > 0 && hadHighTile) {
    const highCells = [];
    for (let r = 0; r < gridSize; r++) {
      for (let c = 0; c < gridSize; c++) {
        if (grid[r][c] && grid[r][c].value >= 7) {
          highCells.push({ r, c });
        }
      }
    }
    highCells.sort(() => Math.random() - 0.5);
    const targets = highCells.slice(0, compLv);
    targets.forEach((t) => {
      const newVal = Math.floor(grid[t.r][t.c].value / 2);
      grid[t.r][t.c].value = newVal;
      applyTileVisual(tileEls[t.r][t.c], grid[t.r][t.c]);
      const px = getTileLocalRect(t.r, t.c);
      if (px) {
        spawnRing(px.cx, px.cy, px.w * 0.9, '#0284c7');
        spawnFloatingText(px.cx, px.cy, `->${newVal}`, '#0284c7', 14);
      }
    });
    if (targets.length > 0) {
      if (compLv === 3) bonusScoreFromSkills += targets.length * 40;
      callouts.push(`COMPRESS x${targets.length}`);
    }
  }

  const adrLv = getSkillLv('adrenaline');
  if (adrLv > 0 && roundAdrenalineGained < ADRENALINE_ROUND_CAP) {
    const reqCombo = adrLv === 1 ? 5 : adrLv === 2 ? 4 : 3;
    const rawGain = adrLv === 1 ? 1.4 : adrLv === 2 ? 1.8 : 2.2;
    if (combo > 0 && combo % reqCombo === 0) {
      const actualGain = Math.min(rawGain, +(ADRENALINE_ROUND_CAP - roundAdrenalineGained).toFixed(2));
      if (actualGain > 0) {
        timeLeft = +(timeLeft + actualGain).toFixed(2);
        roundAdrenalineGained = +(roundAdrenalineGained + actualGain).toFixed(2);
        callouts.push(`TIME +${actualGain}S`);
      }
    }
  }

  const totalHit = destroyed.size;
  roundCleared += totalHit;
  if (totalHit > maxSingleClear) maxSingleClear = totalHit;

  const comboMult = 1 + (combo - 1) * 0.08;
  const gainedScore = Math.round(
    (totalHit * 15 + extraSkillHits * 10 + bonusScoreFromSkills) * comboMult * scoreMultExtra
  );
  score += gainedScore;

  triggerShake(triggeredHeavy || totalHit >= 5);
  if (centerPx) {
    spawnFloatingText(centerPx.cx, centerPx.cy - 6, `+${gainedScore}`, '#169c56', totalHit >= 6 ? 20 : 16);
    if (callouts.length > 0) {
      spawnFloatingText(centerPx.cx, centerPx.cy - 28, callouts[0], '#df5228', 13);
    }
  }

  updateHUD();

  if (roundCleared >= targetClears) {
    handleRoundClear('TARGET');
  } else if (!hasValidMove()) {
    handleRoundClear('NO_MOVES');
  }
}

// ===== 14. 버튼, 단축키, 랭킹 제출, 공유 & 초기화 =====
function getShareUrl() {
  return window.location.protocol.startsWith('http')
    ? `${window.location.origin}${window.location.pathname}`
    : '';
}

homeBtn.addEventListener('click', goToMain);
pauseHomeBtn.addEventListener('click', goToMain);
resultHomeBtn.addEventListener('click', goToMain);

pauseBtn.addEventListener('click', togglePause);
resumeBtn.addEventListener('click', togglePause);

topRestartBtn.addEventListener('click', startNewRun);
pauseRestartBtn.addEventListener('click', startNewRun);
startBtn.addEventListener('click', startNewRun);
restartBtn.addEventListener('click', startNewRun);

muteBtn.addEventListener('click', () => {
  isMuted = !isMuted;
  updateMuteButtonUI();
});

refreshRankBtn.addEventListener('click', () => {
  playKeyTick(false);
  refreshRankingBoard();
});

if (shareLinkBtn) {
  shareLinkBtn.addEventListener('click', async () => {
    playKeyTick(false);
    const url = getShareUrl() || window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      shareLinkBtn.textContent = '링크 복사 완료!';
      setTimeout(() => (shareLinkBtn.textContent = '게임 링크 복사'), 1500);
    } catch {
      alert(url);
    }
  });
}

rankForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (hasSubmittedThisRun) return;
  const nick = nicknameInput.value.trim();
  if (!nick) return;

  submitRankBtn.disabled = true;
  submitRankBtn.textContent = '...';

  const buildStr = Object.entries(ownedSkills)
    .map(([id, lv]) => `${SKILLS[id].name}L${lv}`)
    .join('/');

  try {
    lastSubmittedId = await submitRankingEntry(nick, currentRound, score, buildStr);
    hasSubmittedThisRun = true;
    nicknameInput.disabled = true;
    submitRankBtn.textContent = '완료';
    rankSubmitMsg.textContent = isOnlineRankingEnabled()
      ? '온라인 랭킹에 등록되었습니다.'
      : '로컬 랭킹에 등록되었습니다.';
    rankSubmitMsg.classList.remove('hidden');
    await refreshRankingBoard();
  } catch (err) {
    console.error(err);
    submitRankBtn.disabled = false;
    submitRankBtn.textContent = '등록';
    rankSubmitMsg.textContent = '등록 실패. 잠시 후 다시 시도하세요.';
    rankSubmitMsg.classList.remove('hidden');
  }
});

window.addEventListener('keydown', (e) => {
  if (document.activeElement === nicknameInput) return;
  if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
    if (isPlaying && !isTransitioning) togglePause();
  }
});

copyBtn.addEventListener('click', async () => {
  const buildText = Object.entries(ownedSkills)
    .map(([id, lv]) => `${SKILLS[id].name} L${lv}`)
    .join(' / ') || 'NONE';

  const shareUrl = getShareUrl();
  const lines = [
    '============================',
    '  TEN-1000 RESULT RECEIPT',
    '============================',
    `ROUND   : R${String(currentRound).padStart(2, '0')}`,
    `SCORE   : ${score.toLocaleString()}`,
    `MAX HIT : ${maxSingleClear} KEYS`,
    `MODULES : ${buildText}`,
    '============================'
  ];

  if (shareUrl) {
    lines.push(`▶ 기록 깨러 가기: ${shareUrl}`);
  }

  const text = lines.join('\n');

  try {
    await navigator.clipboard.writeText(text);
    copyBtn.textContent = 'COPIED!';
    setTimeout(() => (copyBtn.textContent = 'COPY'), 1500);
  } catch {
    alert(text);
  }
});

// ===== 15. 초기 실행 (이 부분이 빠지면 아이콘과 배경 보드가 안 뜹니다) =====
(function init() {
  homeBtn.innerHTML = CTRL_ICONS.home;
  topRestartBtn.innerHTML = CTRL_ICONS.restart;
  pauseRestartBtn.innerHTML = CTRL_ICONS.restart;
  pauseHomeBtn.innerHTML = CTRL_ICONS.home;
  resultHomeBtn.innerHTML = CTRL_ICONS.home;
  refreshRankBtn.innerHTML = CTRL_ICONS.refresh;

  updateMuteButtonUI();
  updatePauseButtonUI();
  updateBestRecordBanner();

  generateRoundBoard(7);
  renderBoard();
  renderVfxLoop();
  refreshRankingBoard();
})();