import * as Phaser from 'phaser';


// ==========================================
// CONFIGURAÇÃO DAS SPRITE SHEETS
// ==========================================

const SHEETS = {

    coin: {
        width: 128,
        height: 128,
        count: 8,
        fps: 10,
        suffix: 'idle'
    },

    milkshake: {
        width: 128,
        height: 128,
        count: 4,
        fps: 6,
        suffix: 'idle'
    },

    leaf: {
        width: 128,
        height: 128,
        count: 4,
        fps: 6,
        suffix: 'idle'
    },

    'fire-trail': {
        width: 208,
        height: 192,
        count: 6,
        fps: 14,
        suffix: 'loop'
    },

    'leaf-aura': {
        width: 208,
        height: 192,
        count: 4,
        fps: 8,
        suffix: 'loop'
    }

} as const;


type SheetName = keyof typeof SHEETS;


// ==========================================
// CARREGAMENTO DOS ASSETS
// ==========================================

/**
 * Carrega as sprite sheets dos coletáveis
 * e dos efeitos visuais.
 *
 * Deve ser executado no Preloader.
 */
export function preloadPowerUps(
    scene: Phaser.Scene
): void {


    // ==========================================
    // CONFIGURAÇÃO DA PASTA-BASE
    // ==========================================

    // Garante que outros módulos não tenham
    // alterado o caminho de carregamento.

    scene.load.setPath('assets');


    // ==========================================
    // DIAGNÓSTICO DE CARREGAMENTO
    // ==========================================

    const handleLoadError = (
        file: Phaser.Loader.File
    ): void => {

        if (file.key.startsWith('powerup-')) {

            console.error(

                '[POWER-UPS] Erro ao carregar asset:',

                file.key,

                file.src
            );
        }
    };


    scene.load.on(

        'loaderror',

        handleLoadError
    );


    // Remove o listener após o carregamento.

    scene.load.once('complete', () => {

        scene.load.off(

            'loaderror',

            handleLoadError
        );
    });


    // ==========================================
    // CARREGAMENTO DAS SPRITE SHEETS
    // ==========================================

    for (const name of Object.keys(SHEETS) as SheetName[]) {

        const config = SHEETS[name];


        const textureKey = `powerup-${name}`;


        // Respeita o nome da pasta powerUps,
        // com U maiúsculo.

        const filePath = `powerUps/${name}.png`;


        console.log(

            '[POWER-UPS] Carregando:',

            textureKey,

            `assets/${filePath}`
        );


        scene.load.spritesheet(

            textureKey,

            filePath,

            {

                frameWidth: config.width,

                frameHeight: config.height
            }
        );
    }
}


// ==========================================
// REGISTRO DAS ANIMAÇÕES
// ==========================================

/**
 * Registra as animações dos power-ups.
 *
 * Evita duplicações quando o jogador
 * reiniciar a partida.
 */
export function createPowerUpAnimations(
    scene: Phaser.Scene
): void {

    for (const name of Object.keys(SHEETS) as SheetName[]) {

        const config = SHEETS[name];


        const textureKey = `powerup-${name}`;


        const animationKey =

            `${textureKey}-${config.suffix}`;


        // Verifica se a textura foi carregada.

        if (!scene.textures.exists(textureKey)) {

            console.warn(

                '[POWER-UPS] Textura não carregada:',

                textureKey
            );

            continue;
        }


        // Evita registrar animações duplicadas.

        if (scene.anims.exists(animationKey)) {

            continue;
        }


        // Registra os frames da animação.

        scene.anims.create({

            key: animationKey,

            frames: scene.anims.generateFrameNumbers(

                textureKey,

                {

                    start: 0,

                    end: config.count - 1
                }
            ),

            frameRate: config.fps,

            repeat: -1
        });


        console.log(

            '[POWER-UPS] Animação registrada:',

            animationKey
        );
    }
}


// ==========================================
// GERENCIADOR VISUAL DOS EFEITOS
// ==========================================

/**
 * Responsável pelos efeitos visuais aplicados
 * ao Clayton durante a utilização dos power-ups.
 *
 * Não controla:
 * - Física.
 * - Velocidade.
 * - Colisões.
 * - Invulnerabilidade.
 *
 * Essas responsabilidades permanecem no
 * PowerUpManager e nas classes de efeitos.
 */
export class PowerUpEffectsVisual {


