import Phaser from 'phaser';
import { RetroSoundSynthesizer } from '../audio/RetroSoundSynthesizer';
import { GameUIBridge } from '../ui/GameUIBridge';

export class MenuScene extends Phaser.Scene {
  private soundSynth = RetroSoundSynthesizer.getInstance();
  private uiBridge = GameUIBridge.getInstance();
  private isHelpOpen = false;
  private onKeyDownHandler: ((event: KeyboardEvent) => void) | null = null;

  constructor() {
    super('MenuScene');
  }

  create() {
    this.isHelpOpen = false;
    const { width, height } = this.scale;

    // Background title decoration
    const bgGraphics = this.add.graphics();
    bgGraphics.fillGradientStyle(0x121824, 0x121824, 0x1e2638, 0x1e2638, 1);
    bgGraphics.fillRect(0, 0, width, height);

    // Decorative retro grid
    bgGraphics.lineStyle(1, 0x2e3b54, 0.4);
    for (let x = 0; x < width; x += 32) {
      bgGraphics.lineBetween(x, 0, x, height);
    }
    for (let y = 0; y < height; y += 32) {
      bgGraphics.lineBetween(0, y, width, y);
    }

    // Title Text
    const titleText = this.add.text(width / 2, height * 0.22, 'SOKOBAN', {
      fontFamily: 'Silkscreen, monospace',
      fontSize: '48px',
      color: '#ffd700',
      stroke: '#000000',
      strokeThickness: 8,
      align: 'center'
    }).setOrigin(0.5);

    this.add.text(width / 2, height * 0.32, 'CLASSIC WAREHOUSE - RETRO PIXEL', {
      fontFamily: 'Silkscreen, monospace',
      fontSize: '14px',
      color: '#64ffda',
      align: 'center'
    }).setOrigin(0.5);

    // Decorative Sprite Animation (Player pushing a box in menu)
    const demoY = height * 0.44;
    this.add.image(width / 2 - 48, demoY, 'floor').setScale(1.5);
    this.add.image(width / 2, demoY, 'floor').setScale(1.5);
    this.add.image(width / 2 + 48, demoY, 'floor').setScale(1.5);

    this.add.image(width / 2 - 48, demoY, 'player').setScale(1.5);
    this.add.image(width / 2, demoY, 'box').setScale(1.5);
    this.add.image(width / 2 + 48, demoY, 'target').setScale(1.5);

    // Floating bounce effect for title
    this.tweens.add({
      targets: titleText,
      y: titleText.y - 6,
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Buttons with retro text & hover micro-interactions
    this.createMenuButton(width / 2, height * 0.58, '▶ [1] CHƠI THEO MÀN', () => {
      this.soundSynth.playClick();
      this.scene.start('LevelSelectScene');
    });

    this.createMenuButton(width / 2, height * 0.68, '[*] [2] TRÌNH TẠO MÀN', () => {
      this.soundSynth.playClick();
      this.scene.start('EditorScene');
    });

    this.createMenuButton(width / 2, height * 0.78, '[?] [3/H] HƯỚNG DẪN CHƠI', () => {
      this.soundSynth.playClick();
      this.showHelpModal();
    });

    // Keyboard Shortcuts with event cleanup
    this.setupInputListeners();

    // Hide HTML Overlays
    this.uiBridge.hideGameHUD();
  }

  private setupInputListeners() {
    if (this.input.keyboard) {
      if (this.onKeyDownHandler) {
        this.input.keyboard.off('keydown', this.onKeyDownHandler);
      }

      this.onKeyDownHandler = (event: KeyboardEvent) => {
        if (this.isHelpOpen) return;

        if (event.code === 'Digit1' || event.code === 'Numpad1' || event.code === 'KeyP') {
          this.soundSynth.playClick();
          this.scene.start('LevelSelectScene');
        } else if (event.code === 'Digit2' || event.code === 'Numpad2' || event.code === 'KeyE') {
          this.soundSynth.playClick();
          this.scene.start('EditorScene');
        } else if (event.code === 'Digit3' || event.code === 'Numpad3' || event.code === 'KeyH' || event.code === 'Slash') {
          this.soundSynth.playClick();
          this.showHelpModal();
        }
      };

      this.input.keyboard.on('keydown', this.onKeyDownHandler);

      this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
        if (this.onKeyDownHandler && this.input.keyboard) {
          this.input.keyboard.off('keydown', this.onKeyDownHandler);
          this.onKeyDownHandler = null;
        }
      });
    }
  }

