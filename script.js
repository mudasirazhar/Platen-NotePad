/**
     * 1. SOFT, LIGHT & CRISP TACTILE SOUND ENGINE (WEB AUDIO API)
     * Synthesizes a gentle, muted wooden/felt mechanical key-tap with a crisp
     * light click, delicate spacebar thud, soft backspace tick, and subtle brass bell.
     */
    class SoftTypewriterAudio {
      constructor() {
        this.ctx = null;
        this.enabled = true;
      }

      unlock() {
        if (!this.ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume();
        }
      }

      // Light, crisp, gentle tactile tap (not harsh or loud)
      playLightTap(isUpper = false) {
        if (!this.enabled) return;
        this.unlock();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const pitchMod = 0.95 + Math.random() * 0.1;

        // 1. Delicate high-frequency mechanical click transient (short 16ms)
        const bufLen = Math.floor(this.ctx.sampleRate * 0.016);
        const buf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufLen; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.0032));
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buf;

        const hpFilter = this.ctx.createBiquadFilter();
        hpFilter.type = 'bandpass';
        hpFilter.frequency.setValueAtTime((isUpper ? 3100 : 3450) * pitchMod, now);
        hpFilter.Q.setValueAtTime(2.4, now);

        const clickGain = this.ctx.createGain();
        clickGain.gain.setValueAtTime(0.18, now);
        clickGain.gain.exponentialRampToValueAtTime(0.002, now + 0.015);

        noise.connect(hpFilter);
        hpFilter.connect(clickGain);
        clickGain.connect(this.ctx.destination);
        noise.start(now);

        // 2. Soft muted felt/wooden body thock
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(215 * pitchMod, now);
        osc.frequency.exponentialRampToValueAtTime(72, now + 0.024);

        const thockGain = this.ctx.createGain();
        thockGain.gain.setValueAtTime(0.17, now);
        thockGain.gain.exponentialRampToValueAtTime(0.001, now + 0.026);

        osc.connect(thockGain);
        thockGain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.028);
      }

      // Gentle soft spacebar thud
      playSoftSpace() {
        if (!this.enabled) return;
        this.unlock();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(48, now + 0.038);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.21, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.042);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.045);
      }

      // Delicate backspace tick
      playBackspaceTick() {
        if (!this.enabled) return;
        this.unlock();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(190, now + 0.018);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.022);
      }

      // Subtle warm brass bell chime
      playSubtleBell() {
        if (!this.enabled) return;
        this.unlock();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const freqs = [2350, 3540];
        const amps = [0.09, 0.04];

        freqs.forEach((f, idx) => {
          const osc = this.ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now);

          const gain = this.ctx.createGain();
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(amps[idx], now + 0.004);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + 0.9);
        });
      }

      // Smooth light carriage zip + soft bell
      playCarriageReturn() {
        if (!this.enabled) return;
        this.unlock();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        for (let i = 0; i < 6; i++) {
          const t = now + i * 0.018;
          const osc = this.ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(680 + i * 38, t);
          osc.frequency.exponentialRampToValueAtTime(280, t + 0.012);

          const g = this.ctx.createGain();
          g.gain.setValueAtTime(0.06, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.014);

          osc.connect(g);
          g.connect(this.ctx.destination);
          osc.start(t);
          osc.stop(t + 0.015);
        }
        this.playSubtleBell();
      }
    }

    const sound = new SoftTypewriterAudio();

    /**
     * 2. APPLICATION STATE & CONSTANTS
     */
    const MAX_CHARS = 3000;
    const STORAGE_KEY = 'tactile_typewriter_v6';

    const FONT_SIZE_MIN = 13;
    const FONT_SIZE_MAX = 26;
    const FONT_SIZE_STEP = 1.5;

    function getFontMetrics() {
      const fontSize = Math.max(FONT_SIZE_MIN, Math.min(FONT_SIZE_MAX, Number(state.fontSize) || 18.5));
      return {
        fontSize,
        charWidth: +(fontSize * 0.605).toFixed(2),
        lineHeight: Math.round(fontSize * 1.62),
      };
    }

    const MARGIN_PRESETS = [
      { label: 'Narrow', mobileCols: 28, desktopCols: 46 },
      { label: 'Std',    mobileCols: 34, desktopCols: 58 },
      { label: 'Wide',   mobileCols: 40, desktopCols: 68 },
    ];

    const DEFAULT_TEXT = [
      'Mudasir Azhar is a creative web designer, SEO enthusiast,',
      'and AI-assisted developer from Pakistan who is passionate',
      'about building modern digital experiences.'
    ];

    let state = {
      title: '',
      lines: [], // Array of { cells: [], heading: 'none'|'h1'|'h2', align: 'left'|'center'|'right' }
      cursorRow: 0,
      cursorCol: 0,
      ink: 'primary', // 'primary' | 'white' | 'dark' | 'red' | 'green' | 'blue' | 'sepia'
      bold: false,
      italic: false,
      underline: false,
      strike: false,
      capsLock: false,
      ruledLines: true,
      darkMode: false,
      fontSize: 18.5,
      marginPresetIdx: 1,
      lampLight: 3,    // 0 (Off), 1 (Low), 2 (Med), 3 (High)
      lampSpread: 140, // 40..140 deg
      lampReach: 220,  // 40..220 %
    };

    // DOM References
    const platenViewport = document.getElementById('platen-viewport');
    const paperSheet = document.getElementById('paper-sheet');
    const paperLinesStage = document.getElementById('paper-lines-stage');
    const paperLinesList = document.getElementById('paper-lines-list');
    const paperTitleWrap = document.getElementById('paper-title-wrap');
    const paperMarginRule = document.getElementById('paper-margin-rule');
    const bailBarAssembly = document.getElementById('bail-bar-assembly');
    const centerPill = document.getElementById('center-pill');
    const charCounter = document.getElementById('char-counter');
    const hiddenInput = document.getElementById('hidden-type-input');
    const sideToolbarWrapper = document.getElementById('side-toolbar-wrapper');
    const sideTabChevron = document.getElementById('side-tab-chevron');
    const toastPill = document.getElementById('toast-pill');
    const lampBeamLayer = document.getElementById('lamp-beam-layer');
    const pageTitleInput = document.getElementById('page-title-input');

    // Sliders
    const sliderLight = document.getElementById('slider-light');
    const sliderSpread = document.getElementById('slider-spread');
    const sliderReach = document.getElementById('slider-reach');
    const valLight = document.getElementById('val-light');
    const valSpread = document.getElementById('val-spread');
    const valReach = document.getElementById('val-reach');

    let toastTimeout = null;
    function showToast(msg) {
      toastPill.textContent = msg;
      toastPill.classList.add('visible');
      clearTimeout(toastTimeout);
      toastTimeout = setTimeout(() => toastPill.classList.remove('visible'), 1900);
    }

    /* ===== Selection helpers (format selected text) ===== */
    const CELL_SIZE_MIN = 0.7;
    const CELL_SIZE_MAX = 1.4;
    const CELL_SIZE_STEP = 0.1;
    let savedSel = null; // last real text selection (survives focus changes)

    function cellCols(cell) { return (cell && cell.size) || 1; }
    function colsBefore(line, upTo) {
      let t = 0;
      const n = Math.min(upTo, line.cells.length);
      for (let i = 0; i < n; i++) t += cellCols(line.cells[i]);
      return t;
    }
    function lineCols(line) { return colsBefore(line, line.cells.length); }

    function normalizeSel(sel) {
      if (!sel) return null;
      const last = state.lines.length - 1;
      if (last < 0 || sel.startRow > last) return null;
      const endRow = Math.min(sel.endRow, last);
      const endCol = sel.endRow > last ? state.lines[endRow].cells.length : sel.endCol;
      return { startRow: sel.startRow, startCol: sel.startCol, endRow, endCol };
    }

    function getActiveSelection() {
      const live = getSelectionRange();
      if (live) { savedSel = live; return live; }
      return normalizeSel(savedSel);
    }

    function forEachSelCell(sel, fn) {
      for (let r = sel.startRow; r <= sel.endRow; r++) {
        const line = state.lines[r];
        if (!line) continue;
        const from = r === sel.startRow ? sel.startCol : 0;
        const to = r === sel.endRow ? sel.endCol : line.cells.length;
        for (let c = from; c < to && c < line.cells.length; c++) fn(line.cells[c], c, line);
      }
    }

    function reselect(sel) {
      try {
        let sr = sel.startRow, sc = sel.startCol, er = sel.endRow, ec = sel.endCol - 1;
        if (ec < 0 && er > sr) { er--; ec = (state.lines[er]?.cells.length || 1) - 1; }
        const a = paperLinesList.querySelector(`.glyph[data-row="${sr}"][data-col="${sc}"]`);
        const b = paperLinesList.querySelector(`.glyph[data-row="${er}"][data-col="${ec}"]`);
        if (!a || !b) return;
        const range = document.createRange();
        // Use text-node endpoints so the range maps back to exact cells
        range.setStart(a.firstChild || a, 0);
        range.setEnd(b.firstChild || b, b.firstChild ? b.firstChild.length : 0);
        const ws = window.getSelection();
        ws.removeAllRanges();
        ws.addRange(range);
      } catch (err) { /* ignore */ }
    }

    // Runs fn on every selected cell. Returns true if there was a selection.
    function applyToSelectedCells(fn) {
      const sel = getActiveSelection();
      if (!sel) return false;
      forEachSelCell(sel, fn);
      renderPaper(false);
      reselect(sel);
      saveToLocalStorage();
      return true;
    }

    // Runs fn on every line touched by the selection (headings, alignment).
    function applyToSelectedLines(fn) {
      const sel = getActiveSelection();
      if (!sel) return false;
      for (let r = sel.startRow; r <= sel.endRow; r++) {
        if (state.lines[r]) fn(state.lines[r]);
      }
      renderPaper(false);
      reselect(sel);
      saveToLocalStorage();
      return true;
    }

    // Toggle a boolean style (bold/italic/...) on the selection: all on -> off, otherwise -> on
    function toggleStyleOnSelection(prop) {
      const sel = getActiveSelection();
      if (!sel) return null;
      let all = true, any = false;
      forEachSelCell(sel, (cell) => { any = true; if (!cell[prop]) all = false; });
      if (!any) return null;
      const next = !all;
      applyToSelectedCells((cell) => { cell[prop] = next; });
      return next;
    }

    function createLineObj(cells = [], heading = 'none', align = 'left') {
      return { cells, heading, align };
    }

    function createCell(char) {
      return {
        char,
        ink: state.ink,
        bold: state.bold,
        italic: state.italic,
        underline: state.underline,
        strike: state.strike,
        offsetY: ((Math.random() - 0.5) * 1.15).toFixed(2),
        rotate: ((Math.random() - 0.5) * 0.95).toFixed(2),
        opacity: (0.88 + Math.random() * 0.12).toFixed(2),
      };
    }

    function getTotalChars() {
      return state.lines.reduce((acc, line) => acc + line.cells.length, 0);
    }

    function getMaxLineCols() {
      const preset = getFontMetrics();
      const marginCfg = MARGIN_PRESETS[state.marginPresetIdx];
      const isDesktop = window.innerWidth >= 640;
      const desiredCols = isDesktop ? marginCfg.desktopCols : marginCfg.mobileCols;

      // Guarantee columns never exceed visible paper width minus left & right margins
      const paperWidth = paperSheet.offsetWidth || Math.max(300, platenViewport.offsetWidth - 40);
      const minSideMarginPx = isDesktop ? 56 : 34;
      const maxFitCols = Math.max(20, Math.floor((paperWidth - minSideMarginPx * 2) / preset.charWidth));
      return Math.min(desiredCols, maxFitCols);
    }

    /**
     * 3. DARK MODE WARM V-SHAPED DESK-LAMP BEAM RENDERER
     * Soft, warm golden spotlight behind crisp white text so words stay clearly readable.
     */
    function updateLampBeam(targetCenterX = null) {
      const lightMap = {
        0: { label: 'Off',  opacity: 0.0 },
        1: { label: 'Low',  opacity: 0.42 },
        2: { label: 'Med',  opacity: 0.68 },
        3: { label: 'High', opacity: 0.92 },
      };

      const cfg = lightMap[state.lampLight] ?? lightMap[3];
      valLight.textContent = cfg.label;
      valSpread.textContent = `${state.lampSpread}°`;
      valReach.textContent = `${state.lampReach}%`;

      document.documentElement.style.setProperty('--beam-opacity', cfg.opacity);

      // Update beam origin relative to paper sheet & moving typer position
      const paperRect = paperSheet.getBoundingClientRect();
      const pillRect = centerPill.getBoundingClientRect();
      const pillCenterX = targetCenterX !== null ? targetCenterX : (pillRect.left + pillRect.width / 2);
      const originX = Math.max(4, Math.min(96, ((pillCenterX - paperRect.left) / Math.max(1, paperRect.width)) * 100));
      const originY = Math.max(20, Math.min(80, ((pillRect.top - paperRect.top) / Math.max(1, paperRect.height)) * 100));

      const halfSpread = state.lampSpread / 2;
      const feather = 10;
      const reachPct = Math.min(135, Math.round(state.lampReach * 0.62));

      const conic = `conic-gradient(
        from 0deg at ${originX.toFixed(1)}% ${originY.toFixed(1)}%,
        rgba(255, 224, 158, 0.30) 0deg,
        rgba(246, 210, 140, 0.22) ${Math.max(4, halfSpread - feather)}deg,
        rgba(246, 210, 140, 0.0) ${halfSpread + 4}deg,
        rgba(246, 210, 140, 0.0) ${360 - halfSpread - 4}deg,
        rgba(246, 210, 140, 0.22) ${Math.min(356, 360 - halfSpread + feather)}deg,
        rgba(255, 224, 158, 0.30) 360deg
      )`;

      const radialMask = `radial-gradient(
        circle at ${originX.toFixed(1)}% ${originY.toFixed(1)}%,
        rgba(0, 0, 0, 1) 0%,
        rgba(0, 0, 0, 0.92) ${Math.round(reachPct * 0.45)}%,
        rgba(0, 0, 0, 0.35) ${reachPct}%,
        rgba(0, 0, 0, 0) ${Math.min(140, reachPct + 22)}%
      )`;

      lampBeamLayer.style.background = conic;
      lampBeamLayer.style.webkitMaskImage = radialMask;
      lampBeamLayer.style.maskImage = radialMask;
    }

    /**
     * 4. RENDER RULED PAPER & MOVING TYPER PHYSICS (FULL-PAGE STATIONARY SHEET)
     */
    // Manual scroll (wheel / touch drag) to look at earlier text; resets when typing or moving the cursor
    let manualScroll = 0;
    let lastCursorSig = '';

    function renderPaper(isCarriageZip = false, rebuildDOM = true) {
      const preset = getFontMetrics();
      document.documentElement.style.setProperty('--font-size', `${preset.fontSize}px`);
      document.documentElement.style.setProperty('--char-width', `${preset.charWidth}px`);
      document.documentElement.style.setProperty('--line-height', `${preset.lineHeight}px`);

      paperSheet.classList.toggle('no-ruled-lines', !state.ruledLines);
      // Mobile-only 3D platen fold at top after 6+ lines
      paperSheet.classList.toggle('mobile-platen-fold', state.lines.length >= 6);

      const maxCols = getMaxLineCols();
      const paperWidth = paperSheet.offsetWidth || Math.max(300, platenViewport.offsetWidth - 40);
      const textBlockWidth = maxCols * preset.charWidth;
      const sideMarginPx = Math.max(24, (paperWidth - textBlockWidth) / 2);

      // Position subtle left margin guide line on the paper sheet
      paperMarginRule.style.left = `${Math.max(14, sideMarginPx - 10)}px`;

      if (rebuildDOM) {
        // Render all active typed lines + extra blank ruled lines below so paper looks like a full ruled sheet
        const minTotalRuledLines = Math.max(state.lines.length + 14, 22);
        const frag = document.createDocumentFragment();

        for (let rIdx = 0; rIdx < minTotalRuledLines; rIdx++) {
          const lineObj = state.lines[rIdx];
          const rowDiv = document.createElement('div');
          rowDiv.className = 'typed-line';
          rowDiv.dataset.row = String(rIdx);
          rowDiv.style.paddingLeft = `${sideMarginPx}px`;
          rowDiv.style.paddingRight = `${sideMarginPx}px`;

          if (lineObj) {
            if (lineObj.heading === 'h1') rowDiv.classList.add('line-h1');
            if (lineObj.heading === 'h2') rowDiv.classList.add('line-h2');

            // Calculate alignment offset within the line's maxCols
            const lineLen = lineCols(lineObj);
            let padCols = 0;
            if (lineObj.align === 'center') {
              padCols = Math.max(0, Math.floor((maxCols - lineLen) / 2));
            } else if (lineObj.align === 'right') {
              padCols = Math.max(0, maxCols - lineLen);
            }

            if (padCols > 0) {
              const spacer = document.createElement('span');
              spacer.style.display = 'inline-block';
              spacer.style.width = `${padCols * preset.charWidth}px`;
              rowDiv.appendChild(spacer);
            }

            lineObj.cells.forEach((cell, cIdx) => {
              const span = document.createElement('span');
              let cls = `glyph ink-${cell.ink}`;
              if (cell.bold) cls += ' fmt-bold';
              if (cell.italic) cls += ' fmt-italic';
              if (cell.underline) cls += ' fmt-underline';
              if (cell.strike) cls += ' fmt-strike';
              if (cell.link) {
                cls += ' is-link';
                span.dataset.link = cell.link;
                span.title = `Open link: ${cell.link}`;
              }
              span.className = cls;
              span.dataset.row = String(rIdx);
              span.dataset.col = String(cIdx);
              if (cell.size && cell.size !== 1) {
                span.classList.add('has-size');
                span.style.setProperty('--gs', String(cell.size));
                span.style.width = `${(preset.charWidth * cell.size).toFixed(2)}px`;
              }
              span.textContent = cell.char;
              span.style.transform = `translateY(${cell.offsetY}px) rotate(${cell.rotate}deg)`;
              span.style.opacity = cell.opacity;
              rowDiv.appendChild(span);
            });
          }

          frag.appendChild(rowDiv);
        }

        paperLinesList.innerHTML = '';
        paperLinesList.appendChild(frag);
      }

      // Keep paper sheet horizontally centered (full-page) and move the TYPER along with the words
      paperSheet.style.transform = 'translate3d(-50%, 0, 0)';

      const currentLine = state.lines[state.cursorRow] || createLineObj();
      let alignPadCols = 0;
      if (currentLine.align === 'center') {
        alignPadCols = Math.max(0, Math.floor((maxCols - lineCols(currentLine)) / 2));
      } else if (currentLine.align === 'right') {
        alignPadCols = Math.max(0, maxCols - lineCols(currentLine));
      }

      const activeCell = currentLine.cells[state.cursorCol];
      const activeCharOffsetFromPaperLeft =
        sideMarginPx + (alignPadCols + colsBefore(currentLine, state.cursorCol)) * preset.charWidth +
        (preset.charWidth * cellCols(activeCell)) / 2;

      const paperRect = paperSheet.getBoundingClientRect();
      const viewportRect = platenViewport.getBoundingClientRect();
      const paperLeftInViewport = paperRect.left - viewportRect.left;
      const rawPillX = paperLeftInViewport + activeCharOffsetFromPaperLeft;
      const clampedPillX = Math.max(46, Math.min(viewportRect.width - 46, rawPillX));

      if (isCarriageZip) {
        centerPill.classList.add('carriage-return-zip');
        setTimeout(() => centerPill.classList.remove('carriage-return-zip'), 270);
      }
      centerPill.style.left = `${clampedPillX}px`;

      // Vertical feed inside paper (accounting for centered Page Title block at top) so active line sits right above bail bar reticle
      const bailRect = bailBarAssembly.getBoundingClientRect();
      const titleHeight = paperTitleWrap ? paperTitleWrap.offsetHeight : 0;
      const strikeY = (bailRect.top - paperRect.top) - (preset.lineHeight + 5);
      const baseTranslateY = strikeY - titleHeight - (state.cursorRow * preset.lineHeight);
      const cursorSig = `${state.cursorRow}:${state.cursorCol}:${state.lines.length}:${getTotalChars()}`;
      if (cursorSig !== lastCursorSig) {
        manualScroll = 0;
        lastCursorSig = cursorSig;
      }
      const maxScrollUp = Math.max(0, -baseTranslateY);
      const maxScrollDown = Math.max(0, (state.lines.length - 1 - state.cursorRow) * preset.lineHeight);
      manualScroll = Math.max(-maxScrollDown, Math.min(maxScrollUp, manualScroll));
      const translateY = baseTranslateY + manualScroll;
      paperLinesStage.style.transform = `translate3d(0, ${translateY}px, 0)`;

      if (state.darkMode) {
        updateLampBeam(viewportRect.left + clampedPillX);
      }

      // Update Live Character Counter (0 / 3,000)
      const total = getTotalChars();
      charCounter.textContent = `${total.toLocaleString()} / ${MAX_CHARS.toLocaleString()}`;
      if (total >= MAX_CHARS) {
        charCounter.style.color = '#E05A52';
      } else if (total >= MAX_CHARS - 250) {
        charCounter.style.color = '#E59B42';
      } else {
        charCounter.style.color = '#A1A1AA';
      }

      syncSidebarToolbarUI();
      saveToLocalStorage();
    }

    let nozzleTimer = null;
    function bumpCenterPill() {
      centerPill.classList.add('strike-bump', 'nozzle-striking');
      clearTimeout(nozzleTimer);
      nozzleTimer = setTimeout(() => {
        centerPill.classList.remove('strike-bump', 'nozzle-striking');
      }, 72);
    }

    /**
     * 5. TYPING, WORD-AWARE AUTO LINE-WRAP & CARRIAGE RETURN LOGIC
     */
    function insertCharacter(rawChar) {
      if (getTotalChars() >= MAX_CHARS) {
        sound.playSubtleBell();
        showToast('Maximum 3,000 characters reached');
        return;
      }

      const charToType = state.capsLock ? rawChar.toUpperCase() : rawChar;

      if (charToType === ' ') {
        sound.playSoftSpace();
      } else {
        sound.playLightTap(charToType !== charToType.toLowerCase());
      }

      bumpCenterPill();

      const maxCols = getMaxLineCols();
      const bellCol = Math.max(16, maxCols - 5);

      if (state.cursorCol + 1 === bellCol) {
        sound.playSubtleBell();
      }

      const currentLine = state.lines[state.cursorRow];

      // Auto-wrap to next line when reaching right margin
      if (colsBefore(currentLine, state.cursorCol) >= maxCols) {
        // Word-wrap: if typing a non-space character and there is a space near the end of the line, carry the partial word cleanly to the next line
        if (charToType !== ' ' && state.cursorCol === currentLine.cells.length) {
          let lastSpaceIdx = -1;
          for (let i = currentLine.cells.length - 1; i >= Math.max(0, currentLine.cells.length - 12); i--) {
            if (currentLine.cells[i].char === ' ') {
              lastSpaceIdx = i;
              break;
            }
          }

          if (lastSpaceIdx !== -1 && lastSpaceIdx < currentLine.cells.length - 1) {
            const carriedCells = currentLine.cells.splice(lastSpaceIdx + 1);
            // Remove trailing space on wrapped line
            currentLine.cells.splice(lastSpaceIdx, 1);
            sound.playCarriageReturn();
            const newLine = createLineObj(carriedCells, currentLine.heading, currentLine.align);
            state.lines.splice(state.cursorRow + 1, 0, newLine);
            state.cursorRow++;
            state.cursorCol = carriedCells.length;
            newLine.cells.splice(state.cursorCol, 0, createCell(charToType));
            state.cursorCol++;
            renderPaper(true);
            return;
          }
        }

        // Standard clean auto-return to next line
        performCarriageReturn(true);
      }

      const targetLine = state.lines[state.cursorRow];
      targetLine.cells.splice(state.cursorCol, 0, createCell(charToType));
      state.cursorCol++;

      renderPaper(false);
    }

    function performCarriageReturn(withZipSound = true) {
      if (getTotalChars() >= MAX_CHARS) {
        sound.playSubtleBell();
        showToast('Maximum 3,000 characters reached');
        return;
      }

      if (withZipSound) {
        sound.playCarriageReturn();
      }

      const currentLine = state.lines[state.cursorRow];
      const before = currentLine.cells.slice(0, state.cursorCol);
      const after = currentLine.cells.slice(state.cursorCol);

      currentLine.cells = before;
      // New line inherits alignment, resets heading back to body text
      const nextLine = createLineObj(after, 'none', currentLine.align);
      state.lines.splice(state.cursorRow + 1, 0, nextLine);
      state.cursorRow++;
      state.cursorCol = 0;

      renderPaper(true);
    }

    function performBackspace() {
      sound.playBackspaceTick();
      bumpCenterPill();

      if (state.cursorCol > 0) {
        state.lines[state.cursorRow].cells.splice(state.cursorCol - 1, 1);
        state.cursorCol--;
        renderPaper(false);
      } else if (state.cursorRow > 0) {
        const prevLine = state.lines[state.cursorRow - 1];
        const prevLen = prevLine.cells.length;
        const currLine = state.lines[state.cursorRow];
        prevLine.cells.push(...currLine.cells);
        state.lines.splice(state.cursorRow, 1);
        state.cursorRow--;
        state.cursorCol = prevLen;
        renderPaper(true);
      }
    }

    /**
     * 6. PERSISTENCE (LOCALSTORAGE)
     */
    function saveToLocalStorage() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (err) {
        // Ignore storage quota errors
      }
    }

    function syncPageTitleUI() {
      pageTitleInput.value = state.title || '';
      document.title = state.title
        ? `${state.title} — Typewriter`
        : "Typewriter — Type Like It's Paper";
    }

    function loadInitialState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed.lines) && parsed.lines.length > 0 && parsed.lines[0].cells) {
            state = { ...state, ...parsed };
            syncPageTitleUI();
            applyThemeMode(false);
            updateInkDotsUI();
            sliderLight.value = state.lampLight;
            sliderSpread.value = state.lampSpread;
            sliderReach.value = state.lampReach;
            updateLampBeam();
            renderPaper(false);
            return;
          }
        }
      } catch (err) {
        // Fallback to default text
      }

      // Load the default introduction text
      state.title = '';
      state.lines = DEFAULT_TEXT.map((str) =>
        createLineObj(str.split('').map((ch) => createCell(ch)), 'none', 'left')
      );
      state.cursorRow = 0;
      state.cursorCol = state.lines[0].cells.length;
      syncPageTitleUI();
      applyThemeMode(false);
      updateLampBeam();
      renderPaper(false);
    }

    pageTitleInput.addEventListener('input', () => {
      state.title = pageTitleInput.value;
      document.title = state.title
        ? `${state.title} — Typewriter`
        : "Typewriter — Type Like It's Paper";
      saveToLocalStorage();
    });

    pageTitleInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === 'Escape') {
        e.preventDefault();
        pageTitleInput.blur();
        focusTypingInput();
      }
    });

    /**
     * 7. SIDE FORMATTING TOOLBAR & UI EVENT BINDINGS
     */
    function setInkColor(inkKey) {
      if (applyToSelectedCells((cell) => { cell.ink = inkKey; })) {
        syncSidebarToolbarUI();
        showToast('Color applied to selection');
        return;
      }
      state.ink = inkKey;
      updateInkDotsUI();
      syncSidebarToolbarUI();
      const names = {
        primary: 'Auto Ink (Dark / White)',
        dark: 'Dark Ink',
        white: 'White Ink',
        red: 'Crimson Red Ink',
        green: 'Forest Green Ink',
        blue: 'Royal Blue Ink',
        sepia: 'Sepia Brown Ink',
      };
      showToast(names[inkKey] || 'Ink Changed');
      saveToLocalStorage();
    }

    function updateInkDotsUI() {
      const effectiveNozzle =
        state.ink === 'primary'
          ? (state.darkMode ? 'white' : 'dark')
          : state.ink;
      document.querySelectorAll('.ink-dot-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.ink === effectiveNozzle);
      });
    }

    function syncSidebarToolbarUI() {
      const inkLabels = {
        primary: 'Auto',
        dark: 'Dark',
        white: 'White',
        red: 'Crimson',
        green: 'Forest',
        blue: 'Royal',
        sepia: 'Sepia',
      };
      document.getElementById('sb-ink-name').textContent = inkLabels[state.ink] || 'Auto';

      document.querySelectorAll('.sb-swatch').forEach((sw) => {
        sw.classList.toggle('active', sw.dataset.sbInk === state.ink);
      });

      const currentLine = state.lines[state.cursorRow] || createLineObj();
      document.getElementById('fmt-h1').classList.toggle('active', currentLine.heading === 'h1');
      document.getElementById('fmt-h2').classList.toggle('active', currentLine.heading === 'h2');
      document.getElementById('fmt-caps').classList.toggle('active', state.capsLock);

      document.getElementById('fmt-bold').classList.toggle('active', state.bold);
      document.getElementById('fmt-italic').classList.toggle('active', state.italic);
      document.getElementById('fmt-underline').classList.toggle('active', state.underline);
      document.getElementById('fmt-strike').classList.toggle('active', state.strike);

      document.querySelectorAll('[data-align]').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.align === currentLine.align);
      });

      const ruledBtn = document.getElementById('sb-ruled-toggle');
      ruledBtn.textContent = state.ruledLines ? 'Ruled: ON' : 'Ruled: OFF';
      ruledBtn.classList.toggle('active', state.ruledLines);

      document.getElementById('sb-margin-toggle').textContent = `Width: ${MARGIN_PRESETS[state.marginPresetIdx].label}`;

      const soundBtn = document.getElementById('sb-sound-toggle');
      soundBtn.textContent = sound.enabled ? 'Sound: ON' : 'Sound: OFF';
      soundBtn.classList.toggle('active', sound.enabled);

      const metrics = getFontMetrics();
      document.getElementById('sb-size-val').textContent = `${metrics.fontSize}px`;
    }

    // Center 3-dot pill buttons
    document.querySelectorAll('.ink-dot-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        sound.playLightTap(true);
        setInkColor(btn.dataset.ink);
        focusTypingInput();
      });
    });

    // Sidebar Ink Swatches
    document.querySelectorAll('.sb-swatch').forEach((sw) => {
      sw.addEventListener('click', (e) => {
        e.stopPropagation();
        sound.playLightTap(true);
        setInkColor(sw.dataset.sbInk);
        focusTypingInput();
      });
    });

    // Sidebar Toggle Tab & Bottom Gear Icon
    function toggleSideToolbar(e) {
      if (e) e.stopPropagation();
      sound.playLightTap(false);
      const isCollapsed = sideToolbarWrapper.classList.toggle('collapsed');
      sideTabChevron.style.transform = isCollapsed ? 'rotate(0deg)' : 'rotate(180deg)';
      focusTypingInput();
    }

    document.getElementById('btn-side-tab').addEventListener('click', toggleSideToolbar);
    document.getElementById('btn-toggle-menu').addEventListener('click', toggleSideToolbar);

    // Don't let toolbar buttons steal focus / clear the text selection
    ['side-toolbar-panel', 'center-pill'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('mousedown', (e) => {
        if (e.target.closest('input, textarea')) return;
        if (e.target.closest('button')) e.preventDefault();
      });
    });
    // A fresh click/tap on the paper starts a new selection -> forget the old one
    platenViewport.addEventListener('mousedown', () => { savedSel = null; }, true);
    platenViewport.addEventListener('touchstart', () => { savedSel = null; }, { passive: true, capture: true });
    hiddenInput.addEventListener('keydown', (e) => {
      if (!(e.ctrlKey || e.metaKey) && e.key.length === 1) savedSel = null;
      if (e.key === 'Backspace' || e.key === 'Delete' || e.key === 'Enter') savedSel = null;
    }, true);

    // Prevent clicks inside sidebar from closing or unfocusing unexpectedly
    document.getElementById('side-toolbar-panel').addEventListener('click', (e) => {
      e.stopPropagation();
    });

    // Heading H1 / H2 toggles (applies to current line)
    document.getElementById('fmt-h1').addEventListener('click', () => {
      sound.playLightTap(true);
      const selLines = (() => { const s = getActiveSelection(); return s ? state.lines.slice(s.startRow, s.endRow + 1) : null; })();
      if (selLines && selLines.length) {
        const nextH = selLines.every((l) => l.heading === 'h1') ? 'none' : 'h1';
        applyToSelectedLines((l) => { l.heading = nextH; });
        showToast(nextH === 'h1' ? 'Heading H1 Active' : 'Normal Text');
        focusTypingInput();
        return;
      }
      const line = state.lines[state.cursorRow];
      line.heading = line.heading === 'h1' ? 'none' : 'h1';
      renderPaper(false);
      showToast(line.heading === 'h1' ? 'Heading H1 Active' : 'Normal Text');
      focusTypingInput();
    });

    document.getElementById('fmt-h2').addEventListener('click', () => {
      sound.playLightTap(true);
      const selLines = (() => { const s = getActiveSelection(); return s ? state.lines.slice(s.startRow, s.endRow + 1) : null; })();
      if (selLines && selLines.length) {
        const nextH = selLines.every((l) => l.heading === 'h2') ? 'none' : 'h2';
        applyToSelectedLines((l) => { l.heading = nextH; });
        showToast(nextH === 'h2' ? 'Subheading H2 Active' : 'Normal Text');
        focusTypingInput();
        return;
      }
      const line = state.lines[state.cursorRow];
      line.heading = line.heading === 'h2' ? 'none' : 'h2';
      renderPaper(false);
      showToast(line.heading === 'h2' ? 'Subheading H2 Active' : 'Normal Text');
      focusTypingInput();
    });

    // All-Caps Lock
    document.getElementById('fmt-caps').addEventListener('click', () => {
      sound.playLightTap(true);
      state.capsLock = !state.capsLock;
      syncSidebarToolbarUI();
      showToast(state.capsLock ? 'ALL CAPS Lock ON' : 'ALL CAPS Lock OFF');
      focusTypingInput();
    });

    // Bold, Italic, Underline, Strikethrough toggles
    document.getElementById('fmt-bold').addEventListener('click', () => {
      sound.playLightTap(false);
      const selRes = toggleStyleOnSelection('bold');
      if (selRes !== null) {
        showToast(selRes ? 'Bold Strike ON' : 'Bold Strike OFF');
        focusTypingInput();
        return;
      }
      state.bold = !state.bold;
      syncSidebarToolbarUI();
      showToast(state.bold ? 'Bold Strike ON' : 'Bold Strike OFF');
      focusTypingInput();
    });

    document.getElementById('fmt-italic').addEventListener('click', () => {
      sound.playLightTap(false);
      const selRes = toggleStyleOnSelection('italic');
      if (selRes !== null) {
        showToast(selRes ? 'Italic Type ON' : 'Italic Type OFF');
        focusTypingInput();
        return;
      }
      state.italic = !state.italic;
      syncSidebarToolbarUI();
      showToast(state.italic ? 'Italic Type ON' : 'Italic Type OFF');
      focusTypingInput();
    });

    document.getElementById('fmt-underline').addEventListener('click', () => {
      sound.playLightTap(false);
      const selRes = toggleStyleOnSelection('underline');
      if (selRes !== null) {
        showToast(selRes ? 'Underline ON' : 'Underline OFF');
        focusTypingInput();
        return;
      }
      state.underline = !state.underline;
      syncSidebarToolbarUI();
      showToast(state.underline ? 'Underline ON' : 'Underline OFF');
      focusTypingInput();
    });

    document.getElementById('fmt-strike').addEventListener('click', () => {
      sound.playLightTap(false);
      const selRes = toggleStyleOnSelection('strike');
      if (selRes !== null) {
        showToast(selRes ? 'Strikethrough ON' : 'Strikethrough OFF');
        focusTypingInput();
        return;
      }
      state.strike = !state.strike;
      syncSidebarToolbarUI();
      showToast(state.strike ? 'Strikethrough ON' : 'Strikethrough OFF');
      focusTypingInput();
    });

    // Alignment Buttons (Left, Center, Right)
    document.querySelectorAll('[data-align]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playLightTap(false);
        if (applyToSelectedLines((l) => { l.align = btn.dataset.align; })) {
          showToast(`Align: ${btn.dataset.align.toUpperCase()}`);
          focusTypingInput();
          return;
        }
        const line = state.lines[state.cursorRow];
        line.align = btn.dataset.align;
        renderPaper(false);
        showToast(`Align: ${line.align.toUpperCase()}`);
        focusTypingInput();
      });
    });

    // Ruled Lines Toggle
    document.getElementById('sb-ruled-toggle').addEventListener('click', () => {
      sound.playLightTap(false);
      state.ruledLines = !state.ruledLines;
      renderPaper(false);
      showToast(state.ruledLines ? 'Ruled Paper Lines ON' : 'Plain Paper');
      focusTypingInput();
    });

    // Margin Width Preset Toggle
    document.getElementById('sb-margin-toggle').addEventListener('click', () => {
      sound.playLightTap(false);
      state.marginPresetIdx = (state.marginPresetIdx + 1) % MARGIN_PRESETS.length;
      renderPaper(false);
      showToast(`Line Width: ${MARGIN_PRESETS[state.marginPresetIdx].label}`);
      focusTypingInput();
    });

    // Sound Toggle
    document.getElementById('sb-sound-toggle').addEventListener('click', () => {
      sound.enabled = !sound.enabled;
      if (sound.enabled) sound.playSubtleBell();
      syncSidebarToolbarUI();
      showToast(sound.enabled ? 'Soft Key Sound ON' : 'Sound Muted');
      focusTypingInput();
    });

    // Text Size Decrease / Increase
    document.getElementById('sb-size-dec').addEventListener('click', () => {
      sound.playLightTap(false);
      if (applyToSelectedCells((cell) => {
        const n = Math.max(CELL_SIZE_MIN, +((cell.size || 1) - CELL_SIZE_STEP).toFixed(2));
        cell.size = n === 1 ? undefined : n;
      })) {
        showToast('Selection size: smaller');
        focusTypingInput();
        return;
      }
      state.fontSize = Math.max(FONT_SIZE_MIN, (Number(state.fontSize) || 18.5) - FONT_SIZE_STEP);
      renderPaper(false);
      showToast(`Text Size: ${state.fontSize}px`);
      focusTypingInput();
    });

    document.getElementById('sb-size-inc').addEventListener('click', () => {
      sound.playLightTap(false);
      if (applyToSelectedCells((cell) => {
        const n = Math.min(CELL_SIZE_MAX, +((cell.size || 1) + CELL_SIZE_STEP).toFixed(2));
        cell.size = n === 1 ? undefined : n;
      })) {
        showToast('Selection size: bigger');
        focusTypingInput();
        return;
      }
      state.fontSize = Math.min(FONT_SIZE_MAX, (Number(state.fontSize) || 18.5) + FONT_SIZE_STEP);
      renderPaper(false);
      showToast(`Text Size: ${state.fontSize}px`);
      focusTypingInput();
    });

    // Insert Link Feature
    const sbLinkForm = document.getElementById('sb-link-form');
    const linkTextInput = document.getElementById('link-text-input');
    const linkUrlInput = document.getElementById('link-url-input');
    let pendingLinkSel = null;

    document.getElementById('sb-link-btn').addEventListener('click', () => {
      sound.playLightTap(false);
      pendingLinkSel = getSelectionRange();
      if (pendingLinkSel) {
        const selText = window.getSelection()?.toString() || '';
        linkTextInput.value = selText;
      } else {
        linkTextInput.value = '';
      }
      linkUrlInput.value = 'https://';
      sbLinkForm.classList.toggle('hidden');
      if (!sbLinkForm.classList.contains('hidden')) {
        (pendingLinkSel ? linkUrlInput : linkTextInput).focus();
      }
    });

    document.getElementById('link-cancel-btn').addEventListener('click', () => {
      sbLinkForm.classList.add('hidden');
      pendingLinkSel = null;
      focusTypingInput();
    });

    document.getElementById('link-apply-btn').addEventListener('click', () => {
      const label = linkTextInput.value.trim();
      let url = linkUrlInput.value.trim();
      if (!url || url === 'https://') {
        showToast('Enter a valid URL');
        return;
      }
      if (!/^https?:\/\//i.test(url)) url = `https://${url}`;

      if (pendingLinkSel) {
        for (let r = pendingLinkSel.startRow; r <= pendingLinkSel.endRow; r++) {
          const line = state.lines[r];
          if (!line) continue;
          const from = r === pendingLinkSel.startRow ? pendingLinkSel.startCol : 0;
          const to = r === pendingLinkSel.endRow ? pendingLinkSel.endCol : line.cells.length;
          for (let c = from; c < to; c++) {
            line.cells[c].link = url;
            line.cells[c].ink = 'blue';
          }
        }
        window.getSelection()?.removeAllRanges();
        renderPaper(false);
      } else {
        const textToInsert = label || url;
        const prevInk = state.ink;
        state.ink = 'blue';
        for (const ch of textToInsert) {
          if (getTotalChars() >= MAX_CHARS) break;
          const cell = createCell(ch);
          cell.link = url;
          state.lines[state.cursorRow].cells.splice(state.cursorCol, 0, cell);
          state.cursorCol++;
        }
        state.ink = prevInk;
        renderPaper(false);
      }

      sbLinkForm.classList.add('hidden');
      pendingLinkSel = null;
      sound.playSubtleBell();
      showToast('Link added');
      focusTypingInput();
    });

    function applyThemeMode(announce = true) {
      document.body.classList.toggle('dark-mode', state.darkMode);
      // Auto switch nozzle ink between Dark (in Light Mode) and White (in Dark Mode)
      if (state.ink === 'white' || state.ink === 'dark' || state.ink === 'primary') {
        state.ink = 'primary';
      }
      updateInkDotsUI();
      syncSidebarToolbarUI();
      if (announce) {
        showToast(state.darkMode ? 'Dark Lamp Mode (White Text)' : 'Light Paper Mode (Dark Text)');
      }
    }

    // Circular clip-path reveal for Light <-> Dark theme changes.
    // The new theme blooms outward from the slider thumb, like the supplied AnimateView example.
    let isSwitchingTheme = false;

    function switchThemeAnimated(btn) {
      if (isSwitchingTheme) return;
      isSwitchingTheme = true;

      const root = document.documentElement;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const anchor = btn.getBoundingClientRect();
      const x = anchor.left + anchor.width / 2;
      const y = anchor.top + anchor.height / 2;
      const radius = Math.ceil(Math.max(
        Math.hypot(x, y),
        Math.hypot(window.innerWidth - x, y),
        Math.hypot(x, window.innerHeight - y),
        Math.hypot(window.innerWidth - x, window.innerHeight - y)
      ) + 12);
      const collapsed = `circle(0px at ${x}px ${y}px)`;
      const revealed = `circle(${radius}px at ${x}px ${y}px)`;

      const commitTheme = () => {
        state.darkMode = !state.darkMode;
        applyThemeMode(true);
        syncThemeIconUI();
        if (state.darkMode) updateLampBeam();
        saveToLocalStorage();
      };

      if (reduce) {
        commitTheme();
        isSwitchingTheme = false;
        return;
      }

      if (document.startViewTransition) {
        const vt = document.startViewTransition(commitTheme);
        vt.ready.then(() => {
          const reveal = root.animate(
            [{ clipPath: collapsed }, { clipPath: revealed }],
            {
              duration: 760,
              easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
              fill: 'both',
              pseudoElement: '::view-transition-new(root)'
            }
          );
          return reveal.finished;
        }).catch(() => {}).finally(() => {
          isSwitchingTheme = false;
        });
        return;
      }

      // Fallback for browsers without View Transitions: reveal the updated page itself.
      commitTheme();
      const reveal = root.animate(
        [{ clipPath: collapsed }, { clipPath: revealed }],
        { duration: 760, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'both' }
      );
      reveal.finished.catch(() => {}).finally(() => {
        root.style.clipPath = '';
        reveal.cancel();
        isSwitchingTheme = false;
      });
    }

    // Minimal glass icon toggle. The circular reveal originates from the button.
    const themeIconButton = document.getElementById('btn-toggle-theme');
    function syncThemeIconUI() {
      const dark = !!state.darkMode;
      themeIconButton.classList.toggle('is-dark', dark);
      themeIconButton.setAttribute('aria-label', `Switch to ${dark ? 'Light' : 'Dark'} Mode`);
      themeIconButton.title = `Switch to ${dark ? 'Light' : 'Dark'} Mode`;
    }
    themeIconButton.addEventListener('click', () => {
      if (isSwitchingTheme) return;
      sound.playLightTap(false);
      switchThemeAnimated(themeIconButton);
      focusTypingInput();
    });
    syncThemeIconUI();

    // Dark Mode Lamp Sliders (LIGHT, SPREAD, REACH)
    [sliderLight, sliderSpread, sliderReach].forEach((el) => {
      el.addEventListener('click', (e) => e.stopPropagation());
      el.addEventListener('input', (e) => {
        e.stopPropagation();
        state.lampLight = Number(sliderLight.value);
        state.lampSpread = Number(sliderSpread.value);
        state.lampReach = Number(sliderReach.value);
        updateLampBeam();
        saveToLocalStorage();
      });
    });

    function getPlainText() {
      return state.lines
        .map((line) => line.cells.map((c) => c.char).join(''))
        .join('\n')
        .trimEnd();
    }

    // Copy All Text
    function writeClipboardText(text) {
      const legacyCopy = () => {
        const temp = document.createElement('textarea');
        temp.value = text;
        temp.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
        document.body.appendChild(temp);
        temp.focus();
        temp.select();
        temp.setSelectionRange(0, temp.value.length);
        let ok = false;
        try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
        document.body.removeChild(temp);
        return ok;
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text).then(() => true).catch(() => legacyCopy());
      }
      return Promise.resolve(legacyCopy());
    }

    document.getElementById('sb-copy').addEventListener('click', () => {
      writeClipboardText(getPlainText()).then((ok) => {
        sound.playSubtleBell();
        showToast(ok ? 'Copied to clipboard' : 'Copy failed');
        focusTypingInput();
      });
    });

    // Paste button (useful on mobile where Ctrl+V isn't available)
    document.getElementById('sb-paste').addEventListener('click', () => {
      if (navigator.clipboard && navigator.clipboard.readText) {
        navigator.clipboard.readText()
          .then((text) => {
            if (text) { pasteTextAtCursor(text); focusTypingInput(); }
            else openPasteDialog();
          })
          .catch(() => openPasteDialog());
      } else {
        openPasteDialog();
      }
    });

    // Download .TXT
    document.getElementById('sb-download').addEventListener('click', () => {
      const titlePrefix = state.title ? `${state.title.trim()}\n\n` : '';
      const blob = new Blob([titlePrefix + getPlainText()], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const safeTitle = (state.title || '').trim().toLowerCase().replace(/[^a-z0-9-_]+/g, '-').replace(/^-|-$/g, '');
      a.href = url;
      a.download = `${safeTitle || 'typewriter'}-${new Date().toISOString().slice(0, 10)}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      sound.playSubtleBell();
      showToast('Downloaded .TXT');
      focusTypingInput();
    });

    // Print Sheet
    document.getElementById('sb-print').addEventListener('click', () => {
      setTimeout(() => window.print(), 140);
    });

    // Clear / Fresh Sheet
    function clearPaperSheet() {
      sound.playCarriageReturn();
      state.title = '';
      state.lines = [createLineObj([], 'none', 'left')];
      state.cursorRow = 0;
      state.cursorCol = 0;
      syncPageTitleUI();
      renderPaper(true);
      showToast('Fresh ruled sheet loaded');
      focusTypingInput();
    }

    document.getElementById('btn-new-sheet').addEventListener('click', clearPaperSheet);
    document.getElementById('sb-clear').addEventListener('click', clearPaperSheet);

    /**
     * 8. TEXT SELECTION, MOBILE & DESKTOP INPUT HANDLING
     */
    function focusTypingInput() {
      hiddenInput.focus({ preventScroll: true });
    }

    function resolveNodePosition(node, offset, isEnd = false) {
      const el = node.nodeType === Node.TEXT_NODE ? node.parentElement : node;
      if (!el || !paperLinesList.contains(el)) return null;

      const glyph = el.closest('.glyph');
      if (glyph) {
        const row = Number(glyph.dataset.row);
        const col = Number(glyph.dataset.col);
        const add = offset > 0 ? 1 : 0;
        return { row, col: col + add };
      }

      const lineDiv = el.closest('.typed-line');
      if (lineDiv) {
        const row = Number(lineDiv.dataset.row);
        const clampedRow = Math.min(row, state.lines.length - 1);
        const lineLen = state.lines[clampedRow]?.cells.length || 0;
        return { row: clampedRow, col: isEnd || offset > 0 ? lineLen : 0 };
      }

      return null;
    }

    function getSelectionRange() {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0 || sel.toString().length === 0) {
        return null;
      }
      const range = sel.getRangeAt(0);
      const start = resolveNodePosition(range.startContainer, range.startOffset, false);
      const end = resolveNodePosition(range.endContainer, range.endOffset, true);
      if (!start || !end) return null;

      if (start.row > end.row || (start.row === end.row && start.col > end.col)) {
        return { startRow: end.row, startCol: end.col, endRow: start.row, endCol: start.col };
      }
      return { startRow: start.row, startCol: start.col, endRow: end.row, endCol: end.col };
    }

    function deleteSelectedRange(selRange) {
      const { startRow, startCol, endRow, endCol } = selRange;
      if (startRow === endRow) {
        state.lines[startRow].cells.splice(startCol, Math.max(0, endCol - startCol));
      } else {
        const firstLine = state.lines[startRow];
        const lastLine = state.lines[endRow];
        const head = firstLine.cells.slice(0, startCol);
        const tail = lastLine ? lastLine.cells.slice(endCol) : [];
        firstLine.cells = head.concat(tail);
        state.lines.splice(startRow + 1, endRow - startRow);
      }
      state.cursorRow = startRow;
      state.cursorCol = startCol;
      window.getSelection()?.removeAllRanges();
    }

    function selectAllPaperText() {
      const glyphs = paperLinesList.querySelectorAll('.glyph');
      if (!glyphs.length) return;
      const range = document.createRange();
      range.setStartBefore(glyphs[0]);
      range.setEndAfter(glyphs[glyphs.length - 1]);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    }

    // Fallback paste box: works on every browser/phone (long-press -> Paste)
    let pasteDialogInput = null;
    function openPasteDialog() {
      if (document.getElementById('paste-dialog')) return;
      const overlay = document.createElement('div');
      overlay.id = 'paste-dialog';
      overlay.style.cssText = 'position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:16px;';
      const box = document.createElement('div');
      box.style.cssText = 'width:100%;max-width:420px;background:var(--paper-bg);color:var(--ink-primary);border-radius:16px;padding:16px;box-shadow:0 20px 50px rgba(0,0,0,.45);font-family:Inter,sans-serif;';
      box.innerHTML = '<div style="font-weight:600;font-size:15px;margin-bottom:4px">Paste text</div>' +
        '<div style="font-size:12px;opacity:.7;margin-bottom:10px">Long-press (or Ctrl+V) in the box below and choose Paste.</div>';
      const ta = document.createElement('textarea');
      ta.id = 'paste-dialog-input';
      ta.rows = 6;
      ta.placeholder = 'Paste here…';
      ta.style.cssText = 'width:100%;border:1px solid rgba(116,102,82,.4);border-radius:10px;padding:10px;font-size:16px;background:transparent;color:inherit;outline:none;resize:none;';
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:8px;justify-content:flex-end;margin-top:12px;';
      const mkBtn = (label, strong) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = label;
        b.style.cssText = 'padding:8px 16px;border-radius:10px;font-size:14px;border:1px solid rgba(116,102,82,.4);cursor:pointer;' +
          (strong ? 'background:var(--ink-primary);color:var(--paper-bg);' : 'background:transparent;color:inherit;');
        return b;
      };
      const cancelBtn = mkBtn('Cancel', false);
      const insertBtn = mkBtn('Insert', true);
      row.append(cancelBtn, insertBtn);
      box.append(ta, row);
      overlay.appendChild(box);
      document.body.appendChild(overlay);
      pasteDialogInput = ta;

      const close = () => {
        overlay.remove();
        pasteDialogInput = null;
        focusTypingInput();
      };
      const insert = () => {
        const t = ta.value;
        close();
        if (t) pasteTextAtCursor(t);
      };
      cancelBtn.addEventListener('click', close);
      insertBtn.addEventListener('click', insert);
      overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
      ta.addEventListener('paste', () => setTimeout(() => { if (ta.value) insert(); }, 0));
      setTimeout(() => ta.focus(), 30);
    }

    // Selected text as plain string (same serialization used by copy / cut)
    function getSelectedPlainText(selRange) {
      const { startRow, startCol, endRow, endCol } = selRange;
      const chunks = [];
      for (let r = startRow; r <= endRow; r++) {
        const line = state.lines[r];
        if (!line) continue;
        const from = r === startRow ? startCol : 0;
        const to = r === endRow ? endCol : line.cells.length;
        chunks.push(line.cells.slice(from, to).map((c) => c.char).join(''));
      }
      return chunks.join('\n');
    }

    // Silent (no sound / no render) helpers so big pastes stay fast
    function quietNewline() {
      const cur = state.lines[state.cursorRow];
      const before = cur.cells.slice(0, state.cursorCol);
      const after = cur.cells.slice(state.cursorCol);
      cur.cells = before;
      state.lines.splice(state.cursorRow + 1, 0, createLineObj(after, 'none', cur.align));
      state.cursorRow++;
      state.cursorCol = 0;
    }

    function quietInsertChar(ch, maxCols) {
      const cur = state.lines[state.cursorRow];
      if (colsBefore(cur, state.cursorCol) >= maxCols) {
        if (ch !== ' ' && state.cursorCol === cur.cells.length) {
          let lastSpaceIdx = -1;
          for (let i = cur.cells.length - 1; i >= Math.max(0, cur.cells.length - 12); i--) {
            if (cur.cells[i].char === ' ') { lastSpaceIdx = i; break; }
          }
          if (lastSpaceIdx !== -1 && lastSpaceIdx < cur.cells.length - 1) {
            const carried = cur.cells.splice(lastSpaceIdx + 1);
            cur.cells.splice(lastSpaceIdx, 1);
            const newLine = createLineObj(carried, cur.heading, cur.align);
            state.lines.splice(state.cursorRow + 1, 0, newLine);
            state.cursorRow++;
            state.cursorCol = carried.length;
            newLine.cells.splice(state.cursorCol, 0, createCell(ch));
            state.cursorCol++;
            return;
          }
        }
        quietNewline();
      }
      const target = state.lines[state.cursorRow];
      target.cells.splice(state.cursorCol, 0, createCell(ch));
      state.cursorCol++;
    }

    function pasteTextAtCursor(raw) {
      const text = String(raw)
        .replace(/\r\n?/g, '\n')
        .replace(/\t/g, '    ')
        .replace(/[\u0000-\u0009\u000B-\u001F\u007F\u200B-\u200D\uFEFF]/g, '');
      if (!text) return;

      const selRange = getSelectionRange();
      if (selRange) deleteSelectedRange(selRange);

      const maxCols = getMaxLineCols();
      let total = getTotalChars();
      let truncated = false;
      for (const ch of text) {
        if (total >= MAX_CHARS) { truncated = true; break; }
        if (ch === '\n') {
          quietNewline();
        } else {
          quietInsertChar(ch, maxCols);
          total++;
        }
      }

      try { sound.playSoftSpace(); } catch (err) { /* sound is optional */ }
      renderPaper(true);
      showToast(truncated ? 'Pasted (trimmed to 3,000 characters)' : 'Pasted');
    }

    // Paste (Ctrl+V / Cmd+V / mobile long-press menu)
    document.addEventListener('paste', (e) => {
      const active = document.activeElement;
      if (active === pageTitleInput || active === linkTextInput || active === linkUrlInput || (active && active.id === 'paste-dialog-input')) return;
      e.preventDefault();
      let text = '';
      if (e.clipboardData) {
        text = e.clipboardData.getData('text/plain') || e.clipboardData.getData('text') || '';
        if (!text) {
          const html = e.clipboardData.getData('text/html');
          if (html) text = new DOMParser().parseFromString(html, 'text/html').body.textContent || '';
        }
      }
      if (text) pasteTextAtCursor(text);
    });

    // Cut (Ctrl+X / Cmd+X / mobile menu): copy selection then remove it
    document.addEventListener('cut', (e) => {
      const active = document.activeElement;
      if (active === pageTitleInput || active === linkTextInput || active === linkUrlInput || (active && active.id === 'paste-dialog-input')) return;
      const selRange = getSelectionRange();
      if (!selRange) return;
      e.preventDefault();
      if (e.clipboardData) e.clipboardData.setData('text/plain', getSelectedPlainText(selRange));
      sound.playBackspaceTick();
      deleteSelectedRange(selRange);
      renderPaper(false);
    });

    // Cleanly serialize selected .glyph spans on Ctrl+C without extra spaces
    document.addEventListener('copy', (e) => {
      if (document.activeElement === pageTitleInput) return;
      const selRange = getSelectionRange();
      if (!selRange) return;
      const { startRow, startCol, endRow, endCol } = selRange;
      const chunks = [];
      for (let r = startRow; r <= endRow; r++) {
        const line = state.lines[r];
        if (!line) continue;
        const from = r === startRow ? startCol : 0;
        const to = r === endRow ? endCol : line.cells.length;
        chunks.push(line.cells.slice(from, to).map((c) => c.char).join(''));
      }
      e.preventDefault();
      e.clipboardData.setData('text/plain', chunks.join('\n'));
    });

    // Double-click any character to select the entire word cleanly across inline-block .glyph spans
    paperLinesList.addEventListener('dblclick', (e) => {
      const glyph = e.target.closest('.glyph');
      if (!glyph) return;
      const row = Number(glyph.dataset.row);
      const col = Number(glyph.dataset.col);
      const line = state.lines[row];
      if (!line || !line.cells[col]) return;

      const isWordChar = (ch) => /[A-Za-z0-9_'-]/.test(ch);
      const clickedChar = line.cells[col].char;
      let startCol = col;
      let endCol = col;

      if (isWordChar(clickedChar)) {
        while (startCol > 0 && isWordChar(line.cells[startCol - 1].char)) startCol--;
        while (endCol < line.cells.length - 1 && isWordChar(line.cells[endCol + 1].char)) endCol++;
      } else if (clickedChar !== ' ') {
        while (startCol > 0 && line.cells[startCol - 1].char !== ' ' && !isWordChar(line.cells[startCol - 1].char)) startCol--;
        while (endCol < line.cells.length - 1 && line.cells[endCol + 1].char !== ' ' && !isWordChar(line.cells[endCol + 1].char)) endCol++;
      }

      const startGlyph = paperLinesList.querySelector(`.glyph[data-row="${row}"][data-col="${startCol}"]`);
      const endGlyph = paperLinesList.querySelector(`.glyph[data-row="${row}"][data-col="${endCol}"]`);
      if (startGlyph && endGlyph) {
        const range = document.createRange();
        range.setStartBefore(startGlyph);
        range.setEndAfter(endGlyph);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }
    });

    platenViewport.addEventListener('click', (e) => {
      sound.unlock();
      // Clicking the Page Title input should focus it without stealing focus
      if (e.target === pageTitleInput) return;

      // Clicking a link opens it
      const linkGlyph = e.target.closest('.glyph.is-link');
      if (linkGlyph && linkGlyph.dataset.link && (!window.getSelection() || window.getSelection().isCollapsed)) {
        window.open(linkGlyph.dataset.link, '_blank', 'noopener,noreferrer');
        return;
      }
      const sel = window.getSelection();
      // Preserve active text selection (drag-select or double-click word select)
      if (sel && !sel.isCollapsed && sel.toString().length > 0) {
        return;
      }

      // Single click on a character/line moves the typewriter cursor without destroying DOM spans
      if (e.detail === 1) {
        const glyph = e.target.closest('.glyph');
        if (glyph) {
          const row = Number(glyph.dataset.row);
          const col = Number(glyph.dataset.col);
          if (row >= 0 && row < state.lines.length) {
            const rect = glyph.getBoundingClientRect();
            const afterChar = e.clientX > rect.left + rect.width / 2 ? 1 : 0;
            state.cursorRow = row;
            state.cursorCol = Math.min(state.lines[row].cells.length, col + afterChar);
            renderPaper(false, false);
          }
        } else {
          const lineDiv = e.target.closest('.typed-line');
          if (lineDiv) {
            const row = Math.min(Number(lineDiv.dataset.row), state.lines.length - 1);
            if (row >= 0) {
              state.cursorRow = row;
              state.cursorCol = state.lines[row].cells.length;
              renderPaper(false, false);
            }
          }
        }
      }

      focusTypingInput();
    });

    // Mobile virtual keyboard input capture
    hiddenInput.addEventListener('input', () => {
      const val = hiddenInput.value;
      if (val && val.length > 0) {
        for (const ch of val) {
          if (ch === '\n') {
            performCarriageReturn(true);
          } else {
            insertCharacter(ch);
          }
        }
        hiddenInput.value = '';
      }
    });

    // Desktop physical keyboard, shortcuts & navigation keys
    window.addEventListener('keydown', (e) => {
      // Allow normal typing/editing inside Page Title or Link inputs
      const active = document.activeElement;
      if (active === pageTitleInput || active === linkTextInput || active === linkUrlInput || (active && active.id === 'paste-dialog-input')) return;

      if ((e.metaKey || e.ctrlKey) && !e.altKey) {
        const k = e.key.toLowerCase();
        if (k === 'a') {
          e.preventDefault();
          selectAllPaperText();
          return;
        } else if (k === 'c') {
          // Let browser copy selected paper text natively when a selection exists
          const sel = window.getSelection();
          if (sel && !sel.isCollapsed && sel.toString().length > 0) {
            return;
          }
        } else if (k === 'x') {
          const selRange = getSelectionRange();
          if (selRange) {
            e.preventDefault();
            writeClipboardText(getSelectedPlainText(selRange));
            sound.playBackspaceTick();
            deleteSelectedRange(selRange);
            renderPaper(false);
          }
        } else if (k === 'b') {
          e.preventDefault();
          const selRes = toggleStyleOnSelection('bold');
          if (selRes !== null) {
            showToast(selRes ? 'Bold Strike ON' : 'Bold Strike OFF');
            return;
          }
          state.bold = !state.bold;
          syncSidebarToolbarUI();
          showToast(state.bold ? 'Bold Strike ON' : 'Bold Strike OFF');
        } else if (k === 'i') {
          e.preventDefault();
          const selRes = toggleStyleOnSelection('italic');
          if (selRes !== null) {
            showToast(selRes ? 'Italic Type ON' : 'Italic Type OFF');
            return;
          }
          state.italic = !state.italic;
          syncSidebarToolbarUI();
          showToast(state.italic ? 'Italic Type ON' : 'Italic Type OFF');
        } else if (k === 'u') {
          e.preventDefault();
          const selRes = toggleStyleOnSelection('underline');
          if (selRes !== null) {
            showToast(selRes ? 'Underline ON' : 'Underline OFF');
            return;
          }
          state.underline = !state.underline;
          syncSidebarToolbarUI();
          showToast(state.underline ? 'Underline ON' : 'Underline OFF');
        }
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'Enter') {
        e.preventDefault();
        const selRange = getSelectionRange();
        if (selRange) deleteSelectedRange(selRange);
        performCarriageReturn(true);
        return;
      }

      if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        const selRange = getSelectionRange();
        if (selRange) {
          sound.playBackspaceTick();
          deleteSelectedRange(selRange);
          renderPaper(false);
          return;
        }
        if (e.key === 'Backspace') {
          performBackspace();
        } else {
          const currLine = state.lines[state.cursorRow];
          if (state.cursorCol < currLine.cells.length) {
            sound.playBackspaceTick();
            currLine.cells.splice(state.cursorCol, 1);
            renderPaper(false);
          } else if (state.cursorRow < state.lines.length - 1) {
            sound.playBackspaceTick();
            const nextLine = state.lines[state.cursorRow + 1];
            currLine.cells.push(...nextLine.cells);
            state.lines.splice(state.cursorRow + 1, 1);
            renderPaper(false);
          }
        }
        return;
      }

      if (e.key === 'Tab') {
        e.preventDefault();
        const selRange = getSelectionRange();
        if (selRange) deleteSelectedRange(selRange);
        for (let i = 0; i < 4; i++) insertCharacter(' ');
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        window.getSelection()?.removeAllRanges();
        if (state.cursorCol > 0) {
          sound.playSoftSpace();
          state.cursorCol--;
          renderPaper(false, false);
        }
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        window.getSelection()?.removeAllRanges();
        if (state.cursorCol < state.lines[state.cursorRow].cells.length) {
          sound.playSoftSpace();
          state.cursorCol++;
          renderPaper(false, false);
        }
        return;
      }

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        window.getSelection()?.removeAllRanges();
        if (state.cursorRow > 0) {
          sound.playLightTap(false);
          state.cursorRow--;
          state.cursorCol = Math.min(state.cursorCol, state.lines[state.cursorRow].cells.length);
          renderPaper(false, false);
        }
        return;
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        window.getSelection()?.removeAllRanges();
        if (state.cursorRow < state.lines.length - 1) {
          sound.playLightTap(false);
          state.cursorRow++;
          state.cursorCol = Math.min(state.cursorCol, state.lines[state.cursorRow].cells.length);
          renderPaper(false, false);
        }
        return;
      }

      if (e.key.length === 1) {
        const selRange = getSelectionRange();
        if (selRange) {
          e.preventDefault();
          deleteSelectedRange(selRange);
          insertCharacter(e.key);
          return;
        }
        if (document.activeElement !== hiddenInput) {
          e.preventDefault();
          insertCharacter(e.key);
        }
      }
    });

    // Scroll back through earlier text (mouse wheel / trackpad / touch drag)
    platenViewport.addEventListener('wheel', (e) => {
      if (e.ctrlKey) return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 30 : 1;
      manualScroll -= e.deltaY * unit;
      renderPaper(false, false);
    }, { passive: false });

    let touchStartY = null;
    let touchLastY = null;
    let touchDragged = false;
    platenViewport.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      touchStartY = touchLastY = e.touches[0].clientY;
      touchDragged = false;
    }, { passive: true });
    platenViewport.addEventListener('touchmove', (e) => {
      if (touchStartY === null || e.touches.length !== 1) return;
      const y = e.touches[0].clientY;
      if (!touchDragged && Math.abs(y - touchStartY) < 8) return;
      touchDragged = true;
      manualScroll += y - touchLastY;
      touchLastY = y;
      renderPaper(false, false);
    }, { passive: true });
    platenViewport.addEventListener('touchend', () => {
      touchStartY = touchLastY = null;
      setTimeout(() => { touchDragged = false; }, 50);
    }, { passive: true });
    // Don't treat the end of a scroll-drag as a tap/click
    platenViewport.addEventListener('click', (e) => {
      if (touchDragged) e.stopImmediatePropagation();
    }, true);

    // Responsive Resize & Mobile Keyboard Viewport Adjustment
    window.addEventListener('resize', () => renderPaper(false));
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', () => renderPaper(false));
    }

    // Boot Application
    loadInitialState();
