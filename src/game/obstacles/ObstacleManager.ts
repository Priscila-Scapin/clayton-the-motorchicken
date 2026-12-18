import * as Phaser from 'phaser';

import {
    OBSTACLE_TYPES,
    ObstacleVisual,
    createObstacleAnimations
} from '../visuals/obstacleVisuals';

import type {
    ObstacleType
} from '../visuals/obstacleVisuals';


// ==========================================
// CONTRATO DE COMUNICAÇÃO COM O GAME
// ==========================================

interface ObstacleManagerOptions {

    isInvincible: () => boolean;

    onPlayerHit: () => void;
}


// ==========================================
// REPRESENTAÇÃO DE UM OBSTÁCULO
// ==========================================

interface ManagedObstacle {

    type: ObstacleType;

    hitbox: Phaser.GameObjects.Rectangle;

    visual: ObstacleVisual;

    collider: Phaser.Physics.Arcade.Collider;
}


// ==========================================
// GERENCIADOR DE OBSTÁCULOS
// ==========================================

export class ObstacleManager {

    // Armazena os obstáculos presentes na partida.

    private readonly obstacles = new Set<ManagedObstacle>();


    // ==========================================
    // CONFIGURAÇÕES
    // ==========================================

    private readonly obstacleWidth = 45;

    private readonly obstacleHeight = 60;

    private readonly spawnDistance = 750;

    private readonly spawnOffset = 50;

    private traveledDistance = 0;

    private hasFatalCollision = false;


    // ==========================================
    // CONSTRUTOR
    // ==========================================

    constructor(
        private readonly scene: Phaser.Scene,
        private readonly player: Phaser.GameObjects.Rectangle,
        private readonly options: ObstacleManagerOptions
    ) {

        // Registra as animações dos quatro obstáculos.

        createObstacleAnimations(this.scene);


        // Limpa as referências ao encerrar a cena.
        // O Phaser gerencia a destruição dos objetos
        // físicos e visuais durante o encerramento.

        this.scene.events.once(
            Phaser.Scenes.Events.SHUTDOWN,
            () => {

                this.obstacles.clear();

            }
        );
    }


    // ==========================================
    // ATUALIZAÇÃO DOS OBSTÁCULOS
    // ==========================================

    public update(
        deltaSeconds: number,
        effectiveSpeed: number
    ): void {

        if (this.hasFatalCollision) {
            return;
        }


        // ==========================================
        // DISTÂNCIA PERCORRIDA
        // ==========================================

        this.traveledDistance +=
            effectiveSpeed * deltaSeconds;


        // ==========================================
        // GERAÇÃO DE OBSTÁCULOS
        // ==========================================

        if (this.traveledDistance >= this.spawnDistance) {

            this.spawn(effectiveSpeed);

            this.traveledDistance = 0;
        }


        // ==========================================
        // MOVIMENTAÇÃO DOS OBSTÁCULOS
        // ==========================================

        for (const obstacle of this.obstacles) {

            // A animação de destruição continua
            // acompanhando o movimento do cenário.

            if (obstacle.visual.destroying) {

                const sprite = obstacle.visual.sprite;

                obstacle.visual.setPosition(
                    sprite.x - effectiveSpeed * deltaSeconds,
                    sprite.y
                );

                continue;
            }


            const body =
                obstacle.hitbox.body as Phaser.Physics.Arcade.Body;


            // Atualiza a velocidade do corpo físico.

            body.setVelocityX(-effectiveSpeed);


            // Sincroniza a representação visual
            // com o corpo físico do obstáculo.

            obstacle.visual.setPosition(
                body.x + body.width / 2,
                body.bottom
            );


            // Remove obstáculos que saíram da tela.

            if (obstacle.hitbox.x < -128) {

                this.removeObstacle(obstacle);

            }
        }
    }


    // ==========================================
    // SELEÇÃO ALEATÓRIA
    // ==========================================

    private getRandomType(): ObstacleType {

        const index = Phaser.Math.Between(
            0,
            OBSTACLE_TYPES.length - 1
        );

        return OBSTACLE_TYPES[index]!;
    }


    // ==========================================
    // CRIAÇÃO DE UM OBSTÁCULO
    // ==========================================

