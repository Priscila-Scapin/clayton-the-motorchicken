import { Scene } from 'phaser';

import { preloadClayton } from '../visuals/claytonVisuals';
import { preloadDesert } from '../visuals/desertBgVisuals';
import { preloadHUD } from '../visuals/hudVisuals';
import { preloadGameOver } from '../visuals/gameOverVisuals';
import { preloadObstacles } from '../visuals/obstacleVisuals';
import { preloadVilains } from '../visuals/vilainVisuals';
import { preloadPowerUps } from '../visuals/powerUpVisuals';


export class Preloader extends Scene {

    constructor() {

        super('Preloader');
    }


    // ==========================================
    // INICIALIZAÇÃO
    // ==========================================

    init() {

        const { width, height } = this.scale;


        // ==========================================
        // COR DE FUNDO
        // ==========================================

        this.cameras.main.setBackgroundColor('#0f0f0f');


        // ==========================================
        // LOGO DA CAIPORA LAB
        // ==========================================

        // Imagem previamente carregada na cena Boot.

        const logo = this.add.image(
            width / 2,
            height / 2 - 60,
            'studio-logo'
        );


        // Define a origem no centro da imagem.

        logo.setOrigin(0.5);


        // Redimensiona a logo preservando
        // suas proporções originais.

        const logoScale = Math.min(
            420 / logo.width,
            420 / logo.height
        );

        logo.setScale(logoScale);


        // ==========================================
        // CONFIGURAÇÕES DA BARRA DE PROGRESSO
        // ==========================================

        const barWidth = 280;

        const barHeight = 6;

        const barX = (width - barWidth) / 2;

        const barY = height / 2 + 200;


        // ==========================================
        // FUNDO DA BARRA DE PROGRESSO
        // ==========================================

        this.add.rectangle(
            width / 2,
            barY,
            barWidth,
            barHeight,
            0xffffff,
            0.15
        );


        // ==========================================
        // PREENCHIMENTO DA BARRA
        // ==========================================

        const bar = this.add.rectangle(
            barX,
            barY,
            barWidth,
            barHeight,
            0xffffff
        );


        // Define a origem horizontal à esquerda.

        bar.setOrigin(0, 0.5);


        // A barra começa vazia.

        bar.setScale(0, 1);


        // ==========================================
        // ATUALIZAÇÃO DO PROGRESSO
        // ==========================================

        this.load.on('progress', (progress: number) => {

            bar.setScale(progress, 1);

        });
    }


    // ==========================================
    // CARREGAMENTO DOS ASSETS
    // ==========================================

    preload() {

        // Define a pasta-base dos assets.

        this.load.setPath('assets');


        // ==========================================
        // ASSETS DO MENU
        // ==========================================

        this.load.image(
            'menu-background',
            'main-menu-bg.png'
        );


        // ==========================================
        // ESTADOS DO BOTÃO PLAY
        // ==========================================

        this.load.image(
            'menu-normal-button',
            'start-button.png'
        );

        this.load.image(
            'menu-pressed-button',
            'start-button-pressed.png'
        );


        // ==========================================
        // ÁUDIO DO MENU
        // ==========================================

        this.load.audio(
            'menu-theme',
            'audio/menu-theme.mp3'
        );


        // ==========================================
        // MÚSICA PRINCIPAL DO JOGO
        // ==========================================

        // Permanece ativa durante a partida
        // e durante o Game Over até o TRY AGAIN.

        this.load.audio(
            'main-theme',
            'audio/main-theme.mp3'
        );


        // ==========================================
        // ÁUDIO DA EXPLOSÃO
        // ==========================================

        // Reproduzido durante a colisão
        // com os obstáculos.

        this.load.audio(
            'obstacle-explosion',
            'audio/explosion.mp3'
        );


        // ==========================================
        // ÁUDIO DA MOEDA
        // ==========================================

        // Reproduzido ao coletar uma moeda.

        this.load.audio(
            'coin-sound',
            'audio/coin.mp3'
        );


        // ==========================================
        // ÁUDIO DA FOLHINHA
        // ==========================================

        // Reproduzido ao ativar a desaceleração.

        this.load.audio(
            'leaf-sound',
            'audio/leaf.mp3'
        );


        // ==========================================
        // ÁUDIO DO MILK-SHAKE
        // ==========================================

        // Reproduzido ao ativar o Super Dash.

        this.load.audio(
            'milkshake-sound',
            'audio/milkshake.mp3'
        );


        // ==========================================
        // ASSETS DO CLAYTON
        // ==========================================

        preloadClayton(this);


        // ==========================================
        // ASSETS DO BACKGROUND
        // ==========================================

        // Carrega as cinco camadas do cenário:
        //
        // - Céu.
        // - Montanhas distantes.
        // - Cânion.
        // - Vegetação.
        // - Estrada.

        preloadDesert(this);


        // ==========================================
        // ASSETS DO HUD
        // ==========================================

        // Carrega:
        //
        // - Ícone do cronômetro.
        // - Ícone do velocímetro.
        // - Ícone da moeda.
        // - Fonte bitmap.
        // - Metadados XML da fonte.

        preloadHUD(this);


        // ==========================================
        // ASSETS DO GAME OVER
        // ==========================================

        // Carrega:
        //
        // - Placa de madeira.
        // - Botão TRY AGAIN normal.
        // - Botão TRY AGAIN pressionado.

        preloadGameOver(this);


        // ==========================================
        // ASSETS DOS OBSTÁCULOS
        // ==========================================

        // Carrega as sprite sheets de:
        //
        // - Caixote.
        // - Tambor.
        // - Cacto.
        // - Pedras.

        preloadObstacles(this);


        // ==========================================
        // ASSETS DOS VILÕES
        // ==========================================

        // Carrega as animações de:
        //
        // - Lagarto.
        // - Abutre.
        // - Extraterrestre.

        preloadVilains(this);


        // ==========================================
        // ASSETS DOS POWER-UPS
        // ==========================================

        // Carrega as cinco sprite sheets:
        //
        // - Moeda.
        // - Milk-shake.
        // - Folhinha.
        // - Rastro de fogo.
        // - Aura verde.

        preloadPowerUps(this);
    }