  private createMenuButton(x: number, y: number, label: string, onClick: () => void) {
    const btnContainer = this.add.container(x, y);

    const btnWidth = 340;
    const btnHeight = 48;

    const bg = this.add.graphics();
    bg.fillStyle(0x1e2638, 1);
    bg.fillRoundedRect(-btnWidth / 2, -btnHeight / 2, btnWidth, btnHeight, 8);
    bg.lineStyle(3, 0x3b4866, 1);
    bg.strokeRoundedRect(-btnWidth / 2, -btnHeight / 2, btnWidth, btnHeight, 8);

    const text = this.add.text(0, 0, label, {
      fontFamily: 'Silkscreen, monospace',
      fontSize: '15px',
      color: '#f0f4fc'
    }).setOrigin(0.5);

    btnContainer.add([bg, text]);
    
    btnContainer.setInteractive(
      new Phaser.Geom.Rectangle(-btnWidth / 2, -btnHeight / 2, btnWidth, btnHeight),
      Phaser.Geom.Rectangle.Contains
    );

    btnContainer.on('pointerover', () => {
      this.tweens.add({
        targets: btnContainer,
        scaleX: 1.03,
        scaleY: 1.03,
        duration: 100,
        ease: 'Power1'
      });
      bg.clear();
      bg.fillStyle(0x2a354d, 1);
      bg.fillRoundedRect(-btnWidth / 2, -btnHeight / 2, btnWidth, btnHeight, 8);
      bg.lineStyle(3, 0x64ffda, 1);
      bg.strokeRoundedRect(-btnWidth / 2, -btnHeight / 2, btnWidth, btnHeight, 8);
      text.setColor('#ffd700');
    });

    btnContainer.on('pointerout', () => {
      this.tweens.add({
        targets: btnContainer,
        scaleX: 1.0,
        scaleY: 1.0,
        duration: 100,
        ease: 'Power1'
      });
      bg.clear();
      bg.fillStyle(0x1e2638, 1);
      bg.fillRoundedRect(-btnWidth / 2, -btnHeight / 2, btnWidth, btnHeight, 8);
      bg.lineStyle(3, 0x3b4866, 1);
      bg.strokeRoundedRect(-btnWidth / 2, -btnHeight / 2, btnWidth, btnHeight, 8);
      text.setColor('#f0f4fc');
    });

    btnContainer.on('pointerdown', onClick);
  }

