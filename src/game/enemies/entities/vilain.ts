import * as Phaser from 'phaser';

import {
    VilainVisual,
    createVilainAnimations
} from '../../visuals/vilainVisuals';

import type {
    VilainType
} from '../../visuals/vilainVisuals';


// ==========================================
// ENTIDADE VILAIN
// ==========================================

export class Vilain extends Phaser.GameObjects.Rectangle {

    // ==========================================
    // CONFIGURAÇÕES DO CORPO FÍSICO
    // ==========================================

    private static readonly WIDTH = 55;

    private static readonly HEIGHT = 60;

    private static readonly COLOR = 0x2e8b57;


    // ==========================================
    // REPRESENTAÇÃO VISUAL
    // ==========================================

    public readonly visual: VilainVisual;

    public readonly type: VilainType;

    private isDefeating = false;


    // ==========================================
    // CONSTRUTOR
    // ==========================================

    constructor(
        scene: Phaser.Scene,
        x: number,
        y: number,
        type: VilainType = 'lizard'
    ) {

        super(

            scene,
            x,
            y,
            Vilain.WIDTH,
            Vilain.HEIGHT,
            Vilain.COLOR

        );


        // Armazena o tipo do vilão.

        this.type = type;


        // ==========================================
        // CORPO FÍSICO
        // ==========================================

        scene.add.existing(this);

        scene.physics.add.existing(this);


        const body =
            this.body as Phaser.Physics.Arcade.Body;


        // O vilão não sofre gravidade.

        body.setAllowGravity(false);


        // Impede que a colisão altere sua posição.

        body.setImmovable(true);


        // Oculta o retângulo físico.
        // Suas colisões continuam funcionando.

        this.setVisible(false);


        // ==========================================
        // REGISTRO DAS ANIMAÇÕES
        // ==========================================

        // O módulo visual evita registros duplicados.

        createVilainAnimations(scene);


        // ==========================================
        // CRIAÇÃO DA REPRESENTAÇÃO VISUAL
        // ==========================================

        this.visual = new VilainVisual(

            scene,

            this.type,

            body.x + body.width / 2,

            this.getVisualY(body)

        );

    }


    // ==========================================
    // CONSULTA DO ESTADO
    // ==========================================

    public get defeating(): boolean {

        return this.isDefeating;

    }


    // ==========================================
    // ATUALIZAÇÃO DA VELOCIDADE
    // ==========================================

    public setSpeed(speed: number): void {

        if (!this.active || this.isDefeating) {

            return;

        }


        const body =
            this.body as Phaser.Physics.Arcade.Body;


        // Atualiza a velocidade horizontal do vilão.

        body.setVelocityX(-speed);


        // Sincroniza a representação visual.

        this.updateVisual();

    }


    // ==========================================
    // POSICIONAMENTO VERTICAL DA SPRITE
    // ==========================================

    private getVisualY(
        body: Phaser.Physics.Arcade.Body
    ): number {

        // O abutre utiliza seu centro como origem,
        // pois será um vilão aéreo.

        if (this.type === 'vulture') {

            return body.y + body.height / 2;

        }


        // Lagarto e ET utilizam a base do corpo
        // físico como referência para os pés.

        return body.bottom;

    }


    // ==========================================
    // SINCRONIZAÇÃO VISUAL
    // ==========================================

    public updateVisual(): void {

        if (!this.active || this.isDefeating) {

            return;

        }


        const body =
            this.body as Phaser.Physics.Arcade.Body;


        this.visual.setPosition(

            body.x + body.width / 2,

            this.getVisualY(body)

        );

    }


    // ==========================================
    // ANIMAÇÃO DE MOVIMENTO
    // ==========================================

    public playMovement(): void {

        if (!this.active || this.isDefeating) {

            return;

        }


        this.visual.playMovement();

    }


    // ==========================================
    // ANIMAÇÃO DE ATAQUE
    // ==========================================

    public playAttack(): void {

        if (!this.active || this.isDefeating) {

            return;

        }


        this.visual.playAttack();

    }


    // ==========================================
    // ANIMAÇÃO DE DERROTA
    // ==========================================

    public playDefeat(
        onComplete?: () => void
    ): void {

        // Impede que a derrota seja processada
        // mais de uma vez.

        if (!this.active || this.isDefeating) {

            return;

        }


        this.isDefeating = true;


        const body =
            this.body as Phaser.Physics.Arcade.Body;


        // Interrompe o movimento do corpo físico.

        body.setVelocity(0, 0);


        // Desativa novas colisões durante a derrota.

        body.enable = false;


        // Posiciona a sprite no ponto da colisão.

        this.visual.setPosition(

            body.x + body.width / 2,

            this.getVisualY(body)

        );


        // Executa a animação completa antes
        // de remover definitivamente a entidade.

        this.visual.playDefeat(() => {


            // Remove o corpo físico.

            this.destroy();


            // Notifica o VilainsManager.

            onComplete?.();

        });

    }


    // ==========================================
    // DESTRUIÇÃO DA ENTIDADE
    // ==========================================

    public override destroy(fromScene?: boolean): void {

        // Remove a representação visual.

        this.visual?.destroy();


        // Remove o retângulo e seu corpo físico.

        super.destroy(fromScene);

    }

}