(() => {
  'use strict';

  const DATA = window.HYBRID_DATA;
  const STORAGE_KEY = 'hybridfit_v4_state';
  const DAY_IDS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];
  const todayDayId = DAY_IDS[new Date().getDay()] || 'seg';

  function loadState() {
    try {
      const raw =
        localStorage.getItem(STORAGE_KEY) ||
        localStorage.getItem('hybridfit_v2_state') ||
        localStorage.getItem('hybridfit_v1_state');
      if (raw) {
        const p = JSON.parse(raw);
        return {
          selectedDay: p.selectedDay || todayDayId,
          dayModes: p.dayModes || {}, // { seg: 'hibrido' | 'musculacao' | 'calistenia' | 'crossfit' | 'fullbody' }
          dayHidden: p.dayHidden || {}, // { seg: ['exId', ...] }
          customDayExtras: p.customDayExtras || {},
          disabledExercises: p.disabledExercises || {}, // { exId: true } -> machine removed from gym
          customExercises: p.customExercises || {}, // user-created machines/exercises
          setsData: p.setsData || {},
          yogaDone: p.yogaDone || {},
          clipsDone: p.clipsDone || {},
          cardioLogs: Array.isArray(p.cardioLogs) ? p.cardioLogs : [],
          combatLogs: Array.isArray(p.combatLogs) ? p.combatLogs : [],
          weightLogs: Array.isArray(p.weightLogs) ? p.weightLogs : [],
          weeklyCardioGoalMin: p.weeklyCardioGoalMin || 210,
          weeklyKmGoal: p.weeklyKmGoal || 25,
          dietGoal: p.dietGoal || 'recomp',
          mealsDone: p.mealsDone || {},
          waterMl: Number(p.waterMl) || 0,
          waterGoalMl: Number(p.waterGoalMl) || 3500,
          groceryChecked: p.groceryChecked || {},
          customGroceries: Array.isArray(p.customGroceries) ? p.customGroceries : [],
          currentWeek: Number(p.currentWeek) || 1,
          theme: p.theme || 'dark'
        };
      }
    } catch (e) {
      console.warn('Erro ao ler estado:', e);
    }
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
      cardioLogs: [],
      combatLogs: [],
      weightLogs: [],
      weeklyCardioGoalMin: 210,
      weeklyKmGoal: 25,
      dietGoal: 'recomp',
      mealsDone: {},
      waterMl: 0,
      waterGoalMl: 3500,
      groceryChecked: {},
      customGroceries: [],
      currentWeek: 1,
      theme: 'dark'
    };
  }

  let state = loadState();
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Erro ao salvar estado:', e);
    }
  }

  // Exercise lookup combining built-in + custom machines/exercises
  function getAllExercises() {
    return { ...DATA.EXERCISES, ...state.customExercises };
  }
  function getExercise(id) {
    return state.customExercises[id] || DATA.EXERCISES[id] || null;
  }
  function getThumbUrl(gifUrl) {
    if (!gifUrl) return '';
    return gifUrl.replace('./assets/gifs/', './assets/thumbs/').replace(/\.gif$/i, '.jpg');
  }

  // UI transient state
  let activeTab = 'treino'; // treino | cardio | lutas | dieta | hub
  let treinoSubTab = 'lista'; // lista | yoga | editar
  let hubSubTab = 'progresso'; // progresso | biblioteca | maquinas
  let dietSubTab = 'rotina'; // rotina | checklist
  let combatArt = 'boxe'; // boxe | muaythai | jiujitsu
  let expandedExKey = null; // only 1 expanded card at a time -> ultra clean!

  let groceryFilter = 'todos';
  let grocerySearch = '';
  let libSubTab = 'gifs'; // gifs | clips | yoga
  let libFilter = 'todos';
  let libSearch = '';
  let clipFilter = 'todos';
  let machineSearch = '';

  let pendingYogaForVideo = null;
  let activeVideoDriveId = null;
  let activeVideoMode = 'local';
  let deferredInstallPrompt = null;

  // Session stopwatch
  let sessionRunning = false;
  let sessionSeconds = 0;
  let sessionInterval = null;

  // Rest dock timer
  let restTotal = 60;
  let restRemaining = 0;
  let restRunning = false;
  let restInterval = null;

  // Cardio multi-mode timer
  let cTimer = {
    mode: 'hiit',
    workSec: 40,
    restSec: 20,
    rounds: 10,
    amrapMin: 20,
    emomMin: 12,
    running: false,
    phase: 'ready',
    currentRound: 1,
    amrapCount: 0,
    secondsLeft: 40,
    elapsed: 0,
    interval: null
  };

  // Combat round timer (Boxe / Muay Thai / Jiu-Jitsu)
  let fightTimer = {
    roundSec: 180,
    restSec: 60,
    rounds: 6,
    currentRound: 1,
    phase: 'ready', // ready | work | rest | done
    secondsLeft: 180,
    running: false,
    interval: null
  };

  // Web Audio Beep
  let audioCtx = null;
  function beep(freq = 880, duration = 0.14, volume = 0.18) {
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
    try {
      if (navigator.vibrate) navigator.vibrate(pattern);
    } catch (_) {}
  }

  function formatMMSS(totalSec) {
    const s = Math.max(0, Math.floor(totalSec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
  }

  // ===== Day Exercises Resolution (respects Mode + Disabled Machines + Added/Hidden!) =====
  function getDayMode(dayId) {
    return state.dayModes[dayId] || 'hibrido';
  }

  function getBaseDayExercises(dayObj) {
    const mode = getDayMode(dayObj.id);
    if (mode === 'hibrido') {
      const ids = [];
      dayObj.blocks.forEach((b) => b.items.forEach((id) => ids.push(id)));
      return ids;
    }
    const preset = DATA.MODE_PRESETS[mode];
    if (!preset) return [];
    return [...(preset[dayObj.id] || preset.default || [])];
  }

  function getDayExercisesList(dayObj) {
    const hidden = new Set(state.dayHidden[dayObj.id] || []);
    const base = getBaseDayExercises(dayObj);
    const extras = state.customDayExtras[dayObj.id] || [];
    const combined = [];
    [...base, ...extras].forEach((id) => {
      if (!getExercise(id)) return;
      if (hidden.has(id)) return;
      if (state.disabledExercises[id]) return;
      if (!combined.includes(id)) combined.push(id);
    });
    return combined;
  }

  // ===== Sets helpers =====
  function getSetKey(dayId, exId) {
    return `${dayId}:${exId}`;
  }

  function ensureSets(dayId, exId) {
    const key = getSetKey(dayId, exId);
    const ex = getExercise(exId);
    if (!state.setsData[key] || !Array.isArray(state.setsData[key]) || state.setsData[key].length === 0) {
      const count = ex ? ex.defaultSets : 3;
      const defaultCol2 = ex ? ex.defaultReps : '10';
      state.setsData[key] = Array.from({ length: count }, () => ({
        col1: '',
        col2: defaultCol2,
        done: false
      }));
      saveState();
    }
    return state.setsData[key];
  }

  function getDayCompletion(dayObj) {
    const exIds = getDayExercisesList(dayObj);
    let total = exIds.length;
    let done = 0;
    exIds.forEach((exId) => {
      const sets = ensureSets(dayObj.id, exId);
      if (sets.length > 0 && sets.every((s) => s.done)) done += 1;
    });
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { total, done, pct };
  }

  // ===== Rest Dock Timer =====
  function startRestTimer(seconds) {
    const sec = Math.max(10, Number(seconds) || 60);
    restTotal = sec;
    restRemaining = sec;
    restRunning = true;
    document.getElementById('restDock').classList.remove('hidden');
    updateRestDockUI();
    clearInterval(restInterval);
    restInterval = setInterval(() => {
      if (!restRunning) return;
      restRemaining -= 1;
      if (restRemaining <= 3 && restRemaining > 0) beep(660, 0.08, 0.12);
      if (restRemaining <= 0) {
        restRemaining = 0;
        restRunning = false;
        clearInterval(restInterval);
        beep(1040, 0.3, 0.25);
        setTimeout(() => beep(1320, 0.35, 0.25), 240);
        vibrate([120, 80, 120]);
        showToast('Descanso concluído! Próxima série!');
      }
      updateRestDockUI();
    }, 1000);
  }

  function updateRestDockUI() {
    document.getElementById('restDisplay').textContent = formatMMSS(restRemaining);
    const pct = restTotal > 0 ? Math.max(0, Math.min(100, (restRemaining / restTotal) * 100)) : 0;
    document.getElementById('restDockBar').style.width = `${pct}%`;
    document.getElementById('btnRestToggle').textContent = restRunning ? 'Pausar' : (restRemaining === 0 ? 'Reiniciar' : 'Retomar');
  }

  // ===== Session Clock =====
  function toggleSessionClock() {
    const dot = document.getElementById('sessionDot');
    if (sessionRunning) {
      sessionRunning = false;
      clearInterval(sessionInterval);
      dot.classList.remove('running');
      showToast('Cronômetro pausado');
    } else {
      sessionRunning = true;
      dot.classList.add('running');
      sessionInterval = setInterval(() => {
        sessionSeconds += 1;
        document.getElementById('sessionClock').textContent = formatMMSS(sessionSeconds);
      }, 1000);
      showToast('Treino iniciado!');
    }
  }

  // ===== Modals =====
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
      img.onload = () => {
        img.style.opacity = '1';
        loadingPill.classList.add('hidden');
      };
      img.onerror = () => {
        if (thumb && img.src.indexOf('/thumbs/') === -1) {
          img.src = thumb;
        }
        img.style.opacity = '1';
        loadingPill.classList.add('hidden');
      };
      img.alt = ex.name;
      img.src = ex.gif;
      if (img.complete && img.naturalWidth > 0) {
        img.style.opacity = '1';
        loadingPill.classList.add('hidden');
      }
    } else {
      stage.classList.add('hidden');
      stage.style.backgroundImage = 'none';
      loadingPill.classList.add('hidden');
    }
    document.getElementById('modalExCues').textContent = ex.cues || 'Mantenha técnica limpa e controle do movimento.';

    const dayObj = DATA.WEEKLY_PLAN.find((d) => d.id === state.selectedDay) || DATA.WEEKLY_PLAN[0];
    const actionsEl = document.getElementById('modalExActions');
    const restSec = ex.defaultRest || 60;
    const ytUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(ex.name + ' execução correta')}`;
    actionsEl.innerHTML = `
      <button class="btn btn-primary btn-sm" id="modalAddDayBtn">+ Adicionar em ${dayObj.short}</button>
      <button class="btn btn-sm" id="modalStartRestBtn">⏱ Descanso (${restSec}s)</button>
      <a class="btn btn-sm" href="${ytUrl}" target="_blank" rel="noopener">YouTube ↗</a>
    `;

    document.getElementById('modalAddDayBtn').onclick = () => {
      addExerciseToDay(dayObj.id, exId);
      closeGifModal();
    };
    document.getElementById('modalStartRestBtn').onclick = () => {
      closeGifModal();
      startRestTimer(restSec);
    };

    document.getElementById('gifModal').classList.remove('hidden');
  }

  function closeGifModal() {
    document.getElementById('gifModal').classList.add('hidden');
  }

  function addExerciseToDay(dayId, exId) {
    // Unhide if hidden, enable if disabled, add to extras
    if (state.disabledExercises[exId]) delete state.disabledExercises[exId];
    if (state.dayHidden[dayId]) {
      state.dayHidden[dayId] = state.dayHidden[dayId].filter((x) => x !== exId);
    }
    const list = state.customDayExtras[dayId] || [];
    if (!list.includes(exId)) {
      list.push(exId);
      state.customDayExtras[dayId] = list;
    }
    saveState();
    const dayObj = DATA.WEEKLY_PLAN.find((d) => d.id === dayId);
    showToast(`Adicionado em ${dayObj ? dayObj.short : dayId}!`);
    render();
  }

  function removeExerciseFromDay(dayId, exId) {
    state.customDayExtras[dayId] = (state.customDayExtras[dayId] || []).filter((x) => x !== exId);
    const hidden = state.dayHidden[dayId] || [];
    if (!hidden.includes(exId)) {
      hidden.push(exId);
      state.dayHidden[dayId] = hidden;
    }
    if (expandedExKey === getSetKey(dayId, exId)) expandedExKey = null;
    saveState();
    showToast('Exercício removido deste dia.');
    render();
  }

  function openCreateMachineModal() {
    const body = document.getElementById('machineModalBody');
    const dayObj = DATA.WEEKLY_PLAN.find((d) => d.id === state.selectedDay) || DATA.WEEKLY_PLAN[0];
    body.innerHTML = `
      <div class="field">
        <label>Nome da Máquina ou Exercício</label>
        <input type="text" id="newExName" placeholder="Ex: Supino Convergente / Crossover" />
      </div>
      <div class="form-grid">
        <div class="field">
          <label>Modalidade</label>
          <select id="newExMod">
            <option value="academia">Academia / Máquina</option>
            <option value="calistenia">Calistenia</option>
            <option value="crossfit">CrossFit</option>
            <option value="cardio">Cardio</option>
            <option value="corrida">Corrida</option>
            <option value="mobilidade">Mobilidade</option>
          </select>
        </div>
        <div class="field">
          <label>Grupo Muscular</label>
          <input type="text" id="newExMuscle" placeholder="Ex: Peitoral / Costas" />
        </div>
      </div>
      <div class="form-grid three">
        <div class="field">
          <label>Séries</label>
          <input type="number" id="newExSets" min="1" max="10" value="3" />
        </div>
        <div class="field">
          <label>Reps / Tempo</label>
          <input type="text" id="newExReps" value="10-12" />
        </div>
        <div class="field">
          <label>Descanso (s)</label>
          <input type="number" id="newExRest" min="0" max="300" value="60" />
        </div>
      </div>
      <div class="field">
        <label>Dica / Observação (opcional)</label>
        <input type="text" id="newExCues" placeholder="Ex: Banco regulagem 3, foco na excêntrica" />
      </div>
      <div class="form-grid">
        <button class="btn btn-primary" id="btnSaveCustomEx">Salvar &amp; Add em ${dayObj.short}</button>
        <button class="btn" id="btnSaveCustomExOnly">Só salvar na academia</button>
      </div>
    `;

    const doSave = (addToCurrentDay) => {
      const name = document.getElementById('newExName').value.trim();
      if (!name) {
        showToast('Digite o nome da máquina ou exercício.');
        return;
      }
      const mod = document.getElementById('newExMod').value;
      const muscle = document.getElementById('newExMuscle').value.trim() || 'Personalizado';
      const defaultSets = Math.max(1, parseInt(document.getElementById('newExSets').value, 10) || 3);
      const defaultReps = document.getElementById('newExReps').value.trim() || '10';
      const defaultRest = Math.max(0, parseInt(document.getElementById('newExRest').value, 10) || 60);
      const cues = document.getElementById('newExCues').value.trim() || 'Exercício cadastrado na sua academia.';
      const id = `custom_${Date.now()}`;
      state.customExercises[id] = {
        id,
        name,
        modality: mod,
        muscle,
        gif: '',
        defaultSets,
        defaultReps,
        defaultRest,
        kind: (mod === 'cardio' || mod === 'corrida') ? 'cardio' : 'strength',
        cues,
        isCustomMachine: true
      };
      saveState();
      if (addToCurrentDay) {
        addExerciseToDay(dayObj.id, id);
      } else {
        showToast(`"${name}" adicionado à sua academia!`);
        render();
      }
      closeMachineModal();
    };

    document.getElementById('btnSaveCustomEx').onclick = () => doSave(true);
    document.getElementById('btnSaveCustomExOnly').onclick = () => doSave(false);
    document.getElementById('machineModal').classList.remove('hidden');
  }

  function closeMachineModal() {
    document.getElementById('machineModal').classList.add('hidden');
  }

  // ===== Video Modal (Embedded MP4 + Yoga Local / Drive Cloud) =====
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

    if (driveId) {
      openDriveBtn.href = `https://drive.google.com/file/d/${driveId}/view`;
      openDriveBtn.classList.remove('hidden');
    } else {
      openDriveBtn.classList.add('hidden');
    }

    // Only show Local<->Drive switch if either it's an embedded clip OR we're on localhost
    const canSwitchLocal = shouldLoop || isLocalHost;
    if (driveId && canSwitchLocal) {
      switchBtn.classList.remove('hidden');
    } else {
      switchBtn.classList.add('hidden');
    }

    if (mode === 'drive' && driveId) {
      player.pause();
      player.classList.add('hidden');
      loadingPill.classList.add('hidden');
      iframe.src = `https://drive.google.com/file/d/${driveId}/preview`;
      iframe.classList.remove('hidden');
      lbl.textContent = '☁️ Se pedir login acima, toque em "Abrir no Google Drive"';
      switchBtn.textContent = '⚡ Player MP4';
      pickBtn.classList.toggle('hidden', !isLocalHost);
    } else {
      iframe.src = '';
      iframe.classList.add('hidden');
      player.classList.remove('hidden');
      player.loop = !!shouldLoop;
      player.muted = !!shouldLoop;
      player.playsInline = true;
      player.preload = 'auto';
      loadingPill.classList.remove('hidden');
      player.oncanplay = () => loadingPill.classList.add('hidden');
      player.onplaying = () => loadingPill.classList.add('hidden');
      player.onloadeddata = () => loadingPill.classList.add('hidden');
      player.onerror = () => {
        loadingPill.classList.add('hidden');
        if (driveId && activeVideoMode === 'local') {
          showToast('Abrindo pelo Google Drive...');
          setVideoModalView('drive', localSrc, driveId, shouldLoop);
        }
      };
      player.src = localSrc;
      player.load();
      lbl.textContent = shouldLoop ? '🎥 Vídeo MP4 embutido (toque p/ som/tela cheia)' : '⚡ Streaming direto MP4';
      switchBtn.textContent = '☁️ Player Drive';
      pickBtn.classList.toggle('hidden', !!shouldLoop || !isLocalHost);
      player.play().catch(() => {
        loadingPill.classList.add('hidden');
      });
    }
  }

  function openYogaVideo(yogaId, preferDrive = false) {
    const lesson = DATA.YOGA_FLEX.find((y) => y.id === yogaId);
    if (!lesson) return;
    pendingYogaForVideo = lesson;
    const isLocalHost = ['localhost', '127.0.0.1'].includes(window.location.hostname);
    const useDrive = preferDrive || !isLocalHost;
    document.getElementById('videoModalBadge').className = 'badge badge-yoga';
    document.getElementById('videoModalBadge').textContent = 'Yoga Flex';
    document.getElementById('videoModalTitle').textContent = lesson.title;
    document.getElementById('videoModalPath').textContent = `${lesson.module} • ${lesson.duration}`;
    document.getElementById('videoModal').classList.remove('hidden');
    setVideoModalView(useDrive ? 'drive' : 'local', `./yoga-video/${lesson.id}.mp4`, lesson.driveId, false);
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
    const input = document.getElementById('yogaFileInput');
    input.value = '';
    input.click();
  }

  function closeVideoModal() {
    const player = document.getElementById('yogaVideoPlayer');
    const iframe = document.getElementById('driveVideoIframe');
    const loadingPill = document.getElementById('videoLoadingPill');
    player.pause();
    player.onerror = null;
    player.oncanplay = null;
    player.onplaying = null;
    player.onloadeddata = null;
    if (player.src && player.src.startsWith('blob:')) URL.revokeObjectURL(player.src);
    player.removeAttribute('src');
    player.load();
    iframe.src = '';
    iframe.classList.add('hidden');
    loadingPill.classList.add('hidden');
    player.classList.remove('hidden');
    document.getElementById('videoModal').classList.add('hidden');
  }

  // ===== RENDER: COMPACT EXPANDABLE EXERCISE CARD =====
  function renderCompactExerciseCard(dayId, exId) {
    const ex = getExercise(exId);
    if (!ex) return '';
    const sets = ensureSets(dayId, exId);
    const doneSets = sets.filter((s) => s.done).length;
    const allDone = sets.length > 0 && doneSets === sets.length;
    const key = getSetKey(dayId, exId);
    const isExpanded = expandedExKey === key;
    const isCardio = ex.modality === 'corrida' || ex.modality === 'cardio';

    const lastWeight = sets.map((s) => s.col1).filter(Boolean).pop();
    const metaSummary = `${sets.length}× ${ex.defaultReps}${lastWeight ? ` • ${lastWeight}${ex.kind === 'strength' ? 'kg' : ''}` : ''}`;

    const col1Label = ex.kind === 'strength' ? 'Carga (kg)' : 'Tempo / Km';
    const col2Label = ex.kind === 'strength' ? 'Reps' : 'Ritmo / Obs';
    const col1Placeholder = ex.kind === 'strength' ? 'kg' : 'ex: 30m';

    const detailHtml = isExpanded ? `
      <div class="ex-detail">
        <div class="sets-head">
          <span>Série</span>
          <span>${col1Label}</span>
          <span>${col2Label}</span>
          <span style="text-align:right">OK</span>
        </div>
        ${sets.map((s, idx) => `
          <div class="set-row ${s.done ? 'done' : ''}" data-day="${dayId}" data-ex="${exId}" data-idx="${idx}">
            <span class="set-num">S${idx + 1}</span>
            <input class="set-input" type="text" inputmode="decimal" placeholder="${col1Placeholder}" value="${escapeHtml(s.col1)}" data-field="col1" />
            <input class="set-input" type="text" placeholder="${escapeHtml(ex.defaultReps)}" value="${escapeHtml(s.col2)}" data-field="col2" />
            <button class="set-check" data-action="toggle-set">${s.done ? '✓' : '○'}</button>
          </div>
        `).join('')}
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
      </div>
    ` : '';

    return `
      <article class="ex-card ${allDone ? 'all-done' : ''} ${isCardio ? 'cardio-card' : ''} ${isExpanded ? 'expanded' : ''}">
        <div class="ex-summary" data-action="toggle-expand" data-key="${key}">
          <button class="quick-check-btn" data-action="quick-complete-ex" data-day="${dayId}" data-ex="${exId}" title="Concluir exercício">${allDone ? '✓' : ''}</button>
          ${ex.gif
            ? `<button class="gif-thumb-mini" data-action="open-gif" data-ex="${exId}" title="Ver GIF animado"><img src="${getThumbUrl(ex.gif)}" alt="${escapeHtml(ex.name)}" loading="lazy" /></button>`
            : `<button class="gif-thumb-mini custom-placeholder" data-action="open-gif" data-ex="${exId}" title="Ver detalhes">🏋️</button>`
          }
          <div class="ex-sum-info">
            <div class="ex-sum-name">${escapeHtml(ex.name)}</div>
            <div class="ex-sum-meta">
              <span class="badge badge-${ex.modality}" style="padding:1px 6px;font-size:9.5px">${DATA.MODALITY_LABELS[ex.modality]}</span>
              <span>${escapeHtml(metaSummary)}</span>
            </div>
          </div>
          <div class="ex-sum-right">
            <span class="set-counter-pill">${doneSets}/${sets.length}</span>
            <span class="chevron">▾</span>
          </div>
        </div>
        ${detailHtml}
      </article>
    `;
  }

  // ===== TAB 1: TREINO (CLEAN, DECLUTTERED, MODULAR) =====
  function renderTreinoView() {
    const dayObj = DATA.WEEKLY_PLAN.find((d) => d.id === state.selectedDay) || DATA.WEEKLY_PLAN[0];
    const currentMode = getDayMode(dayObj.id);
    const modeObj = DATA.WORKOUT_MODES.find((m) => m.id === currentMode) || DATA.WORKOUT_MODES[0];
    const exIds = getDayExercisesList(dayObj);
    const comp = getDayCompletion(dayObj);

    const shortLabelMap = { seg: 'Peito', ter: 'Pernas', qua: 'Costas', qui: 'Ombros', sex: 'CrossFit', sab: 'Misto', dom: 'Corrida' };

    const dayStripHtml = DATA.WEEKLY_PLAN.map((d) => {
      const c = getDayCompletion(d);
      const isComplete = c.total > 0 && c.done === c.total;
      const m = getDayMode(d.id);
      const tag = m === 'hibrido' ? (shortLabelMap[d.id] || '') : m.slice(0, 6);
      return `
        <button class="day-pill ${d.id === dayObj.id ? 'active' : ''} ${isComplete ? 'completed' : ''}" data-action="select-day" data-day="${d.id}">
          <span class="day-abbr">${d.short}</span>
          <span class="day-tag">${tag}</span>
        </button>
      `;
    }).join('');

    // Mode switcher bar (right under hero title!)
    const modeChipsHtml = DATA.WORKOUT_MODES.map((m) => `
      <button class="chip ${currentMode === m.id ? 'active' : ''}" data-action="set-day-mode" data-day="${dayObj.id}" data-mode="${m.id}">${m.label}</button>
    `).join('');

    let bodyHtml = '';

    if (treinoSubTab === 'lista') {
      const strengthIds = exIds.filter((id) => {
        const ex = getExercise(id);
        return ex && ex.modality !== 'corrida' && ex.modality !== 'cardio';
      });
      const cardioIds = exIds.filter((id) => {
        const ex = getExercise(id);
        return ex && (ex.modality === 'corrida' || ex.modality === 'cardio');
      });

      bodyHtml = `
        <div class="info-strip">
          <span><strong>🔥 Cardio do dia:</strong> ${escapeHtml(dayObj.cardioHighlight)}</span>
          <button class="btn btn-cardio btn-sm" data-action="go-tab" data-tab="cardio">Timer</button>
        </div>

        ${strengthIds.length > 0 ? `
          <section class="block-section">
            <div class="block-header">
              <h2 class="block-title"><span class="accent-bar"></span>Exercícios (${strengthIds.length}) — toque para cargas</h2>
              <button class="text-btn accent" data-action="open-add-machine">+ Máquina</button>
            </div>
            ${strengthIds.map((id) => renderCompactExerciseCard(dayObj.id, id)).join('')}
          </section>
        ` : ''}

        ${cardioIds.length > 0 ? `
          <section class="block-section">
            <div class="block-header">
              <h2 class="block-title cardio"><span class="accent-bar"></span>Cardio Essencial (${cardioIds.length})</h2>
            </div>
            ${cardioIds.map((id) => renderCompactExerciseCard(dayObj.id, id)).join('')}
          </section>
        ` : ''}

        ${exIds.length === 0 ? `<p class="empty-state">Nenhum exercício ativo neste dia. Vá em <strong>Ajustar</strong> para adicionar ou restaurar o padrão.</p>` : ''}

        <div class="info-strip recovery">
          <span>🛡️ ${escapeHtml(dayObj.recoveryInfo)}</span>
        </div>
      `;
    } else if (treinoSubTab === 'yoga') {
      const dayClips = (dayObj.clipIds || []).map((cid) => DATA.VIDEO_CLIPS && DATA.VIDEO_CLIPS[cid]).filter(Boolean);
      const yogaHtml = dayObj.yogaIds.map((yId) => {
        const y = DATA.YOGA_FLEX.find((item) => item.id === yId);
        if (!y) return '';
        const isDone = !!state.yogaDone[y.id];
        return `
          <div class="yoga-card ${isDone ? 'done' : ''}">
            <div class="yoga-top">
              <div>
                <span class="badge badge-yoga">${escapeHtml(y.module)} • ${y.duration}</span>
                <h3 class="yoga-title" style="margin-top:4px">${escapeHtml(y.title)}</h3>
                <p class="ex-meta">${escapeHtml(y.focus)}</p>
              </div>
              <button class="set-check" style="${isDone ? 'background:var(--yoga);color:#06111d;border-color:var(--yoga)' : ''}" data-action="toggle-yoga" data-yoga="${y.id}">${isDone ? '✓' : '○'}</button>
            </div>
            <div class="yoga-actions">
              <button class="btn btn-sm btn-yoga" data-action="play-yoga" data-yoga="${y.id}">▶ Assistir Agora</button>
              <button class="btn btn-sm" data-action="play-yoga-drive" data-yoga="${y.id}">☁️ Via Drive</button>
            </div>
          </div>
        `;
      }).join('');

      bodyHtml = `
        <section class="block-section">
          <div class="block-header">
            <h2 class="block-title mob"><span class="accent-bar"></span>🎥 Alongamentos em Vídeo (MP4 Offline)</h2>
          </div>
          <div class="clip-row">
            ${dayClips.map((c) => {
              const done = !!state.clipsDone[c.id];
              return `
                <div class="clip-card ${done ? 'done' : ''}" data-action="play-clip" data-clip="${c.id}">
                  <div class="clip-card-head">
                    <span class="clip-play-pill">▶ MP4 • ${escapeHtml(c.duration)}</span>
                    <button class="text-btn" style="padding:2px 5px;font-size:13px" data-action="toggle-clip" data-clip="${c.id}">${done ? '✓' : '○'}</button>
                  </div>
                  <div class="clip-title">${escapeHtml(c.title)}</div>
                  <div class="clip-focus">${escapeHtml(c.focus)}</div>
                </div>
              `;
            }).join('')}
          </div>
        </section>

        <section class="block-section">
          <div class="block-header">
            <h2 class="block-title yoga"><span class="accent-bar"></span>🧘 Yoga Flex — Aulas do Dia</h2>
          </div>
          ${yogaHtml}
        </section>
      `;
    } else {
      // Sub-tab: Ajustar Dia (trocar estilo, adicionar/remover exercícios, criar máquina)
      bodyHtml = `
        <section class="panel">
          <div class="panel-title">
            <span>⚙️ Personalizar ${dayObj.name}</span>
            <span class="badge badge-academia">${modeObj.label}</span>
          </div>
          <p class="ex-meta">Troque livremente entre Musculação, Calistenia, CrossFit, Fullbody ou Híbrido, ou adicione e remova máquinas do dia.</p>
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
          <div class="block-header">
            <h2 class="block-title"><span class="accent-bar"></span>Remover exercícios de ${dayObj.short}</h2>
          </div>
          ${exIds.map((id) => {
            const ex = getExercise(id);
            if (!ex) return '';
            return `
              <div class="machine-row">
                <div>
                  <strong style="font-size:13px">${escapeHtml(ex.name)}</strong>
                  <div class="ex-meta">${DATA.MODALITY_LABELS[ex.modality]} • ${escapeHtml(ex.muscle)}</div>
                </div>
                <button class="btn btn-sm" style="color:#f87171" data-action="remove-day-ex" data-day="${dayObj.id}" data-ex="${id}">Remover</button>
              </div>
            `;
          }).join('')}
        </section>
      `;
    }

    return `
      <div class="day-strip">${dayStripHtml}</div>

      <section class="hero-card">
        <div class="hero-top">
          <div>
            <div class="hero-day-label">${dayObj.name} • ${modeObj.label}</div>
            <h2 class="hero-title">${currentMode === 'hibrido' ? escapeHtml(dayObj.title) : `${modeObj.label} — ${dayObj.name}`}</h2>
          </div>
          <span class="badge badge-academia">${comp.done}/${comp.total}</span>
        </div>

        <div class="mode-bar">${modeChipsHtml}</div>

        <div class="progress-wrap">
          <div class="progress-track"><div class="progress-fill" style="width:${comp.pct}%"></div></div>
        </div>
      </section>

      <div class="segmented">
        <button class="seg-btn ${treinoSubTab === 'lista' ? 'active' : ''}" data-action="treino-sub" data-sub="lista">🏋️ Treino (${exIds.length})</button>
        <button class="seg-btn ${treinoSubTab === 'yoga' ? 'active' : ''}" data-action="treino-sub" data-sub="yoga">🧘 Alongar &amp; Yoga</button>
        <button class="seg-btn ${treinoSubTab === 'editar' ? 'active' : ''}" data-action="treino-sub" data-sub="editar">⚙️ Ajustar</button>
      </div>

      ${bodyHtml}
    `;
  }

  // ===== TAB 2: CARDIO & CORRIDA =====
  function getWeeklyCardioStats() {
    const loggedMin = state.cardioLogs.reduce((acc, l) => acc + (Number(l.minutes) || 0), 0);
    const loggedKm = state.cardioLogs.reduce((acc, l) => acc + (Number(l.km) || 0), 0);
    let activeCardioDays = 0;
    DATA.WEEKLY_PLAN.forEach((d) => {
      const hasDone = getDayExercisesList(d).some((exId) => {
        const ex = getExercise(exId);
        if (!ex || (ex.modality !== 'corrida' && ex.modality !== 'cardio')) return false;
        return ensureSets(d.id, exId).some((s) => s.done);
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
      { id: 'hiit', label: 'HIIT / Tiros' },
      { id: 'tabata', label: 'Tabata 20/10' },
      { id: 'emom', label: 'EMOM' },
      { id: 'amrap', label: 'AMRAP' },
      { id: 'stopwatch', label: 'Cronômetro' }
    ].map((m) => `<button class="chip ${cTimer.mode === m.id ? 'cardio-active' : ''}" data-action="ctimer-mode" data-mode="${m.id}">${m.label}</button>`).join('');

    const phaseLabelMap = { ready: 'PRONTO', work: 'FORTE / WORK', rest: 'RECUPERA / REST', done: 'CONCLUÍDO!' };
    const displayTime = formatMMSS(cTimer.mode === 'stopwatch' ? cTimer.elapsed : cTimer.secondsLeft);

    let subText = 'Corrida contínua / Longão / Zona 2';
    if (cTimer.mode === 'hiit' || cTimer.mode === 'tabata') subText = `Round ${cTimer.currentRound} de ${cTimer.rounds} • ${cTimer.workSec}s ON / ${cTimer.restSec}s OFF`;
    else if (cTimer.mode === 'emom') subText = `Minuto ${cTimer.currentRound} de ${cTimer.emomMin}`;
    else if (cTimer.mode === 'amrap') subText = `AMRAP ${cTimer.amrapMin} min • Rounds: ${cTimer.amrapCount}`;

    let configInputs = '';
    if (!cTimer.running) {
      if (cTimer.mode === 'hiit') {
        configInputs = `
          <div class="form-grid three">
            <div class="field"><label>Forte (s)</label><input type="number" min="5" max="600" id="cfgWork" value="${cTimer.workSec}" /></div>
            <div class="field"><label>Descanso (s)</label><input type="number" min="5" max="600" id="cfgRest" value="${cTimer.restSec}" /></div>
            <div class="field"><label>Rounds</label><input type="number" min="1" max="50" id="cfgRounds" value="${cTimer.rounds}" /></div>
          </div>`;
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
            <div>
              <strong>${escapeHtml(l.type)} ${l.zone ? `• ${escapeHtml(l.zone)}` : ''}</strong>
              <span>${escapeHtml(l.date)} • ${l.minutes} min${l.km ? ` • ${l.km} km` : ''}${l.pace ? ` • Pace ${l.pace}/km` : ''}</span>
            </div>
            <button class="icon-btn" data-action="del-cardio-log" data-id="${l.id}">🗑</button>
          </div>`).join('');

    return `
      <section class="panel">
        <div class="panel-title">
          <span>🔥 Cardio Essencial — Semana</span>
          <span class="badge badge-crossfit">${stats.activeCardioDays}/7 dias</span>
        </div>
        <div class="progress-wrap">
          <div class="progress-meta"><span>Minutos</span><span>${stats.loggedMin} / ${state.weeklyCardioGoalMin} min</span></div>
          <div class="progress-track"><div class="progress-fill cardio-fill" style="width:${minPct}%"></div></div>
        </div>
        <div class="progress-wrap">
          <div class="progress-meta"><span>Corrida (km)</span><span>${stats.loggedKm.toFixed(1)} / ${state.weeklyKmGoal} km</span></div>
          <div class="progress-track"><div class="progress-fill" style="width:${kmPct}%"></div></div>
        </div>
      </section>

      <section class="panel">
        <div class="panel-title"><span>⏱ Timer Híbrido (Corrida &amp; WOD)</span></div>
        <div class="mode-bar">${modeChips}</div>
        <div class="timer-stage">
          <span class="timer-phase ${cTimer.phase}">${phaseLabelMap[cTimer.phase] || 'PRONTO'}</span>
          <div class="timer-big" id="cTimerBig">${displayTime}</div>
          <div class="timer-sub">${subText}</div>
          ${cTimer.mode === 'amrap' ? `<button class="btn btn-sm" data-action="ctimer-amrap-plus">+1 Round (${cTimer.amrapCount})</button>` : ''}
        </div>
        ${configInputs}
        <div class="form-grid">
          <button class="btn ${cTimer.running ? '' : 'btn-cardio'}" data-action="ctimer-toggle">${cTimer.running ? '⏸ Pausar' : '▶ Iniciar'}</button>
          <button class="btn" data-action="ctimer-reset">↺ Zerar</button>
        </div>
      </section>

      <section class="panel">
        <div class="panel-title"><span>🏃 Registrar Corrida / Cardio</span></div>
        <div class="field">
          <label>Modalidade</label>
          <select id="logCardioType">
            <option value="Corrida Zona 2">Corrida Contínua Zona 2</option>
            <option value="Corrida Tiros (VO2)">Corrida Intervalada (Tiros)</option>
            <option value="Tempo Run (Limiar)">Tempo Run (Limiar)</option>
            <option value="Longão de Corrida">Longão de Corrida</option>
            <option value="Esteira Ergométrica">Esteira Ergométrica</option>
            <option value="Bicicleta Ergométrica">Bicicleta Ergométrica</option>
            <option value="Elíptico Ergométrico">Elíptico Ergométrico</option>
            <option value="Pular Corda HIIT">Pular Corda HIIT</option>
            <option value="Corrida Leve / Caminhada">Corrida Leve / Caminhada</option>
          </select>
        </div>
        <div class="form-grid three">
          <div class="field"><label>Tempo (min)</label><input type="number" id="logCardioMin" min="1" step="1" placeholder="30" /></div>
          <div class="field"><label>Distância (km)</label><input type="number" id="logCardioKm" min="0" step="0.1" placeholder="5.0" /></div>
          <div class="field"><label>Zona FC</label><select id="logCardioZone"><option value="Z2">Z2 Base</option><option value="Z1">Z1 Regen</option><option value="Z3">Z3 Ritmo</option><option value="Z4">Z4 Limiar</option><option value="Z5">Z5 VO2</option></select></div>
        </div>
        <div class="pace-box"><span>Pace calculado:</span><strong id="livePacePreview">— min/km</strong></div>
        <button class="btn btn-primary btn-full" data-action="save-cardio-log">Salvar Registro</button>
      </section>

      <section class="panel">
        <div class="panel-title"><span>Histórico (${state.cardioLogs.length})</span></div>
        <div class="log-list">${logsHtml}</div>
      </section>
    `;
  }

  // ===== TAB 3: LUTAS (BOXE • MUAY THAI • JIU-JITSU — PRONTA PARA O FUTURO + TIMER DE ROUNDS!) =====
  function renderLutasView() {
    const art = DATA.COMBAT_ARTS[combatArt] || DATA.COMBAT_ARTS.boxe;
    const artChips = Object.values(DATA.COMBAT_ARTS).map((a) => `
      <button class="chip ${combatArt === a.id ? 'lutas-active' : ''}" data-action="select-combat-art" data-art="${a.id}">${a.icon} ${a.name}</button>
    `).join('');

    const phaseMap = { ready: 'PRONTO', work: 'ROUND EM ANDAMENTO', rest: 'INTERVALO', done: 'FIM DO TREINO!' };

    const logsHtml = state.combatLogs.length === 0
      ? `<p class="empty-state">Nenhum treino de luta registrado ainda. Já pode usar o diário abaixo enquanto montamos os treinos completos!</p>`
      : state.combatLogs.slice().reverse().map((l) => `
          <div class="log-item">
            <div>
              <strong>${escapeHtml(l.art)} • ${l.rounds} rounds (${l.minutes} min)</strong>
              <span>${escapeHtml(l.date)}${l.notes ? ` • ${escapeHtml(l.notes)}` : ''}</span>
            </div>
            <button class="icon-btn" data-action="del-combat-log" data-id="${l.id}">🗑</button>
          </div>
        `).join('');

    return `
      <section class="combat-hero">
        <div class="hero-top">
          <div>
            <span class="badge badge-lutas">Em expansão • Módulo Futuro</span>
            <h2 class="hero-title" style="margin-top:5px">${art.icon} ${art.name}</h2>
            <p class="hero-sub">${escapeHtml(art.tagline)}</p>
          </div>
        </div>
        <div class="mode-bar">${artChips}</div>
      </section>

      <section class="panel">
        <div class="panel-title">
          <span>🔔 Timer de Rounds (${art.name})</span>
          <span class="badge badge-lutas">${formatMMSS(fightTimer.roundSec)} × ${formatMMSS(fightTimer.restSec)}</span>
        </div>
        <div class="timer-stage">
          <span class="timer-phase ${fightTimer.phase}">${phaseMap[fightTimer.phase] || 'PRONTO'}</span>
          <div class="timer-big" id="fightTimerBig">${formatMMSS(fightTimer.secondsLeft)}</div>
          <div class="timer-sub">Round ${fightTimer.currentRound} de ${fightTimer.rounds} • Aviso sonoro nos últimos 10s</div>
        </div>
        <div class="form-grid">
          <button class="btn ${fightTimer.running ? '' : 'btn-lutas'}" data-action="ftimer-toggle">${fightTimer.running ? '⏸ Pausar' : '🔔 Iniciar Round'}</button>
          <button class="btn" data-action="ftimer-reset">↺ Zerar</button>
        </div>
      </section>

      <section class="panel">
        <div class="panel-title">
          <span>🗺️ O que vamos criar aqui (${art.name})</span>
          <span class="badge">Em breve</span>
        </div>
        <div class="roadmap-grid">
          ${art.roadmap.map((r) => `
            <div class="roadmap-card">
              <strong>${escapeHtml(r.title)}</strong>
              <span>${escapeHtml(r.desc)}</span>
            </div>
          `).join('')}
        </div>
      </section>

      <section class="panel">
        <div class="panel-title"><span>📝 Diário de Treino de Luta</span></div>
        <div class="form-grid">
          <div class="field"><label>Duração (min)</label><input type="number" id="combatMin" min="5" placeholder="60" /></div>
          <div class="field"><label>Rounds / Rolas</label><input type="number" id="combatRounds" min="1" placeholder="6" /></div>
        </div>
        <div class="field">
          <label>Técnicas / Observações</label>
          <input type="text" id="combatNotes" placeholder="Ex: Sombra, aparador, passagem de guarda..." />
        </div>
        <button class="btn btn-lutas btn-full" data-action="save-combat-log">Registrar Treino de ${art.name}</button>
        <div class="log-list">${logsHtml}</div>
      </section>
    `;
  }

  // ===== TAB 4: DIETA BOA E BARATA =====
  function getAllGroceryItems() {
    const builtIn = [];
    DATA.GROCERY_CATEGORIES.forEach((cat) => cat.items.forEach((it) => builtIn.push({ ...it, catId: cat.id })));
    const custom = state.customGroceries.map((it) => ({ ...it, catId: 'extras_user' }));
    return [...builtIn, ...custom];
  }

  function renderDietaView() {
    const goal = DATA.DIET_GOALS[state.dietGoal] || DATA.DIET_GOALS.recomp;
    const allGroceries = getAllGroceryItems();
    const checkedGroceries = allGroceries.filter((g) => state.groceryChecked[g.id]).length;
    const mealsCompleted = DATA.MEAL_PLAN.filter((m) => state.mealsDone[m.id]).length;
    const waterPct = Math.min(100, Math.round((state.waterMl / state.waterGoalMl) * 100));

    const subTabs = `
      <div class="segmented two">
        <button class="seg-btn ${dietSubTab === 'rotina' ? 'active' : ''}" data-action="diet-sub" data-sub="rotina">🍽️ Rotina (${mealsCompleted}/${DATA.MEAL_PLAN.length})</button>
        <button class="seg-btn ${dietSubTab === 'checklist' ? 'active' : ''}" data-action="diet-sub" data-sub="checklist">🛒 Alimentos (${checkedGroceries}/${allGroceries.length})</button>
      </div>
    `;

    if (dietSubTab === 'checklist') {
      const catChips = [
        { id: 'todos', label: 'Todos' },
        ...DATA.GROCERY_CATEGORIES.map((c) => ({ id: c.id, label: c.title.split(' ')[1] || c.id }))
      ];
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
                  return `
                    <div class="grocery-item ${isChecked ? 'checked' : ''}" data-action="toggle-grocery" data-gid="${it.id}">
                      <div class="grocery-left">
                        <span class="grocery-check">${isChecked ? '✓' : ''}</span>
                        <div>
                          <span class="grocery-name">${escapeHtml(it.name)}</span>
                          <span class="grocery-tip">${escapeHtml(it.tip)}</span>
                        </div>
                      </div>
                      <span class="badge badge-cheap">${escapeHtml(it.tag)}</span>
                    </div>`;
                }).join('')}
              </div>
            </section>`;
        }).join('');

      const customList = state.customGroceries.filter((it) => !q || it.name.toLowerCase().includes(q));
      const customHtml = customList.length > 0 ? `
        <section class="block-section">
          <div class="block-header"><h2 class="block-title"><span class="accent-bar"></span>Meus Alimentos</h2></div>
          <div class="grocery-group">
            ${customList.map((it) => {
              const isChecked = !!state.groceryChecked[it.id];
              return `
                <div class="grocery-item ${isChecked ? 'checked' : ''}" data-action="toggle-grocery" data-gid="${it.id}">
                  <div class="grocery-left">
                    <span class="grocery-check">${isChecked ? '✓' : ''}</span>
                    <div><span class="grocery-name">${escapeHtml(it.name)}</span></div>
                  </div>
                  <button class="icon-btn" data-action="del-custom-grocery" data-gid="${it.id}">🗑</button>
                </div>`;
            }).join('')}
          </div>
        </section>` : '';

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
        <input type="search" id="grocerySearchInput" class="search-input" placeholder="Buscar alimento (Ovo, Aveia, Beterraba...)" value="${escapeHtml(grocerySearch)}" />
        <div class="mode-bar">${catChips.map((c) => `<button class="chip ${groceryFilter === c.id ? 'active' : ''}" data-action="grocery-filter" data-filter="${c.id}">${escapeHtml(c.label)}</button>`).join('')}</div>
        ${categoriesHtml}
        ${customHtml}
        <button class="btn btn-full" data-action="clear-grocery-checks">↺ Desmarcar checklist</button>
      `;
    }

    const goalChips = Object.values(DATA.DIET_GOALS).map((g) => `
      <button class="chip ${state.dietGoal === g.id ? 'active' : ''}" data-action="set-diet-goal" data-goal="${g.id}">${escapeHtml(g.label)}</button>
    `).join('');

    const mealsHtml = DATA.MEAL_PLAN.map((meal) => {
      const isDone = !!state.mealsDone[meal.id];
      return `
        <article class="meal-card ${isDone ? 'done' : ''}">
          <div class="meal-head">
            <div>
              <span class="meal-time">${escapeHtml(meal.time)}</span>
              <h3 class="meal-title">${escapeHtml(meal.title)}</h3>
              <p class="ex-meta">${escapeHtml(meal.macros)}</p>
            </div>
            <button class="set-check" style="${isDone ? 'background:var(--lime);color:#06111d;border-color:var(--lime)' : ''}" data-action="toggle-meal" data-meal="${meal.id}">${isDone ? '✓' : '○'}</button>
          </div>
          <ul class="meal-items">${meal.items.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}</ul>
          <div class="meal-swap">💡 <strong>Troca barata:</strong> ${escapeHtml(meal.swap)}</div>
        </article>`;
    }).join('');

    return `
      ${subTabs}
      <section class="panel">
        <div class="panel-title"><span>🥗 Dieta Boa &amp; Barata</span><span class="badge badge-cheap">${mealsCompleted}/${DATA.MEAL_PLAN.length} hoje</span></div>
        <div class="mode-bar">${goalChips}</div>
        <div class="macro-grid">
          <div class="macro-pill"><strong style="color:var(--accent)">${goal.kcal}</strong><span>Kcal</span></div>
          <div class="macro-pill"><strong style="color:var(--lime)">${goal.protein}g</strong><span>Proteína</span></div>
          <div class="macro-pill"><strong style="color:var(--cardio)">${goal.carbs}g</strong><span>Carbo</span></div>
          <div class="macro-pill"><strong style="color:var(--calistenia)">${goal.fat}g</strong><span>Gordura</span></div>
        </div>
        <div class="water-bar">
          <div>
            <strong style="font-size:12.5px">💧 Água: ${(state.waterMl / 1000).toFixed(2)}L / ${(state.waterGoalMl / 1000).toFixed(1)}L</strong>
            <div class="progress-track" style="margin-top:5px;width:155px"><div class="progress-fill" style="width:${waterPct}%"></div></div>
          </div>
          <div style="display:flex;gap:5px">
            <button class="btn btn-sm" data-action="add-water" data-ml="250">+250</button>
            <button class="btn btn-sm btn-primary" data-action="add-water" data-ml="500">+500</button>
          </div>
        </div>
      </section>
      <section class="block-section">
        <div class="block-header">
          <h2 class="block-title"><span class="accent-bar"></span>Refeições do Dia</h2>
          <button class="text-btn" data-action="reset-day-diet">Zerar dia</button>
        </div>
        ${mealsHtml}
      </section>
    `;
  }

  // ===== TAB 5: HUB (PROGRESSO + BIBLIOTECA GIFS/MP4/YOGA + MINHAS MÁQUINAS) =====
  function renderHubView() {
    const seg = `
      <div class="segmented">
        <button class="seg-btn ${hubSubTab === 'progresso' ? 'active' : ''}" data-action="hub-sub" data-sub="progresso">📊 Progresso</button>
        <button class="seg-btn ${hubSubTab === 'biblioteca' ? 'active' : ''}" data-action="hub-sub" data-sub="biblioteca">🎬 Biblioteca</button>
        <button class="seg-btn ${hubSubTab === 'maquinas' ? 'active' : ''}" data-action="hub-sub" data-sub="maquinas">🛠️ Máquinas</button>
      </div>
    `;

    if (hubSubTab === 'maquinas') {
      const allEx = Object.values(getAllExercises());
      const q = machineSearch.trim().toLowerCase();
      const filtered = allEx.filter((ex) => !q || ex.name.toLowerCase().includes(q) || ex.muscle.toLowerCase().includes(q));
      const disabledCount = Object.keys(state.disabledExercises).filter((k) => state.disabledExercises[k]).length;

      return `
        ${seg}
        <section class="panel">
          <div class="panel-title">
            <span>🛠️ Minhas Máquinas &amp; Exercícios</span>
            <span class="badge badge-academia">${allEx.length - disabledCount} ativos</span>
          </div>
          <p class="ex-meta">Desative qualquer máquina que não existe na sua academia ou crie novas máquinas personalizadas.</p>
          <button class="btn btn-primary btn-full" data-action="open-add-machine">+ Cadastrar Nova Máquina / Exercício</button>
        </section>

        <input type="search" id="machineSearchInput" class="search-input" placeholder="Buscar máquina ou exercício..." value="${escapeHtml(machineSearch)}" />

        <div class="block-section">
          ${filtered.map((ex) => {
            const isOff = !!state.disabledExercises[ex.id];
            return `
              <div class="machine-row ${isOff ? 'disabled' : ''}">
                <div style="min-width:0">
                  <strong style="font-size:13px">${escapeHtml(ex.name)}</strong>
                  <div class="ex-meta">${DATA.MODALITY_LABELS[ex.modality]} • ${escapeHtml(ex.muscle)}</div>
                </div>
                <div style="display:flex;gap:6px;align-items:center;flex-shrink:0">
                  ${ex.isCustomMachine ? `<button class="icon-btn" data-action="del-custom-machine" data-ex="${ex.id}" title="Excluir">🗑</button>` : ''}
                  <button class="switch-pill ${isOff ? '' : 'on'}" data-action="toggle-machine" data-ex="${ex.id}">${isOff ? 'OFF' : 'ON'}</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }

    if (hubSubTab === 'biblioteca') {
      const clipCount = Object.keys(DATA.VIDEO_CLIPS || {}).length;
      const exListAll = Object.values(getAllExercises()).filter((ex) => !state.disabledExercises[ex.id]);

      const libTabs = `
        <div class="segmented">
          <button class="seg-btn ${libSubTab === 'gifs' ? 'active' : ''}" data-action="lib-sub" data-sub="gifs">GIFs (${exListAll.length})</button>
          <button class="seg-btn ${libSubTab === 'clips' ? 'active' : ''}" data-action="lib-sub" data-sub="clips">MP4 (${clipCount})</button>
          <button class="seg-btn ${libSubTab === 'yoga' ? 'active' : ''}" data-action="lib-sub" data-sub="yoga">Yoga (${DATA.YOGA_FLEX.length})</button>
        </div>
      `;

      if (libSubTab === 'clips') {
        const catChips = [
          { id: 'todos', label: 'Todos (24)' },
          { id: 'alongamento', label: 'Alongamentos (14)' },
          { id: 'yoga_solo', label: 'Yoga Solo (6)' },
          { id: 'corda', label: 'Corda & Corrida (4)' }
        ];
        const clips = Object.values(DATA.VIDEO_CLIPS || {}).filter((c) => clipFilter === 'todos' || c.category === clipFilter);
        return `
          ${seg}
          ${libTabs}
          <div class="mode-bar">${catChips.map((f) => `<button class="chip ${clipFilter === f.id ? 'active' : ''}" data-action="clip-filter" data-filter="${f.id}">${f.label}</button>`).join('')}</div>
          <div class="clip-row">
            ${clips.map((c) => {
              const done = !!state.clipsDone[c.id];
              return `
                <div class="clip-card ${done ? 'done' : ''}" data-action="play-clip" data-clip="${c.id}">
                  <div class="clip-card-head">
                    <span class="clip-play-pill">▶ MP4 • ${escapeHtml(c.duration)}</span>
                    <button class="text-btn" style="padding:2px 5px;font-size:13px" data-action="toggle-clip" data-clip="${c.id}">${done ? '✓' : '○'}</button>
                  </div>
                  <div class="clip-title">${escapeHtml(c.title)}</div>
                  <div class="clip-focus">${escapeHtml(c.focus)}</div>
                </div>`;
            }).join('')}
          </div>`;
      }

      if (libSubTab === 'yoga') {
        const doneCount = DATA.YOGA_FLEX.filter((y) => state.yogaDone[y.id]).length;
        const modules = [...new Set(DATA.YOGA_FLEX.map((y) => y.module))];
        return `
          ${seg}
          ${libTabs}
          <section class="panel">
            <div class="panel-title"><span>🧘 Yoga Flex (Local + Drive)</span><span class="badge badge-yoga">${doneCount}/${DATA.YOGA_FLEX.length}</span></div>
            <p class="ex-meta">Play local no PC ou nuvem Google Drive no celular/APK.</p>
          </section>
          ${modules.map((mod) => `
            <section class="block-section">
              <div class="block-header"><h2 class="block-title yoga"><span class="accent-bar"></span>${escapeHtml(mod)}</h2></div>
              ${DATA.YOGA_FLEX.filter((y) => y.module === mod).map((y) => {
                const isDone = !!state.yogaDone[y.id];
                return `
                  <div class="yoga-card ${isDone ? 'done' : ''}">
                    <div class="yoga-top">
                      <div>
                        <span class="badge badge-yoga">${y.duration}</span>
                        <h3 class="yoga-title" style="margin-top:4px">${escapeHtml(y.title)}</h3>
                        <p class="ex-meta">${escapeHtml(y.focus)}</p>
                      </div>
                      <button class="set-check" style="${isDone ? 'background:var(--yoga);color:#06111d;border-color:var(--yoga)' : ''}" data-action="toggle-yoga" data-yoga="${y.id}">${isDone ? '✓' : '○'}</button>
                    </div>
                    <div class="yoga-actions">
                      <button class="btn btn-sm btn-yoga" data-action="play-yoga" data-yoga="${y.id}">▶ Assistir Agora</button>
                      <button class="btn btn-sm" data-action="play-yoga-drive" data-yoga="${y.id}">☁️ Via Drive</button>
                    </div>
                  </div>`;
              }).join('')}
            </section>`).join('')}
        `;
      }

      // GIFs grid
      const filters = [
        { id: 'todos', label: 'Todos' },
        { id: 'academia', label: 'Academia' },
        { id: 'calistenia', label: 'Calistenia' },
        { id: 'crossfit', label: 'CrossFit' },
        { id: 'corrida', label: 'Corrida' },
        { id: 'cardio', label: 'Cardio' },
        { id: 'mobilidade', label: 'Mobilidade' }
      ];
      const q = libSearch.trim().toLowerCase();
      const list = exListAll.filter((ex) => (libFilter === 'todos' || ex.modality === libFilter) && (!q || ex.name.toLowerCase().includes(q) || ex.muscle.toLowerCase().includes(q)));

      return `
        ${seg}
        ${libTabs}
        <input type="search" id="libSearchInput" class="search-input" placeholder="Buscar exercício ou máquina..." value="${escapeHtml(libSearch)}" />
        <div class="mode-bar">${filters.map((f) => `<button class="chip ${libFilter === f.id ? 'active' : ''}" data-action="lib-filter" data-filter="${f.id}">${f.label}</button>`).join('')}</div>
        <div class="lib-grid">
          ${list.map((ex) => `
            <div class="lib-card" data-action="open-gif" data-ex="${ex.id}">
              <div class="lib-card-img">${ex.gif ? `<img src="${getThumbUrl(ex.gif)}" alt="${escapeHtml(ex.name)}" loading="lazy" />` : `<div style="display:grid;place-items:center;height:100%;font-size:32px;background:var(--card-2)">🏋️</div>`}</div>
              <div class="lib-card-body">
                <span class="badge badge-${ex.modality}" style="align-self:flex-start">${DATA.MODALITY_LABELS[ex.modality]}</span>
                <h3 class="lib-card-title">${escapeHtml(ex.name)}</h3>
                <p class="lib-card-muscle">${escapeHtml(ex.muscle)}</p>
              </div>
            </div>`).join('')}
        </div>
      `;
    }

    // Default Hub sub-tab: Progresso
    let totalSetsDone = 0;
    let totalVolumeKg = 0;
    Object.entries(state.setsData).forEach(([key, sets]) => {
      const ex = getExercise(key.split(':')[1]);
      sets.forEach((s) => {
        if (!s.done) return;
        totalSetsDone += 1;
        if (ex && ex.kind === 'strength') {
          const kg = parseFloat(String(s.col1).replace(',', '.'));
          const reps = parseInt(String(s.col2), 10);
          if (!isNaN(kg) && !isNaN(reps)) totalVolumeKg += kg * reps;
        }
      });
    });

    const cardioStats = getWeeklyCardioStats();
    const yogaCount = DATA.YOGA_FLEX.filter((y) => state.yogaDone[y.id]).length;

    const matrixHtml = DATA.WEEKLY_PLAN.map((d) => {
      const exIds = getDayExercisesList(d);
      const sOn = exIds.some((id) => { const ex = getExercise(id); return ex && ['academia', 'crossfit', 'calistenia'].includes(ex.modality) && ensureSets(d.id, id).some((s) => s.done); });
      const cOn = exIds.some((id) => { const ex = getExercise(id); return ex && ['corrida', 'cardio'].includes(ex.modality) && ensureSets(d.id, id).some((s) => s.done); });
      const yOn = d.yogaIds.some((yId) => state.yogaDone[yId]);
      return `
        <div class="matrix-col">
          <span>${d.short}</span>
          <span class="status-dot ${sOn ? 's-on' : ''}"></span>
          <span class="status-dot ${cOn ? 'c-on' : ''}"></span>
          <span class="status-dot ${yOn ? 'y-on' : ''}"></span>
        </div>`;
    }).join('');

    let weightChartHtml = '<p class="empty-state" style="padding:8px">Registre seu peso corporal para ver o gráfico.</p>';
    if (state.weightLogs.length >= 2) {
      const pts = state.weightLogs.slice(-12);
      const vals = pts.map((p) => p.kg);
      const minV = Math.min(...vals) - 0.5;
      const maxV = Math.max(...vals) + 0.5;
      const range = Math.max(1, maxV - minV);
      const coords = pts.map((p, i) => `${(10 + (i / (pts.length - 1)) * 280).toFixed(1)},${(78 - ((p.kg - minV) / range) * 64).toFixed(1)}`).join(' ');
      weightChartHtml = `<div class="chart-box"><svg viewBox="0 0 300 90" width="100%" height="100%" preserveAspectRatio="none"><polyline fill="none" stroke="#38BDF8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="${coords}" /></svg></div>`;
    } else if (state.weightLogs.length === 1) {
      weightChartHtml = `<p class="ex-meta">Peso atual: <strong>${state.weightLogs[0].kg} kg</strong> (${state.weightLogs[0].date})</p>`;
    }

    return `
      ${seg}
      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-label">Séries</div><div class="kpi-value accent">${totalSetsDone}</div><div class="kpi-sub">Concluídas</div></div>
        <div class="kpi-card"><div class="kpi-label">Cardio</div><div class="kpi-value cardio">${cardioStats.loggedMin}m</div><div class="kpi-sub">${cardioStats.loggedKm.toFixed(1)} km</div></div>
        <div class="kpi-card"><div class="kpi-label">Volume</div><div class="kpi-value">${totalVolumeKg.toLocaleString('pt-BR')} kg</div><div class="kpi-sub">Carga × Reps</div></div>
        <div class="kpi-card"><div class="kpi-label">Yoga &amp; Lutas</div><div class="kpi-value yoga">${yogaCount} / ${state.combatLogs.length}</div><div class="kpi-sub">Aulas / Treinos</div></div>
      </div>

      <section class="panel">
        <div class="panel-title"><span>Mapa Híbrido da Semana</span></div>
        <div class="week-matrix">${matrixHtml}</div>
        <div style="display:flex;gap:12px;font-size:11px;color:var(--text-muted);justify-content:center">
          <span>🔵 Força</span><span>🟠 Cardio</span><span>🟢 Yoga</span>
        </div>
      </section>

      <section class="panel">
        <div class="panel-title"><span>📈 Trajetória de 8 Semanas</span><span class="badge badge-academia">S${state.currentWeek}/8</span></div>
        <div class="week-stepper">${[1,2,3,4,5,6,7,8].map((w) => `<button class="week-btn ${state.currentWeek === w ? 'active' : ''}" data-action="set-week" data-week="${w}">S${w}</button>`).join('')}</div>
        <div class="phase-list">
          ${(DATA.EIGHT_WEEK_PLAN || []).map((p) => {
            const isCur = p.weeks.includes(state.currentWeek);
            return `
              <div class="phase-card ${isCur ? 'current' : ''}">
                <span class="meal-time">${escapeHtml(p.label)} ${isCur ? '• ATUAL' : ''}</span>
                <h4>${escapeHtml(p.title)}</h4>
                <p>${escapeHtml(p.text)}</p>
                ${isCur ? `<ul>${p.list.map((li) => `<li>${escapeHtml(li)}</li>`).join('')}</ul>` : ''}
              </div>`;
          }).join('')}
        </div>
      </section>

      <section class="panel">
        <div class="panel-title"><span>⚖️ Peso Corporal</span></div>
        ${weightChartHtml}
        <div class="form-grid">
          <input type="number" step="0.1" id="bodyWeightInput" class="set-input" placeholder="Ex: 78.5 kg" style="text-align:left;padding:0 11px;height:40px" />
          <button class="btn btn-primary btn-sm" data-action="save-weight">Registrar</button>
        </div>
      </section>

      <section class="panel">
        <div class="panel-title"><span>⚙️ Backup &amp; Nova Semana</span></div>
        <div class="form-grid">
          <button class="btn btn-sm" data-action="export-backup">⬇ Exportar JSON</button>
          <button class="btn btn-sm" data-action="import-backup">⬆ Importar JSON</button>
        </div>
        <button class="btn btn-full btn-sm" data-action="new-week">🔄 Iniciar Nova Semana (mantém cargas)</button>
      </section>
    `;
  }

  // ===== Cardio Timer Logic =====
  function configureCardioMode(mode) {
    stopCardioTimer();
    cTimer.mode = mode;
    cTimer.phase = 'ready';
    cTimer.currentRound = 1;
    cTimer.amrapCount = 0;
    cTimer.elapsed = 0;
    if (mode === 'tabata') { cTimer.workSec = 20; cTimer.restSec = 10; cTimer.rounds = 8; cTimer.secondsLeft = 20; }
    else if (mode === 'hiit') { cTimer.workSec = 40; cTimer.restSec = 20; cTimer.rounds = 10; cTimer.secondsLeft = 40; }
    else if (mode === 'emom') { cTimer.secondsLeft = 60; }
    else if (mode === 'amrap') { cTimer.secondsLeft = cTimer.amrapMin * 60; }
    else { cTimer.secondsLeft = 0; }
    render();
  }

  function stopCardioTimer() {
    cTimer.running = false;
    clearInterval(cTimer.interval);
    cTimer.interval = null;
  }

  function toggleCardioTimer() {
    if (cTimer.running) { stopCardioTimer(); render(); return; }
    if (cTimer.phase === 'ready') {
      const wEl = document.getElementById('cfgWork');
      const rEl = document.getElementById('cfgRest');
      const rndEl = document.getElementById('cfgRounds');
      const emEl = document.getElementById('cfgEmom');
      const amEl = document.getElementById('cfgAmrap');
      if (wEl) cTimer.workSec = Math.max(5, parseInt(wEl.value, 10) || 40);
      if (rEl) cTimer.restSec = Math.max(5, parseInt(rEl.value, 10) || 20);
      if (rndEl) cTimer.rounds = Math.max(1, parseInt(rndEl.value, 10) || 10);
      if (emEl) cTimer.emomMin = Math.max(1, parseInt(emEl.value, 10) || 12);
      if (amEl) cTimer.amrapMin = Math.max(1, parseInt(amEl.value, 10) || 20);
      cTimer.currentRound = 1;
      cTimer.phase = 'work';
      if (cTimer.mode === 'hiit' || cTimer.mode === 'tabata') cTimer.secondsLeft = cTimer.workSec;
      else if (cTimer.mode === 'emom') cTimer.secondsLeft = 60;
      else if (cTimer.mode === 'amrap') cTimer.secondsLeft = cTimer.amrapMin * 60;
      beep(1040, 0.22, 0.24);
    }
    cTimer.running = true;
    render();
    cTimer.interval = setInterval(() => {
      if (!cTimer.running) return;
      if (cTimer.mode === 'stopwatch') {
        cTimer.elapsed += 1;
        const big = document.getElementById('cTimerBig');
        if (big) big.textContent = formatMMSS(cTimer.elapsed);
        return;
      }
      cTimer.secondsLeft -= 1;
      if (cTimer.secondsLeft <= 3 && cTimer.secondsLeft > 0) beep(700, 0.08, 0.14);
      if (cTimer.secondsLeft <= 0) {
        if (cTimer.mode === 'hiit' || cTimer.mode === 'tabata') {
          if (cTimer.phase === 'work') {
            if (cTimer.currentRound >= cTimer.rounds) {
              cTimer.phase = 'done'; stopCardioTimer(); beep(1320, 0.4, 0.25); vibrate([150, 80, 150]); showToast('HIIT concluído!'); render(); return;
            }
            cTimer.phase = 'rest'; cTimer.secondsLeft = cTimer.restSec; beep(520, 0.22, 0.2); vibrate(90);
          } else {
            cTimer.currentRound += 1; cTimer.phase = 'work'; cTimer.secondsLeft = cTimer.workSec; beep(1080, 0.24, 0.24); vibrate(120);
          }
        } else if (cTimer.mode === 'emom') {
          if (cTimer.currentRound >= cTimer.emomMin) { cTimer.phase = 'done'; stopCardioTimer(); beep(1320, 0.4, 0.25); showToast('EMOM concluído!'); render(); return; }
          cTimer.currentRound += 1; cTimer.secondsLeft = 60; beep(1080, 0.25, 0.24);
        } else if (cTimer.mode === 'amrap') {
          cTimer.phase = 'done'; stopCardioTimer(); beep(1320, 0.45, 0.26); showToast(`AMRAP concluído! ${cTimer.amrapCount} rounds!`); render(); return;
        }
        render();
        return;
      }
      const big = document.getElementById('cTimerBig');
      if (big) big.textContent = formatMMSS(cTimer.secondsLeft);
    }, 1000);
  }

  // ===== Fight Round Timer Logic (Boxe / Muay Thai / Jiu-Jitsu) =====
  function configureFightTimer(artId) {
    stopFightTimer();
    const art = DATA.COMBAT_ARTS[artId] || DATA.COMBAT_ARTS.boxe;
    fightTimer.roundSec = art.roundSec;
    fightTimer.restSec = art.restSec;
    fightTimer.rounds = art.rounds;
    fightTimer.currentRound = 1;
    fightTimer.phase = 'ready';
    fightTimer.secondsLeft = art.roundSec;
  }

  function stopFightTimer() {
    fightTimer.running = false;
    clearInterval(fightTimer.interval);
    fightTimer.interval = null;
  }

  function toggleFightTimer() {
    if (fightTimer.running) { stopFightTimer(); render(); return; }
    if (fightTimer.phase === 'ready' || fightTimer.phase === 'done') {
      fightTimer.currentRound = 1;
      fightTimer.phase = 'work';
      fightTimer.secondsLeft = fightTimer.roundSec;
      beep(920, 0.35, 0.26);
      vibrate([120, 60, 120]);
    }
    fightTimer.running = true;
    render();
    fightTimer.interval = setInterval(() => {
      if (!fightTimer.running) return;
      fightTimer.secondsLeft -= 1;
      if (fightTimer.secondsLeft === 10 && fightTimer.phase === 'work') {
        beep(780, 0.1, 0.2);
        setTimeout(() => beep(780, 0.1, 0.2), 180);
      }
      if (fightTimer.secondsLeft <= 0) {
        if (fightTimer.phase === 'work') {
          if (fightTimer.currentRound >= fightTimer.rounds) {
            fightTimer.phase = 'done';
            stopFightTimer();
            beep(1180, 0.5, 0.28);
            vibrate([200, 100, 200]);
            showToast('Fim dos rounds! Bom treino! 🥊');
            render();
            return;
          }
          fightTimer.phase = 'rest';
          fightTimer.secondsLeft = fightTimer.restSec;
          beep(480, 0.35, 0.22);
          vibrate(140);
        } else {
          fightTimer.currentRound += 1;
          fightTimer.phase = 'work';
          fightTimer.secondsLeft = fightTimer.roundSec;
          beep(980, 0.35, 0.26);
          vibrate([120, 60, 120]);
        }
        render();
        return;
      }
      const big = document.getElementById('fightTimerBig');
      if (big) big.textContent = formatMMSS(fightTimer.secondsLeft);
    }, 1000);
  }

  // ===== Main Render =====
  function render() {
    const main = document.getElementById('mainContent');
    if (activeTab === 'treino') main.innerHTML = renderTreinoView();
    else if (activeTab === 'cardio') main.innerHTML = renderCardioView();
    else if (activeTab === 'lutas') main.innerHTML = renderLutasView();
    else if (activeTab === 'dieta') main.innerHTML = renderDietaView();
    else if (activeTab === 'hub') main.innerHTML = renderHubView();

    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === activeTab);
    });
    bindDynamicInputs();
  }

  function bindDynamicInputs() {
    const minEl = document.getElementById('logCardioMin');
    const kmEl = document.getElementById('logCardioKm');
    const paceEl = document.getElementById('livePacePreview');
    if (minEl && kmEl && paceEl) {
      const updatePace = () => {
        const m = parseFloat(minEl.value);
        const k = parseFloat(kmEl.value);
        if (m > 0 && k > 0) {
          const p = m / k;
          const w = Math.floor(p);
          const s = Math.round((p - w) * 60);
          paceEl.textContent = `${w}:${String(s).padStart(2, '0')} min/km`;
        } else paceEl.textContent = '— min/km';
      };
      minEl.addEventListener('input', updatePace);
      kmEl.addEventListener('input', updatePace);
    }

    const bindSearch = (id, setter) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', (e) => {
        setter(e.target.value);
        const pos = el.selectionStart;
        render();
        const fresh = document.getElementById(id);
        if (fresh) { fresh.focus(); fresh.setSelectionRange(pos, pos); }
      });
    };
    bindSearch('libSearchInput', (v) => { libSearch = v; });
    bindSearch('grocerySearchInput', (v) => { grocerySearch = v; });
    bindSearch('machineSearchInput', (v) => { machineSearch = v; });
  }

  // ===== Event Delegation =====
  document.getElementById('mainContent').addEventListener('input', (e) => {
    const input = e.target.closest('.set-input');
    if (!input) return;
    const row = input.closest('.set-row');
    if (!row) return;
    const { day, ex, idx } = row.dataset;
    const sets = ensureSets(day, ex);
    if (sets[idx]) {
      sets[idx][input.dataset.field] = input.value;
      saveState();
    }
  });

  document.getElementById('mainContent').addEventListener('click', (e) => {
    const target = e.target.closest('[data-action]');
    if (!target) return;
    const action = target.dataset.action;

    if (action === 'select-day') {
      state.selectedDay = target.dataset.day;
      expandedExKey = null;
      saveState();
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (action === 'set-day-mode') {
      const { day, mode } = target.dataset;
      state.dayModes[day] = mode;
      state.dayHidden[day] = [];
      expandedExKey = null;
      saveState();
      const mObj = DATA.WORKOUT_MODES.find((m) => m.id === mode);
      showToast(`Modo alterado: ${mObj ? mObj.label : mode}`);
      render();
    } else if (action === 'treino-sub') {
      treinoSubTab = target.dataset.sub;
      render();
    } else if (action === 'toggle-expand') {
      const k = target.dataset.key;
      expandedExKey = expandedExKey === k ? null : k;
      render();
    } else if (action === 'quick-complete-ex') {
      e.stopPropagation();
      const { day, ex } = target.dataset;
      const sets = ensureSets(day, ex);
      const allDone = sets.every((s) => s.done);
      sets.forEach((s) => { s.done = !allDone; });
      saveState();
      vibrate(40);
      render();
    } else if (action === 'open-gif') {
      e.stopPropagation();
      openGifModal(target.dataset.ex);
    } else if (action === 'quick-rest') {
      startRestTimer(Number(target.dataset.sec));
    } else if (action === 'toggle-set') {
      const row = target.closest('.set-row');
      const { day, ex, idx } = row.dataset;
      const sets = ensureSets(day, ex);
      const item = sets[Number(idx)];
      item.done = !item.done;
      saveState();
      vibrate(35);
      if (item.done) {
        const exObj = getExercise(ex);
        if (exObj && exObj.defaultRest > 0) startRestTimer(exObj.defaultRest);
      }
      render();
    } else if (action === 'add-set') {
      const { day, ex } = target.dataset;
      const sets = ensureSets(day, ex);
      const last = sets[sets.length - 1] || { col1: '', col2: '10' };
      sets.push({ col1: last.col1, col2: last.col2, done: false });
      saveState();
      render();
    } else if (action === 'remove-set') {
      const { day, ex } = target.dataset;
      const sets = ensureSets(day, ex);
      if (sets.length > 1) { sets.pop(); saveState(); render(); }
    } else if (action === 'remove-day-ex') {
      removeExerciseFromDay(target.dataset.day, target.dataset.ex);
    } else if (action === 'reset-day-plan') {
      const day = target.dataset.day;
      delete state.dayModes[day];
      delete state.dayHidden[day];
      delete state.customDayExtras[day];
      saveState();
      showToast('Dia restaurado para o padrão híbrido!');
      render();
    } else if (action === 'open-add-machine') {
      openCreateMachineModal();
    } else if (action === 'toggle-machine') {
      const exId = target.dataset.ex;
      state.disabledExercises[exId] = !state.disabledExercises[exId];
      saveState();
      showToast(state.disabledExercises[exId] ? 'Máquina desativada da sua academia' : 'Máquina reativada!');
      render();
    } else if (action === 'del-custom-machine') {
      const exId = target.dataset.ex;
      delete state.customExercises[exId];
      delete state.disabledExercises[exId];
      saveState();
      showToast('Máquina personalizada removida.');
      render();
    } else if (action === 'go-tab') {
      activeTab = target.dataset.tab;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (action === 'go-hub-lib') {
      activeTab = 'hub'; hubSubTab = 'biblioteca'; libSubTab = 'gifs'; render();
    } else if (action === 'go-hub-machines') {
      activeTab = 'hub'; hubSubTab = 'maquinas'; render();
    } else if (action === 'hub-sub') {
      hubSubTab = target.dataset.sub;
      render();
    } else if (action === 'toggle-yoga') {
      const yId = target.dataset.yoga;
      state.yogaDone[yId] = !state.yogaDone[yId];
      saveState();
      vibrate(30);
      render();
    } else if (action === 'play-yoga') {
      openYogaVideo(target.dataset.yoga, false);
    } else if (action === 'play-yoga-drive') {
      openYogaVideo(target.dataset.yoga, true);
    } else if (action === 'play-clip') {
      openClipVideo(target.dataset.clip);
    } else if (action === 'toggle-clip') {
      e.stopPropagation();
      const cid = target.dataset.clip;
      state.clipsDone[cid] = !state.clipsDone[cid];
      saveState();
      vibrate(25);
      render();
    } else if (action === 'clip-filter') {
      clipFilter = target.dataset.filter;
      render();
    } else if (action === 'lib-sub') {
      libSubTab = target.dataset.sub;
      render();
    } else if (action === 'lib-filter') {
      libFilter = target.dataset.filter;
      render();
    } else if (action === 'ctimer-mode') {
      configureCardioMode(target.dataset.mode);
    } else if (action === 'ctimer-toggle') {
      toggleCardioTimer();
    } else if (action === 'ctimer-reset') {
      configureCardioMode(cTimer.mode);
    } else if (action === 'ctimer-amrap-plus') {
      cTimer.amrapCount += 1; beep(940, 0.08, 0.14); render();
    } else if (action === 'save-cardio-log') {
      const type = document.getElementById('logCardioType').value;
      const minutes = parseFloat(document.getElementById('logCardioMin').value);
      const km = parseFloat(document.getElementById('logCardioKm').value) || 0;
      const zone = document.getElementById('logCardioZone').value;
      if (!minutes || minutes <= 0) { showToast('Informe os minutos.'); return; }
      let pace = '';
      if (km > 0) { const p = minutes / km; pace = `${Math.floor(p)}:${String(Math.round((p - Math.floor(p)) * 60)).padStart(2, '0')}`; }
      state.cardioLogs.push({ id: String(Date.now()), date: new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }), type, minutes, km, pace, zone });
      saveState(); showToast('Cardio salvo! 🔥'); render();
    } else if (action === 'del-cardio-log') {
      state.cardioLogs = state.cardioLogs.filter((l) => l.id !== target.dataset.id);
      saveState(); render();
    } else if (action === 'select-combat-art') {
      combatArt = target.dataset.art;
      configureFightTimer(combatArt);
      render();
    } else if (action === 'ftimer-toggle') {
      toggleFightTimer();
    } else if (action === 'ftimer-reset') {
      configureFightTimer(combatArt);
      render();
    } else if (action === 'save-combat-log') {
      const minutes = parseInt(document.getElementById('combatMin').value, 10) || 45;
      const rounds = parseInt(document.getElementById('combatRounds').value, 10) || 5;
      const notes = document.getElementById('combatNotes').value.trim();
      const art = DATA.COMBAT_ARTS[combatArt];
      state.combatLogs.push({
        id: String(Date.now()),
        date: new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
        art: art ? `${art.icon} ${art.name}` : combatArt,
        minutes,
        rounds,
        notes
      });
      saveState();
      showToast('Treino de luta registrado! 🥊');
      render();
    } else if (action === 'del-combat-log') {
      state.combatLogs = state.combatLogs.filter((l) => l.id !== target.dataset.id);
      saveState(); render();
    } else if (action === 'diet-sub') {
      dietSubTab = target.dataset.sub; render();
    } else if (action === 'set-diet-goal') {
      state.dietGoal = target.dataset.goal; saveState(); render();
    } else if (action === 'toggle-meal') {
      const mId = target.dataset.meal;
      state.mealsDone[mId] = !state.mealsDone[mId]; saveState(); vibrate(25); render();
    } else if (action === 'add-water') {
      const ml = Number(target.dataset.ml) || 250;
      state.waterMl += ml; saveState(); showToast(`+${ml}ml 💧`); render();
    } else if (action === 'reset-day-diet') {
      state.mealsDone = {}; state.waterMl = 0; saveState(); showToast('Dieta do dia zerada.'); render();
    } else if (action === 'grocery-filter') {
      groceryFilter = target.dataset.filter; render();
    } else if (action === 'toggle-grocery') {
      const gId = target.dataset.gid;
      state.groceryChecked[gId] = !state.groceryChecked[gId]; saveState(); vibrate(20); render();
    } else if (action === 'add-custom-grocery') {
      const inp = document.getElementById('newGroceryInput');
      const name = inp ? inp.value.trim() : '';
      if (!name) { showToast('Digite o alimento.'); return; }
      state.customGroceries.push({ id: `cg_${Date.now()}`, name });
      saveState(); showToast(`"${name}" adicionado!`); render();
    } else if (action === 'del-custom-grocery') {
      e.stopPropagation();
      const gId = target.dataset.gid;
      state.customGroceries = state.customGroceries.filter((g) => g.id !== gId);
      delete state.groceryChecked[gId]; saveState(); render();
    } else if (action === 'clear-grocery-checks') {
      state.groceryChecked = {}; saveState(); showToast('Checklist limpa!'); render();
    } else if (action === 'set-week') {
      state.currentWeek = Number(target.dataset.week) || 1;
      saveState(); showToast(`Semana ${state.currentWeek}/8`); render();
    } else if (action === 'save-weight') {
      const inp = document.getElementById('bodyWeightInput');
      const kg = parseFloat(String(inp.value).replace(',', '.'));
      if (!kg || kg < 20 || kg > 300) { showToast('Peso inválido.'); return; }
      state.weightLogs.push({ date: new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }), kg });
      saveState(); showToast(`Peso ${kg} kg salvo!`); render();
    } else if (action === 'export-backup') {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `hybridfit-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click();
      URL.revokeObjectURL(url); showToast('Backup baixado!');
    } else if (action === 'import-backup') {
      document.getElementById('backupImportInput').click();
    } else if (action === 'new-week') {
      if (!confirm('Zerar checks da semana mantendo suas cargas e histórico?')) return;
      Object.values(state.setsData).forEach((arr) => arr.forEach((s) => { s.done = false; }));
      state.yogaDone = {}; state.clipsDone = {};
      saveState(); showToast('Nova semana pronta!'); render();
    }
  });

  // Bottom Navigation
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.tab;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  // Topbar controls
  document.getElementById('btnSessionTimer').addEventListener('click', toggleSessionClock);
  function applyTheme() {
    const isLight = state.theme === 'light';
    document.body.classList.toggle('light', isLight);
    const btn = document.getElementById('btnThemeToggle');
    if (btn) btn.textContent = isLight ? '☀' : '☾';
  }
  applyTheme();
  document.getElementById('btnThemeToggle').addEventListener('click', () => {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    saveState(); applyTheme();
  });

  // Rest dock controls
  document.querySelectorAll('[data-rest-delta]').forEach((btn) => {
    btn.addEventListener('click', () => {
      restRemaining = Math.max(0, restRemaining + Number(btn.dataset.restDelta));
      if (restRemaining > restTotal) restTotal = restRemaining;
      updateRestDockUI();
    });
  });
  document.getElementById('btnRestToggle').addEventListener('click', () => {
    if (restRemaining === 0) { startRestTimer(restTotal); return; }
    restRunning = !restRunning; updateRestDockUI();
  });
  document.getElementById('btnRestClose').addEventListener('click', () => {
    restRunning = false; clearInterval(restInterval); document.getElementById('restDock').classList.add('hidden');
  });

  // Modal close handlers
  document.getElementById('btnCloseGifModal').addEventListener('click', closeGifModal);
  document.getElementById('gifModal').addEventListener('click', (e) => { if (e.target.id === 'gifModal') closeGifModal(); });
  document.getElementById('btnCloseVideoModal').addEventListener('click', closeVideoModal);
  document.getElementById('videoModal').addEventListener('click', (e) => { if (e.target.id === 'videoModal') closeVideoModal(); });
  document.getElementById('btnCloseMachineModal').addEventListener('click', closeMachineModal);
  document.getElementById('machineModal').addEventListener('click', (e) => { if (e.target.id === 'machineModal') closeMachineModal(); });

  document.getElementById('btnPickFallbackVideo').addEventListener('click', () => {
    if (pendingYogaForVideo) openYogaVideoPicker(pendingYogaForVideo.id);
  });
  document.getElementById('btnSwitchVideoSource').addEventListener('click', () => {
    if (!activeVideoDriveId) return;
    if (activeVideoMode === 'local') setVideoModalView('drive', '', activeVideoDriveId, false);
    else if (pendingYogaForVideo) setVideoModalView('local', `./yoga-video/${pendingYogaForVideo.id}.mp4`, activeVideoDriveId, false);
    else {
      const clip = Object.values(DATA.VIDEO_CLIPS || {}).find((c) => c.driveId === activeVideoDriveId);
      if (clip) setVideoModalView('local', clip.video, clip.driveId, true);
    }
  });

  document.getElementById('yogaFileInput').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file || !pendingYogaForVideo) return;
    const url = URL.createObjectURL(file);
    document.getElementById('videoModalTitle').textContent = pendingYogaForVideo.title;
    document.getElementById('videoModalPath').textContent = file.name;
    setVideoModalView('local', url, pendingYogaForVideo.driveId, false);
    document.getElementById('videoModal').classList.remove('hidden');
  });

  document.getElementById('backupImportInput').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        state = { ...state, ...JSON.parse(reader.result) };
        saveState(); showToast('Backup importado!'); render();
      } catch (_) { showToast('Arquivo JSON inválido.'); }
    };
    reader.readAsText(file);
  });

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    document.getElementById('btnInstallPwa').classList.remove('hidden');
  });
  document.getElementById('btnInstallPwa').addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    if (outcome === 'accepted') { showToast('Instalado! 🎉'); document.getElementById('btnInstallPwa').classList.add('hidden'); }
    deferredInstallPrompt = null;
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  render();
})();
