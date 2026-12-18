import * as Phaser from 'phaser';

// ==========================================
// CARREGAMENTO DOS ASSETS
// ==========================================

export function preloadHUD(scene: Phaser.Scene): void {

    scene.load.image(
        'hud-timer',
        'ui/timer-icon.png'
    );

    scene.load.image(
        'hud-speed',
        'ui/speed-icon.png'
    );

    scene.load.image(
        'hud-coin',
        'ui/coin-icon.png'
    );

    scene.load.bitmapFont(
        'hud-font',
        'ui/hud-font.png',
        'ui/hud-font.xml'
    );
}


// ==========================================
// REPRESENTAÇÃO VISUAL DO HUD
// ==========================================

export class HUDVisuals {

    private readonly timeText: Phaser.GameObjects.BitmapText;
    private readonly speedText: Phaser.GameObjects.BitmapText;
    private readonly coinText: Phaser.GameObjects.BitmapText;

    // Armazenam os últimos valores exibidos.
    private lastSeconds = -1;
    private lastSpeed = -1;
    private lastCoins = -1;

    private readonly fontColor = 0xffe4a0;
    private readonly fontSize = 28;
    private readonly depth = 100;


    // ==========================================
    // CONSTRUTOR
    // ==========================================

    constructor(private readonly scene: Phaser.Scene) {

        const { width } = scene.scale;

        const hudY = 40;

        // Preserva a nitidez da pixel art.
        const textureKeys = [
            'hud-timer',
            'hud-speed',
            'hud-coin',
            'hud-font'
        ];

        for (const key of textureKeys) {

            scene.textures.get(key).setFilter(
                Phaser.Textures.FilterMode.NEAREST
            );
        }


        // ==========================================
        // CONTADOR DE TEMPO
        // ==========================================

        const timeX = width * 0.08;

        this.createIcon(timeX, hudY, 'hud-timer');

        this.timeText = this.createText(
            timeX + 58,
            hudY,
            '00:00'
        );


        // ==========================================
        // CONTADOR DE VELOCIDADE
        // ==========================================

        const speedX = width * 0.39;

        this.createIcon(speedX, hudY, 'hud-speed');

        this.speedText = this.createText(
            speedX + 58,
            hudY,
            '260 px/s'
        );


        // ==========================================
        // CONTADOR DE MOEDAS
        // ==========================================

        const coinX = width * 0.76;

        this.createIcon(coinX, hudY, 'hud-coin');

        this.coinText = this.createText(
            coinX + 58,
            hudY,
            '000'
        );
    }


    // ==========================================
    // CRIAÇÃO DOS ÍCONES
    // ==========================================

    private createIcon(
        x: number,
        y: number,
        texture: string
    ): Phaser.GameObjects.Image {

        return this.scene.add.image(x, y, texture)
            .setOrigin(0, 0.5)
            .setDisplaySize(48, 40)
            .setScrollFactor(0)
            .setDepth(this.depth);
    }


    // ==========================================
    // CRIAÇÃO DOS TEXTOS BITMAP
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
            this.fontSize
        )
            .setOrigin(0, 0.5)
            .setTint(this.fontColor)
            .setScrollFactor(0)
            .setDepth(this.depth);
    }


    // ==========================================
    // ATUALIZAÇÃO DOS CONTADORES
    // ==========================================

    public update(
        elapsedSeconds: number,
        speed: number,
        coins: number = 0
    ): void {

        this.updateTime(elapsedSeconds);
        this.updateSpeed(speed);
        this.updateCoins(coins);
    }


    // ==========================================
    // ATUALIZAÇÃO DO TEMPO
    // ==========================================

    private updateTime(elapsedSeconds: number): void {

        const totalSeconds = Math.floor(elapsedSeconds);

        // Não atualiza o texto se o segundo não mudou.
        if (totalSeconds === this.lastSeconds) {
            return;
        }

        this.lastSeconds = totalSeconds;

        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;

        const formattedTime =
            `${minutes.toString().padStart(2, '0')}:` +
            `${seconds.toString().padStart(2, '0')}`;

        this.timeText.setText(formattedTime);
    }


    // ==========================================
    // ATUALIZAÇÃO DA VELOCIDADE
    // ==========================================

    private updateSpeed(speed: number): void {

        const roundedSpeed = Math.round(speed);

        if (roundedSpeed === this.lastSpeed) {
            return;
        }

        this.lastSpeed = roundedSpeed;

        this.speedText.setText(
            `${roundedSpeed} px/s`
        );
    }


    // ==========================================
    // ATUALIZAÇÃO DAS MOEDAS
    // ==========================================

    private updateCoins(coins: number): void {

        const totalCoins = Math.floor(coins);

        if (totalCoins === this.lastCoins) {
            return;
        }

        this.lastCoins = totalCoins;

        this.coinText.setText(
            totalCoins.toString().padStart(3, '0')
        );
    }
}