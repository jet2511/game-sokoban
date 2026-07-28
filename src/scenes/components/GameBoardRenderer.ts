import Phaser from 'phaser';
import { TileType } from '../../domain/types';

export interface BoardConfig {
  tileSize: number;
  boardOffsetX: number;
  boardOffsetY: number;
}

export class GameBoardRenderer {
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  public calculateBoardConfig(gridWidth: number, gridHeight: number): BoardConfig {
    const { width, height } = this.scene.scale;
    const maxTileW = Math.floor((width - 60) / gridWidth);
    const maxTileH = Math.floor((height - 160) / gridHeight);
    const tileSize = Math.max(24, Math.min(64, Math.min(maxTileW, maxTileH)));

    const boardWidth = gridWidth * tileSize;
    const boardHeight = gridHeight * tileSize;
    const boardOffsetX = Math.floor((width - boardWidth) / 2);
    const boardOffsetY = Math.floor((height - boardHeight) / 2) + 20;

    return { tileSize, boardOffsetX, boardOffsetY };
  }

  public drawRetroBackground(): void {
    const { width, height } = this.scene.scale;
    const bgGraphics = this.scene.add.graphics();
    bgGraphics.fillStyle(0x121824, 1);
    bgGraphics.fillRect(0, 0, width, height);

    bgGraphics.lineStyle(1, 0x1e2638, 0.4);
    for (let x = 0; x < width; x += 32) {
      bgGraphics.lineBetween(x, 0, x, height);
    }
    for (let y = 0; y < height; y += 32) {
      bgGraphics.lineBetween(0, y, width, y);
    }
  }

  public getTextureForTile(tile: TileType): string {
    switch (tile) {
      case TileType.Wall: return 'wall';
      case TileType.Target: return 'target';
      case TileType.Box: return 'box';
      case TileType.BoxOnTarget: return 'box_target';
      case TileType.Player:
      case TileType.PlayerOnTarget: return 'player';
      case TileType.Empty:
      default: return 'floor';
    }
  }
}
