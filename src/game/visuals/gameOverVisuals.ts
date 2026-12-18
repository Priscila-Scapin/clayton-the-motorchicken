import * as Phaser from 'phaser';


// ==========================================
// CONTRATO DOS DADOS DA PARTIDA
// ==========================================

export interface GameOverStats {

    elapsedSeconds: number;

    speed: number;
}


// ==========================================
// CARREGAMENTO DOS ASSETS
// ==========================================

export function preloadGameOver(scene: Phaser.Scene): void {

    scene.load.image(
        'game-over-panel',
        'gameOver/game-over-panel.png'
    );

    scene.load.image(
        'try-again-normal',
        'gameOver/try-again-normal.png'
    );

    scene.load.image(
        'try-again-pressed',
        'gameOver/try-again-pressed.png'
    );
}


// ==========================================
// REPRESENTAÇÃO VISUAL DO GAME OVER
// ==========================================

export class GameOverVisuals {

    private readonly retryButton: Phaser.GameObjects.Image;

    private isRestarting = false;

    private readonly fontColor = 0xffe4a0;


    // ==========================================
    // CONSTRUTOR
    // ==========================================

    constructor(
        private readonly scene: Phaser.Scene,
        stats: GameOverStats,
        private readonly onRetry: () => void
    ) {

        const { width, height } = scene.scale;


        // ==========================================
        // FILTRAGEM PIXEL ART
        // ==========================================

        const textureKeys = [
            'game-over-panel',
            'try-again-normal',
            'try-again-pressed'
        ];

        for (const key of textureKeys) {

            scene.textures.get(key).setFilter(
                Phaser.Textures.FilterMode.NEAREST
            );
        }


        // ==========================================
        // ESCURECIMENTO DO CENÁRIO
        // ==========================================

        scene.add.rectangle(
            width / 2,
            height / 2,
            width,
            height,
            0x100b15,
            0.50
        );


        // ==========================================
        // PLACA DE MADEIRA
        // ==========================================

        const panel = scene.add.image(
            width / 2,
            height / 2,
            'game-over-panel'
        );

        // Mantém as proporções originais da imagem.
        const panelScale = Math.min(
            1.5,
            (width * 0.75) / panel.width,
            (height * 0.75) / panel.height
        );

        panel.setScale(panelScale);

        const panelLeft =
            panel.x - panel.displayWidth / 2;

        const panelTop =
            panel.y - panel.displayHeight / 2;


        // ==========================================
        // ESTATÍSTICAS FINAIS
        // ==========================================

        const labelX =
            panelLeft + panel.displayWidth * 0.18;

        const valueX =
            panelLeft + panel.displayWidth * 0.53;

        const timeY =
            panelTop + panel.displayHeight * 0.50;

        const speedY =
            panelTop + panel.displayHeight * 0.60;

        this.createText(labelX, timeY, 'TIME');

        this.createText(
            valueX,
            timeY,
            this.formatTime(stats.elapsedSeconds)
        );

        this.createText(labelX, speedY, 'SPEED');

        this.createText(
            valueX,
            speedY,
            `${Math.round(stats.speed)} px/s`
        );


        // ==========================================
        // BOTÃO TRY AGAIN
        // ==========================================

        this.retryButton = scene.add.image(
            width / 2,
            panelTop + panel.displayHeight * 0.83,
            'try-again-normal'
        );

        this.retryButton
            .setScale(panelScale * 0.90)
            .setInteractive({
                useHandCursor: true
            });


        // ==========================================
        // EVENTOS DO BOTÃO
        // ==========================================

        // Botão pressionado.
        this.retryButton.on('pointerdown', () => {

            if (!this.isRestarting) {

                this.retryButton.setTexture(
                    'try-again-pressed'
                );
            }
        });

        // Mouse saiu do botão.
        this.retryButton.on('pointerout', () => {

            if (!this.isRestarting) {

                this.retryButton.setTexture(
                    'try-again-normal'
                );
            }
        });

        // Botão liberado.
        this.retryButton.on('pointerup', () => {

            this.requestRetry();

        });
    }


    // ==========================================
    // SOLICITAÇÃO DE REINÍCIO
    // ==========================================

    public requestRetry(): void {

        // Impede múltiplas solicitações de reinício.
        if (this.isRestarting) {
            return;
        }

        this.isRestarting = true;

        this.retryButton.setTexture(
            'try-again-pressed'
        );

        this.retryButton.disableInteractive();

        // Pequeno atraso para visualizar
        // o estado pressionado do botão.
        this.scene.time.delayedCall(120, () => {

            this.onRetry();

        });
    }


    // ==========================================
    // CRIAÇÃO DOS TEXTOS
    // ==========================================

    private createText(
        x: number,
        y: number,
        value: string
    ): Phaser.GameObjects.BitmapText {

        return this.scene.add.bitmapText(
            x,
            y,
            'hud-font',
            value,
            28
        )
            .setOrigin(0, 0.5)
            .setTint(this.fontColor);
    }


    // ==========================================
    // FORMATAÇÃO DO TEMPO
    // ==========================================

    private formatTime(elapsedSeconds: number): string {

        const totalSeconds =
            Math.floor(elapsedSeconds);

        const minutes =
            Math.floor(totalSeconds / 60);

        const seconds =
            totalSeconds % 60;

        return (
            `${minutes.toString().padStart(2, '0')}:` +
            `${seconds.toString().padStart(2, '0')}`
        );
    }
}