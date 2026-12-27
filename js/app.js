(() => {
  'use strict';

  const DATA = window.HYBRID_DATA;
  const STORAGE_KEY = 'hybridfit_v6_state';
  const IDB_NAME = 'HybridFitMobileDB';
  const IDB_STORE = 'app_state';
  const DAY_IDS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];
  const BW_LEVELS = [
    'Peso corporal',
    '+5kg extra',
    '+10kg extra',
    '+15kg extra',
    '+20kg extra',
    'Com elástico',
    'Adaptado / Fácil',
    'Explosivo',
    'Isometria (seg)'
  ];

  function getDateKey(d = new Date()) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function formatDateBR(dateKey) {
    if (!dateKey || !dateKey.includes('-')) return dateKey || '';
    const [y, m, d] = dateKey.split('-');
    return `${d}/${m}/${y}`;
  }

  const todayKey = getDateKey();
  const todayDayId = DAY_IDS[new Date().getDay()] || 'seg';

  function defaultState() {
    return {
      selectedDay: todayDayId,
      dayModes: {},
      dayHidden: {},
      customDayExtras: {},
      disabledExercises: {},
      customExercises: {},
      setsData: {},
      yogaDone: {},
      clipsDone: {},
      combatRoundsDone: {},
      combatTechDone: {},
      cardioLogs: [],
      combatLogs: [],
      weightLogs: [],
      dailyHistory: {},
      exerciseHistory: {},
      timerPrefs: { sound: true, vibrate: true, autoRest: true, loadStep: 2.5 },
      weeklyCardioGoalMin: 210,
      weeklyKmGoal: 25,
      dietGoal: 'recomp',
      dietProfile: { weightKg: 75, heightCm: 175, age: 25, customMacros: null },
      mealsDone: {},
      extraMealsToday: [],
      waterMl: 0,
      waterGoalMl: 3400,
      groceryChecked: {},
      customGroceries: [],
      currentWeek: 1,
      theme: 'dark',
      lastSavedAt: ''
    };
  }

  function hydrateState(p) {
    const base = defaultState();
    if (!p || typeof p !== 'object') return base;
    return {
      ...base,
      ...p,
      timerPrefs: { ...base.timerPrefs, ...(p.timerPrefs || {}) },
      dietProfile: { ...base.dietProfile, ...(p.dietProfile || {}) },
      cardioLogs: Array.isArray(p.cardioLogs) ? p.cardioLogs : [],
      combatLogs: Array.isArray(p.combatLogs) ? p.combatLogs : [],
      weightLogs: Array.isArray(p.weightLogs) ? p.weightLogs : [],
      extraMealsToday: Array.isArray(p.extraMealsToday) ? p.extraMealsToday : [],
      customGroceries: Array.isArray(p.customGroceries) ? p.customGroceries : []
    };
  }

  function loadStateSync() {
    try {
      const raw =
        localStorage.getItem(STORAGE_KEY) ||
        localStorage.getItem('hybridfit_v5_state') ||
        localStorage.getItem('hybridfit_v4_state') ||
        localStorage.getItem('hybridfit_v2_state') ||
        localStorage.getItem('hybridfit_v1_state');
      if (raw) return hydrateState(JSON.parse(raw));
    } catch (e) {
      console.warn('Erro ao ler localStorage:', e);
    }
    return defaultState();
  }

  // ===== DUAL PERSISTENT MOBILE STORAGE (localStorage + IndexedDB + StorageManager.persist) =====
  let storagePersistent = false;
  let idbSupported = typeof window.indexedDB !== 'undefined';

  function openIDB() {
    return new Promise((resolve, reject) => {
      if (!idbSupported) return reject(new Error('no-idb'));
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function mirrorToIDB(snapshot) {
    openIDB()
      .then((db) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(snapshot, 'current');
      })
      .catch(() => {});
  }

  function clearIDB() {
    return openIDB()
      .then((db) => new Promise((resolve) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      }))
      .catch(() => {});
  }

  function restoreFromIDBIfNeeded() {
    const hasLocal = !!(
      localStorage.getItem(STORAGE_KEY) ||
      localStorage.getItem('hybridfit_v5_state') ||
      localStorage.getItem('hybridfit_v4_state')
    );
    if (hasLocal) return;
    openIDB()
      .then((db) => {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).get('current');
        req.onsuccess = () => {
          if (req.result && typeof req.result === 'object') {
            state = hydrateState(req.result);
            saveState();
            render();
            showToast('Dados restaurados do banco local do celular! 💾');
          }
        };
      })
      .catch(() => {});
  }

  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().then((granted) => {
      storagePersistent = !!granted;
    }).catch(() => {});
  }

  let state = loadStateSync();

  function saveState() {
    try {
      state.lastSavedAt = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const json = JSON.stringify(state);
      localStorage.setItem(STORAGE_KEY, json);
      mirrorToIDB(state);
    } catch (e) {
      console.warn('Erro ao salvar estado:', e);
    }
  }

  function getStorageSizeKB() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || '';
      return (new Blob([raw]).size / 1024).toFixed(1);
    } catch (_) {
      return '0.0';
    }
  }

  function getAllExercises() { return { ...DATA.EXERCISES, ...state.customExercises }; }
  function getExercise(id) { return state.customExercises[id] || DATA.EXERCISES[id] || null; }
  function getThumbUrl(gifUrl) {
    if (!gifUrl) return '';
    return gifUrl.replace('./assets/gifs/', './assets/thumbs/').replace(/\.gif$/i, '.jpg');
  }

  // UI transient state
  let activeTab = 'treino'; // treino | cardio | lutas | dieta | hub
  let treinoSubTab = 'lista'; // lista | yoga | editar
  let lutasSubTab = 'treino'; // treino | timer | tecnica | diario
  let dietSubTab = 'rotina'; // rotina | calc | checklist
  let hubSubTab = 'calendario'; // calendario | progresso | biblioteca | maquinas
  let combatArt = 'boxe';
  let expandedExKey = null;

  const nowDate = new Date();
  let calYear = nowDate.getFullYear();
  let calMonth = nowDate.getMonth();
  let selectedCalDate = todayKey;
  let selectedChartExId = 'supino_barra';

  let groceryFilter = 'todos';
  let grocerySearch = '';
  let libSubTab = 'gifs';
  let libFilter = 'todos';
  let libSearch = '';
  let clipFilter = 'todos';
  let machineSearch = '';

  let pendingYogaForVideo = null;
  let activeVideoDriveId = null;
  let activeVideoMode = 'local';
  let deferredInstallPrompt = null;

  // 60 FPS Biomechanical Combat Animator State
  const COMBAT_ANIM = window.COMBAT_ANIMATOR || null;
  const selectedCombatAnimByArt = {
    boxe: 'anim_boxe_jab_direto',
    muaythai: 'anim_mt_lowkick',
    jiujitsu: 'anim_bjj_upa'
  };
  let inlineCombatPlayer = null;
  let inlineCombatSpeed = 1;
  let inlineCombatVectors = true;
  let modalCombatPlayer = null;
  let activeModalAnimId = null;
  let modalCombatVectors = true;

  // Timestamp-accurate Session Stopwatch
  let sessionRunning = false;
  let sessionAccumMs = 0;
  let sessionStartMs = 0;
  let sessionInterval = null;

  // Timestamp-accurate Rest Dock Timer
  let restTotal = 60;
  let restRemaining = 0;
  let restEndMs = 0;
  let restRunning = false;
  let restInterval = null;

  // Timestamp-accurate Cardio Multi-Mode Timer
  let cTimer = {
    mode: 'hiit', workSec: 40, restSec: 20, rounds: 10, amrapMin: 20, emomMin: 12,
    running: false, phase: 'ready', currentRound: 1, amrapCount: 0,
    secondsLeft: 40, elapsed: 0, endMs: 0, startMs: 0, accumMs: 0, lastBeepSec: -1, interval: null
  };

  // Timestamp-accurate Fight Round Timer
  let fightTimer = {
    roundSec: 180, restSec: 60, rounds: 6, currentRound: 1,
    phase: 'ready', secondsLeft: 180, endMs: 0, warned10: false, running: false, interval: null
  };

  let audioCtx = null;
  function beep(freq = 880, duration = 0.14, volume = 0.18) {
    if (!state.timerPrefs.sound) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.value = volume;
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (_) {}
  }

  function vibrate(pattern = 60) {
    if (!state.timerPrefs.vibrate) return;
    try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (_) {}
  }

  function formatMMSS(totalSec) {
    const s = Math.max(0, Math.floor(totalSec));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function escapeHtml(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
  }

  // ===== AUTO CALENDAR & PR ENGINE =====
  function ensureDayRecord(dateKey = todayKey) {
    if (!state.dailyHistory[dateKey]) {
      state.dailyHistory[dateKey] = {
        strength: false, cardio: false, lutas: false, yoga: false, dieta: false,
        setsDone: 0, volumeKg: 0, bwReps: 0, cardioMin: 0, cardioKm: 0, exercises: [], note: ''
      };
    }
    return state.dailyHistory[dateKey];
  }

  function recordExerciseProgress(exId, sets) {
    const ex = getExercise(exId);
    if (!ex) return;
    const doneSets = sets.filter((s) => s.done);
    if (doneSets.length === 0) return;

    let maxKg = 0, maxReps = 0, totalVolume = 0, totalReps = 0, bestLevel = 'Peso corporal';
    doneSets.forEach((s) => {
      if (ex.kind === 'bodyweight') {
        const reps = parseInt(String(s.col1), 10) || 0;
        const lvl = s.col2 || 'Peso corporal';
        if (reps > maxReps) { maxReps = reps; bestLevel = lvl; }
        totalReps += reps;
        const extraMatch = String(lvl).match(/\+(\d+)/);
        if (extraMatch) maxKg = Math.max(maxKg, Number(extraMatch[1]));
      } else if (ex.kind === 'strength') {
        const kg = parseFloat(String(s.col1).replace(',', '.')) || 0;
        const reps = parseInt(String(s.col2), 10) || 0;
        if (kg > maxKg) maxKg = kg;
        if (reps > maxReps) maxReps = reps;
        totalVolume += kg * reps;
        totalReps += reps;
      }
    });

    if (!state.exerciseHistory[exId]) state.exerciseHistory[exId] = [];
    const arr = state.exerciseHistory[exId];
    const today = getDateKey();
    const existing = arr.find((item) => item.date === today);
    const entry = { date: today, maxKg, maxReps, totalVolume, totalReps, level: bestLevel };
    if (existing) Object.assign(existing, entry);
    else arr.push(entry);
    if (arr.length > 40) arr.shift();
  }

  function autoMarkTodayWorkout(dayId, exId) {
    const rec = ensureDayRecord(getDateKey());
    const ex = getExercise(exId);
    const dayObj = DATA.WEEKLY_PLAN.find((d) => d.id === dayId);
    if (!ex || !dayObj) return;

    const exIds = getDayExercisesList(dayObj);
    let setsDone = 0, volumeKg = 0, bwReps = 0, hasStrength = false, hasCardio = false;
    const names = [];

    exIds.forEach((id) => {
      const eObj = getExercise(id);
      if (!eObj) return;
      const sets = ensureSets(dayId, id);
      const done = sets.filter((s) => s.done);
      if (done.length === 0) return;
      setsDone += done.length;
      if (!names.includes(eObj.name)) names.push(eObj.name);
      if (eObj.modality === 'corrida' || eObj.modality === 'cardio') hasCardio = true;
      else hasStrength = true;
      done.forEach((s) => {
        if (eObj.kind === 'bodyweight') bwReps += parseInt(String(s.col1), 10) || 0;
        else if (eObj.kind === 'strength') {
          volumeKg += (parseFloat(String(s.col1).replace(',', '.')) || 0) * (parseInt(String(s.col2), 10) || 0);
        }
      });
    });

    if (hasStrength) rec.strength = true;
    if (hasCardio) rec.cardio = true;
    rec.setsDone = Math.max(rec.setsDone || 0, setsDone);
    rec.volumeKg = Math.max(rec.volumeKg || 0, Math.round(volumeKg));
    rec.bwReps = Math.max(rec.bwReps || 0, bwReps);
    rec.exercises = names;
    recordExerciseProgress(exId, ensureSets(dayId, exId));
  }

  function getExercisePR(exId) {
    const ex = getExercise(exId);
    const hist = state.exerciseHistory[exId] || [];
    let bestKg = 0, bestReps = 0, lastKg = 0, lastReps = 0;
    hist.forEach((h) => {
      if (h.maxKg > bestKg) bestKg = h.maxKg;
      if (h.maxReps > bestReps) bestReps = h.maxReps;
    });
    if (hist.length > 0) {
      lastKg = hist[hist.length - 1].maxKg;
      lastReps = hist[hist.length - 1].maxReps;
    }
    return { bestKg, bestReps, lastKg, lastReps, kind: ex ? ex.kind : 'strength' };
  }

  function computeStreak() {
    let streak = 0;
    const d = new Date();
    for (let i = 0; i < 365; i++) {
      const r = state.dailyHistory[getDateKey(d)];
      const active = r && (r.strength || r.cardio || r.lutas || r.yoga);
      if (active) streak += 1;
      else if (i > 0) break;
      d.setDate(d.getDate() - 1);
    }
    return streak;
  }

  // ===== Day & Sets Helpers =====
  function getDayMode(dayId) { return state.dayModes[dayId] || 'hibrido'; }

  function getBaseDayExercises(dayObj) {
    const mode = getDayMode(dayObj.id);
    if (mode === 'hibrido') {
      const ids = [];
      dayObj.blocks.forEach((b) => b.items.forEach((id) => ids.push(id)));
      return ids;
    }
    const preset = DATA.MODE_PRESETS[mode];
    return preset ? [...(preset[dayObj.id] || preset.default || [])] : [];
  }

  function getDayExercisesList(dayObj) {
    const hidden = new Set(state.dayHidden[dayObj.id] || []);
    const combined = [];
    [...getBaseDayExercises(dayObj), ...(state.customDayExtras[dayObj.id] || [])].forEach((id) => {
      if (!getExercise(id) || hidden.has(id) || state.disabledExercises[id]) return;
      if (!combined.includes(id)) combined.push(id);
    });
    return combined;
  }

  function getSetKey(dayId, exId) { return `${dayId}:${exId}`; }

  function ensureSets(dayId, exId) {
    const key = getSetKey(dayId, exId);
    const ex = getExercise(exId);
    if (!state.setsData[key] || !Array.isArray(state.setsData[key]) || state.setsData[key].length === 0) {
      const count = ex ? ex.defaultSets : 3;
      if (ex && ex.kind === 'bodyweight') {
        const defaultNum = String(parseInt(ex.defaultReps, 10) || 10);
        state.setsData[key] = Array.from({ length: count }, () => ({ col1: defaultNum, col2: 'Peso corporal', done: false }));
      } else if (ex && ex.kind === 'cardio') {
        state.setsData[key] = Array.from({ length: count }, () => ({ col1: ex.defaultReps || '30 min', col2: '', done: false }));
      } else {
        state.setsData[key] = Array.from({ length: count }, () => ({ col1: '', col2: ex ? ex.defaultReps : '10', done: false }));
      }
      saveState();
    } else if (ex && ex.kind === 'bodyweight') {
      // Auto-migrate legacy v4 bodyweight sets where col1 was empty
      let changed = false;
      state.setsData[key].forEach((s) => {
        if (s.col1 === '' && s.col2 && !BW_LEVELS.includes(s.col2)) {
          s.col1 = String(parseInt(s.col2, 10) || parseInt(ex.defaultReps, 10) || 10);
          s.col2 = 'Peso corporal';
          changed = true;
        }
      });
      if (changed) saveState();
    }
    return state.setsData[key];
  }

  function getDayCompletion(dayObj) {
    const exIds = getDayExercisesList(dayObj);
    let total = exIds.length, done = 0;
    exIds.forEach((exId) => {
      const sets = ensureSets(dayObj.id, exId);
      if (sets.length > 0 && sets.every((s) => s.done)) done += 1;
    });
    return { total, done, pct: total > 0 ? Math.round((done / total) * 100) : 0 };
  }

  // ===== Timers (All Timestamp-Accurate + Full Reset) =====
  function startRestTimer(seconds) {
    const sec = Math.max(10, Number(seconds) || 60);
    restTotal = sec;
    restRemaining = sec;
    restEndMs = Date.now() + sec * 1000;
    restRunning = true;
    document.getElementById('restDock').classList.remove('hidden');
    updateRestDockUI();
    clearInterval(restInterval);
    let lastBeep = -1;
    restInterval = setInterval(() => {
      if (!restRunning) return;
      restRemaining = Math.max(0, Math.ceil((restEndMs - Date.now()) / 1000));
      if (restRemaining <= 3 && restRemaining > 0 && restRemaining !== lastBeep) {
        lastBeep = restRemaining; beep(660, 0.08, 0.12);
      }
      if (restRemaining <= 0) {
        restRunning = false; clearInterval(restInterval);
        beep(1040, 0.3, 0.25); setTimeout(() => beep(1320, 0.35, 0.25), 240);
        vibrate([120, 80, 120]); showToast('Descanso concluído! Próxima série!');
      }
      updateRestDockUI();
    }, 250);
  }

  function updateRestDockUI() {
    document.getElementById('restDisplay').textContent = formatMMSS(restRemaining);
    const pct = restTotal > 0 ? Math.max(0, Math.min(100, (restRemaining / restTotal) * 100)) : 0;
    document.getElementById('restDockBar').style.width = `${pct}%`;
    document.getElementById('btnRestToggle').textContent = restRunning ? 'Pausar' : (restRemaining === 0 ? 'Reiniciar' : 'Retomar');
    document.querySelectorAll('[data-rest-preset]').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.restPreset) === restTotal);
    });
  }

  function updateSessionResetVisibility() {
    const hasTime = sessionRunning || sessionAccumMs > 0;
    document.getElementById('btnSessionReset').classList.toggle('hidden', !hasTime);
    const rew = document.getElementById('btnSessionRewind');
    if (rew) rew.classList.toggle('hidden', !hasTime);
  }

  function rewindSessionClock(sec = 60) {
    const currentMs = sessionRunning ? sessionAccumMs + (Date.now() - sessionStartMs) : sessionAccumMs;
    const nextMs = Math.max(0, currentMs - sec * 1000);
    sessionAccumMs = nextMs;
    if (sessionRunning) sessionStartMs = Date.now();
    document.getElementById('sessionClock').textContent = formatMMSS(nextMs / 1000);
    updateSessionResetVisibility();
    showToast(`Tempo de treino voltou -${sec >= 60 ? `${sec / 60}m` : `${sec}s`}`);
  }

  function toggleSessionClock() {
    const dot = document.getElementById('sessionDot');
    if (sessionRunning) {
      sessionAccumMs += Date.now() - sessionStartMs;
      sessionRunning = false;
      clearInterval(sessionInterval);
      dot.classList.remove('running');
      showToast('Treino pausado (toque em ↺ para zerar)');
    } else {
      sessionStartMs = Date.now();
      sessionRunning = true;
      dot.classList.add('running');
      clearInterval(sessionInterval);
      sessionInterval = setInterval(() => {
        const ms = sessionAccumMs + (Date.now() - sessionStartMs);
        document.getElementById('sessionClock').textContent = formatMMSS(ms / 1000);
      }, 250);
      showToast('Cronômetro do treino iniciado!');
    }
    updateSessionResetVisibility();
  }

  function resetSessionClock() {
    sessionRunning = false;
    sessionAccumMs = 0;
    sessionStartMs = 0;
    clearInterval(sessionInterval);
    document.getElementById('sessionDot').classList.remove('running');
    document.getElementById('sessionClock').textContent = '00:00';
    updateSessionResetVisibility();
    showToast('Tempo de treino zerado (00:00).');
  }

  function resetAllTimers() {
    resetSessionClock();
    restRunning = false; clearInterval(restInterval); restRemaining = 0;
    document.getElementById('restDock').classList.add('hidden');
    configureCardioMode(cTimer.mode);
    configureFightTimer(combatArt);
    showToast('Todos os timers foram resetados! ↺');
  }

  async function resetAllAppData() {
    if (!confirm('ATENÇÃO: Isso vai apagar TODOS os treinos, cargas, PRs, calendário, cardio, lutas e dieta salvos neste celular. Deseja continuar?')) return;
    if (!confirm('Confirmação final: resetar o aplicativo para o estado inicial de fábrica?')) return;
    resetAllTimers();
    [STORAGE_KEY, 'hybridfit_v5_state', 'hybridfit_v4_state', 'hybridfit_v2_state', 'hybridfit_v1_state'].forEach((k) => {
      try { localStorage.removeItem(k); } catch (_) {}
    });
    await clearIDB();
    state = defaultState();
    saveState();
    applyTheme();
    showToast('Todos os dados foram resetados!');
    render();
  }

  // ===== Modals (GIF, Video, Add Machine) =====
  function openGifModal(exId) {
    const ex = getExercise(exId);
    if (!ex) return;
    const badge = document.getElementById('modalExBadge');
    badge.className = `badge badge-${ex.modality}`;
    badge.textContent = DATA.MODALITY_LABELS[ex.modality] || ex.modality;

    document.getElementById('modalExTitle').textContent = ex.name;
    document.getElementById('modalExMuscle').textContent = ex.muscle;
    const stage = document.getElementById('modalGifStage');
    const loadingPill = document.getElementById('gifLoadingPill');
    const img = document.getElementById('modalExGif');
    if (ex.gif) {
      const thumb = getThumbUrl(ex.gif);
      stage.classList.remove('hidden');
      stage.style.backgroundImage = thumb ? `url("${thumb}")` : 'none';
      loadingPill.classList.remove('hidden');
      img.style.opacity = '0.01';
      img.onload = () => { img.style.opacity = '1'; loadingPill.classList.add('hidden'); };
      img.onerror = () => { if (thumb && img.src.indexOf('/thumbs/') === -1) img.src = thumb; img.style.opacity = '1'; loadingPill.classList.add('hidden'); };
      img.alt = ex.name;
      img.src = ex.gif;
      if (img.complete && img.naturalWidth > 0) { img.style.opacity = '1'; loadingPill.classList.add('hidden'); }
    } else {
      stage.classList.add('hidden'); stage.style.backgroundImage = 'none'; loadingPill.classList.add('hidden');
    }
    document.getElementById('modalExCues').textContent = ex.cues || 'Mantenha técnica limpa e controle do movimento.';

    const dayObj = DATA.WEEKLY_PLAN.find((d) => d.id === state.selectedDay) || DATA.WEEKLY_PLAN[0];
    const restSec = ex.defaultRest || 60;
    const ytUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(ex.name + ' execução correta')}`;
    document.getElementById('modalExActions').innerHTML = `
      <button class="btn btn-primary btn-sm" id="modalAddDayBtn">+ Adicionar em ${dayObj.short}</button>
      <button class="btn btn-sm" id="modalStartRestBtn">⏱ Descanso (${restSec}s)</button>
      <a class="btn btn-sm" href="${ytUrl}" target="_blank" rel="noopener">YouTube ↗</a>`;
    document.getElementById('modalAddDayBtn').onclick = () => { addExerciseToDay(dayObj.id, exId); closeGifModal(); };
    document.getElementById('modalStartRestBtn').onclick = () => { closeGifModal(); startRestTimer(restSec); };
    document.getElementById('gifModal').classList.remove('hidden');
  }

  function closeGifModal() { document.getElementById('gifModal').classList.add('hidden'); }

  function addExerciseToDay(dayId, exId) {
    if (state.disabledExercises[exId]) delete state.disabledExercises[exId];
    if (state.dayHidden[dayId]) state.dayHidden[dayId] = state.dayHidden[dayId].filter((x) => x !== exId);
    const list = state.customDayExtras[dayId] || [];
    if (!list.includes(exId)) { list.push(exId); state.customDayExtras[dayId] = list; }
    saveState();
    const dayObj = DATA.WEEKLY_PLAN.find((d) => d.id === dayId);
    showToast(`Adicionado em ${dayObj ? dayObj.short : dayId}!`);
    render();
  }

  function removeExerciseFromDay(dayId, exId) {
    state.customDayExtras[dayId] = (state.customDayExtras[dayId] || []).filter((x) => x !== exId);
    const hidden = state.dayHidden[dayId] || [];
    if (!hidden.includes(exId)) { hidden.push(exId); state.dayHidden[dayId] = hidden; }
    if (expandedExKey === getSetKey(dayId, exId)) expandedExKey = null;
    saveState(); showToast('Exercício removido deste dia.'); render();
  }

  function openCreateMachineModal() {
    const body = document.getElementById('machineModalBody');
    const dayObj = DATA.WEEKLY_PLAN.find((d) => d.id === state.selectedDay) || DATA.WEEKLY_PLAN[0];
    body.innerHTML = `
      <div class="field"><label>Nome da Máquina ou Exercício</label><input type="text" id="newExName" placeholder="Ex: Supino Convergente / Barra Australiana" /></div>
      <div class="form-grid">
        <div class="field"><label>Tipo de Medição</label><select id="newExKind"><option value="strength">🏋️ Carga (kg) + Reps</option><option value="bodyweight">🤸 Peso Corporal (Sem Máquina)</option><option value="cardio">🏃 Cardio / Tempo / Km</option></select></div>
        <div class="field"><label>Modalidade</label><select id="newExMod"><option value="academia">Academia</option><option value="calistenia">Calistenia</option><option value="crossfit">CrossFit</option><option value="lutas">Lutas</option><option value="cardio">Cardio</option><option value="corrida">Corrida</option></select></div>
      </div>
      <div class="field"><label>Grupo Muscular</label><input type="text" id="newExMuscle" placeholder="Ex: Peitoral / Costas / Core" /></div>
      <div class="form-grid three">
        <div class="field"><label>Séries</label><input type="number" id="newExSets" min="1" max="10" value="3" /></div>
        <div class="field"><label>Reps / Tempo</label><input type="text" id="newExReps" value="10" /></div>
        <div class="field"><label>Descanso (s)</label><input type="number" id="newExRest" min="0" max="300" value="60" /></div>
      </div>
      <div class="field"><label>Observação (opcional)</label><input type="text" id="newExCues" placeholder="Ex: Banco regulagem 3, execução controlada" /></div>
      <div class="form-grid">
        <button class="btn btn-primary" id="btnSaveCustomEx">Salvar &amp; Add em ${dayObj.short}</button>
        <button class="btn" id="btnSaveCustomExOnly">Só salvar</button>
      </div>`;
    const doSave = (addToCurrentDay) => {
      const name = document.getElementById('newExName').value.trim();
      if (!name) { showToast('Digite o nome.'); return; }
      const id = `custom_${Date.now()}`;
      state.customExercises[id] = {
        id, name,
        kind: document.getElementById('newExKind').value,
        modality: document.getElementById('newExMod').value,
        muscle: document.getElementById('newExMuscle').value.trim() || 'Personalizado',
        gif: '',
        defaultSets: Math.max(1, parseInt(document.getElementById('newExSets').value, 10) || 3),
        defaultReps: document.getElementById('newExReps').value.trim() || '10',
        defaultRest: Math.max(0, parseInt(document.getElementById('newExRest').value, 10) || 60),
        cues: document.getElementById('newExCues').value.trim() || 'Exercício cadastrado por você.',
        isCustomMachine: true
      };
      saveState();
      if (addToCurrentDay) addExerciseToDay(dayObj.id, id);
      else { showToast(`"${name}" salvo!`); render(); }
      closeMachineModal();
    };
    document.getElementById('btnSaveCustomEx').onclick = () => doSave(true);
    document.getElementById('btnSaveCustomExOnly').onclick = () => doSave(false);
    document.getElementById('machineModal').classList.remove('hidden');
  }

  function closeMachineModal() { document.getElementById('machineModal').classList.add('hidden'); }

  // ===== Video Modal =====
  function setVideoModalView(mode, localSrc, driveId, shouldLoop = false) {
    const player = document.getElementById('yogaVideoPlayer');
    const iframe = document.getElementById('driveVideoIframe');
    const lbl = document.getElementById('videoSourceLabel');
    const loadingPill = document.getElementById('videoLoadingPill');
    const switchBtn = document.getElementById('btnSwitchVideoSource');
    const openDriveBtn = document.getElementById('btnOpenInDrive');
    const pickBtn = document.getElementById('btnPickFallbackVideo');
    const isLocalHost = ['localhost', '127.0.0.1'].includes(window.location.hostname);

    activeVideoDriveId = driveId || null;
    activeVideoMode = mode;

    if (driveId) { openDriveBtn.href = `https://drive.google.com/file/d/${driveId}/view`; openDriveBtn.classList.remove('hidden'); }
    else openDriveBtn.classList.add('hidden');

    switchBtn.classList.toggle('hidden', !(driveId && (shouldLoop || isLocalHost)));

    if (mode === 'drive' && driveId) {
      player.pause(); player.classList.add('hidden'); loadingPill.classList.add('hidden');
      iframe.src = `https://drive.google.com/file/d/${driveId}/preview`;
      iframe.classList.remove('hidden');
      lbl.textContent = '☁️ Se pedir login acima, toque em "Abrir no Google Drive"';
      switchBtn.textContent = '⚡ Player MP4';
      pickBtn.classList.toggle('hidden', !isLocalHost);
    } else {
      iframe.src = ''; iframe.classList.add('hidden');
      player.classList.remove('hidden');
      player.loop = !!shouldLoop; player.muted = !!shouldLoop; player.playsInline = true; player.preload = 'auto';
      loadingPill.classList.remove('hidden');
      player.oncanplay = () => loadingPill.classList.add('hidden');
      player.onplaying = () => loadingPill.classList.add('hidden');
      player.onloadeddata = () => loadingPill.classList.add('hidden');
      player.onerror = () => {
        loadingPill.classList.add('hidden');
        if (driveId && activeVideoMode === 'local') { showToast('Abrindo pelo Google Drive...'); setVideoModalView('drive', localSrc, driveId, shouldLoop); }
      };
      player.src = localSrc; player.load();
      lbl.textContent = shouldLoop ? '🎥 Vídeo MP4 embutido (toque p/ som/tela cheia)' : '⚡ Streaming direto MP4';
      switchBtn.textContent = '☁️ Player Drive';
      pickBtn.classList.toggle('hidden', !!shouldLoop || !isLocalHost);
      player.play().catch(() => loadingPill.classList.add('hidden'));
    }
  }

  function openYogaVideo(yogaId, preferDrive = false) {
    const lesson = DATA.YOGA_FLEX.find((y) => y.id === yogaId);
    if (!lesson) return;
    pendingYogaForVideo = lesson;
    const isLocalHost = ['localhost', '127.0.0.1'].includes(window.location.hostname);
    document.getElementById('videoModalBadge').className = 'badge badge-yoga';
    document.getElementById('videoModalBadge').textContent = 'Yoga Flex';
    document.getElementById('videoModalTitle').textContent = lesson.title;
    document.getElementById('videoModalPath').textContent = `${lesson.module} • ${lesson.duration}`;
    document.getElementById('videoModal').classList.remove('hidden');
    setVideoModalView((preferDrive || !isLocalHost) ? 'drive' : 'local', `./yoga-video/${lesson.id}.mp4`, lesson.driveId, false);
  }

  function openClipVideo(clipId) {
    const clip = DATA.VIDEO_CLIPS && DATA.VIDEO_CLIPS[clipId];
    if (!clip) return;
    pendingYogaForVideo = null;
    const catLabels = { alongamento: 'Alongamento MP4', corda: 'Corda & Corrida MP4', yoga_solo: 'Yoga Solo MP4' };
    document.getElementById('videoModalBadge').className = 'badge badge-mobilidade';
    document.getElementById('videoModalBadge').textContent = catLabels[clip.category] || 'Vídeo MP4';
    document.getElementById('videoModalTitle').textContent = clip.title;
    document.getElementById('videoModalPath').textContent = `${clip.duration} • ${clip.focus}`;
    document.getElementById('videoModal').classList.remove('hidden');
    setVideoModalView('local', clip.video, clip.driveId, true);
  }

  function openYogaVideoPicker(yogaId) {
    const lesson = DATA.YOGA_FLEX.find((y) => y.id === yogaId);
    if (!lesson) return;
    pendingYogaForVideo = lesson;
    const input = document.getElementById('yogaFileInput'); input.value = ''; input.click();
  }

  function closeVideoModal() {
    const player = document.getElementById('yogaVideoPlayer');
    const iframe = document.getElementById('driveVideoIframe');
    player.pause();
    player.onerror = player.oncanplay = player.onplaying = player.onloadeddata = null;
    if (player.src && player.src.startsWith('blob:')) URL.revokeObjectURL(player.src);
    player.removeAttribute('src'); player.load();
    iframe.src = ''; iframe.classList.add('hidden');
    document.getElementById('videoLoadingPill').classList.add('hidden');
    player.classList.remove('hidden');
    document.getElementById('videoModal').classList.add('hidden');
  }

  // ===== COMPACT EXPANDABLE EXERCISE CARD =====
  function renderCompactExerciseCard(dayId, exId) {
    const ex = getExercise(exId);
    if (!ex) return '';
    const sets = ensureSets(dayId, exId);
    const doneSets = sets.filter((s) => s.done).length;
    const allDone = sets.length > 0 && doneSets === sets.length;
    const key = getSetKey(dayId, exId);
    const isExpanded = expandedExKey === key;
    const isCardio = ex.modality === 'corrida' || ex.modality === 'cardio';
    const isBW = ex.kind === 'bodyweight';
    const pr = getExercisePR(exId);
    const step = state.timerPrefs.loadStep || 2.5;

    let metaSummary = '';
    if (isBW) {
      const totalReps = sets.reduce((acc, s) => acc + (parseInt(String(s.col1), 10) || 0), 0);
      const lvl = sets[0]?.col2 && sets[0].col2 !== 'Peso corporal' ? ` • ${sets[0].col2}` : ' • Peso corporal';
      metaSummary = `${sets.length}× ${sets[0]?.col1 || ex.defaultReps} (${totalReps} tot.)${lvl}`;
    } else if (ex.kind === 'strength') {
      const lastW = sets.map((s) => s.col1).filter(Boolean).pop();
      metaSummary = `${sets.length}× ${ex.defaultReps}${lastW ? ` • ${lastW}kg` : ''}`;
    } else {
      metaSummary = `${sets.length}× ${sets[0]?.col1 || ex.defaultReps}`;
    }

    let detailHtml = '';
    if (isExpanded) {
      let prBarHtml = '', headCol1 = 'Carga (kg)', headCol2 = 'Reps';
      if (isBW) {
        headCol1 = 'Reps / Seg'; headCol2 = 'Nível / Extra';
        const totDone = sets.filter((s) => s.done).reduce((a, s) => a + (parseInt(String(s.col1), 10) || 0), 0);
        prBarHtml = `<div class="ex-pr-bar"><span>🤸 Peso Corporal • Feitas: <strong>${totDone}</strong>${pr.bestReps > 0 ? ` • 🏆 PR: ${pr.bestReps}` : ''}</span><button class="text-btn accent" data-action="copy-set1" data-day="${dayId}" data-ex="${exId}">Copiar S1</button></div>`;
      } else if (ex.kind === 'strength') {
        prBarHtml = `<div class="ex-pr-bar"><span>${pr.bestKg > 0 ? `🏆 PR: <strong>${pr.bestKg} kg</strong> • Última: ${pr.lastKg} kg` : `🏋️ Passo rápido: ±${step} kg`}</span><button class="text-btn accent" data-action="copy-set1" data-day="${dayId}" data-ex="${exId}">Copiar carga</button></div>`;
      } else {
        headCol1 = 'Tempo (min)'; headCol2 = 'Km / Ritmo';
        prBarHtml = `<div class="ex-pr-bar"><span>🔥 Registra direto no Calendário</span><button class="text-btn accent" data-action="quick-save-cardio" data-day="${dayId}" data-ex="${exId}">💾 Salvar log</button></div>`;
      }

      const rowsHtml = sets.map((s, idx) => {
        let col1Html = '', col2Html = '';
        if (isBW) {
          col1Html = `<div class="stepper-cell"><button class="step-btn" data-action="step-val" data-day="${dayId}" data-ex="${exId}" data-idx="${idx}" data-delta="-1">−</button><input class="set-input" type="text" inputmode="numeric" value="${escapeHtml(s.col1)}" data-field="col1" /><button class="step-btn" data-action="step-val" data-day="${dayId}" data-ex="${exId}" data-idx="${idx}" data-delta="1">+</button></div>`;
          const curLvl = s.col2 || 'Peso corporal';
          col2Html = `<select class="bw-select" data-field="col2">${BW_LEVELS.map((lv) => `<option value="${escapeHtml(lv)}" ${curLvl === lv ? 'selected' : ''}>${escapeHtml(lv)}</option>`).join('')}</select>`;
        } else if (ex.kind === 'strength') {
          col1Html = `<div class="stepper-cell"><button class="step-btn" data-action="step-val" data-day="${dayId}" data-ex="${exId}" data-idx="${idx}" data-delta="${-step}">−</button><input class="set-input" type="text" inputmode="decimal" placeholder="kg" value="${escapeHtml(s.col1)}" data-field="col1" /><button class="step-btn" data-action="step-val" data-day="${dayId}" data-ex="${exId}" data-idx="${idx}" data-delta="${step}">+</button></div>`;
          col2Html = `<input class="set-input" type="text" inputmode="numeric" placeholder="${escapeHtml(ex.defaultReps)}" value="${escapeHtml(s.col2)}" data-field="col2" />`;
        } else {
          col1Html = `<input class="set-input" type="text" placeholder="30 min" value="${escapeHtml(s.col1)}" data-field="col1" />`;
          col2Html = `<input class="set-input" type="text" placeholder="ex: 5km Z2" value="${escapeHtml(s.col2)}" data-field="col2" />`;
        }
        return `<div class="set-row ${s.done ? 'done' : ''}" data-day="${dayId}" data-ex="${exId}" data-idx="${idx}"><span class="set-num">S${idx + 1}</span>${col1Html}${col2Html}<button class="set-check" data-action="toggle-set">${s.done ? '✓' : '○'}</button></div>`;
      }).join('');

      detailHtml = `
        <div class="ex-detail">
          ${prBarHtml}
          <div class="sets-head"><span>Série</span><span>${headCol1}</span><span>${headCol2}</span><span style="text-align:right">OK</span></div>
          ${rowsHtml}
          <div class="sets-footer">
            <div>
              <button class="text-btn accent" data-action="add-set" data-day="${dayId}" data-ex="${exId}">+ Série</button>
              ${sets.length > 1 ? `<button class="text-btn" data-action="remove-set" data-day="${dayId}" data-ex="${exId}">− Série</button>` : ''}
              ${ex.defaultRest > 0 ? `<button class="text-btn" data-action="quick-rest" data-sec="${ex.defaultRest}">⏱ ${ex.defaultRest}s</button>` : ''}
            </div>
            <div>
              <button class="text-btn accent" data-action="open-gif" data-ex="${exId}">Ver GIF</button>
              <button class="text-btn danger" data-action="remove-day-ex" data-day="${dayId}" data-ex="${exId}">Remover</button>
            </div>
          </div>
        </div>`;
    }

    return `
      <article class="ex-card ${allDone ? 'all-done' : ''} ${isCardio ? 'cardio-card' : ''} ${isExpanded ? 'expanded' : ''}">
        <div class="ex-summary" data-action="toggle-expand" data-key="${key}">
          <button class="quick-check-btn" data-action="quick-complete-ex" data-day="${dayId}" data-ex="${exId}" title="Concluir exercício">${allDone ? '✓' : ''}</button>
          ${ex.gif
            ? `<button class="gif-thumb-mini" data-action="open-gif" data-ex="${exId}" title="Ver GIF animado"><img src="${getThumbUrl(ex.gif)}" alt="${escapeHtml(ex.name)}" loading="lazy" /></button>`
            : `<button class="gif-thumb-mini custom-placeholder" data-action="open-gif" data-ex="${exId}" title="Ver detalhes">🏋️</button>`}
          <div class="ex-sum-info">
            <div class="ex-sum-name">${escapeHtml(ex.name)}</div>
            <div class="ex-sum-meta">
              <span class="badge badge-${ex.modality}" style="padding:1px 6px;font-size:9.5px">${DATA.MODALITY_LABELS[ex.modality]}</span>
              <span>${escapeHtml(metaSummary)}</span>
            </div>
          </div>
          <div class="ex-sum-right"><span class="set-counter-pill">${doneSets}/${sets.length}</span><span class="chevron">▾</span></div>
        </div>
        ${detailHtml}
      </article>`;
  }

  // ===== TAB 1: TREINO =====
  function renderTreinoView() {
    const dayObj = DATA.WEEKLY_PLAN.find((d) => d.id === state.selectedDay) || DATA.WEEKLY_PLAN[0];
    const currentMode = getDayMode(dayObj.id);
    const modeObj = DATA.WORKOUT_MODES.find((m) => m.id === currentMode) || DATA.WORKOUT_MODES[0];
    const exIds = getDayExercisesList(dayObj);
    const comp = getDayCompletion(dayObj);
    const streak = computeStreak();
    const shortLabelMap = { seg: 'Peito', ter: 'Pernas', qua: 'Costas', qui: 'Ombros', sex: 'CrossFit', sab: 'Misto', dom: 'Corrida' };

    const dayStripHtml = DATA.WEEKLY_PLAN.map((d) => {
      const c = getDayCompletion(d);
      const isComplete = c.total > 0 && c.done === c.total;
      const m = getDayMode(d.id);
      return `<button class="day-pill ${d.id === dayObj.id ? 'active' : ''} ${isComplete ? 'completed' : ''}" data-action="select-day" data-day="${d.id}"><span class="day-abbr">${d.short}</span><span class="day-tag">${m === 'hibrido' ? (shortLabelMap[d.id] || '') : m.slice(0, 6)}</span></button>`;
    }).join('');

    const modeChipsHtml = DATA.WORKOUT_MODES.map((m) => `<button class="chip ${currentMode === m.id ? 'active' : ''}" data-action="set-day-mode" data-day="${dayObj.id}" data-mode="${m.id}">${m.label}</button>`).join('');

    let bodyHtml = '';
    if (treinoSubTab === 'lista') {
      const strengthIds = exIds.filter((id) => { const ex = getExercise(id); return ex && ex.modality !== 'corrida' && ex.modality !== 'cardio'; });
      const cardioIds = exIds.filter((id) => { const ex = getExercise(id); return ex && (ex.modality === 'corrida' || ex.modality === 'cardio'); });
      bodyHtml = `
        <div class="info-strip">
          <span><strong>🔥 Cardio:</strong> ${escapeHtml(dayObj.cardioHighlight)}</span>
          <button class="btn btn-cardio btn-sm" data-action="go-tab" data-tab="cardio">Timer</button>
        </div>
        ${strengthIds.length > 0 ? `<section class="block-section"><div class="block-header"><h2 class="block-title"><span class="accent-bar"></span>Exercícios (${strengthIds.length}) — toque p/ cargas/reps</h2><button class="text-btn accent" data-action="open-add-machine">+ Máquina</button></div>${strengthIds.map((id) => renderCompactExerciseCard(dayObj.id, id)).join('')}</section>` : ''}
        ${cardioIds.length > 0 ? `<section class="block-section"><div class="block-header"><h2 class="block-title cardio"><span class="accent-bar"></span>Cardio Essencial (${cardioIds.length})</h2></div>${cardioIds.map((id) => renderCompactExerciseCard(dayObj.id, id)).join('')}</section>` : ''}
        ${exIds.length === 0 ? `<p class="empty-state">Nenhum exercício ativo neste dia. Vá em <strong>Ajustar</strong>.</p>` : ''}
        <div class="info-strip recovery"><span>🛡️ ${escapeHtml(dayObj.recoveryInfo)}</span></div>`;
    } else if (treinoSubTab === 'yoga') {
      const dayClips = (dayObj.clipIds || []).map((cid) => DATA.VIDEO_CLIPS && DATA.VIDEO_CLIPS[cid]).filter(Boolean);
      const yogaHtml = dayObj.yogaIds.map((yId) => {
        const y = DATA.YOGA_FLEX.find((item) => item.id === yId);
        if (!y) return '';
        const isDone = !!state.yogaDone[y.id];
        return `
          <div class="yoga-card ${isDone ? 'done' : ''}">
            <div class="yoga-top">
              <div><span class="badge badge-yoga">${escapeHtml(y.module)} • ${y.duration}</span><h3 class="yoga-title" style="margin-top:4px">${escapeHtml(y.title)}</h3><p class="ex-meta">${escapeHtml(y.focus)}</p></div>
              <button class="set-check" style="${isDone ? 'background:var(--yoga);color:#06111d;border-color:var(--yoga)' : ''}" data-action="toggle-yoga" data-yoga="${y.id}">${isDone ? '✓' : '○'}</button>
            </div>
            <div class="yoga-actions">
              <button class="btn btn-sm btn-yoga" data-action="play-yoga" data-yoga="${y.id}">▶ Assistir Agora</button>
              <button class="btn btn-sm" data-action="play-yoga-drive" data-yoga="${y.id}">☁️ Via Drive</button>
            </div>
          </div>`;
      }).join('');
      bodyHtml = `
        <section class="block-section">
          <div class="block-header"><h2 class="block-title mob"><span class="accent-bar"></span>🎥 Alongamentos em Vídeo (MP4 Rápido)</h2></div>
          <div class="clip-row">
            ${dayClips.map((c) => {
              const done = !!state.clipsDone[c.id];
              return `<div class="clip-card ${done ? 'done' : ''}" data-action="play-clip" data-clip="${c.id}"><div class="clip-card-head"><span class="clip-play-pill">▶ MP4 • ${escapeHtml(c.duration)}</span><button class="text-btn" style="padding:2px 5px;font-size:13px" data-action="toggle-clip" data-clip="${c.id}">${done ? '✓' : '○'}</button></div><div class="clip-title">${escapeHtml(c.title)}</div><div class="clip-focus">${escapeHtml(c.focus)}</div></div>`;
            }).join('')}
          </div>
        </section>
        <section class="block-section"><div class="block-header"><h2 class="block-title yoga"><span class="accent-bar"></span>🧘 Yoga Flex — Aulas do Dia</h2></div>${yogaHtml}</section>`;
    } else {
      bodyHtml = `
        <section class="panel">
          <div class="panel-title"><span>⚙️ Personalizar ${dayObj.name}</span><span class="badge badge-academia">${modeObj.label}</span></div>
          <div class="mode-bar">${modeChipsHtml}</div>
          <div class="form-grid">
            <button class="btn btn-primary btn-sm" data-action="open-add-machine">+ Nova Máquina / Ex.</button>
            <button class="btn btn-sm" data-action="go-hub-lib">+ Da Biblioteca (GIFs)</button>
          </div>
          <div class="form-grid">
            <button class="btn btn-sm" data-action="go-hub-machines">🛠️ Gerenciar Máquinas</button>
            <button class="btn btn-sm" data-action="reset-day-plan" data-day="${dayObj.id}">↺ Restaurar Padrão</button>
          </div>
        </section>
        <section class="block-section">
          <div class="block-header"><h2 class="block-title"><span class="accent-bar"></span>Exercícios em ${dayObj.short}</h2></div>
          ${exIds.map((id) => {
            const ex = getExercise(id);
            if (!ex) return '';
            return `<div class="machine-row"><div><strong style="font-size:13px">${escapeHtml(ex.name)}</strong><div class="ex-meta">${DATA.MODALITY_LABELS[ex.modality]} • ${ex.kind === 'bodyweight' ? 'Peso Corporal' : ex.muscle}</div></div><button class="btn btn-sm" style="color:#f87171" data-action="remove-day-ex" data-day="${dayObj.id}" data-ex="${id}">Remover</button></div>`;
          }).join('')}
        </section>`;
    }

    return `
      <div class="day-strip">${dayStripHtml}</div>
      <section class="hero-card">
        <div class="hero-top">
          <div>
            <div class="hero-day-label">${dayObj.name} • ${formatDateBR(todayKey)}</div>
            <h2 class="hero-title">${currentMode === 'hibrido' ? escapeHtml(dayObj.title) : `${modeObj.label} — ${dayObj.name}`}</h2>
          </div>
          <button class="badge badge-academia" style="border:0;cursor:pointer" data-action="go-hub-cal" title="Abrir Calendário">📅 ${streak > 0 ? `🔥${streak}d` : `${comp.done}/${comp.total}`}</button>
        </div>
        <div class="mode-bar">${modeChipsHtml}</div>
        <div class="progress-wrap"><div class="progress-track"><div class="progress-fill" style="width:${comp.pct}%"></div></div></div>
      </section>
      <div class="segmented">
        <button class="seg-btn ${treinoSubTab === 'lista' ? 'active' : ''}" data-action="treino-sub" data-sub="lista">🏋️ Treino (${exIds.length})</button>
        <button class="seg-btn ${treinoSubTab === 'yoga' ? 'active' : ''}" data-action="treino-sub" data-sub="yoga">🧘 Alongar &amp; Yoga</button>
        <button class="seg-btn ${treinoSubTab === 'editar' ? 'active' : ''}" data-action="treino-sub" data-sub="editar">⚙️ Ajustar</button>
      </div>
      ${bodyHtml}`;
  }

  // ===== TAB 2: CARDIO =====
  function getWeeklyCardioStats() {
    const loggedMin = state.cardioLogs.reduce((acc, l) => acc + (Number(l.minutes) || 0), 0);
    const loggedKm = state.cardioLogs.reduce((acc, l) => acc + (Number(l.km) || 0), 0);
    let activeCardioDays = 0;
    DATA.WEEKLY_PLAN.forEach((d) => {
      const hasDone = getDayExercisesList(d).some((exId) => {
        const ex = getExercise(exId);
        return ex && (ex.modality === 'corrida' || ex.modality === 'cardio') && ensureSets(d.id, exId).some((s) => s.done);
      });
      if (hasDone) activeCardioDays += 1;
    });
    return { loggedMin, loggedKm, activeCardioDays };
  }

  function renderCardioView() {
    const stats = getWeeklyCardioStats();
    const minPct = Math.min(100, Math.round((stats.loggedMin / state.weeklyCardioGoalMin) * 100));
    const kmPct = Math.min(100, Math.round((stats.loggedKm / state.weeklyKmGoal) * 100));

    const modeChips = [
      { id: 'hiit', label: 'HIIT / Tiros' }, { id: 'tabata', label: 'Tabata 20/10' },
      { id: 'emom', label: 'EMOM' }, { id: 'amrap', label: 'AMRAP' }, { id: 'stopwatch', label: 'Cronômetro' }
    ].map((m) => `<button class="chip ${cTimer.mode === m.id ? 'cardio-active' : ''}" data-action="ctimer-mode" data-mode="${m.id}">${m.label}</button>`).join('');

    const quickPresets = `
      <div class="mode-bar">
        <button class="preset-mini" data-action="ctimer-preset" data-w="90" data-r="90" data-n="8">🏃 Tiros 90/90 ×8</button>
        <button class="preset-mini" data-action="ctimer-preset" data-w="60" data-r="30" data-n="10">🪢 Corda 60/30 ×10</button>
        <button class="preset-mini" data-action="ctimer-preset" data-w="40" data-r="20" data-n="10">🔥 HIIT 40/20 ×10</button>
        <button class="preset-mini" data-action="ctimer-preset" data-w="20" data-r="10" data-n="8">⚡ Tabata 20/10</button>
      </div>`;

    const phaseLabelMap = { ready: 'PRONTO', work: 'FORTE / WORK', rest: 'RECUPERA / REST', done: 'CONCLUÍDO!' };
    const displayTime = formatMMSS(cTimer.mode === 'stopwatch' ? cTimer.elapsed : cTimer.secondsLeft);
    let subText = 'Corrida contínua / Longão / Zona 2';
    if (cTimer.mode === 'hiit' || cTimer.mode === 'tabata') subText = `Round ${cTimer.currentRound} de ${cTimer.rounds} • ${cTimer.workSec}s ON / ${cTimer.restSec}s OFF`;
    else if (cTimer.mode === 'emom') subText = `Minuto ${cTimer.currentRound} de ${cTimer.emomMin}`;
    else if (cTimer.mode === 'amrap') subText = `AMRAP ${cTimer.amrapMin} min • Rounds: ${cTimer.amrapCount}`;

    let configInputs = '';
    if (!cTimer.running) {
      if (cTimer.mode === 'hiit' || cTimer.mode === 'tabata') {
        configInputs = `<div class="form-grid three"><div class="field"><label>Forte (s)</label><input type="number" min="5" max="600" id="cfgWork" value="${cTimer.workSec}" /></div><div class="field"><label>Descanso (s)</label><input type="number" min="5" max="600" id="cfgRest" value="${cTimer.restSec}" /></div><div class="field"><label>Rounds</label><input type="number" min="1" max="50" id="cfgRounds" value="${cTimer.rounds}" /></div></div>`;
      } else if (cTimer.mode === 'emom') {
        configInputs = `<div class="field"><label>Minutos (EMOM)</label><input type="number" min="1" max="60" id="cfgEmom" value="${cTimer.emomMin}" /></div>`;
      } else if (cTimer.mode === 'amrap') {
        configInputs = `<div class="field"><label>Duração AMRAP (min)</label><input type="number" min="1" max="60" id="cfgAmrap" value="${cTimer.amrapMin}" /></div>`;
      }
    }

    const logsHtml = state.cardioLogs.length === 0
      ? `<p class="empty-state">Nenhum cardio registrado ainda.</p>`
      : state.cardioLogs.slice().reverse().map((l) => `
          <div class="log-item">
            <div><strong>${escapeHtml(l.type)} ${l.zone ? `• ${escapeHtml(l.zone)}` : ''}</strong><span>${escapeHtml(l.date)} • ${l.minutes} min${l.km ? ` • ${l.km} km` : ''}${l.pace ? ` • Pace ${l.pace}/km` : ''}</span></div>
            <button class="icon-btn" data-action="del-cardio-log" data-id="${l.id}">🗑</button>
          </div>`).join('');

    return `
      <section class="panel">
        <div class="panel-title"><span>🔥 Cardio Essencial — Metas</span><span class="badge badge-crossfit">${stats.activeCardioDays}/7 dias</span></div>
        <div class="progress-wrap"><div class="progress-meta"><span>Minutos</span><span>${stats.loggedMin} / ${state.weeklyCardioGoalMin} min</span></div><div class="progress-track"><div class="progress-fill cardio-fill" style="width:${minPct}%"></div></div></div>
        <div class="progress-wrap"><div class="progress-meta"><span>Corrida (km)</span><span>${stats.loggedKm.toFixed(1)} / ${state.weeklyKmGoal} km</span></div><div class="progress-track"><div class="progress-fill" style="width:${kmPct}%"></div></div></div>
      </section>

      <section class="panel">
        <div class="panel-title"><span>⏱ Timer Híbrido (Relógio Real)</span><span class="badge">${state.timerPrefs.sound ? '🔊 Som' : '🔇 Mudo'}</span></div>
        <div class="mode-bar">${modeChips}</div>
        ${!cTimer.running ? quickPresets : ''}
        <div class="timer-stage">
          <span class="timer-phase ${cTimer.phase}">${phaseLabelMap[cTimer.phase] || 'PRONTO'}</span>
          <div class="timer-big" id="cTimerBig">${displayTime}</div>
          <div class="timer-sub">${subText}</div>
          ${cTimer.mode === 'amrap' ? `<button class="btn btn-sm" data-action="ctimer-amrap-plus">+1 Round (${cTimer.amrapCount})</button>` : ''}
        </div>
        ${configInputs}
        <div class="form-grid">
          <button class="btn ${cTimer.running ? '' : 'btn-cardio'}" data-action="ctimer-toggle">${cTimer.running ? '⏸ Pausar' : (cTimer.phase !== 'ready' && cTimer.phase !== 'done' ? '▶ Retomar' : '▶ Iniciar')}</button>
          <button class="btn" data-action="ctimer-reset">↺ Zerar</button>
        </div>
        ${(cTimer.running || (cTimer.phase !== 'ready' && cTimer.phase !== 'done')) ? `
          <div class="form-grid">
            <button class="btn btn-sm" data-action="ctimer-delta" data-delta="-15">⏪ Voltar 15s</button>
            <button class="btn btn-sm" data-action="ctimer-delta" data-delta="15">⏩ Avançar 15s</button>
          </div>` : ''}
      </section>

      <section class="panel">
        <div class="panel-title"><span>🏃 Registrar Corrida / Cardio</span></div>
        <div class="field"><label>Modalidade</label><select id="logCardioType"><option value="Corrida Zona 2">Corrida Contínua Zona 2</option><option value="Corrida Tiros (VO2)">Corrida Intervalada (Tiros)</option><option value="Tempo Run (Limiar)">Tempo Run (Limiar)</option><option value="Longão de Corrida">Longão de Corrida</option><option value="Esteira Ergométrica">Esteira Ergométrica</option><option value="Bicicleta Ergométrica">Bicicleta Ergométrica</option><option value="Elíptico Ergométrico">Elíptico Ergométrico</option><option value="Pular Corda HIIT">Pular Corda HIIT</option><option value="Corrida Leve / Caminhada">Corrida Leve / Caminhada</option></select></div>
        <div class="form-grid three">
          <div class="field"><label>Tempo (min)</label><input type="number" id="logCardioMin" min="1" step="1" placeholder="30" /></div>
          <div class="field"><label>Distância (km)</label><input type="number" id="logCardioKm" min="0" step="0.1" placeholder="5.0" /></div>
          <div class="field"><label>Zona FC</label><select id="logCardioZone"><option value="Z2">Z2 Base</option><option value="Z1">Z1 Regen</option><option value="Z3">Z3 Ritmo</option><option value="Z4">Z4 Limiar</option><option value="Z5">Z5 VO2</option></select></div>
        </div>
        <div class="pace-box"><span>Pace calculado:</span><strong id="livePacePreview">— min/km</strong></div>
        <button class="btn btn-primary btn-full" data-action="save-cardio-log">Salvar &amp; Marcar no Calendário</button>
      </section>

      <section class="panel"><div class="panel-title"><span>Histórico (${state.cardioLogs.length})</span></div><div class="log-list">${logsHtml}</div></section>`;
  }

  // ===== TAB 3: LUTAS COMPLETAS (BOXE • MUAY THAI • JIU-JITSU) =====
  function renderLutasView() {
    const art = DATA.COMBAT_ARTS[combatArt] || DATA.COMBAT_ARTS.boxe;
    const artChips = Object.values(DATA.COMBAT_ARTS).map((a) => `
      <button class="chip ${combatArt === a.id ? 'lutas-active' : ''}" data-action="select-combat-art" data-art="${a.id}">${a.icon} ${a.name}</button>
    `).join('');

    const subSeg = `
      <div class="segmented four">
        <button class="seg-btn ${lutasSubTab === 'treino' ? 'active' : ''}" data-action="lutas-sub" data-sub="treino">🥊 Treino</button>
        <button class="seg-btn ${lutasSubTab === 'timer' ? 'active' : ''}" data-action="lutas-sub" data-sub="timer">🔔 Timer</button>
        <button class="seg-btn ${lutasSubTab === 'tecnica' ? 'active' : ''}" data-action="lutas-sub" data-sub="tecnica">🎥 Vídeos</button>
        <button class="seg-btn ${lutasSubTab === 'diario' ? 'active' : ''}" data-action="lutas-sub" data-sub="diario">📝 Rolas</button>
      </div>`;

    let bodyHtml = '';

    if (lutasSubTab === 'treino') {
      const doneRounds = art.roundsPlan.filter((r) => state.combatRoundsDone[r.id]).length;
      const artAnims = (COMBAT_ANIM && COMBAT_ANIM.ANIMATIONS_BY_ART[art.id]) || [];
      const curAnimId = selectedCombatAnimByArt[art.id] || (artAnims[0] && artAnims[0].id);
      const curAnim = COMBAT_ANIM && COMBAT_ANIM.ANIMATIONS_BY_ID[curAnimId];

      const studioHtml = curAnim ? `
        <section class="combat-studio-card">
          <div class="panel-title">
            <span>🎬 ${escapeHtml(curAnim.title)}</span>
            <span class="badge badge-lutas">60 FPS • ${escapeHtml(curAnim.difficulty)}</span>
          </div>
          <div class="combat-canvas-wrap">
            <canvas id="inlineCombatCanvas" class="combat-canvas"></canvas>
          </div>
          <div class="studio-controls">
            <button class="btn btn-lutas btn-sm" data-action="inline-anim-toggle" id="btnInlineAnimToggle">⏸ Pausar</button>
            <div class="speed-group">
              <button class="speed-pill ${inlineCombatSpeed === 0.45 ? 'active' : ''}" data-action="inline-anim-speed" data-spd="0.45">0.5×</button>
              <button class="speed-pill ${inlineCombatSpeed === 1 ? 'active' : ''}" data-action="inline-anim-speed" data-spd="1">1×</button>
              <button class="speed-pill ${inlineCombatSpeed === 1.4 ? 'active' : ''}" data-action="inline-anim-speed" data-spd="1.4">1.4×</button>
            </div>
            <button class="speed-pill ${inlineCombatVectors ? 'active' : ''}" data-action="inline-anim-vectors">⚡ Vetores</button>
            <button class="btn btn-sm" data-action="open-combat-anim" data-anim="${curAnim.id}">⛶ Detalhes</button>
          </div>
          <div class="ex-meta" style="color:var(--accent)">💪 ${escapeHtml(curAnim.muscles)}</div>
        </section>

        <section class="block-section">
          <div class="block-header">
            <h2 class="block-title lutas"><span class="accent-bar"></span>⚡ Animações Reais em Código — ${art.name} (${artAnims.length})</h2>
          </div>
          <div class="anim-grid">
            ${artAnims.map((a) => `
              <div class="anim-card ${a.id === curAnim.id ? 'active' : ''}" data-action="open-combat-anim" data-anim="${a.id}">
                <div class="anim-card-stage">
                  <canvas class="anim-card-canvas" data-anim-thumb="${a.id}"></canvas>
                  <span class="anim-fps-tag">▶ 60 FPS</span>
                </div>
                <div class="anim-card-body">
                  <div class="anim-card-title">${escapeHtml(a.title)}</div>
                  <div class="anim-card-sub">${escapeHtml(a.subtitle)}</div>
                </div>
              </div>`).join('')}
          </div>
        </section>` : '';

      const drillCards = (art.drills || []).map((id) => {
        const ex = getExercise(id);
        if (!ex) return '';
        return `
          <div class="lib-card" data-action="open-gif" data-ex="${ex.id}">
            <div class="lib-card-img">${ex.gif ? `<img src="${getThumbUrl(ex.gif)}" alt="${escapeHtml(ex.name)}" loading="lazy" />` : `<div style="display:grid;place-items:center;height:100%;font-size:28px">🥊</div>`}</div>
            <div class="lib-card-body">
              <span class="badge badge-${ex.modality}" style="align-self:flex-start">GIF</span>
              <h3 class="lib-card-title">${escapeHtml(ex.name)}</h3>
              <p class="lib-card-muscle">${escapeHtml(ex.muscle)}</p>
            </div>
          </div>`;
      }).join('');

      const clips = (art.clipIds || []).map((cid) => DATA.VIDEO_CLIPS && DATA.VIDEO_CLIPS[cid]).filter(Boolean);

      bodyHtml = `
        ${studioHtml}

        <section class="panel">
          <div class="panel-title">
            <span>${art.icon} Sessão Completa — ${art.name}</span>
            <span class="badge badge-lutas">${doneRounds}/${art.roundsPlan.length}</span>
          </div>
          <div class="block-section">
            ${art.roundsPlan.map((r) => {
              const isDone = !!state.combatRoundsDone[r.id];
              return `
                <div class="round-plan-item ${isDone ? 'done' : ''}" data-action="toggle-combat-round" data-rid="${r.id}">
                  <div>
                    <strong style="font-size:13px">${escapeHtml(r.title)}</strong>
                    <div class="ex-meta">${escapeHtml(r.desc)}</div>
                  </div>
                  <span class="grocery-check">${isDone ? '✓' : ''}</span>
                </div>`;
            }).join('')}
          </div>
          <div class="form-grid">
            <button class="btn btn-lutas btn-sm" data-action="lutas-sub" data-sub="timer">🔔 Abrir Timer</button>
            <button class="btn btn-sm" data-action="reset-combat-rounds" data-art="${art.id}">↺ Limpar Rounds</button>
          </div>
        </section>

        <section class="block-section">
          <div class="block-header"><h2 class="block-title"><span class="accent-bar"></span>🎞️ GIFs Complementares (${art.name})</h2></div>
          <div class="lib-grid">${drillCards}</div>
        </section>

        ${clips.length > 0 ? `
          <section class="block-section">
            <div class="block-header"><h2 class="block-title mob"><span class="accent-bar"></span>🎥 Vídeos MP4 Offline (Mobilidade &amp; Corda)</h2></div>
            <div class="clip-row">
              ${clips.map((c) => `<div class="clip-card" data-action="play-clip" data-clip="${c.id}"><div class="clip-card-head"><span class="clip-play-pill">▶ MP4 • ${escapeHtml(c.duration)}</span></div><div class="clip-title">${escapeHtml(c.title)}</div><div class="clip-focus">${escapeHtml(c.focus)}</div></div>`).join('')}
            </div>
          </section>` : ''}
      `;
    } else if (lutasSubTab === 'timer') {
      const phaseMap = { ready: 'PRONTO', work: 'ROUND / ROLA EM ANDAMENTO', rest: 'INTERVALO', done: 'FIM DOS ROUNDS!' };
      bodyHtml = `
        <section class="panel">
          <div class="panel-title"><span>🔔 Timer de Rounds &amp; Rolas</span><span class="badge badge-lutas">${formatMMSS(fightTimer.roundSec)} × ${formatMMSS(fightTimer.restSec)}</span></div>
          <div class="mode-bar">
            <button class="preset-mini" data-action="ftimer-preset" data-r="180" data-d="60" data-n="6">🥊 Boxe 3×1 (6R)</button>
            <button class="preset-mini" data-action="ftimer-preset" data-r="180" data-d="60" data-n="5">🦵 Muay 3×1 (5R)</button>
            <button class="preset-mini" data-action="ftimer-preset" data-r="300" data-d="60" data-n="5">🥋 BJJ Rola 5×1</button>
            <button class="preset-mini" data-action="ftimer-preset" data-r="120" data-d="30" data-n="6">⚡ Drill 2×30s</button>
          </div>
          <div class="timer-stage">
            <span class="timer-phase ${fightTimer.phase}">${phaseMap[fightTimer.phase] || 'PRONTO'}</span>
            <div class="timer-big" id="fightTimerBig">${formatMMSS(fightTimer.secondsLeft)}</div>
            <div class="timer-sub">Round ${fightTimer.currentRound} de ${fightTimer.rounds} • Gongo nos últimos 10s</div>
          </div>
          ${!fightTimer.running ? `
            <div class="form-grid three">
              <div class="field"><label>Round (s)</label><input type="number" id="fCfgRound" min="30" max="600" value="${fightTimer.roundSec}" /></div>
              <div class="field"><label>Descanso (s)</label><input type="number" id="fCfgRest" min="15" max="300" value="${fightTimer.restSec}" /></div>
              <div class="field"><label>Rounds</label><input type="number" id="fCfgCount" min="1" max="20" value="${fightTimer.rounds}" /></div>
            </div>` : ''}
          <div class="form-grid">
            <button class="btn ${fightTimer.running ? '' : 'btn-lutas'}" data-action="ftimer-toggle">${fightTimer.running ? '⏸ Pausar' : (fightTimer.phase !== 'ready' && fightTimer.phase !== 'done' ? '▶ Retomar' : '🔔 Iniciar Round')}</button>
            <button class="btn" data-action="ftimer-reset">↺ Zerar</button>
          </div>
          ${(fightTimer.running || (fightTimer.phase !== 'ready' && fightTimer.phase !== 'done')) ? `
            <div class="form-grid">
              <button class="btn btn-sm" data-action="ftimer-delta" data-delta="-15">⏪ Voltar 15s</button>
              <button class="btn btn-sm" data-action="ftimer-delta" data-delta="15">⏩ Avançar 15s</button>
            </div>` : ''}
        </section>`;
    } else if (lutasSubTab === 'tecnica') {
      const doneTech = art.techniques.filter((t) => state.combatTechDone[t.id]).length;
      const pctT = Math.round((doneTech / art.techniques.length) * 100);
      bodyHtml = `
        <section class="panel">
          <div class="panel-title"><span>🎯 Fundamentos &amp; Posições (${art.name})</span><span class="badge badge-lutas">${doneTech}/${art.techniques.length}</span></div>
          <div class="progress-track"><div class="progress-fill" style="width:${pctT}%;background:var(--lutas)"></div></div>
          <div class="grocery-group">
            ${art.techniques.map((t) => {
              const checked = !!state.combatTechDone[t.id];
              return `<div class="grocery-item ${checked ? 'checked' : ''}" data-action="toggle-combat-tech" data-tid="${t.id}"><div class="grocery-left"><span class="grocery-check">${checked ? '✓' : ''}</span><span class="grocery-name">${escapeHtml(t.name)}</span></div></div>`;
            }).join('')}
          </div>
        </section>

        <section class="panel">
          <div class="panel-title"><span>🎥 Vídeos de Treino &amp; Técnica (${art.name})</span></div>
          <div class="block-section">
            ${art.videos.map((v) => `
              <a class="yt-video-card" href="${v.url}" target="_blank" rel="noopener">
                <div>
                  <strong style="font-size:13px;display:block">${escapeHtml(v.title)}</strong>
                  <span class="ex-meta">${escapeHtml(v.channel)} • YouTube</span>
                </div>
                <span class="yt-badge">▶ Ver ↗</span>
              </a>`).join('')}
          </div>
        </section>`;
    } else {
      const logsHtml = state.combatLogs.length === 0
        ? `<p class="empty-state">Nenhum treino, sparring ou rola registrado ainda.</p>`
        : state.combatLogs.slice().reverse().map((l) => `
            <div class="log-item">
              <div>
                <strong>${escapeHtml(l.art)} • ${l.rounds} rounds/rolas (${l.minutes} min)</strong>
                <span>${escapeHtml(l.date)}${l.highlights ? ` • ${escapeHtml(l.highlights)}` : ''}${l.notes ? ` • ${escapeHtml(l.notes)}` : ''}</span>
              </div>
              <button class="icon-btn" data-action="del-combat-log" data-id="${l.id}">🗑</button>
            </div>`).join('');
      bodyHtml = `
        <section class="panel">
          <div class="panel-title"><span>📝 Diário de Sparring &amp; Rolas (${art.name})</span></div>
          <div class="form-grid three">
            <div class="field"><label>Tempo (min)</label><input type="number" id="combatMin" min="5" placeholder="60" /></div>
            <div class="field"><label>Rounds/Rolas</label><input type="number" id="combatRounds" min="1" placeholder="5" /></div>
            <div class="field"><label>Destaques</label><input type="text" id="combatHighlights" placeholder="Ex: 2 rasp." /></div>
          </div>
          <div class="field"><label>Técnicas / O que ajustar no próximo treino</label><input type="text" id="combatNotes" placeholder="Ex: Manter guarda alta no cruzado / proteger pescoço na montada..." /></div>
          <button class="btn btn-lutas btn-full" data-action="save-combat-log">Salvar &amp; Marcar no Calendário</button>
        </section>
        <section class="panel"><div class="panel-title"><span>Histórico de Lutas (${state.combatLogs.length})</span></div><div class="log-list">${logsHtml}</div></section>`;
    }

    return `
      <section class="combat-hero">
        <div class="hero-top">
          <div>
            <span class="badge badge-lutas">Treino Completo de Lutas</span>
            <h2 class="hero-title" style="margin-top:4px">${art.icon} ${art.name}</h2>
            <p class="hero-sub">${escapeHtml(art.tagline)}</p>
          </div>
        </div>
        <div class="mode-bar">${artChips}</div>
      </section>
      ${subSeg}
      ${bodyHtml}`;
  }

  // ===== TAB 4: DIETA TURBINADA (CALCULADORA + BARRAS VIVAS + MARMITA + 48 ALIMENTOS) =====
  function getActiveDietMacros() {
    if (state.dietProfile && state.dietProfile.customMacros) return state.dietProfile.customMacros;
    const g = DATA.DIET_GOALS[state.dietGoal] || DATA.DIET_GOALS.recomp;
    return { kcal: g.kcal, protein: g.protein, carbs: g.carbs, fat: g.fat };
  }

  function getConsumedTodayMacros() {
    let kcal = 0, protein = 0, carbs = 0, fat = 0;
    DATA.MEAL_PLAN.forEach((m) => {
      if (state.mealsDone[m.id]) { kcal += m.kcal; protein += m.p; carbs += m.c; fat += m.f; }
    });
    (state.extraMealsToday || []).forEach((em) => {
      kcal += Number(em.kcal) || 0; protein += Number(em.p) || 0; carbs += Number(em.c) || 0; fat += Number(em.f) || 0;
    });
    return { kcal, protein, carbs, fat };
  }

  function getAllGroceryItems() {
    const builtIn = [];
    DATA.GROCERY_CATEGORIES.forEach((cat) => cat.items.forEach((it) => builtIn.push({ ...it, catId: cat.id })));
    return [...builtIn, ...state.customGroceries.map((it) => ({ ...it, catId: 'extras_user' }))];
  }

  function renderDietaView() {
    const targetM = getActiveDietMacros();
    const consumed = getConsumedTodayMacros();
    const allGroceries = getAllGroceryItems();
    const checkedGroceries = allGroceries.filter((g) => state.groceryChecked[g.id]).length;
    const mealsCompleted = DATA.MEAL_PLAN.filter((m) => state.mealsDone[m.id]).length;
    const waterPct = Math.min(100, Math.round((state.waterMl / state.waterGoalMl) * 100));

    const subTabs = `
      <div class="segmented">
        <button class="seg-btn ${dietSubTab === 'rotina' ? 'active' : ''}" data-action="diet-sub" data-sub="rotina">🍽️ Hoje (${mealsCompleted}/${DATA.MEAL_PLAN.length})</button>
        <button class="seg-btn ${dietSubTab === 'calc' ? 'active' : ''}" data-action="diet-sub" data-sub="calc">🧮 Meta &amp; Prep</button>
        <button class="seg-btn ${dietSubTab === 'checklist' ? 'active' : ''}" data-action="diet-sub" data-sub="checklist">🛒 Lista (${checkedGroceries})</button>
      </div>`;

    if (dietSubTab === 'calc') {
      const dp = state.dietProfile;
      return `
        ${subTabs}
        <section class="panel">
          <div class="panel-title"><span>🧮 Calculadora de Dieta Híbrida</span><span class="badge badge-cheap">${targetM.kcal} kcal</span></div>
          <p class="ex-meta">Informe seus dados para calcular automaticamente sua meta de calorias, proteína (` + '2g/kg' + `), carbo para corrida e água (` + '45ml/kg' + `).</p>
          <div class="form-grid three">
            <div class="field"><label>Peso (kg)</label><input type="number" id="calcWeight" step="0.5" value="${dp.weightKg}" /></div>
            <div class="field"><label>Altura (cm)</label><input type="number" id="calcHeight" value="${dp.heightCm}" /></div>
            <div class="field"><label>Idade</label><input type="number" id="calcAge" value="${dp.age}" /></div>
          </div>
          <div class="field">
            <label>Objetivo Principal</label>
            <select id="calcGoal">
              <option value="recomp" ${state.dietGoal === 'recomp' ? 'selected' : ''}>Recomposição (Secar gordura + Ganhar massa)</option>
              <option value="cut" ${state.dietGoal === 'cut' ? 'selected' : ''}>Definição / Emagrecer</option>
              <option value="bulk" ${state.dietGoal === 'bulk' ? 'selected' : ''}>Ganho de Massa Limpo</option>
            </select>
          </div>
          <button class="btn btn-primary btn-full" data-action="calc-diet-macros">Calcular &amp; Salvar Minha Meta</button>
        </section>

        <section class="panel">
          <div class="panel-title"><span>🥡 Guia de Marmita Barata (Economize 40%)</span></div>
          <ul class="meal-items">${(DATA.MEAL_PREP_TIPS || []).map((t) => `<li>${escapeHtml(t)}</li>`).join('')}</ul>
        </section>`;
    }

    if (dietSubTab === 'checklist') {
      const catChips = [{ id: 'todos', label: 'Todos' }, ...DATA.GROCERY_CATEGORIES.map((c) => ({ id: c.id, label: c.title.split(' ')[1] || c.id }))];
      const q = grocerySearch.trim().toLowerCase();
      const categoriesHtml = DATA.GROCERY_CATEGORIES
        .filter((cat) => groceryFilter === 'todos' || groceryFilter === cat.id)
        .map((cat) => {
          const items = cat.items.filter((it) => !q || it.name.toLowerCase().includes(q) || it.tip.toLowerCase().includes(q) || it.tag.toLowerCase().includes(q));
          if (items.length === 0) return '';
          return `
            <section class="block-section">
              <div class="block-header"><h2 class="block-title yoga"><span class="accent-bar"></span>${escapeHtml(cat.title)}</h2></div>
              <div class="grocery-group">
                ${items.map((it) => {
                  const isChecked = !!state.groceryChecked[it.id];
                  return `<div class="grocery-item ${isChecked ? 'checked' : ''}" data-action="toggle-grocery" data-gid="${it.id}"><div class="grocery-left"><span class="grocery-check">${isChecked ? '✓' : ''}</span><div><span class="grocery-name">${escapeHtml(it.name)}</span><span class="grocery-tip">${escapeHtml(it.tip)}</span></div></div><span class="badge badge-cheap">${escapeHtml(it.tag)}</span></div>`;
                }).join('')}
              </div>
            </section>`;
        }).join('');

      const customList = state.customGroceries.filter((it) => !q || it.name.toLowerCase().includes(q));
      const customHtml = customList.length > 0 ? `<section class="block-section"><div class="block-header"><h2 class="block-title"><span class="accent-bar"></span>Meus Alimentos</h2></div><div class="grocery-group">${customList.map((it) => { const isChecked = !!state.groceryChecked[it.id]; return `<div class="grocery-item ${isChecked ? 'checked' : ''}" data-action="toggle-grocery" data-gid="${it.id}"><div class="grocery-left"><span class="grocery-check">${isChecked ? '✓' : ''}</span><div><span class="grocery-name">${escapeHtml(it.name)}</span></div></div><button class="icon-btn" data-action="del-custom-grocery" data-gid="${it.id}">🗑</button></div>`; }).join('')}</div></section>` : '';
      const pctG = allGroceries.length ? Math.round((checkedGroceries / allGroceries.length) * 100) : 0;

      return `
        ${subTabs}
        <section class="panel">
          <div class="panel-title"><span>🛒 Alimentos Bons &amp; Baratos</span><span class="badge badge-yoga">${checkedGroceries}/${allGroceries.length}</span></div>
          <div class="progress-track"><div class="progress-fill yoga-fill" style="width:${pctG}%"></div></div>
          <div class="form-grid">
            <input type="text" id="newGroceryInput" class="set-input" placeholder="Novo alimento..." style="text-align:left;padding:0 11px;height:40px" />
            <button class="btn btn-primary btn-sm" data-action="add-custom-grocery">+ Adicionar</button>
          </div>
        </section>
        <input type="search" id="grocerySearchInput" class="search-input" placeholder="Buscar alimento..." value="${escapeHtml(grocerySearch)}" />
        <div class="mode-bar">${catChips.map((c) => `<button class="chip ${groceryFilter === c.id ? 'active' : ''}" data-action="grocery-filter" data-filter="${c.id}">${escapeHtml(c.label)}</button>`).join('')}</div>
        ${categoriesHtml}${customHtml}
        <button class="btn btn-full" data-action="clear-grocery-checks">↺ Desmarcar checklist</button>`;
    }

    const kcalPct = Math.min(100, Math.round((consumed.kcal / Math.max(1, targetM.kcal)) * 100));
    const protPct = Math.min(100, Math.round((consumed.protein / Math.max(1, targetM.protein)) * 100));
    const carbPct = Math.min(100, Math.round((consumed.carbs / Math.max(1, targetM.carbs)) * 100));
    const fatPct = Math.min(100, Math.round((consumed.fat / Math.max(1, targetM.fat)) * 100));

    const mealsHtml = DATA.MEAL_PLAN.map((meal) => {
      const isDone = !!state.mealsDone[meal.id];
      return `
        <article class="meal-card ${isDone ? 'done' : ''}">
          <div class="meal-head">
            <div><span class="meal-time">${escapeHtml(meal.time)}</span><h3 class="meal-title">${escapeHtml(meal.title)}</h3><p class="ex-meta">${escapeHtml(meal.macros)}</p></div>
            <button class="set-check" style="${isDone ? 'background:var(--lime);color:#06111d;border-color:var(--lime)' : ''}" data-action="toggle-meal" data-meal="${meal.id}">${isDone ? '✓' : '○'}</button>
          </div>
          <ul class="meal-items">${meal.items.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}</ul>
          <div class="meal-swap">💡 <strong>Troca barata:</strong> ${escapeHtml(meal.swap)}</div>
        </article>`;
    }).join('');

    const extrasHtml = (state.extraMealsToday || []).map((em) => `
      <div class="log-item">
        <div><strong>${escapeHtml(em.name)}</strong><span>${em.kcal} kcal • ${em.p}g P • ${em.c}g C • ${em.f}g G</span></div>
        <button class="icon-btn" data-action="del-extra-meal" data-id="${em.id}">🗑</button>
      </div>`).join('');

    return `
      ${subTabs}
      <section class="panel">
        <div class="panel-title"><span>🥗 Macros Consumidos Hoje</span><span class="badge badge-cheap">${consumed.kcal} / ${targetM.kcal} kcal</span></div>
        <div class="macro-bar-row">
          <div class="macro-mini-bar"><div class="progress-meta"><span>Calorias</span><span>${consumed.kcal} / ${targetM.kcal} kcal (${kcalPct}%)</span></div><div class="progress-track"><div class="progress-fill" style="width:${kcalPct}%"></div></div></div>
          <div class="macro-mini-bar"><div class="progress-meta"><span>Proteína</span><span>${consumed.protein}g / ${targetM.protein}g</span></div><div class="progress-track"><div class="progress-fill yoga-fill" style="width:${protPct}%"></div></div></div>
          <div class="macro-mini-bar"><div class="progress-meta"><span>Carboidrato</span><span>${consumed.carbs}g / ${targetM.carbs}g</span></div><div class="progress-track"><div class="progress-fill cardio-fill" style="width:${carbPct}%"></div></div></div>
          <div class="macro-mini-bar"><div class="progress-meta"><span>Gordura</span><span>${consumed.fat}g / ${targetM.fat}g</span></div><div class="progress-track"><div class="progress-fill" style="width:${fatPct}%;background:var(--calistenia)"></div></div></div>
        </div>

        <div class="water-bar">
          <div>
            <strong style="font-size:12.5px">💧 ${(state.waterMl / 1000).toFixed(2)}L / ${(state.waterGoalMl / 1000).toFixed(1)}L</strong>
            <div class="progress-track" style="margin-top:5px;width:135px"><div class="progress-fill" style="width:${waterPct}%"></div></div>
          </div>
          <div style="display:flex;gap:4px">
            <button class="btn btn-sm" data-action="add-water" data-ml="-250">−250</button>
            <button class="btn btn-sm" data-action="add-water" data-ml="250">+250</button>
            <button class="btn btn-sm btn-primary" data-action="add-water" data-ml="500">+500</button>
          </div>
        </div>
      </section>

      <section class="block-section">
        <div class="block-header"><h2 class="block-title"><span class="accent-bar"></span>Refeições Econômicas do Dia</h2><button class="text-btn" data-action="reset-day-diet">Zerar hoje</button></div>
        ${mealsHtml}
      </section>

      <section class="panel">
        <div class="panel-title"><span>➕ Adicionar Lanche / Extra Rápido</span></div>
        <div class="field"><input type="text" id="extraMealName" placeholder="Ex: Vitamina de banana + aveia / 2 ovos" /></div>
        <div class="form-grid three">
          <div class="field"><label>Kcal</label><input type="number" id="extraMealKcal" placeholder="250" /></div>
          <div class="field"><label>Prot (g)</label><input type="number" id="extraMealP" placeholder="18" /></div>
          <div class="field"><label>Carbo (g)</label><input type="number" id="extraMealC" placeholder="30" /></div>
        </div>
        <button class="btn btn-sm btn-primary btn-full" data-action="add-extra-meal">+ Somar nos Macros de Hoje</button>
        ${extrasHtml ? `<div class="log-list">${extrasHtml}</div>` : ''}
      </section>`;
  }

  // ===== SVG CHARTS =====
  function renderSvgBarChart(items, color, unit) {
    if (!items || items.length === 0) return '<p class="empty-state" style="padding:10px">Conclua treinos para ver seu gráfico crescer aqui!</p>';
    const maxV = Math.max(...items.map((x) => x.val), 1);
    const barW = Math.floor(260 / Math.max(items.length, 5)) - 4;
    const gap = Math.floor(280 / Math.max(items.length, 1));
    const bars = items.map((it, idx) => {
      const h = Math.max(4, Math.round((it.val / maxV) * 68));
      const x = 10 + idx * gap + Math.max(0, (gap - barW) / 2);
      return `<rect x="${x.toFixed(1)}" y="${78 - h}" width="${Math.min(28, barW)}" height="${h}" rx="4" fill="${color}" opacity="0.9" /><text x="${(x + Math.min(28, barW) / 2).toFixed(1)}" y="92" fill="#9fb2c8" font-size="8" text-anchor="middle">${escapeHtml(it.label)}</text>`;
    }).join('');
    return `<div class="svg-chart-wrap"><svg viewBox="0 0 300 98" width="100%" height="106" preserveAspectRatio="none">${bars}</svg><div class="chart-legend"><span>Máx: ${maxV.toLocaleString('pt-BR')} ${unit}</span><span>Últimos ${items.length} registros</span></div></div>`;
  }

  function renderSvgLineChart(points, color, unit) {
    if (!points || points.length === 0) return '<p class="empty-state" style="padding:10px">Sem dados registrados ainda.</p>';
    if (points.length === 1) return `<p class="ex-meta">1º registro em <strong>${points[0].label}</strong>: <strong>${points[0].val} ${unit}</strong>.</p>`;
    const vals = points.map((p) => p.val);
    const minV = Math.min(...vals), maxV = Math.max(...vals), span = Math.max(1, maxV - minV);
    const coords = points.map((p, i) => ({ x: 14 + (i / (points.length - 1)) * 272, y: 72 - ((p.val - minV) / span) * 56 }));
    const poly = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
    const dots = coords.map((c) => `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="3.6" fill="${color}" />`).join('');
    const delta = vals[vals.length - 1] - vals[0];
    return `<div class="svg-chart-wrap"><svg viewBox="0 0 300 86" width="100%" height="96" preserveAspectRatio="none"><polyline fill="none" stroke="${color}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" points="${poly}" />${dots}</svg><div class="chart-legend"><span>Início: ${vals[0]} ${unit}</span><span>Atual: ${vals[vals.length - 1]} ${unit} (${delta >= 0 ? '+' : ''}${Number(delta.toFixed(1))})</span></div></div>`;
  }

  // ===== TAB 5: HUB (AGENDA + GRÁFICOS/RESET/STORAGE + MÍDIA + MÁQUINAS) =====
  function renderCalendarSubTab(seg) {
    const firstDay = new Date(calYear, calMonth, 1);
    const startWeekday = firstDay.getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const monthName = firstDay.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    const streak = computeStreak();

    let monthActiveDays = 0;
    const cells = [];
    for (let i = 0; i < startWeekday; i++) cells.push('<div class="cal-cell empty"></div>');

    for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
      const dKey = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
      const rec = state.dailyHistory[dKey];
      const hasAny = rec && (rec.strength || rec.cardio || rec.lutas || rec.yoga || rec.dieta);
      if (rec && (rec.strength || rec.cardio || rec.lutas || rec.yoga)) monthActiveDays += 1;
      const dots = [];
      if (rec?.strength) dots.push('<span class="cal-dot f"></span>');
      if (rec?.cardio) dots.push('<span class="cal-dot c"></span>');
      if (rec?.lutas) dots.push('<span class="cal-dot l"></span>');
      if (rec?.yoga) dots.push('<span class="cal-dot y"></span>');
      if (rec?.dieta) dots.push('<span class="cal-dot d"></span>');
      cells.push(`<button class="cal-cell ${dKey === todayKey ? 'today' : ''} ${dKey === selectedCalDate ? 'selected' : ''} ${hasAny ? 'has-activity' : ''}" data-action="cal-select" data-date="${dKey}">${dKey === todayKey ? '<span class="cal-today-tag"></span>' : ''}<span class="cal-num">${dayNum}</span><div class="cal-dots">${dots.join('')}</div></button>`);
    }

    const selRec = ensureDayRecord(selectedCalDate);
    return `
      ${seg}
      <section class="panel">
        <div class="cal-header">
          <button class="icon-btn" data-action="cal-prev">‹</button>
          <div style="text-align:center"><div class="cal-month-title">${escapeHtml(monthName)}</div><div class="ex-meta">🔥 Sequência: <strong>${streak}d</strong> • Ativos: <strong>${monthActiveDays}</strong></div></div>
          <div style="display:flex;gap:5px"><button class="btn btn-sm" data-action="cal-today">Hoje</button><button class="icon-btn" data-action="cal-next">›</button></div>
        </div>
        <div><div class="cal-weekdays"><span>Dom</span><span>Seg</span><span>Ter</span><span>Qua</span><span>Qui</span><span>Sex</span><span>Sáb</span></div><div class="cal-grid">${cells.join('')}</div></div>
        <div style="display:flex;gap:10px;font-size:10.5px;color:var(--text-muted);justify-content:center;flex-wrap:wrap"><span>🔵 Força</span><span>🟠 Cardio</span><span>🔴 Lutas</span><span>🟢 Yoga</span><span>🟩 Dieta</span></div>
      </section>

      <section class="panel">
        <div class="panel-title"><span>📌 ${formatDateBR(selectedCalDate)} ${selectedCalDate === todayKey ? '(HOJE)' : ''}</span><span class="badge badge-academia">Auto + Manual</span></div>
        <div class="day-log-toggles">
          <button class="toggle-tag ${selRec.strength ? 'on-f' : ''}" data-action="cal-toggle" data-date="${selectedCalDate}" data-field="strength">🔵 Força</button>
          <button class="toggle-tag ${selRec.cardio ? 'on-c' : ''}" data-action="cal-toggle" data-date="${selectedCalDate}" data-field="cardio">🟠 Cardio</button>
          <button class="toggle-tag ${selRec.lutas ? 'on-l' : ''}" data-action="cal-toggle" data-date="${selectedCalDate}" data-field="lutas">🔴 Lutas</button>
          <button class="toggle-tag ${selRec.yoga ? 'on-y' : ''}" data-action="cal-toggle" data-date="${selectedCalDate}" data-field="yoga">🟢 Yoga</button>
          <button class="toggle-tag ${selRec.dieta ? 'on-d' : ''}" data-action="cal-toggle" data-date="${selectedCalDate}" data-field="dieta">🟩 Dieta</button>
        </div>
        ${(selRec.setsDone || selRec.volumeKg || selRec.bwReps || selRec.cardioMin) ? `
          <div class="macro-grid">
            <div class="macro-pill"><strong style="color:var(--accent)">${selRec.setsDone || 0}</strong><span>Séries</span></div>
            <div class="macro-pill"><strong style="color:var(--lime)">${selRec.volumeKg || 0}</strong><span>Vol. kg</span></div>
            <div class="macro-pill"><strong style="color:var(--calistenia)">${selRec.bwReps || 0}</strong><span>Reps PC</span></div>
            <div class="macro-pill"><strong style="color:var(--cardio)">${selRec.cardioMin || 0}m</strong><span>Cardio</span></div>
          </div>` : ''}
        ${selRec.exercises && selRec.exercises.length > 0 ? `<p class="ex-meta"><strong>Feitos:</strong> ${escapeHtml(selRec.exercises.join(', '))}</p>` : ''}
        <div class="field"><label>Anotação do dia</label><input type="text" id="calDayNoteInput" data-date="${selectedCalDate}" value="${escapeHtml(selRec.note || '')}" placeholder="Ex: Aumentei carga no supino, 5 rolas bons..." /></div>
      </section>`;
  }

  function renderHubView() {
    const seg = `
      <div class="segmented four">
        <button class="seg-btn ${hubSubTab === 'calendario' ? 'active' : ''}" data-action="hub-sub" data-sub="calendario">📅 Agenda</button>
        <button class="seg-btn ${hubSubTab === 'progresso' ? 'active' : ''}" data-action="hub-sub" data-sub="progresso">📈 Gráficos</button>
        <button class="seg-btn ${hubSubTab === 'biblioteca' ? 'active' : ''}" data-action="hub-sub" data-sub="biblioteca">🎬 Mídia</button>
        <button class="seg-btn ${hubSubTab === 'maquinas' ? 'active' : ''}" data-action="hub-sub" data-sub="maquinas">🛠️ Máq.</button>
      </div>`;

    if (hubSubTab === 'calendario') return renderCalendarSubTab(seg);

    if (hubSubTab === 'maquinas') {
      const allEx = Object.values(getAllExercises());
      const q = machineSearch.trim().toLowerCase();
      const filtered = allEx.filter((ex) => !q || ex.name.toLowerCase().includes(q) || ex.muscle.toLowerCase().includes(q));
      const disabledCount = Object.keys(state.disabledExercises).filter((k) => state.disabledExercises[k]).length;
      return `
        ${seg}
        <section class="panel"><div class="panel-title"><span>🛠️ Minhas Máquinas &amp; Exercícios</span><span class="badge badge-academia">${allEx.length - disabledCount} ativos</span></div><button class="btn btn-primary btn-full" data-action="open-add-machine">+ Cadastrar Nova Máquina / Peso Corporal</button></section>
        <input type="search" id="machineSearchInput" class="search-input" placeholder="Buscar máquina ou exercício..." value="${escapeHtml(machineSearch)}" />
        <div class="block-section">
          ${filtered.map((ex) => {
            const isOff = !!state.disabledExercises[ex.id];
            return `<div class="machine-row ${isOff ? 'disabled' : ''}"><div style="min-width:0"><strong style="font-size:13px">${escapeHtml(ex.name)}</strong><div class="ex-meta">${DATA.MODALITY_LABELS[ex.modality]} • ${ex.kind === 'bodyweight' ? '🤸 Peso Corporal' : ex.muscle}</div></div><div style="display:flex;gap:6px;align-items:center;flex-shrink:0">${ex.isCustomMachine ? `<button class="icon-btn" data-action="del-custom-machine" data-ex="${ex.id}">🗑</button>` : ''}<button class="switch-pill ${isOff ? '' : 'on'}" data-action="toggle-machine" data-ex="${ex.id}">${isOff ? 'OFF' : 'ON'}</button></div></div>`;
          }).join('')}
        </div>`;
    }

    if (hubSubTab === 'biblioteca') {
      const clipCount = Object.keys(DATA.VIDEO_CLIPS || {}).length;
      const exListAll = Object.values(getAllExercises()).filter((ex) => !state.disabledExercises[ex.id]);
      const libTabs = `<div class="segmented"><button class="seg-btn ${libSubTab === 'gifs' ? 'active' : ''}" data-action="lib-sub" data-sub="gifs">GIFs (${exListAll.length})</button><button class="seg-btn ${libSubTab === 'clips' ? 'active' : ''}" data-action="lib-sub" data-sub="clips">MP4 (${clipCount})</button><button class="seg-btn ${libSubTab === 'yoga' ? 'active' : ''}" data-action="lib-sub" data-sub="yoga">Yoga (${DATA.YOGA_FLEX.length})</button></div>`;

      if (libSubTab === 'clips') {
        const catChips = [{ id: 'todos', label: 'Todos (24)' }, { id: 'alongamento', label: 'Alongamentos (14)' }, { id: 'yoga_solo', label: 'Yoga Solo (6)' }, { id: 'corda', label: 'Corda & Corrida (4)' }];
        const clips = Object.values(DATA.VIDEO_CLIPS || {}).filter((c) => clipFilter === 'todos' || c.category === clipFilter);
        return `${seg}${libTabs}<div class="mode-bar">${catChips.map((f) => `<button class="chip ${clipFilter === f.id ? 'active' : ''}" data-action="clip-filter" data-filter="${f.id}">${f.label}</button>`).join('')}</div><div class="clip-row">${clips.map((c) => { const done = !!state.clipsDone[c.id]; return `<div class="clip-card ${done ? 'done' : ''}" data-action="play-clip" data-clip="${c.id}"><div class="clip-card-head"><span class="clip-play-pill">▶ MP4 • ${escapeHtml(c.duration)}</span><button class="text-btn" style="padding:2px 5px;font-size:13px" data-action="toggle-clip" data-clip="${c.id}">${done ? '✓' : '○'}</button></div><div class="clip-title">${escapeHtml(c.title)}</div><div class="clip-focus">${escapeHtml(c.focus)}</div></div>`; }).join('')}</div>`;
      }

      if (libSubTab === 'yoga') {
        const doneCount = DATA.YOGA_FLEX.filter((y) => state.yogaDone[y.id]).length;
        const modules = [...new Set(DATA.YOGA_FLEX.map((y) => y.module))];
        return `${seg}${libTabs}<section class="panel"><div class="panel-title"><span>🧘 Yoga Flex (Drive)</span><span class="badge badge-yoga">${doneCount}/${DATA.YOGA_FLEX.length}</span></div></section>${modules.map((mod) => `<section class="block-section"><div class="block-header"><h2 class="block-title yoga"><span class="accent-bar"></span>${escapeHtml(mod)}</h2></div>${DATA.YOGA_FLEX.filter((y) => y.module === mod).map((y) => { const isDone = !!state.yogaDone[y.id]; return `<div class="yoga-card ${isDone ? 'done' : ''}"><div class="yoga-top"><div><span class="badge badge-yoga">${y.duration}</span><h3 class="yoga-title" style="margin-top:4px">${escapeHtml(y.title)}</h3><p class="ex-meta">${escapeHtml(y.focus)}</p></div><button class="set-check" style="${isDone ? 'background:var(--yoga);color:#06111d;border-color:var(--yoga)' : ''}" data-action="toggle-yoga" data-yoga="${y.id}">${isDone ? '✓' : '○'}</button></div><div class="yoga-actions"><button class="btn btn-sm btn-yoga" data-action="play-yoga" data-yoga="${y.id}">▶ Assistir Agora</button><button class="btn btn-sm" data-action="play-yoga-drive" data-yoga="${y.id}">☁️ Via Drive</button></div></div>`; }).join('')}</section>`).join('')}`;
      }

      const filters = [
        { id: 'todos', label: 'Todos' }, { id: 'academia', label: 'Academia' }, { id: 'calistenia', label: 'Calistenia' },
        { id: 'lutas', label: 'Lutas' }, { id: 'crossfit', label: 'CrossFit' }, { id: 'corrida', label: 'Corrida' }, { id: 'cardio', label: 'Cardio' }, { id: 'mobilidade', label: 'Mobilidade' }
      ];
      const q = libSearch.trim().toLowerCase();
      const list = exListAll.filter((ex) => (libFilter === 'todos' || ex.modality === libFilter) && (!q || ex.name.toLowerCase().includes(q) || ex.muscle.toLowerCase().includes(q)));
      return `${seg}${libTabs}<input type="search" id="libSearchInput" class="search-input" placeholder="Buscar exercício, luta ou máquina..." value="${escapeHtml(libSearch)}" /><div class="mode-bar">${filters.map((f) => `<button class="chip ${libFilter === f.id ? 'active' : ''}" data-action="lib-filter" data-filter="${f.id}">${f.label}</button>`).join('')}</div><div class="lib-grid">${list.map((ex) => `<div class="lib-card" data-action="open-gif" data-ex="${ex.id}"><div class="lib-card-img">${ex.gif ? `<img src="${getThumbUrl(ex.gif)}" alt="${escapeHtml(ex.name)}" loading="lazy" />` : `<div style="display:grid;place-items:center;height:100%;font-size:32px;background:var(--card-2)">🏋️</div>`}</div><div class="lib-card-body"><span class="badge badge-${ex.modality}" style="align-self:flex-start">${DATA.MODALITY_LABELS[ex.modality]}</span><h3 class="lib-card-title">${escapeHtml(ex.name)}</h3><p class="lib-card-muscle">${escapeHtml(ex.muscle)}</p></div></div>`).join('')}</div>`;
    }

    // Progresso + Gráficos + Timers Config + Storage & Reset Center
    let totalSetsDone = 0, totalVolumeKg = 0, totalBwReps = 0;
    Object.entries(state.setsData).forEach(([key, sets]) => {
      const ex = getExercise(key.split(':')[1]);
      sets.forEach((s) => {
        if (!s.done) return;
        totalSetsDone += 1;
        if (ex && ex.kind === 'bodyweight') totalBwReps += parseInt(String(s.col1), 10) || 0;
        else if (ex && ex.kind === 'strength') totalVolumeKg += (parseFloat(String(s.col1).replace(',', '.')) || 0) * (parseInt(String(s.col2), 10) || 0);
      });
    });

    const cardioStats = getWeeklyCardioStats();
    const streak = computeStreak();
    const chartableExs = Object.values(getAllExercises()).filter((e) => e.kind === 'strength' || e.kind === 'bodyweight');
    if (!getExercise(selectedChartExId) && chartableExs.length) selectedChartExId = chartableExs[0].id;
    const selEx = getExercise(selectedChartExId);
    const exHist = state.exerciseHistory[selectedChartExId] || [];
    const exPoints = exHist.slice(-10).map((h) => ({ label: h.date.slice(5).replace('-', '/'), val: selEx && selEx.kind === 'bodyweight' ? h.maxReps : h.maxKg })).filter((p) => p.val > 0);
    const exPr = getExercisePR(selectedChartExId);

    const histDates = Object.keys(state.dailyHistory).sort().slice(-10);
    const volBars = histDates.map((d) => ({ label: d.slice(8), val: state.dailyHistory[d].volumeKg || 0 })).filter((x) => x.val > 0);
    const cardioBars = state.cardioLogs.slice(-10).map((l) => ({ label: l.date, val: Number(l.minutes) || 0 }));
    const weightPts = state.weightLogs.slice(-12).map((w) => ({ label: w.date, val: Number(w.kg) }));

    return `
      ${seg}
      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-label">Sequência</div><div class="kpi-value accent">🔥 ${streak}d</div><div class="kpi-sub">${totalSetsDone} séries</div></div>
        <div class="kpi-card"><div class="kpi-label">Cardio</div><div class="kpi-value cardio">${cardioStats.loggedMin}m</div><div class="kpi-sub">${cardioStats.loggedKm.toFixed(1)} km</div></div>
        <div class="kpi-card"><div class="kpi-label">Força (kg)</div><div class="kpi-value">${totalVolumeKg.toLocaleString('pt-BR')}</div><div class="kpi-sub">Volume total</div></div>
        <div class="kpi-card"><div class="kpi-label">Peso Corporal</div><div class="kpi-value yoga">${totalBwReps}</div><div class="kpi-sub">Reps sem máquina</div></div>
      </div>

      <section class="panel">
        <div class="panel-title"><span>🏆 Desenvolvimento por Exercício</span><span class="badge badge-cheap">${selEx?.kind === 'bodyweight' ? `PR: ${exPr.bestReps} reps` : `PR: ${exPr.bestKg} kg`}</span></div>
        <div class="field"><select id="chartExSelect">${chartableExs.map((e) => `<option value="${e.id}" ${e.id === selectedChartExId ? 'selected' : ''}>${e.kind === 'bodyweight' ? '🤸 ' : '🏋️ '}${escapeHtml(e.name)}</option>`).join('')}</select></div>
        ${renderSvgLineChart(exPoints, selEx?.kind === 'bodyweight' ? '#a78bfa' : '#38bdf8', selEx?.kind === 'bodyweight' ? 'reps' : 'kg')}
      </section>

      <section class="panel"><div class="panel-title"><span>📊 Volume de Força (kg/dia)</span></div>${renderSvgBarChart(volBars, '#38bdf8', 'kg')}</section>
      <section class="panel"><div class="panel-title"><span>🏃 Evolução de Cardio (min)</span></div>${renderSvgBarChart(cardioBars, '#fb923c', 'min')}</section>

      <section class="panel">
        <div class="panel-title"><span>⚖️ Peso Corporal</span></div>
        ${renderSvgLineChart(weightPts, '#4ade80', 'kg')}
        <div class="form-grid">
          <input type="number" step="0.1" id="bodyWeightInput" class="set-input" placeholder="Ex: 78.5 kg" style="text-align:left;padding:0 11px;height:40px" />
          <button class="btn btn-primary btn-sm" data-action="save-weight">Registrar Peso</button>
        </div>
      </section>

      <section class="panel">
        <div class="panel-title"><span>📈 Trajetória de 8 Semanas</span><span class="badge badge-academia">S${state.currentWeek}/8</span></div>
        <div class="week-stepper">${[1,2,3,4,5,6,7,8].map((w) => `<button class="week-btn ${state.currentWeek === w ? 'active' : ''}" data-action="set-week" data-week="${w}">S${w}</button>`).join('')}</div>
        <div class="phase-list">${(DATA.EIGHT_WEEK_PLAN || []).map((p) => { const isCur = p.weeks.includes(state.currentWeek); return `<div class="phase-card ${isCur ? 'current' : ''}"><span class="meal-time">${escapeHtml(p.label)} ${isCur ? '• ATUAL' : ''}</span><h4>${escapeHtml(p.title)}</h4><p>${escapeHtml(p.text)}</p>${isCur ? `<ul>${p.list.map((li) => `<li>${escapeHtml(li)}</li>`).join('')}</ul>` : ''}</div>`; }).join('')}</div>
      </section>

      <section class="panel">
        <div class="panel-title"><span>⚙️ Configurações de Timers &amp; Cargas</span></div>
        <div class="settings-row"><span>🔊 Som dos timers</span><button class="switch-pill ${state.timerPrefs.sound ? 'on' : ''}" data-action="toggle-pref" data-pref="sound">${state.timerPrefs.sound ? 'ON' : 'OFF'}</button></div>
        <div class="settings-row"><span>📳 Vibração</span><button class="switch-pill ${state.timerPrefs.vibrate ? 'on' : ''}" data-action="toggle-pref" data-pref="vibrate">${state.timerPrefs.vibrate ? 'ON' : 'OFF'}</button></div>
        <div class="settings-row"><span>⏱ Auto-descanso ao marcar série</span><button class="switch-pill ${state.timerPrefs.autoRest ? 'on' : ''}" data-action="toggle-pref" data-pref="autoRest">${state.timerPrefs.autoRest ? 'ON' : 'OFF'}</button></div>
        <div class="settings-row"><span>🏋️ Passo dos botões −/+</span><button class="switch-pill on" data-action="cycle-load-step">±${state.timerPrefs.loadStep} kg</button></div>
      </section>

      <section class="panel">
        <div class="panel-title"><span>💾 Armazenamento Local no Celular</span><span class="badge badge-cheap">${getStorageSizeKB()} KB</span></div>
        <div class="storage-pill">
          <span>✅ Salvo em <strong>LocalStorage + IndexedDB</strong>${state.lastSavedAt ? ` (${state.lastSavedAt})` : ''}</span>
          <span class="badge badge-yoga">${storagePersistent ? 'Blindado' : 'Ativo'}</span>
        </div>
        <div class="form-grid">
          <button class="btn btn-sm" data-action="export-backup">⬇ Exportar JSON</button>
          <button class="btn btn-sm" data-action="import-backup">⬆ Importar JSON</button>
        </div>
        <button class="btn btn-sm btn-full" data-action="copy-backup">📋 Copiar Backup p/ WhatsApp / Notas</button>
      </section>

      <section class="panel" style="border-color: rgba(239,68,68,0.35);">
        <div class="panel-title"><span>↺ Central de Reset (Timers &amp; Dados)</span></div>
        <div class="form-grid">
          <button class="btn btn-sm" data-action="reset-all-timers">↺ Resetar Timers</button>
          <button class="btn btn-sm" data-action="new-week">🔄 Nova Semana</button>
        </div>
        <button class="btn btn-sm btn-danger btn-full" data-action="reset-all-data">🗑️ Apagar TODOS os Dados (Reset de Fábrica)</button>
      </section>`;
  }

  // ===== Cardio & Fight Timers =====
  function configureCardioMode(mode) {
    stopCardioTimer();
    cTimer.mode = mode; cTimer.phase = 'ready'; cTimer.currentRound = 1; cTimer.amrapCount = 0; cTimer.elapsed = 0; cTimer.accumMs = 0;
    if (mode === 'tabata') { cTimer.workSec = 20; cTimer.restSec = 10; cTimer.rounds = 8; cTimer.secondsLeft = 20; }
    else if (mode === 'hiit') { cTimer.workSec = 40; cTimer.restSec = 20; cTimer.rounds = 10; cTimer.secondsLeft = 40; }
    else if (mode === 'emom') { cTimer.secondsLeft = 60; }
    else if (mode === 'amrap') { cTimer.secondsLeft = cTimer.amrapMin * 60; }
    else cTimer.secondsLeft = 0;
    render();
  }

  function stopCardioTimer() {
    if (cTimer.running && cTimer.mode === 'stopwatch') cTimer.accumMs += Date.now() - cTimer.startMs;
    cTimer.running = false; clearInterval(cTimer.interval); cTimer.interval = null;
  }

  function toggleCardioTimer() {
    if (cTimer.running) { stopCardioTimer(); render(); return; }
    if (cTimer.phase === 'ready' || cTimer.phase === 'done') {
      const wEl = document.getElementById('cfgWork'), rEl = document.getElementById('cfgRest'), rndEl = document.getElementById('cfgRounds');
      const emEl = document.getElementById('cfgEmom'), amEl = document.getElementById('cfgAmrap');
      if (wEl) cTimer.workSec = Math.max(5, parseInt(wEl.value, 10) || 40);
      if (rEl) cTimer.restSec = Math.max(5, parseInt(rEl.value, 10) || 20);
      if (rndEl) cTimer.rounds = Math.max(1, parseInt(rndEl.value, 10) || 10);
      if (emEl) cTimer.emomMin = Math.max(1, parseInt(emEl.value, 10) || 12);
      if (amEl) cTimer.amrapMin = Math.max(1, parseInt(amEl.value, 10) || 20);
      cTimer.currentRound = 1; cTimer.phase = 'work';
      if (cTimer.mode === 'hiit' || cTimer.mode === 'tabata') cTimer.secondsLeft = cTimer.workSec;
      else if (cTimer.mode === 'emom') cTimer.secondsLeft = 60;
      else if (cTimer.mode === 'amrap') cTimer.secondsLeft = cTimer.amrapMin * 60;
      beep(1040, 0.22, 0.24);
    }
    cTimer.startMs = Date.now(); cTimer.endMs = Date.now() + cTimer.secondsLeft * 1000; cTimer.lastBeepSec = -1; cTimer.running = true;
    render();
    cTimer.interval = setInterval(() => {
      if (!cTimer.running) return;
      if (cTimer.mode === 'stopwatch') {
        cTimer.elapsed = Math.floor((cTimer.accumMs + (Date.now() - cTimer.startMs)) / 1000);
        const big = document.getElementById('cTimerBig'); if (big) big.textContent = formatMMSS(cTimer.elapsed);
        return;
      }
      cTimer.secondsLeft = Math.max(0, Math.ceil((cTimer.endMs - Date.now()) / 1000));
      if (cTimer.secondsLeft <= 3 && cTimer.secondsLeft > 0 && cTimer.secondsLeft !== cTimer.lastBeepSec) { cTimer.lastBeepSec = cTimer.secondsLeft; beep(700, 0.08, 0.14); }
      if (cTimer.secondsLeft <= 0) {
        cTimer.lastBeepSec = -1;
        if (cTimer.mode === 'hiit' || cTimer.mode === 'tabata') {
          if (cTimer.phase === 'work') {
            if (cTimer.currentRound >= cTimer.rounds) { cTimer.phase = 'done'; stopCardioTimer(); beep(1320, 0.4, 0.25); vibrate([150, 80, 150]); ensureDayRecord(getDateKey()).cardio = true; saveState(); showToast('HIIT concluído! 🔥'); render(); return; }
            cTimer.phase = 'rest'; cTimer.secondsLeft = cTimer.restSec; cTimer.endMs = Date.now() + cTimer.restSec * 1000; beep(520, 0.22, 0.2); vibrate(90);
          } else {
            cTimer.currentRound += 1; cTimer.phase = 'work'; cTimer.secondsLeft = cTimer.workSec; cTimer.endMs = Date.now() + cTimer.workSec * 1000; beep(1080, 0.24, 0.24); vibrate(120);
          }
        } else if (cTimer.mode === 'emom') {
          if (cTimer.currentRound >= cTimer.emomMin) { cTimer.phase = 'done'; stopCardioTimer(); beep(1320, 0.4, 0.25); showToast('EMOM concluído!'); render(); return; }
          cTimer.currentRound += 1; cTimer.secondsLeft = 60; cTimer.endMs = Date.now() + 60000; beep(1080, 0.25, 0.24);
        } else if (cTimer.mode === 'amrap') {
          cTimer.phase = 'done'; stopCardioTimer(); beep(1320, 0.45, 0.26); showToast(`AMRAP concluído! ${cTimer.amrapCount} rounds!`); render(); return;
        }
        render(); return;
      }
      const big = document.getElementById('cTimerBig'); if (big) big.textContent = formatMMSS(cTimer.secondsLeft);
    }, 250);
  }

  function configureFightTimer(artId) {
    stopFightTimer();
    const art = DATA.COMBAT_ARTS[artId] || DATA.COMBAT_ARTS.boxe;
    fightTimer.roundSec = art.roundSec; fightTimer.restSec = art.restSec; fightTimer.rounds = art.rounds;
    fightTimer.currentRound = 1; fightTimer.phase = 'ready'; fightTimer.secondsLeft = art.roundSec; fightTimer.warned10 = false;
  }

  function stopFightTimer() { fightTimer.running = false; clearInterval(fightTimer.interval); fightTimer.interval = null; }

  function toggleFightTimer() {
    if (fightTimer.running) { stopFightTimer(); render(); return; }
    if (fightTimer.phase === 'ready' || fightTimer.phase === 'done') {
      const rEl = document.getElementById('fCfgRound'), dEl = document.getElementById('fCfgRest'), nEl = document.getElementById('fCfgCount');
      if (rEl) fightTimer.roundSec = Math.max(30, parseInt(rEl.value, 10) || 180);
      if (dEl) fightTimer.restSec = Math.max(15, parseInt(dEl.value, 10) || 60);
      if (nEl) fightTimer.rounds = Math.max(1, parseInt(nEl.value, 10) || 6);
      fightTimer.currentRound = 1; fightTimer.phase = 'work'; fightTimer.secondsLeft = fightTimer.roundSec; fightTimer.warned10 = false;
      beep(920, 0.35, 0.26); vibrate([120, 60, 120]);
    }
    fightTimer.endMs = Date.now() + fightTimer.secondsLeft * 1000; fightTimer.running = true;
    render();
    fightTimer.interval = setInterval(() => {
      if (!fightTimer.running) return;
      fightTimer.secondsLeft = Math.max(0, Math.ceil((fightTimer.endMs - Date.now()) / 1000));
      if (fightTimer.secondsLeft <= 10 && fightTimer.secondsLeft > 0 && fightTimer.phase === 'work' && !fightTimer.warned10) {
        fightTimer.warned10 = true; beep(780, 0.1, 0.2); setTimeout(() => beep(780, 0.1, 0.2), 180);
      }
      if (fightTimer.secondsLeft <= 0) {
        fightTimer.warned10 = false;
        if (fightTimer.phase === 'work') {
          if (fightTimer.currentRound >= fightTimer.rounds) { fightTimer.phase = 'done'; stopFightTimer(); beep(1180, 0.5, 0.28); vibrate([200, 100, 200]); ensureDayRecord(getDateKey()).lutas = true; saveState(); showToast('Fim dos rounds! Marcado no calendário 🥊'); render(); return; }
          fightTimer.phase = 'rest'; fightTimer.secondsLeft = fightTimer.restSec; fightTimer.endMs = Date.now() + fightTimer.restSec * 1000; beep(480, 0.35, 0.22); vibrate(140);
        } else {
          fightTimer.currentRound += 1; fightTimer.phase = 'work'; fightTimer.secondsLeft = fightTimer.roundSec; fightTimer.endMs = Date.now() + fightTimer.roundSec * 1000; beep(980, 0.35, 0.26); vibrate([120, 60, 120]);
        }
        render(); return;
      }
      const big = document.getElementById('fightTimerBig'); if (big) big.textContent = formatMMSS(fightTimer.secondsLeft);
    }, 250);
  }

  // ===== Combat 60 FPS Animator Studio Lifecycle =====
  function unmountInlineCombatPlayer() {
    if (inlineCombatPlayer) {
      inlineCombatPlayer.destroy();
      inlineCombatPlayer = null;
    }
  }

  function mountCombatVisuals() {
    if (!COMBAT_ANIM) return;
    document.querySelectorAll('canvas[data-anim-thumb]').forEach((cv) => {
      COMBAT_ANIM.renderThumbnail(cv, cv.dataset.animThumb);
    });
    const inlineCanvas = document.getElementById('inlineCombatCanvas');
    if (inlineCanvas) {
      const artAnims = COMBAT_ANIM.ANIMATIONS_BY_ART[combatArt] || [];
      const curId = selectedCombatAnimByArt[combatArt] || (artAnims[0] && artAnims[0].id);
      if (curId) {
        inlineCombatPlayer = new COMBAT_ANIM.StudioPlayer(inlineCanvas, {
          speed: inlineCombatSpeed,
          showOverlay: inlineCombatVectors
        });
        inlineCombatPlayer.load(curId, true);
      }
    }
  }

  function openCombatAnimModal(animId) {
    if (!COMBAT_ANIM) return;
    const anim = COMBAT_ANIM.ANIMATIONS_BY_ID[animId];
    if (!anim) return;
    activeModalAnimId = animId;
    selectedCombatAnimByArt[anim.art] = animId;
    if (inlineCombatPlayer) inlineCombatPlayer.pause();

    const artNames = { boxe: '🥊 Boxe • 60 FPS', muaythai: '🦵 Muay Thai • 60 FPS', jiujitsu: '🥋 Jiu-Jitsu • 60 FPS' };
    document.getElementById('combatAnimBadge').textContent = `${artNames[anim.art] || '60 FPS'} • ${anim.difficulty}`;
    document.getElementById('combatAnimTitle').textContent = anim.title;
    document.getElementById('combatAnimSub').textContent = anim.subtitle;
    document.getElementById('combatAnimMuscles').textContent = `💪 Cadeia ativa: ${anim.muscles}`;
    document.getElementById('combatAnimCues').innerHTML = (anim.cues || []).map((c) => `<li>${escapeHtml(c)}</li>`).join('');
    document.getElementById('combatAnimYtBtn').href = `https://www.youtube.com/results?search_query=${encodeURIComponent(anim.ytQuery || anim.title)}`;

    const phasesWrap = document.getElementById('combatPhasePills');
    phasesWrap.innerHTML = (anim.phases || []).map((p, idx) => `<button class="phase-pill ${idx === 0 ? 'active' : ''}" data-phase-t="${p.t}">${escapeHtml(p.label)}</button>`).join('');
    phasesWrap.querySelectorAll('.phase-pill').forEach((btn) => {
      btn.onclick = () => {
        if (!modalCombatPlayer) return;
        modalCombatPlayer.pause();
        modalCombatPlayer.seek(Number(btn.dataset.phaseT) + 0.02);
        document.getElementById('btnCombatPlayPause').textContent = '▶ Reproduzir';
      };
    });

    document.getElementById('combatAnimModal').classList.remove('hidden');

    if (modalCombatPlayer) modalCombatPlayer.destroy();
    const scrub = document.getElementById('combatScrub');
    const canvas = document.getElementById('combatModalCanvas');
    modalCombatPlayer = new COMBAT_ANIM.StudioPlayer(canvas, {
      speed: 1,
      showOverlay: modalCombatVectors,
      onFrame: (prog, activePhase) => {
        if (scrub && document.activeElement !== scrub) scrub.value = String(Math.round(prog * 1000));
        if (activePhase) {
          phasesWrap.querySelectorAll('.phase-pill').forEach((b) => {
            b.classList.toggle('active', Number(b.dataset.phaseT) === activePhase.t);
          });
        }
      }
    });
    modalCombatPlayer.load(animId, true);
    document.getElementById('btnCombatPlayPause').textContent = '⏸ Pausar';
    document.querySelectorAll('[data-combat-speed]').forEach((b) => b.classList.toggle('active', Number(b.dataset.combatSpeed) === 1));
    document.getElementById('btnCombatVectors').classList.toggle('active', modalCombatVectors);
  }

  function closeCombatAnimModal() {
    if (modalCombatPlayer) { modalCombatPlayer.destroy(); modalCombatPlayer = null; }
    document.getElementById('combatAnimModal').classList.add('hidden');
    if (activeTab === 'lutas' && lutasSubTab === 'treino') render();
  }

  // ===== Main Render & Event Delegation =====
  function render() {
    unmountInlineCombatPlayer();
    const main = document.getElementById('mainContent');
    if (activeTab === 'treino') main.innerHTML = renderTreinoView();
    else if (activeTab === 'cardio') main.innerHTML = renderCardioView();
    else if (activeTab === 'lutas') main.innerHTML = renderLutasView();
    else if (activeTab === 'dieta') main.innerHTML = renderDietaView();
    else if (activeTab === 'hub') main.innerHTML = renderHubView();

    document.querySelectorAll('.nav-item').forEach((btn) => btn.classList.toggle('active', btn.dataset.tab === activeTab));
    bindDynamicInputs();
    if (activeTab === 'lutas' && lutasSubTab === 'treino') {
      requestAnimationFrame(mountCombatVisuals);
    }
  }

  function bindDynamicInputs() {
    const minEl = document.getElementById('logCardioMin'), kmEl = document.getElementById('logCardioKm'), paceEl = document.getElementById('livePacePreview');
    if (minEl && kmEl && paceEl) {
      const updatePace = () => {
        const m = parseFloat(minEl.value), k = parseFloat(kmEl.value);
        paceEl.textContent = (m > 0 && k > 0) ? `${Math.floor(m / k)}:${String(Math.round(((m / k) - Math.floor(m / k)) * 60)).padStart(2, '0')} min/km` : '— min/km';
      };
      minEl.addEventListener('input', updatePace); kmEl.addEventListener('input', updatePace);
    }
    const chartSel = document.getElementById('chartExSelect');
    if (chartSel) chartSel.addEventListener('change', (e) => { selectedChartExId = e.target.value; render(); });
    const calNote = document.getElementById('calDayNoteInput');
    if (calNote) calNote.addEventListener('input', (e) => { ensureDayRecord(e.target.dataset.date).note = e.target.value; saveState(); });

    const bindSearch = (id, setter) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', (e) => {
        setter(e.target.value); const pos = el.selectionStart; render();
        const fresh = document.getElementById(id); if (fresh) { fresh.focus(); fresh.setSelectionRange(pos, pos); }
      });
    };
    bindSearch('libSearchInput', (v) => { libSearch = v; });
    bindSearch('grocerySearchInput', (v) => { grocerySearch = v; });
    bindSearch('machineSearchInput', (v) => { machineSearch = v; });
  }

  document.getElementById('mainContent').addEventListener('input', (e) => {
    const input = e.target.closest('.set-input, .bw-select');
    if (!input) return;
    const row = input.closest('.set-row');
    if (!row) return;
    const sets = ensureSets(row.dataset.day, row.dataset.ex);
    if (sets[row.dataset.idx]) { sets[row.dataset.idx][input.dataset.field] = input.value; saveState(); }
  });

  document.getElementById('mainContent').addEventListener('change', (e) => {
    const sel = e.target.closest('.bw-select');
    if (!sel) return;
    const row = sel.closest('.set-row');
    if (!row) return;
    const sets = ensureSets(row.dataset.day, row.dataset.ex);
    if (sets[row.dataset.idx]) { sets[row.dataset.idx][sel.dataset.field] = sel.value; saveState(); render(); }
  });

  document.getElementById('mainContent').addEventListener('click', (e) => {
    const target = e.target.closest('[data-action]');
    if (!target) return;
    const action = target.dataset.action;

    if (action === 'select-day') { state.selectedDay = target.dataset.day; expandedExKey = null; saveState(); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    else if (action === 'set-day-mode') { const { day, mode } = target.dataset; state.dayModes[day] = mode; state.dayHidden[day] = []; expandedExKey = null; saveState(); showToast(`Modo: ${mode}`); render(); }
    else if (action === 'treino-sub') { treinoSubTab = target.dataset.sub; render(); }
    else if (action === 'toggle-expand') { expandedExKey = expandedExKey === target.dataset.key ? null : target.dataset.key; render(); }
    else if (action === 'quick-complete-ex') {
      e.stopPropagation();
      const { day, ex } = target.dataset;
      const sets = ensureSets(day, ex); const allDone = sets.every((s) => s.done);
      sets.forEach((s) => { s.done = !allDone; });
      if (!allDone) autoMarkTodayWorkout(day, ex);
      saveState(); vibrate(40); render();
    } else if (action === 'step-val') {
      const { day, ex, idx, delta } = target.dataset;
      const sets = ensureSets(day, ex); const item = sets[Number(idx)];
      if (item) { item.col1 = String(Math.max(0, Math.round(((parseFloat(String(item.col1).replace(',', '.')) || 0) + Number(delta)) * 10) / 10)); saveState(); render(); }
    } else if (action === 'copy-set1') {
      const sets = ensureSets(target.dataset.day, target.dataset.ex);
      for (let i = 1; i < sets.length; i++) { sets[i].col1 = sets[0].col1; sets[i].col2 = sets[0].col2; }
      saveState(); showToast('Série 1 copiada para todas!'); render();
    } else if (action === 'quick-save-cardio') {
      const { day, ex } = target.dataset;
      const exObj = getExercise(ex), sets = ensureSets(day, ex);
      const mins = parseFloat(String(sets[0]?.col1)) || 30;
      const kmMatch = String(sets[0]?.col2 || '').match(/([\d.,]+)\s*km/i);
      const km = kmMatch ? parseFloat(kmMatch[1].replace(',', '.')) : 0;
      const pace = km > 0 ? `${Math.floor(mins / km)}:${String(Math.round(((mins / km) - Math.floor(mins / km)) * 60)).padStart(2, '0')}` : '';
      state.cardioLogs.push({ id: String(Date.now()), date: formatDateBR(todayKey).slice(0, 5), type: exObj ? exObj.name : 'Cardio', minutes: mins, km, pace, zone: 'Z2' });
      const rec = ensureDayRecord(getDateKey()); rec.cardio = true; rec.cardioMin = (rec.cardioMin || 0) + mins; rec.cardioKm = Math.round(((rec.cardioKm || 0) + km) * 10) / 10;
      saveState(); showToast('Cardio salvo no Histórico e Calendário! 🔥'); render();
    } else if (action === 'open-gif') { e.stopPropagation(); openGifModal(target.dataset.ex); }
    else if (action === 'quick-rest') { startRestTimer(Number(target.dataset.sec)); }
    else if (action === 'toggle-set') {
      const row = target.closest('.set-row');
      const { day, ex, idx } = row.dataset;
      const sets = ensureSets(day, ex); const item = sets[Number(idx)];
      item.done = !item.done;
      if (item.done) {
        autoMarkTodayWorkout(day, ex);
        const exObj = getExercise(ex);
        if (state.timerPrefs.autoRest && exObj && exObj.defaultRest > 0) startRestTimer(exObj.defaultRest);
      }
      saveState(); vibrate(35); render();
    } else if (action === 'add-set') {
      const sets = ensureSets(target.dataset.day, target.dataset.ex);
      const last = sets[sets.length - 1] || { col1: '', col2: '10' };
      sets.push({ col1: last.col1, col2: last.col2, done: false }); saveState(); render();
    } else if (action === 'remove-set') {
      const sets = ensureSets(target.dataset.day, target.dataset.ex);
      if (sets.length > 1) { sets.pop(); saveState(); render(); }
    } else if (action === 'remove-day-ex') { removeExerciseFromDay(target.dataset.day, target.dataset.ex); }
    else if (action === 'reset-day-plan') {
      const day = target.dataset.day; delete state.dayModes[day]; delete state.dayHidden[day]; delete state.customDayExtras[day];
      saveState(); showToast('Dia restaurado!'); render();
    } else if (action === 'open-add-machine') { openCreateMachineModal(); }
    else if (action === 'toggle-machine') { state.disabledExercises[target.dataset.ex] = !state.disabledExercises[target.dataset.ex]; saveState(); render(); }
    else if (action === 'del-custom-machine') { delete state.customExercises[target.dataset.ex]; delete state.disabledExercises[target.dataset.ex]; saveState(); render(); }
    else if (action === 'go-tab') { activeTab = target.dataset.tab; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    else if (action === 'go-hub-cal') { activeTab = 'hub'; hubSubTab = 'calendario'; selectedCalDate = todayKey; render(); }
    else if (action === 'go-hub-lib') { activeTab = 'hub'; hubSubTab = 'biblioteca'; libSubTab = 'gifs'; render(); }
    else if (action === 'go-hub-machines') { activeTab = 'hub'; hubSubTab = 'maquinas'; render(); }
    else if (action === 'hub-sub') { hubSubTab = target.dataset.sub; render(); }
    else if (action === 'cal-prev') { calMonth -= 1; if (calMonth < 0) { calMonth = 11; calYear -= 1; } render(); }
    else if (action === 'cal-next') { calMonth += 1; if (calMonth > 11) { calMonth = 0; calYear += 1; } render(); }
    else if (action === 'cal-today') { const n = new Date(); calYear = n.getFullYear(); calMonth = n.getMonth(); selectedCalDate = getDateKey(n); render(); }
    else if (action === 'cal-select') { selectedCalDate = target.dataset.date; render(); }
    else if (action === 'cal-toggle') { const rec = ensureDayRecord(target.dataset.date); rec[target.dataset.field] = !rec[target.dataset.field]; saveState(); vibrate(25); render(); }
    else if (action === 'toggle-yoga') { state.yogaDone[target.dataset.yoga] = !state.yogaDone[target.dataset.yoga]; if (state.yogaDone[target.dataset.yoga]) ensureDayRecord(getDateKey()).yoga = true; saveState(); vibrate(30); render(); }
    else if (action === 'play-yoga') { openYogaVideo(target.dataset.yoga, false); }
    else if (action === 'play-yoga-drive') { openYogaVideo(target.dataset.yoga, true); }
    else if (action === 'play-clip') { openClipVideo(target.dataset.clip); }
    else if (action === 'toggle-clip') { e.stopPropagation(); state.clipsDone[target.dataset.clip] = !state.clipsDone[target.dataset.clip]; if (state.clipsDone[target.dataset.clip]) ensureDayRecord(getDateKey()).yoga = true; saveState(); vibrate(25); render(); }
    else if (action === 'clip-filter') { clipFilter = target.dataset.filter; render(); }
    else if (action === 'lib-sub') { libSubTab = target.dataset.sub; render(); }
    else if (action === 'lib-filter') { libFilter = target.dataset.filter; render(); }
    else if (action === 'ctimer-mode') { configureCardioMode(target.dataset.mode); }
    else if (action === 'ctimer-preset') {
      stopCardioTimer(); cTimer.mode = 'hiit'; cTimer.workSec = Number(target.dataset.w) || 40; cTimer.restSec = Number(target.dataset.r) || 20; cTimer.rounds = Number(target.dataset.n) || 10;
      cTimer.phase = 'ready'; cTimer.currentRound = 1; cTimer.secondsLeft = cTimer.workSec; showToast('Preset carregado!'); render();
    } else if (action === 'ctimer-toggle') { toggleCardioTimer(); }
    else if (action === 'ctimer-reset') { configureCardioMode(cTimer.mode); }
    else if (action === 'ctimer-delta') {
      const d = Number(target.dataset.delta) || 0;
      if (cTimer.mode === 'stopwatch') {
        const cur = cTimer.running ? (cTimer.accumMs + (Date.now() - cTimer.startMs)) : cTimer.accumMs;
        cTimer.accumMs = Math.max(0, cur + d * 1000);
        if (cTimer.running) cTimer.startMs = Date.now();
        cTimer.elapsed = Math.floor(cTimer.accumMs / 1000);
      } else {
        cTimer.secondsLeft = Math.max(1, cTimer.secondsLeft - d);
        if (cTimer.running) cTimer.endMs = Date.now() + cTimer.secondsLeft * 1000;
      }
      render();
    } else if (action === 'ctimer-amrap-plus') { cTimer.amrapCount += 1; beep(940, 0.08, 0.14); render(); }
    else if (action === 'save-cardio-log') {
      const type = document.getElementById('logCardioType').value, minutes = parseFloat(document.getElementById('logCardioMin').value), km = parseFloat(document.getElementById('logCardioKm').value) || 0, zone = document.getElementById('logCardioZone').value;
      if (!minutes || minutes <= 0) { showToast('Informe os minutos.'); return; }
      const pace = km > 0 ? `${Math.floor(minutes / km)}:${String(Math.round(((minutes / km) - Math.floor(minutes / km)) * 60)).padStart(2, '0')}` : '';
      state.cardioLogs.push({ id: String(Date.now()), date: new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }), type, minutes, km, pace, zone });
      const rec = ensureDayRecord(getDateKey()); rec.cardio = true; rec.cardioMin = (rec.cardioMin || 0) + minutes; rec.cardioKm = Math.round(((rec.cardioKm || 0) + km) * 10) / 10;
      saveState(); showToast('Cardio salvo & marcado! 🔥'); render();
    } else if (action === 'del-cardio-log') { state.cardioLogs = state.cardioLogs.filter((l) => l.id !== target.dataset.id); saveState(); render(); }
    else if (action === 'select-combat-art') { combatArt = target.dataset.art; configureFightTimer(combatArt); render(); }
    else if (action === 'lutas-sub') { lutasSubTab = target.dataset.sub; render(); }
    else if (action === 'open-combat-anim') { openCombatAnimModal(target.dataset.anim); }
    else if (action === 'inline-anim-toggle') {
      if (inlineCombatPlayer) {
        const playing = inlineCombatPlayer.toggle();
        const b = document.getElementById('btnInlineAnimToggle');
        if (b) b.textContent = playing ? '⏸ Pausar' : '▶ Reproduzir';
      }
    } else if (action === 'inline-anim-speed') {
      inlineCombatSpeed = Number(target.dataset.spd) || 1;
      if (inlineCombatPlayer) inlineCombatPlayer.setSpeed(inlineCombatSpeed);
      document.querySelectorAll('[data-action="inline-anim-speed"]').forEach((b) => b.classList.toggle('active', Number(b.dataset.spd) === inlineCombatSpeed));
    } else if (action === 'inline-anim-vectors') {
      inlineCombatVectors = !inlineCombatVectors;
      if (inlineCombatPlayer) inlineCombatPlayer.setOverlay(inlineCombatVectors);
      target.classList.toggle('active', inlineCombatVectors);
    }
    else if (action === 'toggle-combat-round') {
      const rid = target.dataset.rid; state.combatRoundsDone[rid] = !state.combatRoundsDone[rid];
      if (state.combatRoundsDone[rid]) ensureDayRecord(getDateKey()).lutas = true;
      saveState(); vibrate(25); render();
    } else if (action === 'reset-combat-rounds') {
      const art = DATA.COMBAT_ARTS[target.dataset.art];
      if (art) art.roundsPlan.forEach((r) => delete state.combatRoundsDone[r.id]);
      saveState(); showToast('Rounds limpos!'); render();
    } else if (action === 'toggle-combat-tech') {
      state.combatTechDone[target.dataset.tid] = !state.combatTechDone[target.dataset.tid]; saveState(); vibrate(20); render();
    } else if (action === 'ftimer-preset') {
      stopFightTimer(); fightTimer.roundSec = Number(target.dataset.r) || 180; fightTimer.restSec = Number(target.dataset.d) || 60; fightTimer.rounds = Number(target.dataset.n) || 5;
      fightTimer.currentRound = 1; fightTimer.phase = 'ready'; fightTimer.secondsLeft = fightTimer.roundSec; showToast('Preset de luta aplicado!'); render();
    } else if (action === 'ftimer-toggle') { toggleFightTimer(); }
    else if (action === 'ftimer-reset') { configureFightTimer(combatArt); render(); }
    else if (action === 'ftimer-delta') {
      const d = Number(target.dataset.delta) || 0;
      fightTimer.secondsLeft = Math.max(1, fightTimer.secondsLeft - d);
      if (fightTimer.running) fightTimer.endMs = Date.now() + fightTimer.secondsLeft * 1000;
      render();
    }
    else if (action === 'save-combat-log') {
      const minutes = parseInt(document.getElementById('combatMin').value, 10) || 60;
      const rounds = parseInt(document.getElementById('combatRounds').value, 10) || 5;
      const highlights = document.getElementById('combatHighlights').value.trim();
      const notes = document.getElementById('combatNotes').value.trim();
      const art = DATA.COMBAT_ARTS[combatArt];
      state.combatLogs.push({ id: String(Date.now()), date: new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }), art: art ? `${art.icon} ${art.name}` : combatArt, minutes, rounds, highlights, notes });
      ensureDayRecord(getDateKey()).lutas = true; saveState(); showToast('Luta salva & marcada no Calendário! 🥊'); render();
    } else if (action === 'del-combat-log') { state.combatLogs = state.combatLogs.filter((l) => l.id !== target.dataset.id); saveState(); render(); }
    else if (action === 'diet-sub') { dietSubTab = target.dataset.sub; render(); }
    else if (action === 'calc-diet-macros') {
      const w = Math.max(40, parseFloat(document.getElementById('calcWeight').value) || 75);
      const h = Math.max(130, parseFloat(document.getElementById('calcHeight').value) || 175);
      const age = Math.max(14, parseInt(document.getElementById('calcAge').value, 10) || 25);
      const goal = document.getElementById('calcGoal').value;
      // Mifflin-St Jeor + active hybrid athlete factor (1.6)
      const bmr = (10 * w) + (6.25 * h) - (5 * age) + 5;
      let tdee = Math.round(bmr * 1.6);
      if (goal === 'cut') tdee = Math.round(tdee - 380);
      else if (goal === 'bulk') tdee = Math.round(tdee + 320);
      const protein = Math.round(w * 2.0);
      const fat = Math.round(w * 0.85);
      const carbs = Math.max(120, Math.round((tdee - (protein * 4 + fat * 9)) / 4));
      state.dietGoal = goal;
      state.dietProfile = { weightKg: w, heightCm: h, age, customMacros: { kcal: tdee, protein, carbs, fat } };
      state.waterGoalMl = Math.round((w * 45) / 100) * 100;
      saveState(); showToast(`Meta salva: ${tdee} kcal • ${protein}g Prot • ${(state.waterGoalMl / 1000).toFixed(1)}L água!`);
      dietSubTab = 'rotina'; render();
    } else if (action === 'add-extra-meal') {
      const name = document.getElementById('extraMealName').value.trim();
      const kcal = parseInt(document.getElementById('extraMealKcal').value, 10) || 0;
      const p = parseInt(document.getElementById('extraMealP').value, 10) || 0;
      const c = parseInt(document.getElementById('extraMealC').value, 10) || 0;
      if (!name) { showToast('Digite o nome do lanche/refeição.'); return; }
      const f = Math.max(0, Math.round((kcal - (p * 4 + c * 4)) / 9));
      state.extraMealsToday.push({ id: `em_${Date.now()}`, name, kcal: kcal || (p * 4 + c * 4), p, c, f });
      ensureDayRecord(getDateKey()).dieta = true; saveState(); showToast('Somado nos macros de hoje! 🥗'); render();
    } else if (action === 'del-extra-meal') { state.extraMealsToday = state.extraMealsToday.filter((x) => x.id !== target.dataset.id); saveState(); render(); }
    else if (action === 'toggle-meal') { state.mealsDone[target.dataset.meal] = !state.mealsDone[target.dataset.meal]; if (state.mealsDone[target.dataset.meal]) ensureDayRecord(getDateKey()).dieta = true; saveState(); vibrate(25); render(); }
    else if (action === 'add-water') { state.waterMl = Math.max(0, state.waterMl + (Number(target.dataset.ml) || 0)); if (state.waterMl >= 2000) ensureDayRecord(getDateKey()).dieta = true; saveState(); render(); }
    else if (action === 'reset-day-diet') { state.mealsDone = {}; state.extraMealsToday = []; state.waterMl = 0; saveState(); showToast('Dieta de hoje zerada.'); render(); }
    else if (action === 'grocery-filter') { groceryFilter = target.dataset.filter; render(); }
    else if (action === 'toggle-grocery') { state.groceryChecked[target.dataset.gid] = !state.groceryChecked[target.dataset.gid]; saveState(); vibrate(20); render(); }
    else if (action === 'add-custom-grocery') { const name = document.getElementById('newGroceryInput')?.value.trim(); if (!name) return; state.customGroceries.push({ id: `cg_${Date.now()}`, name }); saveState(); render(); }
    else if (action === 'del-custom-grocery') { e.stopPropagation(); state.customGroceries = state.customGroceries.filter((g) => g.id !== target.dataset.gid); delete state.groceryChecked[target.dataset.gid]; saveState(); render(); }
    else if (action === 'clear-grocery-checks') { state.groceryChecked = {}; saveState(); showToast('Checklist limpa!'); render(); }
    else if (action === 'set-week') { state.currentWeek = Number(target.dataset.week) || 1; saveState(); render(); }
    else if (action === 'toggle-pref') { state.timerPrefs[target.dataset.pref] = !state.timerPrefs[target.dataset.pref]; saveState(); render(); }
    else if (action === 'cycle-load-step') { const steps = [1, 2, 2.5, 5]; state.timerPrefs.loadStep = steps[(steps.indexOf(state.timerPrefs.loadStep) + 1) % steps.length]; saveState(); render(); }
    else if (action === 'save-weight') { const kg = parseFloat(String(document.getElementById('bodyWeightInput').value).replace(',', '.')); if (!kg || kg < 20 || kg > 300) { showToast('Peso inválido.'); return; } state.weightLogs.push({ date: new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }), kg }); saveState(); showToast(`Peso ${kg} kg salvo!`); render(); }
    else if (action === 'export-backup') { const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `hybridfit-backup-${getDateKey()}.json`; a.click(); URL.revokeObjectURL(url); showToast('Backup JSON baixado!'); }
    else if (action === 'import-backup') { document.getElementById('backupImportInput').click(); }
    else if (action === 'copy-backup') {
      const txt = JSON.stringify(state);
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(() => showToast('Backup copiado! Cole no WhatsApp ou Notas.')).catch(() => showToast('Use Exportar JSON.'));
      else showToast('Use Exportar JSON.');
    } else if (action === 'reset-all-timers') { resetAllTimers(); }
    else if (action === 'reset-all-data') { resetAllAppData(); }
    else if (action === 'new-week') {
      if (!confirm('Zerar os checks desta semana mantendo histórico, Calendário, PRs e cargas?')) return;
      Object.values(state.setsData).forEach((arr) => arr.forEach((s) => { s.done = false; }));
      state.yogaDone = {}; state.clipsDone = {}; state.combatRoundsDone = {};
      saveState(); showToast('Nova semana pronta!'); render();
    }
  });

  // Bottom Navigation & Topbar
  document.querySelectorAll('.nav-item').forEach((btn) => btn.addEventListener('click', () => { activeTab = btn.dataset.tab; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }));
  document.getElementById('btnSessionTimer').addEventListener('click', toggleSessionClock);
  document.getElementById('btnSessionRewind').addEventListener('click', () => rewindSessionClock(60));
  document.getElementById('btnSessionReset').addEventListener('click', resetSessionClock);

  function applyTheme() {
    const isLight = state.theme === 'light';
    document.body.classList.toggle('light', isLight);
    const btn = document.getElementById('btnThemeToggle');
    if (btn) btn.textContent = isLight ? '☀' : '☾';
  }
  applyTheme();
  document.getElementById('btnThemeToggle').addEventListener('click', () => { state.theme = state.theme === 'light' ? 'dark' : 'light'; saveState(); applyTheme(); });

  // Rest dock
  document.querySelectorAll('[data-rest-delta]').forEach((btn) => btn.addEventListener('click', () => {
    restRemaining = Math.max(0, restRemaining + Number(btn.dataset.restDelta));
    if (restRunning) restEndMs = Date.now() + restRemaining * 1000;
    if (restRemaining > restTotal) restTotal = restRemaining;
    updateRestDockUI();
  }));
  document.querySelectorAll('[data-rest-preset]').forEach((btn) => btn.addEventListener('click', () => startRestTimer(Number(btn.dataset.restPreset))));
  document.getElementById('btnRestToggle').addEventListener('click', () => { if (restRemaining === 0) { startRestTimer(restTotal); return; } restRunning = !restRunning; if (restRunning) restEndMs = Date.now() + restRemaining * 1000; updateRestDockUI(); });
  document.getElementById('btnRestClose').addEventListener('click', () => { restRunning = false; clearInterval(restInterval); document.getElementById('restDock').classList.add('hidden'); });

  // Modals
  document.getElementById('btnCloseGifModal').addEventListener('click', closeGifModal);
  document.getElementById('gifModal').addEventListener('click', (e) => { if (e.target.id === 'gifModal') closeGifModal(); });
  document.getElementById('btnCloseVideoModal').addEventListener('click', closeVideoModal);
  document.getElementById('videoModal').addEventListener('click', (e) => { if (e.target.id === 'videoModal') closeVideoModal(); });
  document.getElementById('btnCloseMachineModal').addEventListener('click', closeMachineModal);
  document.getElementById('machineModal').addEventListener('click', (e) => { if (e.target.id === 'machineModal') closeMachineModal(); });

  // 60 FPS Combat Animation Studio Modal Controls
  document.getElementById('btnCloseCombatModal').addEventListener('click', closeCombatAnimModal);
  document.getElementById('combatAnimModal').addEventListener('click', (e) => { if (e.target.id === 'combatAnimModal') closeCombatAnimModal(); });
  document.getElementById('btnCombatPlayPause').addEventListener('click', () => {
    if (!modalCombatPlayer) return;
    const playing = modalCombatPlayer.toggle();
    document.getElementById('btnCombatPlayPause').textContent = playing ? '⏸ Pausar' : '▶ Reproduzir';
  });
  document.querySelectorAll('[data-combat-speed]').forEach((btn) => btn.addEventListener('click', () => {
    const spd = Number(btn.dataset.combatSpeed) || 1;
    if (modalCombatPlayer) modalCombatPlayer.setSpeed(spd);
    document.querySelectorAll('[data-combat-speed]').forEach((b) => b.classList.toggle('active', b === btn));
  }));
  document.getElementById('btnCombatVectors').addEventListener('click', (e) => {
    modalCombatVectors = !modalCombatVectors;
    if (modalCombatPlayer) modalCombatPlayer.setOverlay(modalCombatVectors);
    e.currentTarget.classList.toggle('active', modalCombatVectors);
  });
  document.getElementById('combatScrub').addEventListener('input', (e) => {
    if (!modalCombatPlayer) return;
    modalCombatPlayer.pause();
    modalCombatPlayer.seek(Number(e.target.value) / 1000);
    document.getElementById('btnCombatPlayPause').textContent = '▶ Reproduzir';
  });
  document.getElementById('btnCombatNextAnim').addEventListener('click', () => {
    if (!COMBAT_ANIM || !activeModalAnimId) return;
    const cur = COMBAT_ANIM.ANIMATIONS_BY_ID[activeModalAnimId];
    const list = (cur && COMBAT_ANIM.ANIMATIONS_BY_ART[cur.art]) || COMBAT_ANIM.ANIMATIONS_LIST;
    const idx = list.findIndex((a) => a.id === activeModalAnimId);
    const next = list[(idx + 1) % list.length];
    if (next) openCombatAnimModal(next.id);
  });

  document.getElementById('btnPickFallbackVideo').addEventListener('click', () => { if (pendingYogaForVideo) openYogaVideoPicker(pendingYogaForVideo.id); });
  document.getElementById('btnSwitchVideoSource').addEventListener('click', () => {
    if (!activeVideoDriveId) return;
    if (activeVideoMode === 'local') setVideoModalView('drive', '', activeVideoDriveId, false);
    else if (pendingYogaForVideo) setVideoModalView('local', `./yoga-video/${pendingYogaForVideo.id}.mp4`, activeVideoDriveId, false);
    else { const clip = Object.values(DATA.VIDEO_CLIPS || {}).find((c) => c.driveId === activeVideoDriveId); if (clip) setVideoModalView('local', clip.video, clip.driveId, true); }
  });

  document.getElementById('yogaFileInput').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0]; if (!file || !pendingYogaForVideo) return;
    document.getElementById('videoModalTitle').textContent = pendingYogaForVideo.title;
    document.getElementById('videoModalPath').textContent = file.name;
    setVideoModalView('local', URL.createObjectURL(file), pendingYogaForVideo.driveId, false);
    document.getElementById('videoModal').classList.remove('hidden');
  });

  document.getElementById('backupImportInput').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try { state = hydrateState(JSON.parse(reader.result)); saveState(); applyTheme(); showToast('Backup importado com sucesso!'); render(); }
      catch (_) { showToast('Arquivo JSON inválido.'); }
    };
    reader.readAsText(file);
  });

  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredInstallPrompt = e; document.getElementById('btnInstallPwa').classList.remove('hidden'); });
  document.getElementById('btnInstallPwa').addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    if (outcome === 'accepted') { showToast('Instalado! 🎉'); document.getElementById('btnInstallPwa').classList.add('hidden'); }
    deferredInstallPrompt = null;
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  }

  restoreFromIDBIfNeeded();
  saveState();
  render();
})();
