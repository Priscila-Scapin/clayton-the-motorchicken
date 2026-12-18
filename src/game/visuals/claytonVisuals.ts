import * as Phaser from 'phaser';

// ==========================================
// ESTADOS VISUAIS DO CLAYTON
// ==========================================

export type ClaytonState =
    | 'run'
    | 'jump'
    | 'fall'
    | 'dash'
    | 'crash';


// ==========================================
// CONFIGURAÇÕES DOS SPRITES
// ==========================================

const FRAME_WIDTH = 208;
const FRAME_HEIGHT = 192;

// Ponto de referência do personagem em relação
// ao chão.
const ORIGIN_X = 116 / FRAME_WIDTH;
const ORIGIN_Y = 174 / FRAME_HEIGHT;


// ==========================================
// CONFIGURAÇÕES DAS ANIMAÇÕES
// ==========================================

const ANIMATIONS = {

    // Corrida contínua.
    run: {
        count: 8,
        frameRate: 12,
        repeat: -1
    },

    // Pulo.
    jump: {
        count: 3,
        frameRate: 12,
        repeat: 0
    },

    // Queda e aterrissagem.
    fall: {
        count: 3,
        frameRate: 12,
        repeat: 0
    },

    // Impulso de velocidade.
    dash: {
        count: 3,
        frameRate: 18,
        repeat: -1
    },

    // Colisão.
    crash: {
        count: 3,
        frameRate: 10,
        repeat: 0
    }

} as const;


// ==========================================
// CARREGAMENTO DOS ASSETS
// ==========================================

// Esta função será chamada pelo Preloader.ts.

export function preloadClayton(scene: Phaser.Scene): void {

    // Carrega as spritesheets das animações.
    for (const state of Object.keys(ANIMATIONS)) {

        scene.load.spritesheet(
            `clayton-${state}`,
            `clayton/${state}.png`,
            {
                frameWidth: FRAME_WIDTH,
                frameHeight: FRAME_HEIGHT
            }
        );
    }

    // Carrega as rodas separadamente.
    for (const wheel of ['rear-wheel', 'front-wheel']) {

        scene.load.spritesheet(
            `clayton-${wheel}`,
            `clayton/${wheel}.png`,
            {
                frameWidth: 128,
                frameHeight: 128
            }
        );
    }

    // Carrega Clayton e a motocicleta sem as rodas.
    scene.load.image(
        'clayton-body',
        'clayton/body.png'
    );
}


// ==========================================
// CLASSE RESPONSÁVEL PELO VISUAL
// ==========================================

export class ClaytonVisual {

    // Container principal do personagem.
    private readonly container: Phaser.GameObjects.Container;

    // Container da motocicleta modular.
    private readonly rig: Phaser.GameObjects.Container;

    // Rodas independentes.
    private readonly rearWheel: Phaser.GameObjects.Sprite;
    private readonly frontWheel: Phaser.GameObjects.Sprite;

    // Sprite utilizado para as poses especiais.
    private readonly actions: Phaser.GameObjects.Sprite;

    // Estado visual atual.
    private state: ClaytonState | null = null;

    // Controla o quadro atual da rotação das rodas.
    private wheelPhase = 0;


    // ==========================================
    // CONSTRUTOR
    // ==========================================