    // ==========================================
    // SPRITES DOS EFEITOS
    // ==========================================

    private readonly fire?: Phaser.GameObjects.Sprite;

    private readonly aura?: Phaser.GameObjects.Sprite;


    // ==========================================
    // CONFIGURAÇÕES DO FOGO
    // ==========================================

    private readonly fireOffsetX = -26;

    private readonly fireOffsetY = -14;

    private readonly fireScale = 1;


    // ==========================================
    // CONFIGURAÇÕES DA AURA VERDE
    // ==========================================

    private readonly auraOffsetX = 0;

    private readonly auraOffsetY = -32;

    private readonly auraScale = 0.8;


    // ==========================================
    // CONSTRUTOR
    // ==========================================

    constructor(scene: Phaser.Scene) {


        // ==========================================
        // CRIAÇÃO DO RASTRO DE FOGO
        // ==========================================

        if (scene.textures.exists('powerup-fire-trail')) {

            this.fire = scene.add.sprite(

                0,

                0,

                'powerup-fire-trail',

                0
            );


            // Posiciona a origem próxima à extremidade
            // direita da chama, junto à motocicleta.

            this.fire.setOrigin(

                188 / 208,

                0.5
            );


            this.fire.setScale(this.fireScale);


            // O fogo começa desativado.

            this.fire.setVisible(false);

        } else {

            console.warn(

                '[POWER-UPS] Sprite do fogo não encontrada.'
            );
        }


        // ==========================================
        // CRIAÇÃO DA AURA VERDE
        // ==========================================

        if (scene.textures.exists('powerup-leaf-aura')) {

            this.aura = scene.add.sprite(

                0,

                0,

                'powerup-leaf-aura',

                0
            );


            // Posiciona a origem no centro da aura.

            this.aura.setOrigin(0.5, 0.5);


            this.aura.setScale(this.auraScale);


            // A aura começa desativada.

            this.aura.setVisible(false);

        } else {

            console.warn(

                '[POWER-UPS] Sprite da aura não encontrada.'
            );
        }
    }


    // ==========================================
    // ATUALIZAÇÃO DOS EFEITOS
    // ==========================================

    public update(

        x: number,

        contactY: number,

        superDash: boolean,

        leaf: boolean

    ): void {


        // ==========================================
        // RASTRO DE FOGO
        // ==========================================

        this.updateEffect(

            this.fire,

            superDash,

            'powerup-fire-trail-loop',

            x + this.fireOffsetX,

            contactY + this.fireOffsetY
        );


        // ==========================================
        // AURA VERDE
        // ==========================================

        // O Super Dash possui prioridade visual
        // sobre o efeito da folhinha.

        this.updateEffect(

            this.aura,

            leaf && !superDash,

            'powerup-leaf-aura-loop',

            x + this.auraOffsetX,

            contactY + this.auraOffsetY
        );
    }


    // ==========================================
    // CONTROLE INDIVIDUAL DAS ANIMAÇÕES
    // ==========================================

    private updateEffect(

        sprite: Phaser.GameObjects.Sprite | undefined,

        active: boolean,

        animationKey: string,

        x: number,

        y: number

    ): void {


        // Verifica se a sprite existe.

        if (!sprite) {

            return;
        }


        // Sincroniza a posição com Clayton.

        sprite.setPosition(x, y);


        // ==========================================
        // ATIVAÇÃO DO EFEITO
        // ==========================================

        if (active) {

            if (!sprite.visible) {

                sprite.setVisible(true);


                // Executa a animação sem reiniciá-la
                // a cada atualização.

                if (sprite.scene.anims.exists(animationKey)) {

                    sprite.play(

                        animationKey,

                        true
                    );
                }
            }

            return;
        }


        // ==========================================
        // DESATIVAÇÃO DO EFEITO
        // ==========================================

        if (sprite.visible) {

            sprite.anims.stop();

            sprite.setVisible(false);
        }
    }


    // ==========================================
    // OCULTAÇÃO DOS EFEITOS
    // ==========================================

    /**
     * Oculta os efeitos durante o Game Over.
     */
    public hide(): void {

        this.update(

            0,

            0,

            false,

            false
        );
    }


    // ==========================================
    // DESTRUIÇÃO DOS EFEITOS
    // ==========================================

    public destroy(): void {

        this.fire?.destroy();

        this.aura?.destroy();
    }
}