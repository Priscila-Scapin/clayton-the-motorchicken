import { Scene } from 'phaser';

import { GameOverVisuals } from '../visuals/gameOverVisuals';

import type { GameOverStats } from '../visuals/gameOverVisuals';


export class GameOver extends Scene {

    constructor() {
        super('GameOver');
    }


    // ==========================================
    // CRIAÇÃO DA TELA DE GAME OVER
    // ==========================================

    create(data: GameOverStats) {

        const visuals = new GameOverVisuals(
            this,
            data,
            () => this.restartGame()
        );

        // Permite reiniciar também pressionando ENTER.
        this.input.keyboard?.once('keydown-ENTER', () => {

            visuals.requestRetry();

        });
    }


    // ==========================================
    // REINÍCIO DA PARTIDA
    // ==========================================

    private restartGame(): void {

        // Encerra a partida anterior.
        this.scene.stop('Game');

        // Encerra o Game Over e inicia uma nova partida.
        this.scene.start('Game');
    }
}