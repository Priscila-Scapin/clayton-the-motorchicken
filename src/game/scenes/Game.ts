import * as Phaser from 'phaser';

import { PowerUpManager } from '../powerups/PowerUpManager';
import { VilainsManager } from '../enemies/VilainManager';
import { ObstacleManager } from '../obstacles/ObstacleManager';

import { MobileControls } from '../controls/mobileControls';

import { ClaytonVisual } from '../visuals/claytonVisuals';
import type { ClaytonState } from '../visuals/claytonVisuals';

import { DesertBgVisuals } from '../visuals/desertBgVisuals';
import { HUDVisuals } from '../visuals/hudVisuals';

import {
    preloadPowerUps,
    createPowerUpAnimations,
    PowerUpEffectsVisual
} from '../visuals/powerUpVisuals';


export class Game extends Phaser.Scene {

    // ==========================================
    // PERSONAGEM
    // ==========================================

    private player!: Phaser.GameObjects.Rectangle;

    private claytonVisual!: ClaytonVisual;

    private readonly playerX: number = 150;


    // ==========================================
    // CONTROLES
    // ==========================================

    private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;

    private spaceKey!: Phaser.Input.Keyboard.Key;

    private xKey!: Phaser.Input.Keyboard.Key;

    private mobileControls!: MobileControls;


    // ==========================================
    // CONTROLE DE PULO
    // ==========================================

    private jumpCount: number = 0;

    private readonly maxJumps: number = 2;

    private readonly jumpVelocity: number = -520;

    private readonly maxJumpHoldTime: number = 180;

    private jumpHoldTime: number = 0;

    private readonly jumpHoldAcceleration: number = -1200;


    // ==========================================
    // DASH
    // ==========================================

    private isDashing: boolean = false;

    private dashRemaining: number = 0;

    private readonly dashDuration: number = 400;

    private readonly dashSpeed: number = 750;

    private isDashReturning: boolean = false;

    private readonly dashReturnSpeed: number = 900;


    // ==========================================
    // CENÁRIO
    // ==========================================

    private desertBgVisuals!: DesertBgVisuals;


    // ==========================================
    // OBSTÁCULOS
    // ==========================================

    private obstacleManager!: ObstacleManager;


    // ==========================================
    // POWER-UPS
    // ==========================================

    private powerUpManager!: PowerUpManager;

    private powerUpEffectsVisual!: PowerUpEffectsVisual;

    private effectiveSpeed: number = 260;

    private collectibleDistance: number = 0;

    private readonly collectibleSpawnDistance: number = 1600;


    // ==========================================
    // VILÕES
    // ==========================================

    private vilainsManager!: VilainsManager;


    // ==========================================
    // PROGRESSÃO
    // ==========================================

    private elapsedSeconds: number = 0;

    private readonly initialSpeed: number = 260;

    private currentSpeed: number = 260;

    private readonly acceleration: number = 1.2;

    private readonly milestoneInterval: number = 20;

    private readonly milestoneBoost: number = 45;

    private isGameOver: boolean = false;


    // ==========================================
    // HUD
    // ==========================================

    private hudVisuals!: HUDVisuals;

    private readonly claytonVisualOffsetY: number = 40;


    // ==========================================
    // CONSTRUTOR
    // ==========================================

    constructor() {

        super('Game');
    }


    // ==========================================
    // CARREGAMENTO COMPLEMENTAR DOS POWER-UPS
    // ==========================================

    preload(): void {

        const missingTextures = [

            'powerup-coin',

            'powerup-milkshake',

            'powerup-leaf',

            'powerup-fire-trail',

            'powerup-leaf-aura'

        ].some(

            key => !this.textures.exists(key)
        );


        if (missingTextures) {

            preloadPowerUps(this);
        }
    }


    // ==========================================
    // CREATE
    // ==========================================

