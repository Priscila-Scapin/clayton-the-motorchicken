import * as Phaser from 'phaser';

import type { PowerUpType } from '../types';


/**
 * Representa um coletável no cenário.
 *
 * Responsabilidades:
 * - Exibir sua sprite animada.
 * - Configurar seu corpo físico.
 * - Acompanhar o movimento do cenário.
 * - Controlar sua coleta.
 */
export class PowerUp extends Phaser.Physics.Arcade.Sprite {

    public readonly type: PowerUpType;

    public collected: boolean = false;


    // ==========================================
    // CONFIGURAÇÃO DAS HITBOXES
    // ==========================================

    private static readonly HITBOXES: Record<
        PowerUpType,
        { width: number; height: number }
    > = {

        coin: {
            width: 32,
            height: 32
        },

        milkshake: {
            width: 24,
            height: 42
        },

        leaf: {
            width: 28,
            height: 32
        }
    };


    // ==========================================
    // CONSTRUTOR
    // ==========================================

    constructor(
        scene: Phaser.Scene,
        type: PowerUpType,
        x: number,
        y: number
    ) {

        super(
            scene,
            x,
            y,
            `powerup-${type}`,
            0
        );

        this.type = type;


        // ==========================================
        // REGISTRO NA CENA
        // ==========================================

        scene.add.existing(this);

        scene.physics.add.existing(this);


        // ==========================================
        // CONFIGURAÇÃO VISUAL
        // ==========================================

        this.setOrigin(0.5, 0.5);

        this.setScale(1);


        // ==========================================
        // CONFIGURAÇÃO DO CORPO FÍSICO
        // ==========================================

        const body =
            this.body as Phaser.Physics.Arcade.Body;

        const hitbox = PowerUp.HITBOXES[type];


        // Os coletáveis não sofrem gravidade.
        body.setAllowGravity(false);


        // Impede que Clayton empurre o coletável.
        body.setImmovable(true);


        // Centraliza a hitbox na área visível da sprite.
        // Desconsidera as margens transparentes do frame.
        body.setSize(
            hitbox.width,
            hitbox.height,
            true
        );


        // ==========================================
        // INICIALIZAÇÃO DA ANIMAÇÃO
        // ==========================================

        const animationKey = `powerup-${type}-idle`;


        // Executa a animação caso já esteja registrada.
        if (scene.anims.exists(animationKey)) {

            this.play(animationKey);
        }
    }


    // ==========================================
    // MOVIMENTAÇÃO
    // ==========================================

    /**
     * Atualiza a velocidade horizontal do coletável.
     */
    public setSpeed(speed: number): void {

        // Não movimenta itens coletados ou destruídos.
        if (
            this.collected ||
            !this.active
        ) {

            return;
        }


        const body = this.body as
            Phaser.Physics.Arcade.Body | null;


        // Proteção contra corpo físico inexistente.
        if (
            !body ||
            !body.enable
        ) {

            return;
        }


        // Acompanha a velocidade efetiva do cenário.
        body.setVelocityX(-speed);
    }


    // ==========================================
    // COLETA
    // ==========================================

    /**
     * Marca o coletável como coletado
     * e remove sua representação da cena.
     */
    public collect(): void {

        // Evita processar a mesma coleta duas vezes.
        if (
            this.collected ||
            !this.active
        ) {

            return;
        }


        this.collected = true;


        // ==========================================
        // DESATIVAÇÃO DO CORPO FÍSICO
        // ==========================================

        const body = this.body as
            Phaser.Physics.Arcade.Body | null;


        if (body) {

            body.setVelocity(0, 0);

            body.enable = false;
        }


        // ==========================================
        // FINALIZAÇÃO
        // ==========================================

        this.anims.stop();

        this.destroy();
    }
}