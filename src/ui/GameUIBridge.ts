export interface LevelWinStats {
  steps: number;
  bestSteps: number;
  timeFormatted: string;
  stars: number;
}

export class GameUIBridge {
  private static instance: GameUIBridge;

  private headerEl: HTMLElement | null = null;
  private levelTitleEl: HTMLElement | null = null;
  private statStepsEl: HTMLElement | null = null;
  private statTimeEl: HTMLElement | null = null;
  private statBoxesEl: HTMLElement | null = null;
  private soundIconEl: HTMLElement | null = null;
  private btnSoundEl: HTMLElement | null = null;
  private btnBackEl: HTMLElement | null = null;

  private controlsOverlayEl: HTMLElement | null = null;
  private undoCountEl: HTMLElement | null = null;
  private redoCountEl: HTMLElement | null = null;
  private dpadOverlayEl: HTMLElement | null = null;

  private modalWinEl: HTMLElement | null = null;
  private winTitleEl: HTMLElement | null = null;
  private winStarsEl: HTMLElement | null = null;
  private winStepsEl: HTMLElement | null = null;
  private winBestStepsEl: HTMLElement | null = null;
  private winTimeEl: HTMLElement | null = null;

  private constructor() {
    this.bindDOMElements();
  }

  public static getInstance(): GameUIBridge {
    if (!GameUIBridge.instance) {
      GameUIBridge.instance = new GameUIBridge();
    }
    return GameUIBridge.instance;
  }

  private bindDOMElements(): void {
    this.headerEl = document.getElementById('game-header');
    this.levelTitleEl = document.getElementById('level-title');
    this.statStepsEl = document.getElementById('stat-steps');
    this.statTimeEl = document.getElementById('stat-time');
    this.statBoxesEl = document.getElementById('stat-boxes');
    this.soundIconEl = document.getElementById('sound-icon');
    this.btnSoundEl = document.getElementById('btn-sound');
    this.btnBackEl = document.getElementById('btn-back');

    this.controlsOverlayEl = document.getElementById('game-controls-overlay');
    this.undoCountEl = document.getElementById('undo-count');
    this.redoCountEl = document.getElementById('redo-count');
    this.dpadOverlayEl = document.getElementById('dpad-overlay');

    this.modalWinEl = document.getElementById('modal-win');
    this.winTitleEl = document.querySelector('#modal-win .win-title');
    this.winStarsEl = document.getElementById('win-stars');
    this.winStepsEl = document.getElementById('win-steps');
    this.winBestStepsEl = document.getElementById('win-best-steps');
    this.winTimeEl = document.getElementById('win-time');
  }

  public showGameHUD(levelTitle: string): void {
    if (this.headerEl) this.headerEl.classList.remove('hidden');
    if (this.controlsOverlayEl) this.controlsOverlayEl.classList.remove('hidden');
    if (this.dpadOverlayEl) this.dpadOverlayEl.classList.remove('hidden');
    if (this.levelTitleEl) this.levelTitleEl.innerText = levelTitle;
  }

  public hideGameHUD(): void {
    if (this.headerEl) this.headerEl.classList.add('hidden');
    if (this.controlsOverlayEl) this.controlsOverlayEl.classList.add('hidden');
    if (this.dpadOverlayEl) this.dpadOverlayEl.classList.add('hidden');
    if (this.modalWinEl) this.modalWinEl.classList.add('hidden');
  }

  public updateHUDStats(steps: number, timeSeconds: number, boxesOnTarget: number, totalTargets: number): void {
    if (this.statStepsEl) this.statStepsEl.innerText = String(steps);
    
    const minutes = Math.floor(timeSeconds / 60).toString().padStart(2, '0');
    const seconds = (timeSeconds % 60).toString().padStart(2, '0');
    if (this.statTimeEl) this.statTimeEl.innerText = `${minutes}:${seconds}`;
    if (this.statBoxesEl) this.statBoxesEl.innerText = `${boxesOnTarget}/${totalTargets}`;
  }

  public updateUndoRedoCounts(undoCount: number, redoCount: number): void {
    if (this.undoCountEl) this.undoCountEl.innerText = String(undoCount);
    if (this.redoCountEl) this.redoCountEl.innerText = String(redoCount);
  }

  public updateSoundToggleIcon(isMuted: boolean): void {
    if (this.soundIconEl) {
      this.soundIconEl.innerText = isMuted ? '🔇' : '🔊';
    }
  }

  public showWinModal(stats: LevelWinStats): void {
    if (!this.modalWinEl) return;

    if (this.winStepsEl) this.winStepsEl.innerText = String(stats.steps);
    if (this.winBestStepsEl) this.winBestStepsEl.innerText = String(stats.bestSteps);
    if (this.winTimeEl) this.winTimeEl.innerText = stats.timeFormatted;

    if (this.winStarsEl) {
      this.winStarsEl.innerHTML = '';
      for (let i = 1; i <= 3; i++) {
        const star = document.createElement('span');
        star.className = `star ${i <= stats.stars ? 'lit' : ''}`;
        star.innerText = '★';
        this.winStarsEl.appendChild(star);
      }
    }

    this.modalWinEl.classList.remove('hidden');
  }

  public hideWinModal(): void {
    if (this.modalWinEl) {
      this.modalWinEl.classList.add('hidden');
    }
  }

  public bindHUDCallbacks(callbacks: {
    onBack: () => void;
    onSoundToggle: () => void;
    onHint: () => void;
    onUndo: () => void;
    onRedo: () => void;
    onReset: () => void;
    onRestartWin: () => void;
    onNextLevelWin: () => void;
    onDPadMove: (direction: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT') => void;
  }): void {
    const bindClick = (id: string, fn: () => void) => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.onclick = (e) => {
          e.preventDefault();
          fn();
        };
      }
    };

    bindClick('btn-back', callbacks.onBack);
    bindClick('btn-sound', callbacks.onSoundToggle);
    bindClick('btn-hint', callbacks.onHint);
    bindClick('btn-undo', callbacks.onUndo);
    bindClick('btn-redo', callbacks.onRedo);
    bindClick('btn-reset', callbacks.onReset);
    bindClick('btn-restart-win', callbacks.onRestartWin);
    bindClick('btn-next-level', callbacks.onNextLevelWin);

    const bindDPad = (id: string, dir: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT') => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.onclick = (e) => {
          e.preventDefault();
          callbacks.onDPadMove(dir);
        };
      }
    };

    bindDPad('dpad-up', 'UP');
    bindDPad('dpad-down', 'DOWN');
    bindDPad('dpad-left', 'LEFT');
    bindDPad('dpad-right', 'RIGHT');
  }
}