    create() {

        const { width, height } = this.scale;


        // ==========================================
        // VALIDAÇÃO DOS POWER-UPS
        // ==========================================

        console.log('Validação dos power-ups na cena Game:');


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
        // RETOMADA DA FÍSICA
        // ==========================================

        this.physics.world.resume();


        // ==========================================
        // MÚSICA PRINCIPAL
        // ==========================================

        const mainMusic = this.sound.add(

            'main-theme',

            {

                loop: true,

                volume: 0.5
            }
        );


        mainMusic.play();


        // A música permanece ativa durante
        // a tela de Game Over.

        this.events.once(

            Phaser.Scenes.Events.SHUTDOWN,

            () => {

                mainMusic.destroy();
            }
        );


        // ==========================================
        // REINICIALIZAÇÃO DA PARTIDA
        // ==========================================

        this.elapsedSeconds = 0;

        this.currentSpeed = this.initialSpeed;

        this.effectiveSpeed = this.initialSpeed;

        this.isGameOver = false;

        this.collectibleDistance = 0;


        // Reinicia o controle de pulo.

        this.jumpCount = 0;

        this.jumpHoldTime = 0;


        // Reinicia o controle de dash.

        this.isDashing = false;

        this.dashRemaining = 0;

        this.isDashReturning = false;


        this.cameras.main.setBackgroundColor('#d9a441');


        // ==========================================
        // BACKGROUND DO DESERTO
        // ==========================================

        this.desertBgVisuals =

            new DesertBgVisuals(this);


        // ==========================================
        // ESTRADA - CORPO FÍSICO
        // ==========================================

        const ground = this.add.rectangle(

            width / 2,

            height - 40,

            width,

            80,

            0x333333
        );


        this.physics.add.existing(ground, true);

        ground.setVisible(false);


        // ==========================================
        // CLAYTON - CORPO FÍSICO
        // ==========================================

        this.player = this.add.rectangle(

            this.playerX,

            height - 80 - 35,

            50,

            70,

            0xd62828
        );


        this.physics.add.existing(this.player);


        const playerBody =

            this.player.body as Phaser.Physics.Arcade.Body;


        playerBody.setCollideWorldBounds(true);

        playerBody.setImmovable(true);

        playerBody.setVelocityX(0);


        this.physics.add.collider(

            this.player,

            ground
        );


        // ==========================================
        // ANIMAÇÕES DOS POWER-UPS
        // ==========================================

        createPowerUpAnimations(this);


        // ==========================================
        // EFEITOS VISUAIS DOS POWER-UPS
        // ==========================================

        this.powerUpEffectsVisual =

            new PowerUpEffectsVisual(this);


        // ==========================================
        // REPRESENTAÇÃO VISUAL DO CLAYTON
        // ==========================================

        this.player.setVisible(false);


        this.claytonVisual = new ClaytonVisual(

            this,

            playerBody.x + playerBody.width / 2,

            playerBody.bottom - this.claytonVisualOffsetY,

            0.55
        );


        // ==========================================
        // CONTROLES DE TECLADO
        // ==========================================

        this.cursors =

            this.input.keyboard!.createCursorKeys();


        this.spaceKey =

            this.input.keyboard!.addKey(

                Phaser.Input.Keyboard.KeyCodes.SPACE
            );


        this.xKey =

            this.input.keyboard!.addKey(

                Phaser.Input.Keyboard.KeyCodes.X
            );


        // ==========================================
        // GERENCIADOR DE POWER-UPS
        // ==========================================

        this.powerUpManager = new PowerUpManager(

            this,

            this.player
        );


        // ==========================================
        // COLETÁVEIS INICIAIS
        // ==========================================

        // Gera uma sequência inicial de moedas.

        for (let i = 0; i < 3; i++) {

            this.powerUpManager.spawn(

                'coin',

                width + 70 + i * 55,

                height - 190
            );
        }


        // Milk-shake inicial.

        this.powerUpManager.spawn(

            'milkshake',

            width + 300,

            height - 190
        );


        // Folhinha inicial.

        this.powerUpManager.spawn(

            'leaf',

            width + 650,

            height - 190
        );


        // ==========================================
        // GERENCIADOR DE OBSTÁCULOS
        // ==========================================

        this.obstacleManager = new ObstacleManager(

            this,

            this.player,

            {

                isInvincible: () =>

                    this.powerUpManager.isInvincible,


                onPlayerHit: () =>

                    this.endGame()
            }
        );


        // ==========================================
        // GERENCIADOR DE VILÕES
        // ==========================================

        this.vilainsManager = new VilainsManager(

            this,

            this.player,

            {

                // Reconhece o dash manual e o Super Dash.

                isDashing: () =>

                    this.isDashing ||

                    this.powerUpManager.isSuperDashActive,


                onPlayerHit: () =>

                    this.endGame(),


                onVilainDefeated: () => {

                    console.log('Vilão derrotado!');
                }
            }
        );


        // ==========================================
        // HUD
        // ==========================================

        this.hudVisuals = new HUDVisuals(this);


        // ==========================================
        // NOVO: CONTROLES MOBILE
        // ==========================================

        // O módulo identifica automaticamente
        // se o dispositivo possui interface de toque.

        this.mobileControls =

            new MobileControls(this);


        console.log(

            'Controles mobile ativos:',

            this.mobileControls.enabled
        );


        this.updateHUD();
    }


