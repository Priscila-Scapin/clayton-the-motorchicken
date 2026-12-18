import * as Phaser from 'phaser';


// ==========================================
// TIPOS DE VILÕES
// ==========================================

export const VILAIN_TYPES = [
    'lizard',
    'vulture',
    'alien'
] as const;

export type VilainType =
    typeof VILAIN_TYPES[number];

export type VilainState =
    'move' | 'attack' | 'defeat';


// ==========================================
// CONTRATOS DE CONFIGURAÇÃO VISUAL
// ==========================================

interface VilainAnimationConfig {

    file: string;

    frameCount: number;

    frameRate: number;

    repeat: number;

}


interface VilainVisualConfig {

    scale: number;

    originX: number;

    originY: number;

    animations: Record<
        VilainState,
        VilainAnimationConfig
    >;

}


// ==========================================
// DIMENSÕES DOS FRAMES
// ==========================================

const FRAME_WIDTH = 384;

const FRAME_HEIGHT = 384;


// ==========================================
// CONFIGURAÇÕES DOS VILÕES
// ==========================================

export const VILAIN_CONFIG: Record<
    VilainType,
    VilainVisualConfig
> = {

    // ==========================================
    // LAGARTO
    // ==========================================

    lizard: {

        scale: 0.35,

        originX: 0.5,

        originY: 320 / 384,

        animations: {

            move: {

                file: 'lizard-run.png',

                frameCount: 6,

                frameRate: 10,

                repeat: -1

            },

            attack: {

                file: 'lizard-attack.png',

                frameCount: 4,

                frameRate: 12,

                repeat: 0

            },

            defeat: {

                file: 'lizard-defeat.png',

                frameCount: 4,

                frameRate: 10,

                repeat: 0

            }

        }

    },


    // ==========================================
    // ABUTRE
    // ==========================================

    vulture: {

        scale: 0.35,

        originX: 0.5,

        originY: 0.5,

        animations: {

            move: {

                file: 'vulture-fly.png',

                frameCount: 6,

                frameRate: 10,

                repeat: -1

            },

            attack: {

                file: 'vulture-attack.png',

                frameCount: 4,

                frameRate: 12,

                repeat: 0

            },

            defeat: {

                file: 'vulture-defeat.png',

                frameCount: 4,

                frameRate: 10,

                repeat: 0

            }

        }

    },


    // ==========================================
    // EXTRATERRESTRE
    // ==========================================

    alien: {

        scale: 0.30,

        originX: 0.5,

        originY: 320 / 384,

        animations: {

            move: {

                file: 'alien-run.png',

                frameCount: 6,

                frameRate: 10,

                repeat: -1

            },

            attack: {

                file: 'alien-attack.png',

                frameCount: 4,

                frameRate: 12,

                repeat: 0

            },

            defeat: {

                file: 'alien-defeat.png',

                frameCount: 4,

                frameRate: 10,

                repeat: 0

            }

        }

    }

};


// ==========================================
// CHAVES DAS TEXTURAS E ANIMAÇÕES
// ==========================================

function getTextureKey(
    type: VilainType,
    state: VilainState
): string {

    return `vilain-${type}-${state}`;

}


function getAnimationKey(
    type: VilainType,
    state: VilainState
): string {

    return `vilain-${type}-${state}-animation`;

}


// ==========================================
// CARREGAMENTO DOS ASSETS
// ==========================================

export function preloadVilains(
    scene: Phaser.Scene
): void {

    // O Preloader já define a pasta-base 'assets'.

    for (const type of VILAIN_TYPES) {

        const config = VILAIN_CONFIG[type];


        const states: VilainState[] = [

            'move',

            'attack',

            'defeat'

        ];


        for (const state of states) {

            const animation = config.animations[state];


            scene.load.spritesheet(

                getTextureKey(type, state),

                `vilains/${animation.file}`,

                {

                    frameWidth: FRAME_WIDTH,

                    frameHeight: FRAME_HEIGHT

                }

            );

        }

    }

}


// ==========================================
// REGISTRO DAS ANIMAÇÕES
// ==========================================

export function createVilainAnimations(
    scene: Phaser.Scene
): void {

    for (const type of VILAIN_TYPES) {

        const config = VILAIN_CONFIG[type];


        const states: VilainState[] = [

            'move',

            'attack',

            'defeat'

        ];


        for (const state of states) {

            const animation = config.animations[state];


            const textureKey =
                getTextureKey(type, state);


            const animationKey =
                getAnimationKey(type, state);


            // Verifica se a textura foi carregada.

            if (!scene.textures.exists(textureKey)) {

                console.warn(

                    `Textura não encontrada: ${textureKey}`

                );

                continue;

            }


            // Preserva a nitidez da pixel art.

            scene.textures

                .get(textureKey)

                .setFilter(

                    Phaser.Textures.FilterMode.NEAREST

                );


            // Evita registrar novamente uma animação
            // após o jogador clicar em TRY AGAIN.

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

                        end: animation.frameCount - 1

                    }

                ),

                frameRate: animation.frameRate,

                repeat: animation.repeat

            });

        }

    }

}


// ==========================================
// REPRESENTAÇÃO VISUAL DO VILÃO
// ==========================================

export class VilainVisual {

    public readonly sprite: Phaser.GameObjects.Sprite;

    public readonly type: VilainType;

    private readonly config: VilainVisualConfig;

    private currentState: VilainState = 'move';

    private isAttacking = false;

    private isDefeating = false;

    private isDestroyed = false;


    // ==========================================
    // NOVO: EFEITO VISUAL DE DERROTA
    // ==========================================

