import * as Phaser from 'phaser';


// ==========================================
// CONFIGURAÇÕES DO PARALLAX
// ==========================================

const BACKGROUND_SCALE = 2;

const ROAD_HEIGHT = 80;

const LAYERS = [

    {
        key: 'desert-mountains-far',
        file: 'mountains-far.png',
        height: 112,
        speed: 0.12,
        offsetX: 180,
        depth: -4
    },

    {
        key: 'desert-canyon',
        file: 'canyon.png',
        height: 184,
        speed: 0.35,
        offsetX: 32,
        depth: -3
    },

    {
        key: 'desert-vegetation',
        file: 'desert-vegetation.png',
        height: 80,
        speed: 0.65,
        offsetX: 50,
        depth: -2
    },

    {
        key: 'desert-road',
        file: 'road.png',
        height: 40,
        speed: 1,
        offsetX: 0,
        depth: -1
    }

];


// ==========================================
// CARREGAMENTO DOS ASSETS
// ==========================================

export function preloadDesert(scene: Phaser.Scene): void {

    // Céu estático.
    scene.load.image(
        'desert-sky',
        'background/sky.png'
    );

    // Carrega todas as camadas móveis.
    for (const layer of LAYERS) {

        scene.load.image(
            layer.key,
            `background/${layer.file}`
        );
    }
}


// ==========================================
// TIPAGEM DAS CAMADAS
// ==========================================

interface ParallaxLayer {

    sprite: Phaser.GameObjects.TileSprite;

    speed: number;

    textureWidth: number;
}


// ==========================================
// CLASSE RESPONSÁVEL PELO CENÁRIO
// ==========================================

export class DesertBgVisuals {

    // Céu estático.
    private readonly sky: Phaser.GameObjects.Image;

    // Camadas que serão movimentadas.
    private readonly layers: ParallaxLayer[] = [];


    // ==========================================
    // CONSTRUTOR
    // ==========================================

    constructor(scene: Phaser.Scene) {

        const { width, height } = scene.scale;

        // Altura da superfície da estrada.
        const groundY = height - ROAD_HEIGHT;


        // ==========================================
        // CÉU
        // ==========================================

        this.sky = scene.add.image(
            0,
            0,
            'desert-sky'
        );

        this.sky
            .setOrigin(0, 0)
            .setDisplaySize(width, height)
            .setDepth(-5);


        // ==========================================
        // CAMADAS DO PARALLAX
        // ==========================================

        for (const config of LAYERS) {

            const isRoad =
                config.key === 'desert-road';

            // A estrada fica abaixo da superfície.
            // As outras camadas terminam nessa superfície.
            const y = isRoad
                ? groundY
                : groundY - config.height * BACKGROUND_SCALE;

            // Cria uma textura capaz de se repetir
            // horizontalmente de forma contínua.
            const sprite = scene.add.tileSprite(
                0,
                y,
                width / BACKGROUND_SCALE,
                config.height,
                config.key
            );

            sprite
                .setOrigin(0, 0)
                .setScale(BACKGROUND_SCALE)
                .setDepth(config.depth);

            // Posição inicial da textura.
            sprite.tilePositionX = config.offsetX;

            // Armazena a camada para atualizações futuras.
            this.layers.push({
                sprite,
                speed: config.speed,
                textureWidth: sprite.frame.width
            });
        }
    }


    // ==========================================
    // MOVIMENTO DO PARALLAX
    // ==========================================

    update(delta: number, effectiveSpeed: number): void {

        // Converte milissegundos para segundos.
        const deltaSeconds = delta / 1000;

        // Calcula a distância percorrida.
        const distance = effectiveSpeed * deltaSeconds;

        // Atualiza cada camada proporcionalmente.
        for (const layer of this.layers) {

            layer.sprite.tilePositionX = (

                layer.sprite.tilePositionX +

                (distance * layer.speed) / BACKGROUND_SCALE

            ) % layer.textureWidth;
        }
    }


    // ==========================================
    // DESTRUIÇÃO DOS OBJETOS
    // ==========================================

    destroy(): void {

        this.sky.destroy();

        for (const layer of this.layers) {

            layer.sprite.destroy();
        }

        this.layers.length = 0;
    }
}