    // ==========================================
    // UPDATE
    // ==========================================

    update(

        _time: number,

        delta: number

    ) {


        if (this.isGameOver) {

            return;
        }


        const deltaSeconds = delta / 1000;


        // ==========================================
        // TEMPO SOBREVIVIDO
        // ==========================================

        this.elapsedSeconds += deltaSeconds;


        // ==========================================
        // DIFICULDADE
        // ==========================================

        this.updateDifficulty();


        // ==========================================
        // POWER-UPS
        // ==========================================

        this.effectiveSpeed = this.powerUpManager.update(

            delta,

            this.currentSpeed
        );


        this.updateCollectibleSpawns(deltaSeconds);


        // ==========================================
        // DASH
        // ==========================================

        this.updateDash(delta);


        // ==========================================
        // MOVIMENTO DO BACKGROUND
        // ==========================================

        this.desertBgVisuals.update(

            delta,

            this.effectiveSpeed
        );


        // ==========================================
        // ATUALIZAÇÃO DOS OBSTÁCULOS
        // ==========================================

        this.obstacleManager.update(

            deltaSeconds,

            this.effectiveSpeed
        );


        // ==========================================
        // ATUALIZAÇÃO DOS VILÕES
        // ==========================================

        this.vilainsManager.update(

            deltaSeconds,

            this.effectiveSpeed
        );


        // ==========================================
        // VERIFICAÇÃO DE GAME OVER
        // ==========================================

        if (this.isGameOver) {

            return;
        }


        // ==========================================
        // MOVIMENTO DO CLAYTON
        // ==========================================

        const playerBody =

            this.player.body as Phaser.Physics.Arcade.Body;


        playerBody.setAccelerationX(0);


        // Durante o dash manual,
        // Clayton avança horizontalmente.

        if (this.isDashing) {

            playerBody.setVelocityX(this.dashSpeed);
        }


        // Após o dash manual retorna
        // à posição original.

        else if (this.isDashReturning) {

            const targetX =

                this.playerX - this.player.width / 2;


            const distance =

                targetX - playerBody.x;


            const movement =

                this.dashReturnSpeed * deltaSeconds;


            if (Math.abs(distance) <= movement) {

                playerBody.x = targetX;

                playerBody.setVelocityX(0);

                this.isDashReturning = false;

            } else {

                playerBody.setVelocityX(

                    Math.sign(distance) *

                    this.dashReturnSpeed
                );
            }
        }


        // Movimento normal e Super Dash.

        else {

            playerBody.setVelocityX(0);

            playerBody.x =

                this.playerX - this.player.width / 2;
        }


        // ==========================================
        // PULO PELO TECLADO
        // ==========================================

        const upPressed =

            Phaser.Input.Keyboard.JustDown(

                this.cursors.up!
            );


        const spacePressed =

            Phaser.Input.Keyboard.JustDown(

                this.spaceKey
            );


        // ==========================================
        // NOVO: PULO PELO TOUCHSCREEN
        // ==========================================

        const mobileJumpPressed =

            this.mobileControls.consumeJumpPressed();


        // Combina teclado e controles mobile.

        const jumpPressed =

            upPressed ||

            spacePressed ||

            mobileJumpPressed;


        // Também permite manter o botão de toque
        // pressionado para prolongar o salto.

        const jumpHeld =

            this.cursors.up!.isDown ||

            this.spaceKey.isDown ||

            this.mobileControls.isJumpHeld;


        // ==========================================
        // RECUPERAÇÃO DOS PULOS
        // ==========================================

        if (playerBody.blocked.down) {

            this.jumpCount = 0;

            this.jumpHoldTime = 0;
        }


        // ==========================================
        // PULO E DOUBLE JUMP
        // ==========================================

        if (

            jumpPressed &&

            this.jumpCount < this.maxJumps
        ) {

            this.jumpCount++;

            playerBody.setVelocityY(this.jumpVelocity);

            this.jumpHoldTime = 0;

            playerBody.setAccelerationY(0);
        }


        // ==========================================
        // ALTURA VARIÁVEL DO SALTO
        // ==========================================

        if (

            jumpHeld &&

            this.jumpCount > 0 &&

            playerBody.velocity.y < 0 &&

            this.jumpHoldTime < this.maxJumpHoldTime
        ) {

            playerBody.setAccelerationY(

                this.jumpHoldAcceleration
            );


            this.jumpHoldTime = Math.min(

                this.jumpHoldTime + delta,

                this.maxJumpHoldTime
            );

        } else {

            playerBody.setAccelerationY(0);
        }


        // ==========================================
        // ATUALIZAÇÃO VISUAL DO CLAYTON
        // ==========================================

        this.updateClaytonVisual(delta);


        // ==========================================
        // HUD
        // ==========================================

        this.updateHUD();
    }


