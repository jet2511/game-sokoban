import Phaser from 'phaser';
import { DEFAULT_LEVELS } from '../data/defaultLevels';
import { LevelStorageRepository } from '../repository/LevelStorageRepository';
import { RetroSoundSynthesizer } from '../audio/RetroSoundSynthesizer';
import { LevelData, GameMode } from '../domain/types';

export class LevelSelectScene extends Phaser.Scene {
  private soundSynth = RetroSoundSynthesizer.getInstance();
  public currentTab: number = 1; // Chapter 1, 2, 3, 4, 5 or 6 (Custom)
  private currentPage: number = 1;
  private itemsPerPage: number = 10; // 5 cols x 2 rows
  public tabsContainer: Phaser.GameObjects.Container | null = null;
  private contentContainer: Phaser.GameObjects.Container | null = null;
  private pageLevels: LevelData[] = [];
  private onKeyDownHandler: ((event: KeyboardEvent) => void) | null = null;

  constructor() {
    super('LevelSelectScene');
  }

  create() {
    const { width, height } = this.scale;

    // Background
    const bg = this.add.graphics();
    bg.fillStyle(0x121824, 1);
    bg.fillRect(0, 0, width, height);

    // Title
    this.add.text(width / 2, 35, 'CHỌN MÀN CHƠI', {
      fontFamily: 'Silkscreen, monospace',
      fontSize: '28px',
      color: '#ffd700',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5);

    // Back to Menu Button with enlarged touch area & hover feedback
    const backBtn = this.add.text(30, 35, '◀ MENU (ESC)', {
      fontFamily: 'Silkscreen, monospace',
      fontSize: '14px',
      color: '#64ffda'
    }).setOrigin(0, 0.5).setInteractive({
      useHandCursor: true,
      hitArea: new Phaser.Geom.Rectangle(-10, -12, 140, 32),
      hitAreaCallback: Phaser.Geom.Rectangle.Contains
    });

    backBtn.on('pointerover', () => backBtn.setColor('#ffd700'));
    backBtn.on('pointerout', () => backBtn.setColor('#64ffda'));
    backBtn.on('pointerdown', () => {
      this.soundSynth.playClick();
      this.scene.start('MenuScene');
    });

    // Chapter Tabs
    this.createTabs();

    // Render levels for current tab & page
    this.renderLevelGrid();

    // Register Hotkeys
    this.setupInputListeners();
  }

  public getAllLevelsForTab(tabId: number): LevelData[] {
    if (tabId <= 5) {
      return DEFAULT_LEVELS.filter(l => l.chapter === tabId);
    }
    return LevelStorageRepository.getCustomLevels();
  }

  public switchTab(tabId: number) {
    if (this.currentTab !== tabId) {
      this.soundSynth.playClick();
      this.currentTab = tabId;
      this.currentPage = 1;
      this.createTabs();
      this.renderLevelGrid();
    }
  }

  private setupInputListeners() {
    if (this.input.keyboard) {
      // Remove previous listener to prevent duplication memory leak
      if (this.onKeyDownHandler) {
        this.input.keyboard.off('keydown', this.onKeyDownHandler);
      }

      this.onKeyDownHandler = (event: KeyboardEvent) => {
        if (event.code === 'Escape' || event.code === 'KeyB') {
          this.soundSynth.playClick();
          this.scene.start('MenuScene');
          return;
        }

        const allLevels = this.getAllLevelsForTab(this.currentTab);
        const totalPages = Math.max(1, Math.ceil(allLevels.length / this.itemsPerPage));

        if (event.code === 'ArrowLeft' || event.code === 'PageUp' || event.code === 'KeyA') {
          if (this.currentPage > 1) {
            this.soundSynth.playClick();
            this.currentPage--;
            this.renderLevelGrid();
          }
          return;
        }

        if (event.code === 'ArrowRight' || event.code === 'PageDown' || event.code === 'KeyD') {
          if (this.currentPage < totalPages) {
            this.soundSynth.playClick();
            this.currentPage++;
            this.renderLevelGrid();
          }
          return;
        }

        // Hotkeys 1-9 & 0 for selecting level cards 1-10 on current page
        let levelIndex = -1;
        if (event.code.startsWith('Digit')) {
          const digit = parseInt(event.code.replace('Digit', ''), 10);
          if (digit >= 1 && digit <= 9) levelIndex = digit - 1;
          if (digit === 0) levelIndex = 9;
        } else if (event.code.startsWith('Numpad')) {
          const digit = parseInt(event.code.replace('Numpad', ''), 10);
          if (digit >= 1 && digit <= 9) levelIndex = digit - 1;
          if (digit === 0) levelIndex = 9;
        }

        if (levelIndex >= 0 && levelIndex < this.pageLevels.length) {
          const targetLevel = this.pageLevels[levelIndex];
          const progress = LevelStorageRepository.getLevelProgress(targetLevel.id);
          const startIndex = (this.currentPage - 1) * this.itemsPerPage;
          const globalIdx = startIndex + levelIndex;
          const isUnlocked = progress.unlocked || globalIdx === 0 || this.currentTab === 6;

          if (isUnlocked) {
            this.soundSynth.playClick();
            this.scene.start('GameScene', {
              levelData: targetLevel,
              mode: this.currentTab === 6 ? GameMode.Custom : GameMode.Standard
            });
          }
        }
      };

      this.input.keyboard.on('keydown', this.onKeyDownHandler);

      // Clean up event listener when scene shuts down
      this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
        if (this.onKeyDownHandler && this.input.keyboard) {
          this.input.keyboard.off('keydown', this.onKeyDownHandler);
          this.onKeyDownHandler = null;
        }
      });
    }
  }

  private createTabs() {
    const { width } = this.scale;
    const tabY = 85;

    if (this.tabsContainer) {
      this.tabsContainer.destroy();
    }
    this.tabsContainer = this.add.container(0, 0);

    const tabs = [
      { id: 1, label: 'CH.1 TẬP SỰ' },
      { id: 2, label: 'CH.2 THÀNH THẠO' },
      { id: 3, label: 'CH.3 CHUYÊN GIA' },
      { id: 4, label: 'CH.4 MICRO II' },
      { id: 5, label: 'CH.5 CỔ ĐIỂN 82' },
      { id: 6, label: '[+] TỰ TẠO' }
    ];

    const tabWidth = 114;
    const spacing = 8;
    const startX = width / 2 - (tabs.length * (tabWidth + spacing)) / 2 + tabWidth / 2;

    tabs.forEach((tab, idx) => {
      const x = startX + idx * (tabWidth + spacing);
      const isSelected = this.currentTab === tab.id;

      const container = this.add.container(x, tabY);
      (container as any).isSelected = isSelected;
      (container as any).tabId = tab.id;

      const bg = this.add.graphics();
      bg.fillStyle(isSelected ? 0x2b7fff : 0x1e2638, 1);
      bg.fillRoundedRect(-tabWidth / 2, -18, tabWidth, 36, 6);
      bg.lineStyle(2, isSelected ? 0x64ffda : 0x3b4866, 1);
      bg.strokeRoundedRect(-tabWidth / 2, -18, tabWidth, 36, 6);

      const text = this.add.text(0, 0, tab.label, {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '10px',
        color: isSelected ? '#ffffff' : '#c4d4f2'
      }).setOrigin(0.5);

      container.add([bg, text]);
      container.setInteractive(
        new Phaser.Geom.Rectangle(-tabWidth / 2, -18, tabWidth, 36),
        Phaser.Geom.Rectangle.Contains
      );

      // Micro-interactions (hover effect)
      container.on('pointerover', () => {
        if (this.currentTab !== tab.id) {
          bg.clear();
          bg.fillStyle(0x27344d, 1);
          bg.fillRoundedRect(-tabWidth / 2, -18, tabWidth, 36, 6);
          bg.lineStyle(2, 0x64ffda, 1);
          bg.strokeRoundedRect(-tabWidth / 2, -18, tabWidth, 36, 6);
          text.setColor('#64ffda');
        }
      });

      container.on('pointerout', () => {
        if (this.currentTab !== tab.id) {
          bg.clear();
          bg.fillStyle(0x1e2638, 1);
          bg.fillRoundedRect(-tabWidth / 2, -18, tabWidth, 36, 6);
          bg.lineStyle(2, 0x3b4866, 1);
          bg.strokeRoundedRect(-tabWidth / 2, -18, tabWidth, 36, 6);
          text.setColor('#c4d4f2');
        }
      });

      container.on('pointerdown', () => {
        this.switchTab(tab.id);
      });

      this.tabsContainer!.add(container);
    });
  }

  private renderLevelGrid() {
    const { width, height } = this.scale;

    if (this.contentContainer) {
      this.contentContainer.destroy();
    }
    this.contentContainer = this.add.container(0, 0);

    const allLevels = this.getAllLevelsForTab(this.currentTab);

    if (allLevels.length === 0 && this.currentTab === 6) {
      const emptyText = this.add.text(width / 2, height / 2 + 20, 
        'Chưa có màn chơi tự tạo nào!\nHãy vào TRÌNH TẠO MÀN để tự thiết kế nhé.', {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '13px',
        color: '#8fa0c0',
        align: 'center'
      }).setOrigin(0.5);
      this.contentContainer.add(emptyText);
      return;
    }

    const totalPages = Math.max(1, Math.ceil(allLevels.length / this.itemsPerPage));
    if (this.currentPage > totalPages) {
      this.currentPage = totalPages;
    }

    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    this.pageLevels = allLevels.slice(startIndex, startIndex + this.itemsPerPage);

    const cardWidth = 135;
    const cardHeight = 100;
    const cols = 5;
    const gridWidth = cols * (cardWidth + 15) - 15;
    const startX = width / 2 - gridWidth / 2 + cardWidth / 2;
    const startY = 160;

    this.pageLevels.forEach((level, pageIdx) => {
      const globalIdx = startIndex + pageIdx;
      const col = pageIdx % cols;
      const row = Math.floor(pageIdx / cols);

      const x = startX + col * (cardWidth + 15);
      const y = startY + row * (cardHeight + 15);

      const progress = LevelStorageRepository.getLevelProgress(level.id);
      const isUnlocked = progress.unlocked || globalIdx === 0 || this.currentTab === 6;

      const cardContainer = this.add.container(x, y);

      const bg = this.add.graphics();
      bg.fillStyle(isUnlocked ? (progress.completed ? 0x1c3127 : 0x1e2638) : 0x111622, 1);
      bg.fillRoundedRect(-cardWidth / 2, -cardHeight / 2, cardWidth, cardHeight, 8);
      bg.lineStyle(2, isUnlocked ? (progress.completed ? 0x00e676 : 0x3b4866) : 0x222b3d, 1);
      bg.strokeRoundedRect(-cardWidth / 2, -cardHeight / 2, cardWidth, cardHeight, 8);

      cardContainer.add(bg);

      if (!isUnlocked) {
        // Retro Padlock Graphics (No Unicode emoji)
        const lockIcon = this.add.graphics();
        lockIcon.fillStyle(0x445577, 1);
        lockIcon.fillRoundedRect(-7, -4, 14, 11, 2);
        lockIcon.lineStyle(2, 0x445577, 1);
        lockIcon.strokeRoundedRect(-5, -11, 10, 8, 3);
        lockIcon.fillStyle(0x111622, 1);
        lockIcon.fillRect(-1, 0, 2, 4);

        const lockLabel = this.add.text(0, 16, `MÀN ${globalIdx + 1}`, {
          fontFamily: 'Silkscreen, monospace',
          fontSize: '10px',
          color: '#445577'
        }).setOrigin(0.5);

        cardContainer.add([lockIcon, lockLabel]);
      } else {
        const keyLabel = pageIdx < 9 ? `[${pageIdx + 1}]` : '[0]';
        const numText = this.add.text(0, -24, `${keyLabel} ${level.chapter ? level.chapter + '-' + (globalIdx + 1) : globalIdx + 1}`, {
          fontFamily: 'Silkscreen, monospace',
          fontSize: '13px',
          color: '#ffd700'
        }).setOrigin(0.5);

        const starsText = this.add.text(0, 2, 
          '★'.repeat(progress.stars) + '☆'.repeat(3 - progress.stars), {
          fontFamily: 'Silkscreen, monospace',
          fontSize: '14px',
          color: progress.stars > 0 ? '#ffd700' : '#4a5773'
        }).setOrigin(0.5);

        const bestStepsText = this.add.text(0, 24, 
          progress.bestSteps ? `Best: ${progress.bestSteps}` : `Par: ${level.parSteps}`, {
          fontFamily: 'Silkscreen, monospace',
          fontSize: '10px',
          color: '#64ffda'
        }).setOrigin(0.5);

        cardContainer.add([numText, starsText, bestStepsText]);
        cardContainer.setInteractive(
          new Phaser.Geom.Rectangle(-cardWidth / 2, -cardHeight / 2, cardWidth, cardHeight),
          Phaser.Geom.Rectangle.Contains
        );

        // Hover animation & sound feedback
        cardContainer.on('pointerover', () => {
          this.tweens.add({
            targets: cardContainer,
            scaleX: 1.04,
            scaleY: 1.04,
            duration: 100,
            ease: 'Power1'
          });
          bg.clear();
          bg.fillStyle(progress.completed ? 0x1f3d2f : 0x253147, 1);
          bg.fillRoundedRect(-cardWidth / 2, -cardHeight / 2, cardWidth, cardHeight, 8);
          bg.lineStyle(2, 0x64ffda, 1);
          bg.strokeRoundedRect(-cardWidth / 2, -cardHeight / 2, cardWidth, cardHeight, 8);
        });

        cardContainer.on('pointerout', () => {
          this.tweens.add({
            targets: cardContainer,
            scaleX: 1.0,
            scaleY: 1.0,
            duration: 100,
            ease: 'Power1'
          });
          bg.clear();
          bg.fillStyle(progress.completed ? 0x1c3127 : 0x1e2638, 1);
          bg.fillRoundedRect(-cardWidth / 2, -cardHeight / 2, cardWidth, cardHeight, 8);
          bg.lineStyle(2, progress.completed ? 0x00e676 : 0x3b4866, 1);
          bg.strokeRoundedRect(-cardWidth / 2, -cardHeight / 2, cardWidth, cardHeight, 8);
        });

        cardContainer.on('pointerdown', () => {
          this.soundSynth.playClick();
          this.scene.start('GameScene', {
            levelData: level,
            mode: this.currentTab === 6 ? GameMode.Custom : GameMode.Standard
          });
        });
      }

      this.contentContainer!.add(cardContainer);
    });

    // Render Pagination Controls if totalPages > 1
    if (totalPages > 1) {
      const paginationY = startY + 2 * (cardHeight + 15) + 30;
      
      const prevBtn = this.add.text(width / 2 - 120, paginationY, '◀ TRANG TRƯỚC (◄/A)', {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '11px',
        color: this.currentPage > 1 ? '#64ffda' : '#3b4866'
      }).setOrigin(0.5).setInteractive({
        useHandCursor: this.currentPage > 1,
        hitArea: new Phaser.Geom.Rectangle(-90, -15, 180, 30),
        hitAreaCallback: Phaser.Geom.Rectangle.Contains
      });

      if (this.currentPage > 1) {
        prevBtn.on('pointerover', () => prevBtn.setColor('#ffd700'));
        prevBtn.on('pointerout', () => prevBtn.setColor('#64ffda'));
        prevBtn.on('pointerdown', () => {
          this.soundSynth.playClick();
          this.currentPage--;
          this.renderLevelGrid();
        });
      }

      const pageText = this.add.text(width / 2, paginationY, `${this.currentPage} / ${totalPages}`, {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '13px',
        color: '#ffffff'
      }).setOrigin(0.5);

      const nextBtn = this.add.text(width / 2 + 120, paginationY, 'TRANG SAU (►/D) ▶', {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '11px',
        color: this.currentPage < totalPages ? '#64ffda' : '#3b4866'
      }).setOrigin(0.5).setInteractive({
        useHandCursor: this.currentPage < totalPages,
        hitArea: new Phaser.Geom.Rectangle(-90, -15, 180, 30),
        hitAreaCallback: Phaser.Geom.Rectangle.Contains
      });

      if (this.currentPage < totalPages) {
        nextBtn.on('pointerover', () => nextBtn.setColor('#ffd700'));
        nextBtn.on('pointerout', () => nextBtn.setColor('#64ffda'));
        nextBtn.on('pointerdown', () => {
          this.soundSynth.playClick();
          this.currentPage++;
          this.renderLevelGrid();
        });
      }

      this.contentContainer.add([prevBtn, pageText, nextBtn]);
    }
  }
}