    // ==========================================
    // FINALIZAÇÃO DO CARREGAMENTO
    // ==========================================

    create() {

        console.log(
            'Suporte a áudio:',
            this.sys.game.device.audio
        );


        // ==========================================
        // VALIDAÇÃO DA LOGO DO ESTÚDIO
        // ==========================================

        console.log(
            'Logo Caipora Lab:',
            this.textures.exists('studio-logo')
        );


        // ==========================================
        // VALIDAÇÃO DOS ASSETS DE ÁUDIO
        // ==========================================

        console.log('Validação dos áudios:');

        console.table({

            menuTheme:
                this.cache.audio.exists('menu-theme'),

            mainTheme:
                this.cache.audio.exists('main-theme'),

            explosion:
                this.cache.audio.exists('obstacle-explosion'),

            coin:
                this.cache.audio.exists('coin-sound'),

            leaf:
                this.cache.audio.exists('leaf-sound'),

            milkshake:
                this.cache.audio.exists('milkshake-sound')
        });


        // ==========================================
        // VALIDAÇÃO DOS ASSETS DO CLAYTON
        // ==========================================

        console.table({

            body:
                this.textures.exists('clayton-body'),

            run:
                this.textures.exists('clayton-run'),

            jump:
                this.textures.exists('clayton-jump'),

            fall:
                this.textures.exists('clayton-fall'),

            dash:
                this.textures.exists('clayton-dash'),

            crash:
                this.textures.exists('clayton-crash'),

            rearWheel:
                this.textures.exists('clayton-rear-wheel'),

            frontWheel:
                this.textures.exists('clayton-front-wheel')
        });


        // ==========================================
        // VALIDAÇÃO DOS ASSETS DO CENÁRIO
        // ==========================================

        console.table({

            sky:
                this.textures.exists('desert-sky'),

            mountains:
                this.textures.exists('desert-mountains-far'),

            canyon:
                this.textures.exists('desert-canyon'),

            vegetation:
                this.textures.exists('desert-vegetation'),

            road:
                this.textures.exists('desert-road')
        });


        // ==========================================
        // VALIDAÇÃO DOS ASSETS DO HUD
        // ==========================================

        console.table({

            timerIcon:
                this.textures.exists('hud-timer'),

            speedIcon:
                this.textures.exists('hud-speed'),

            coinIcon:
                this.textures.exists('hud-coin'),

            fontTexture:
                this.textures.exists('hud-font'),

            bitmapFont:
                this.cache.bitmapFont.exists('hud-font')
        });


        // ==========================================
        // VALIDAÇÃO DOS ASSETS DO GAME OVER
        // ==========================================

        console.table({

            gameOverPanel:
                this.textures.exists('game-over-panel'),

            retryNormal:
                this.textures.exists('try-again-normal'),

            retryPressed:
                this.textures.exists('try-again-pressed')
        });


        // ==========================================
        // VALIDAÇÃO DOS ASSETS DOS OBSTÁCULOS
        // ==========================================

        console.table({

            crate:
                this.textures.exists('obstacle-crate'),

            barrel:
                this.textures.exists('obstacle-barrel'),

            cactus:
                this.textures.exists('obstacle-cactus'),

            rocks:
                this.textures.exists('obstacle-rocks')
        });


        // ==========================================
        // VALIDAÇÃO DOS ASSETS DOS VILÕES
        // ==========================================

        console.table({

            // Lagarto.

            lizardMove:
                this.textures.exists('vilain-lizard-move'),

            lizardAttack:
                this.textures.exists('vilain-lizard-attack'),

            lizardDefeat:
                this.textures.exists('vilain-lizard-defeat'),


            // Abutre.

            vultureMove:
                this.textures.exists('vilain-vulture-move'),

            vultureAttack:
                this.textures.exists('vilain-vulture-attack'),

            vultureDefeat:
                this.textures.exists('vilain-vulture-defeat'),


            // Extraterrestre.

            alienMove:
                this.textures.exists('vilain-alien-move'),

            alienAttack:
                this.textures.exists('vilain-alien-attack'),

            alienDefeat:
                this.textures.exists('vilain-alien-defeat')
        });


        // ==========================================
        // VALIDAÇÃO DOS ASSETS DOS POWER-UPS
        // ==========================================

        console.log('Validação dos power-ups:');

        console.table({

            coin:
                this.textures.exists('powerup-coin'),

            milkshake:
                this.textures.exists('powerup-milkshake'),

            leaf:
                this.textures.exists('powerup-leaf'),

            fireTrail:
                this.textures.exists('powerup-fire-trail'),

            leafAura:
                this.textures.exists('powerup-leaf-aura')
        });


        // ==========================================
        // INICIALIZAÇÃO DO MENU PRINCIPAL
        // ==========================================

        this.scene.start('MainMenu');
    }
}