    // ==========================================
    // CONTROLE DAS ANIMAÇÕES DO CLAYTON
    // ==========================================

    private updateClaytonVisual(

        delta: number

    ): void {

        const playerBody =

            this.player.body as Phaser.Physics.Arcade.Body;


        // Estado visual padrão.

        let state: ClaytonState = 'run';


        const isGrounded =

            playerBody.blocked.down ||

            playerBody.touching.down;


        // ==========================================
        // SELEÇÃO DO ESTADO VISUAL
        // ==========================================

        if (this.isGameOver) {

            state = 'crash';

        } else if (

            this.isDashing ||

            this.powerUpManager.isSuperDashActive

        ) {

            state = 'dash';

        } else if (playerBody.velocity.y < 0) {

            state = 'jump';

        } else if (!isGrounded) {

            state = 'fall';
        }


        // ==========================================
        // ATUALIZAÇÃO DO PERSONAGEM
        // ==========================================

        this.claytonVisual.update(

            playerBody.x + playerBody.width / 2,

            playerBody.bottom - this.claytonVisualOffsetY,

            this.effectiveSpeed,

            state,

            delta
        );


        // ==========================================
        // EFEITOS VISUAIS DOS POWER-UPS
        // ==========================================

        if (this.isGameOver) {

            this.powerUpEffectsVisual.hide();

        } else {

            this.powerUpEffectsVisual.update(

                playerBody.x + playerBody.width / 2,

                playerBody.bottom - this.claytonVisualOffsetY,

                this.powerUpManager.isSuperDashActive,

                this.powerUpManager.isLeafVisualActive
            );
        }
    }


    // ==========================================
    // CONTROLE DO DASH
    // ==========================================

    private updateDash(

        delta: number

    ): void {


        // ==========================================
        // DASH PELO TECLADO
        // ==========================================

        const keyboardDashPressed =

            Phaser.Input.Keyboard.JustDown(this.xKey);


        // ==========================================
        // NOVO: DASH PELO TOUCHSCREEN
        // ==========================================

        const mobileDashPressed =

            this.mobileControls.consumeDashPressed();


        // Combina os dois tipos de controle.

        const dashPressed =

            keyboardDashPressed ||

            mobileDashPressed;


        // ==========================================
        // SUPER DASH
        // ==========================================

        if (this.powerUpManager.isSuperDashActive) {

            // Encerra um eventual dash manual.

            if (this.isDashing) {

                this.endDash();
            }

            return;
        }


        // ==========================================
        // DASH MANUAL
        // ==========================================

        if (

            dashPressed &&

            !this.isDashing &&

            !this.isDashReturning
        ) {

            this.isDashing = true;

            this.dashRemaining = this.dashDuration;


            // Preserva as configurações originais.

            this.player.setFillStyle(0xffd700);

            this.player.setScale(1.2, 0.85);

            this.player.setAngle(8);
        }


        if (!this.isDashing) {

            return;
        }


        this.dashRemaining -= delta;


        if (this.dashRemaining <= 0) {

            this.endDash();
        }
    }


    // ==========================================
    // FINALIZAÇÃO DO DASH MANUAL
    // ==========================================

