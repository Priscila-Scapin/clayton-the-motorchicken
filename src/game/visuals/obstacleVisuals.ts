import * as Phaser from 'phaser';


// ==========================================
// TIPOS DE OBSTÁCULOS
// ==========================================

export const OBSTACLE_TYPES = [
    'crate',
    'barrel',
    'cactus',
    'rocks'
] as const;

export type ObstacleType = typeof OBSTACLE_TYPES[number];


// ==========================================
// CONFIGURAÇÕES VISUAIS
// ==========================================

export const OBSTACLE_VISUAL_CONFIG = {

    frameWidth: 128,

    frameHeight: 128,

    idleFrame: 0,

    destructionStartFrame: 1,

    destructionEndFrame: 4,

    destructionFrameRate: 12,

    originX: 0.5,

    originY: 0.8125

} as const;


// ==========================================
// CARREGAMENTO DOS ASSETS
// ==========================================

export function preloadObstacles(scene: Phaser.Scene): void {

    for (const type of OBSTACLE_TYPES) {

        scene.load.spritesheet(
            `obstacle-${type}`,
            `obstacles/${type}.png`,
            {
                frameWidth: OBSTACLE_VISUAL_CONFIG.frameWidth,

                frameHeight: OBSTACLE_VISUAL_CONFIG.frameHeight
            }
        );
    }
}


// ==========================================
// REGISTRO DAS ANIMAÇÕES
// ==========================================

export function createObstacleAnimations(
    scene: Phaser.Scene
): void {

    for (const type of OBSTACLE_TYPES) {

        const textureKey = `obstacle-${type}`;

        const animationKey = `obstacle-${type}-destroy`;


        // Preserva a nitidez da pixel art.

        scene.textures.get(textureKey).setFilter(
            Phaser.Textures.FilterMode.NEAREST
        );


        // Evita registrar novamente uma animação
        // quando o jogador clicar em TRY AGAIN.

        if (scene.anims.exists(animationKey)) {
            continue;
        }


        // Registra os frames de destruição.

        scene.anims.create({

            key: animationKey,

            frames: scene.anims.generateFrameNumbers(
                textureKey,
                {
                    start: OBSTACLE_VISUAL_CONFIG
                        .destructionStartFrame,

                    end: OBSTACLE_VISUAL_CONFIG
                        .destructionEndFrame
                }
            ),

            frameRate: OBSTACLE_VISUAL_CONFIG
                .destructionFrameRate,

            repeat: 0
        });
    }
}


// ==========================================
// REPRESENTAÇÃO VISUAL DO OBSTÁCULO
// ==========================================

export class ObstacleVisual {

    public readonly sprite: Phaser.GameObjects.Sprite;

    private isDestroying = false;


    // ==========================================
    // CONSTRUTOR
    // ==========================================

    constructor(
        scene: Phaser.Scene,
        private readonly type: ObstacleType,
        x: number,
        groundY: number
    ) {

        // Cria o obstáculo utilizando o frame intacto.

        this.sprite = scene.add.sprite(
            x,
            groundY,
            `obstacle-${type}`,
            OBSTACLE_VISUAL_CONFIG.idleFrame
        );


        // Utiliza o ponto de contato com o chão
        // definido durante a criação das sprites.

        this.sprite.setOrigin(
            OBSTACLE_VISUAL_CONFIG.originX,
            OBSTACLE_VISUAL_CONFIG.originY
        );


        // Mantém o obstáculo acima do cenário.

        this.sprite.setDepth(1);
    }


    // ==========================================
    // ATUALIZAÇÃO DA POSIÇÃO
    // ==========================================

    public setPosition(
        x: number,
        groundY: number
    ): void {

        this.sprite.setPosition(
            x,
            groundY
        );
    }


    // ==========================================
    // ANIMAÇÃO DE DESTRUIÇÃO
    // ==========================================

    public playDestruction(
        onComplete?: () => void
    ): void {

        // Evita executar a destruição mais de uma vez.

        if (this.isDestroying) {
            return;
        }

        this.isDestroying = true;


        // Aguarda a conclusão da animação.

        this.sprite.once(
            Phaser.Animations.Events.ANIMATION_COMPLETE,
            () => {

                // Remove a representação visual.

                this.destroy();

                // Notifica o gerenciador, caso necessário.

                onComplete?.();

            }
        );


        // Executa a animação específica do obstáculo.

        this.sprite.play(
            `obstacle-${this.type}-destroy`
        );
    }


    // ==========================================
    // VERIFICAÇÃO DO ESTADO VISUAL
    // ==========================================

    public get destroying(): boolean {

        return this.isDestroying;
    }


    // ==========================================
    // REMOÇÃO DO OBSTÁCULO
    // ==========================================

    public destroy(): void {

        this.sprite.destroy();
    }
}