    private spawn(effectiveSpeed: number): void {

        const { width, height } = this.scene.scale;


        // Escolhe aleatoriamente entre:
        //
        // - Caixote
        // - Tambor
        // - Cacto
        // - Pedras

        const type = this.getRandomType();


        // Posição inicial do obstáculo.

        const x = width + this.spawnOffset;

        const groundY = height - 40;


        // ==========================================
        // CRIAÇÃO DO CORPO FÍSICO
        // ==========================================

        const hitbox = this.scene.add.rectangle(
            x,
            groundY - this.obstacleHeight / 2,
            this.obstacleWidth,
            this.obstacleHeight,
            0x795548
        );

        this.scene.physics.add.existing(hitbox);


        const body =
            hitbox.body as Phaser.Physics.Arcade.Body;


        // Impede que a gravidade afete o obstáculo.

        body.setAllowGravity(false);


        // Impede que Clayton empurre o obstáculo.

        body.setImmovable(true);


        // Define a velocidade conforme a partida.

        body.setVelocityX(-effectiveSpeed);


        // Oculta o retângulo físico.
        // A colisão permanece ativa.

        hitbox.setVisible(false);


        // ==========================================
        // REPRESENTAÇÃO VISUAL
        // ==========================================

        const visual = new ObstacleVisual(
            this.scene,
            type,
            x,
            groundY
        );


        // ==========================================
        // REGISTRO DO OBSTÁCULO E DA COLISÃO
        // ==========================================

        const obstacle: ManagedObstacle = {

            type,

            hitbox,

            visual,

            collider: this.scene.physics.add.overlap(
                this.player,
                hitbox,
                () => {

                    this.handleCollision(obstacle);

                }
            )
        };


        this.obstacles.add(obstacle);
    }


    // ==========================================
    // TRATAMENTO DE COLISÕES
    // ==========================================

    private handleCollision(
        obstacle: ManagedObstacle
    ): void {

        // Evita processar novamente um obstáculo
        // que já está sendo destruído.

        if (
            obstacle.visual.destroying ||
            this.hasFatalCollision
        ) {
            return;
        }


        // Verifica se Clayton possui imunidade.

        const isInvincible = this.options.isInvincible();


        // Inicia a destruição do obstáculo.

        this.destroyObstacle(obstacle);


        // ==========================================
        // COLISÃO COM IMUNIDADE
        // ==========================================

        // A estrela permite destruir o obstáculo
        // sem encerrar a partida.

        if (isInvincible) {
            return;
        }


        // ==========================================
        // COLISÃO FATAL
        // ==========================================

        // Sem imunidade, Clayton sofre Game Over.

        this.hasFatalCollision = true;

        this.options.onPlayerHit();
    }


    // ==========================================
    // DESTRUIÇÃO DO OBSTÁCULO
    // ==========================================

    private destroyObstacle(
        obstacle: ManagedObstacle
    ): void {

        const body =
            obstacle.hitbox.body as Phaser.Physics.Arcade.Body;


        // Desativa novas colisões imediatamente.

        obstacle.collider.active = false;

        body.setVelocity(0, 0);

        body.enable = false;


        // Sincroniza a sprite com o ponto da colisão.

        obstacle.visual.setPosition(
            body.x + body.width / 2,
            body.bottom
        );


        // ==========================================
        // NOVO: EFEITO SONORO DE EXPLOSÃO
        // ==========================================

        // Reproduz o som no momento da colisão.

        this.scene.sound.play('obstacle-explosion', {

            volume: 0.6

        });


        // Executa a animação específica do material.

        obstacle.visual.playDestruction(() => {

            // A representação visual já foi removida
            // pelo próprio ObstacleVisual.

            this.removeObstacle(obstacle, false);

        });
    }


    // ==========================================
    // REMOÇÃO DEFINITIVA
    // ==========================================

    private removeObstacle(
        obstacle: ManagedObstacle,
        removeVisual: boolean = true
    ): void {

        // Evita remover o mesmo objeto duas vezes.

        if (!this.obstacles.delete(obstacle)) {
            return;
        }


        // Remove o registro de colisão.

        obstacle.collider.destroy();


        // Remove o corpo físico.

        obstacle.hitbox.destroy();


        // Remove a sprite, caso ainda exista.

        if (removeVisual) {

            obstacle.visual.destroy();

        }
    }
}