    private defeatBlink: Phaser.Tweens.Tween | undefined;


    // ==========================================
    // CONSTRUTOR
    // ==========================================

    constructor(
        scene: Phaser.Scene,
        type: VilainType,
        x: number,
        y: number
    ) {

        this.type = type;

        this.config = VILAIN_CONFIG[type];


        // Cria a representação visual inicial.

        this.sprite = scene.add.sprite(

            x,

            y,

            getTextureKey(type, 'move'),

            0

        );


        // Configura a origem do sprite.

        this.sprite.setOrigin(

            this.config.originX,

            this.config.originY

        );


        // Define a proporção visual do oponente.

        this.sprite.setScale(this.config.scale);


        // Os sprites já estão orientados para a esquerda.

        this.sprite.setFlipX(false);


        // Inicia a animação de movimento.

        this.playMovement();

    }


    // ==========================================
    // CONSULTA DOS ESTADOS
    // ==========================================

    public get attacking(): boolean {

        return this.isAttacking;

    }


    public get defeating(): boolean {

        return this.isDefeating;

    }


    public get state(): VilainState {

        return this.currentState;

    }


    // ==========================================
    // ATUALIZAÇÃO DA POSIÇÃO
    // ==========================================

    public setPosition(
        x: number,
        y: number
    ): void {

        if (this.isDestroyed) {

            return;

        }


        this.sprite.setPosition(x, y);

    }


    // ==========================================
    // ALTERAÇÃO DA ESCALA
    // ==========================================

    public setScale(scale: number): void {

        if (this.isDestroyed) {

            return;

        }


        this.sprite.setScale(scale);

    }


    // ==========================================
    // ANIMAÇÃO DE MOVIMENTO
    // ==========================================

    public playMovement(): void {

        if (

            this.isDestroyed ||

            this.isDefeating ||

            this.isAttacking

        ) {

            return;

        }


        this.currentState = 'move';


        // Lagarto e ET executam a corrida.
        // Abutre executa o voo.

        this.sprite.play(

            getAnimationKey(this.type, 'move'),

            true

        );

    }


    // ==========================================
    // ANIMAÇÃO DE ATAQUE
    // ==========================================

    public playAttack(): void {

        if (

            this.isDestroyed ||

            this.isAttacking ||

            this.isDefeating

        ) {

            return;

        }


        this.isAttacking = true;

        this.currentState = 'attack';


        const animationKey =
            getAnimationKey(this.type, 'attack');


        const completeEvent =

            Phaser.Animations.Events.ANIMATION_COMPLETE_KEY +

            animationKey;


        // Retorna ao movimento após finalizar o ataque.

        this.sprite.once(

            completeEvent,

            this.handleAttackComplete,

            this

        );


        this.sprite.play(animationKey);

    }


    // ==========================================
    // FINALIZAÇÃO DO ATAQUE
    // ==========================================

    private handleAttackComplete(): void {

        this.isAttacking = false;


        if (

            this.isDestroyed ||

            this.isDefeating

        ) {

            return;

        }


        this.playMovement();

    }


    // ==========================================
    // ANIMAÇÃO DE DERROTA
    // ==========================================

    public playDefeat(
        onComplete?: () => void
    ): void {

        // Impede que a animação de derrota
        // seja executada mais de uma vez.

        if (

            this.isDestroyed ||

            this.isDefeating

        ) {

            return;

        }


        this.isDefeating = true;

        this.isAttacking = false;

        this.currentState = 'defeat';


        // Cancela o retorno ao movimento caso
        // a derrota aconteça durante um ataque.

        const attackCompleteEvent =

            Phaser.Animations.Events.ANIMATION_COMPLETE_KEY +

            getAnimationKey(this.type, 'attack');


        this.sprite.off(

            attackCompleteEvent,

            this.handleAttackComplete,

            this

        );


        // ==========================================
        // NOVO: EFEITO DE PISCAR
        // ==========================================

        // Garante que o sprite esteja inicialmente
        // totalmente visível.

        this.sprite.setAlpha(1);


        // Alterna a transparência durante
        // a animação de derrota.
        //
        // Cada ciclo dura 100 ms.
        // São quatro ciclos, totalizando 400 ms.

        this.defeatBlink = this.sprite.scene.tweens.add({

            targets: this.sprite,

            alpha: 0.1,

            duration: 50,

            yoyo: true,

            repeat: 3,

            ease: 'Linear'

        });


        // ==========================================
        // EXECUÇÃO DA ANIMAÇÃO DE DERROTA
        // ==========================================

        const animationKey =
            getAnimationKey(this.type, 'defeat');


        const completeEvent =

            Phaser.Animations.Events.ANIMATION_COMPLETE_KEY +

            animationKey;


        // Remove a representação visual somente
        // após finalizar todos os frames da derrota.

        this.sprite.once(

            completeEvent,

            () => {

                this.destroy();

                onComplete?.();

            }

        );


        this.sprite.play(animationKey);

    }


    // ==========================================
    // REMOÇÃO DEFINITIVA
    // ==========================================

    public destroy(): void {

        // Evita destruir o mesmo sprite duas vezes.

        if (this.isDestroyed) {

            return;

        }


        this.isDestroyed = true;


        // ==========================================
        // NOVO: FINALIZAÇÃO DO EFEITO DE PISCAR
        // ==========================================

        // Interrompe o tween para evitar que continue
        // atualizando uma sprite já destruída.

        this.defeatBlink?.stop();

        this.defeatBlink = undefined;


        // Destrói a representação visual.

        this.sprite.destroy();

    }

}