  private showHelpModal() {
    this.isHelpOpen = true;
    const { width, height } = this.scale;
    const overlay = this.add.container(0, 0).setDepth(100);

    const backdrop = this.add.graphics();
    backdrop.fillStyle(0x05080e, 0.85);
    backdrop.fillRect(0, 0, width, height);

    const card = this.add.graphics();
    card.fillStyle(0x1e2638, 1);
    card.fillRoundedRect(width / 2 - 220, height / 2 - 180, 440, 360, 12);
    card.lineStyle(4, 0x3b4866, 1);
    card.strokeRoundedRect(width / 2 - 220, height / 2 - 180, 440, 360, 12);

    const title = this.add.text(width / 2, height / 2 - 145, '[?] HƯỚNG DẪN CHƠI', {
      fontFamily: 'Silkscreen, monospace',
      fontSize: '18px',
      color: '#ffd700'
    }).setOrigin(0.5);

    const content = this.add.text(width / 2, height / 2 - 30, 
      '1. Di chuyển bằng phím WASD / Mũi Tên hoặc D-Pad.\n\n' +
      '2. Nhấp ô sàn trống để Nhân Vật TỰ ĐỘNG TÌM ĐƯỜNG.\n\n' +
      '3. Đẩy tất cả THÙNG GỖ ($) vào MỤC TIÊU (.).\n\n' +
      '4. Phím tắt Game: [H] Gợi ý | [Z] Undo | [Y] Redo | [R] Reset | [M] Âm thanh | [Esc] Menu', {
      fontFamily: 'Silkscreen, monospace',
      fontSize: '12px',
      color: '#c4d4f2',
      wordWrap: { width: 400 },
      align: 'left'
    }).setOrigin(0.5);

    // Interactive Close Button Container
    const closeBtnContainer = this.add.container(width / 2, height / 2 + 130);
    const closeBtnWidth = 240;
    const closeBtnHeight = 40;

    const closeBg = this.add.graphics();
    closeBg.fillStyle(0x2a354d, 1);
    closeBg.fillRoundedRect(-closeBtnWidth / 2, -closeBtnHeight / 2, closeBtnWidth, closeBtnHeight, 6);
    closeBg.lineStyle(2, 0x64ffda, 1);
    closeBg.strokeRoundedRect(-closeBtnWidth / 2, -closeBtnHeight / 2, closeBtnWidth, closeBtnHeight, 6);

    const closeText = this.add.text(0, 0, '[ ĐÃ HIỂU - ĐÓNG (ESC) ]', {
      fontFamily: 'Silkscreen, monospace',
      fontSize: '13px',
      color: '#64ffda'
    }).setOrigin(0.5);

    closeBtnContainer.add([closeBg, closeText]);
    closeBtnContainer.setInteractive(
      new Phaser.Geom.Rectangle(-closeBtnWidth / 2, -closeBtnHeight / 2, closeBtnWidth, closeBtnHeight),
      Phaser.Geom.Rectangle.Contains
    );

    closeBtnContainer.on('pointerover', () => {
      this.tweens.add({
        targets: closeBtnContainer,
        scaleX: 1.04,
        scaleY: 1.04,
        duration: 100,
        ease: 'Power1'
      });
      closeBg.clear();
      closeBg.fillStyle(0x354363, 1);
      closeBg.fillRoundedRect(-closeBtnWidth / 2, -closeBtnHeight / 2, closeBtnWidth, closeBtnHeight, 6);
      closeBg.lineStyle(2, 0xffd700, 1);
      closeBg.strokeRoundedRect(-closeBtnWidth / 2, -closeBtnHeight / 2, closeBtnWidth, closeBtnHeight, 6);
      closeText.setColor('#ffd700');
    });

    closeBtnContainer.on('pointerout', () => {
      this.tweens.add({
        targets: closeBtnContainer,
        scaleX: 1.0,
        scaleY: 1.0,
        duration: 100,
        ease: 'Power1'
      });
      closeBg.clear();
      closeBg.fillStyle(0x2a354d, 1);
      closeBg.fillRoundedRect(-closeBtnWidth / 2, -closeBtnHeight / 2, closeBtnWidth, closeBtnHeight, 6);
      closeBg.lineStyle(2, 0x64ffda, 1);
      closeBg.strokeRoundedRect(-closeBtnWidth / 2, -closeBtnHeight / 2, closeBtnWidth, closeBtnHeight, 6);
      closeText.setColor('#64ffda');
    });

    const closeHelpModal = () => {
      if (!this.isHelpOpen) return;
      this.isHelpOpen = false;
      this.soundSynth.playClick();
      if (this.input.keyboard && keyListener) {
        this.input.keyboard.off('keydown', keyListener);
      }
      overlay.destroy();
    };

    closeBtnContainer.on('pointerdown', closeHelpModal);
    backdrop.setInteractive(
      new Phaser.Geom.Rectangle(0, 0, width, height),
      Phaser.Geom.Rectangle.Contains
    );
    backdrop.on('pointerdown', closeHelpModal);

    const keyListener = (event: KeyboardEvent) => {
      if (event.code === 'Escape' || event.code === 'Enter' || event.code === 'Space' || event.code === 'KeyH') {
        closeHelpModal();
      }
    };

    if (this.input.keyboard) {
      this.input.keyboard.on('keydown', keyListener);
    }

    overlay.add([backdrop, card, title, content, closeBtnContainer]);
  }
}