    constructor(
        scene: Phaser.Scene,
        x: number,
        y: number,
        private readonly renderScale = 0.55,
        private readonly modularRun = true
    ) {

        // Registra as animações no Phaser.
        for (
            const state of Object.keys(ANIMATIONS) as ClaytonState[]
        ) {

            const key = `clayton-${state}`;

            // Evita registrar novamente uma animação
            // quando uma partida é reiniciada.
            if (!scene.anims.exists(key)) {

                const config = ANIMATIONS[state];

                scene.anims.create({

                    key,

                    frames: scene.anims.generateFrameNumbers(
                        key,
                        {
                            start: 0,
                            end: config.count - 1
                        }
                    ),

                    frameRate: config.frameRate,

                    repeat: config.repeat
                });
            }
        }


        // ==========================================
        // CONTAINER PRINCIPAL
        // ==========================================

        // Agrupa todos os elementos visuais,
        // permitindo movimentá-los em conjunto.
        this.container = scene.add.container(x, y);

        this.container.setScale(renderScale);


        // ==========================================
        // RODA TRASEIRA
        // ==========================================

        this.rearWheel = scene.add.sprite(
            -53,
            -25,
            'clayton-rear-wheel',
            0
        );

        this.rearWheel.setDisplaySize(54, 54);


        // ==========================================
        // RODA DIANTEIRA
        // ==========================================

        this.frontWheel = scene.add.sprite(
            51,
            -25,
            'clayton-front-wheel',
            0
        );

        this.frontWheel.setDisplaySize(54, 54);


        // ==========================================
        // CORPO DO CLAYTON E MOTOCICLETA
        // ==========================================

        const body = scene.add.image(
            0,
            0,
            'clayton-body'
        );

        body.setOrigin(ORIGIN_X, ORIGIN_Y);


        // ==========================================
        // MONTAGEM DA MOTOCICLETA
        // ==========================================

        // A ordem dos elementos determina a sobreposição.
        // As rodas são desenhadas atrás da carenagem.
        this.rig = scene.add.container(
            0,
            0,
            [
                this.rearWheel,
                this.frontWheel,
                body
            ]
        );


        // ==========================================
        // ANIMAÇÕES ESPECIAIS
        // ==========================================

        // Utilizamos sprites completos para representar
        // pulos, quedas, dash e colisões.

        this.actions = scene.add.sprite(
            0,
            0,
            'clayton-run',
            0
        );

        this.actions.setOrigin(ORIGIN_X, ORIGIN_Y);


        // Adiciona as duas representações ao container.
        this.container.add([
            this.rig,
            this.actions
        ]);

        // Clayton começa correndo.
        this.setState('run');
    }


    // ==========================================
    // ALTERAÇÃO DE ESTADO
    // ==========================================

    setState(state: ClaytonState): void {

        // Evita reiniciar a mesma animação
        // a cada execução do update().
        if (state === this.state) {
            return;
        }

        this.state = state;

        // Utiliza a motocicleta modular durante a corrida.
        const useRig =
            state === 'run' && this.modularRun;

        // Alterna entre as representações visuais.
        this.rig.setVisible(useRig);

        this.actions.setVisible(!useRig);

        if (useRig) {

            // Interrompe as animações especiais.
            this.actions.stop();

        } else {

            // Executa a animação correspondente ao estado.
            this.actions.play(`clayton-${state}`);

        }
    }


    // ==========================================
    // UPDATE
    // ==========================================

    update(
        x: number,
        groundContactY: number,
        speed: number,
        state: ClaytonState,
        delta: number
    ): void {

        // Sincroniza o visual com o corpo físico
        // controlado pelo Game.ts.
        this.container.setPosition(
            x,
            groundContactY
        );

        // Atualiza o estado visual.
        this.setState(state);


        // ==========================================
        // ROTAÇÃO DAS RODAS
        // ==========================================

        if (state === 'run' && this.modularRun) {

            // Raio aproximado da roda em pixels,
            // considerando a escala do personagem.
            const radius = 25 * this.renderScale;

            // Circunferência da roda.
            const circumference = 2 * Math.PI * radius;

            // Calcula quantos quadros devem avançar
            // considerando a distância percorrida.
            //
            // Cada ciclo contém oito quadros.

            this.wheelPhase = (

                this.wheelPhase +

                8 *
                Math.max(0, speed) *
                (delta / 1000) /
                circumference

            ) % 8;

            // Determina o quadro atual.
            const frame = Math.floor(this.wheelPhase);

            // Atualiza as duas rodas.
            this.rearWheel.setFrame(frame);
            this.frontWheel.setFrame(frame);
        }
    }


    // ==========================================
    // DESTRUIÇÃO DO OBJETO
    // ==========================================

    destroy(): void {

        // Remove o container e seus elementos visuais.
        this.container.destroy();
    }
}