    private endDash(): void {

        if (!this.isDashing) {

            return;
        }


        this.isDashing = false;

        this.dashRemaining = 0;


        // Restaura a aparência original.

        this.player.setFillStyle(0xd62828);

        this.player.setScale(1, 1);

        this.player.setAngle(0);


        // Inicia o retorno à posição original.

        this.isDashReturning = true;
    }


    // ==========================================
    // GERAÇÃO CONTÍNUA DOS COLETÁVEIS
    // ==========================================

    private updateCollectibleSpawns(

        deltaSeconds: number

    ): void {


        this.collectibleDistance +=

            this.effectiveSpeed * deltaSeconds;


        while (

            this.collectibleDistance >=

            this.collectibleSpawnDistance
        ) {

            this.collectibleDistance -=

                this.collectibleSpawnDistance;


            const x = this.scale.width + 64;

            const y = this.scale.height - 190;


            const roll = Phaser.Math.Between(1, 100);


            // ==========================================
            // MOEDAS - 70%
            // ==========================================

            if (roll <= 70) {

                for (let i = 0; i < 3; i++) {

                    this.powerUpManager.spawn(

                        'coin',

                        x + i * 55,

                        y
                    );
                }
            }


            // ==========================================
            // MILK-SHAKE - 15%
            // ==========================================

            else if (roll <= 85) {

                this.powerUpManager.spawn(

                    'milkshake',

                    x,

                    y
                );
            }


            // ==========================================
            // FOLHINHA - 15%
            // ==========================================

            else {

                this.powerUpManager.spawn(

                    'leaf',

                    x,

                    y
                );
            }
        }
    }


    // ==========================================
    // PROGRESSÃO DA DIFICULDADE
    // ==========================================

    private updateDifficulty(): void {

        const milestones = Math.floor(

            this.elapsedSeconds /

            this.milestoneInterval
        );


        const continuousIncrease =

            this.elapsedSeconds *

            this.acceleration;


        const milestoneIncrease =

            milestones *

            this.milestoneBoost;


        // Velocidade cresce sem limite máximo.

        this.currentSpeed =

            this.initialSpeed +

            continuousIncrease +

            milestoneIncrease;
    }


    // ==========================================
    // FINALIZAÇÃO DA PARTIDA
    // ==========================================

    private endGame(): void {


        if (this.isGameOver) {

            return;
        }


        this.isGameOver = true;


        // ==========================================
        // NOVO: ENCERRAMENTO DOS CONTROLES MOBILE
        // ==========================================

        // Remove os botões e impede novos comandos
        // durante a tela de Game Over.
        //
        // Os controles serão recriados no TRY AGAIN.

        this.mobileControls.destroy();


        // ==========================================
        // INTERRUPÇÃO DA FÍSICA
        // ==========================================

        this.physics.world.pause();


        const playerBody =

            this.player.body as Phaser.Physics.Arcade.Body;


        playerBody.setAccelerationY(0);


        // ==========================================
        // ENCERRAMENTO DO DASH
        // ==========================================

        this.isDashing = false;

        this.isDashReturning = false;

        this.dashRemaining = 0;


        // Restaura a aparência original.

        this.player.setFillStyle(0xd62828);

        this.player.setScale(1, 1);

        this.player.setAngle(0);


        // Interrompe o movimento horizontal.

        playerBody.setVelocityX(0);


        // ==========================================
        // ANIMAÇÃO DE COLISÃO
        // ==========================================

        this.updateClaytonVisual(0);


        // ==========================================
        // ATUALIZAÇÃO FINAL DO HUD
        // ==========================================

        this.updateHUD();


        // ==========================================
        // ABERTURA DA TELA DE GAME OVER
        // ==========================================

        this.time.delayedCall(350, () => {


            // Abre a tela de Game Over.

            this.scene.launch(

                'GameOver',

                {

                    elapsedSeconds: this.elapsedSeconds,

                    speed: this.effectiveSpeed
                }
            );


            this.scene.bringToTop('GameOver');


            // Pausa a partida, mantendo a música.

            this.scene.pause('Game');
        });
    }


    // ==========================================
    // ATUALIZAÇÃO DO HUD
    // ==========================================

    private updateHUD(): void {

        this.hudVisuals.update(

            this.elapsedSeconds,

            this.effectiveSpeed,

            this.powerUpManager.coinCount
        );
    }
}