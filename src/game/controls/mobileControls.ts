import * as Phaser from 'phaser';


// ==========================================
// REPRESENTAÇÃO DE UM CONTROLE
// ==========================================

interface MobileButton {

    visual: Phaser.GameObjects.Graphics;

    touchArea: Phaser.GameObjects.Zone;
}


// ==========================================
// GERENCIADOR DOS CONTROLES MOBILE
// ==========================================

export class MobileControls {


    // ==========================================
    // REFERÊNCIA DA CENA
    // ==========================================

    private readonly scene: Phaser.Scene;


    // ==========================================
    // DISPONIBILIDADE DOS CONTROLES
    // ==========================================

    public readonly enabled: boolean;


    // ==========================================
    // BOTÕES
    // ==========================================

    private jumpButton?: MobileButton;

    private dashButton?: MobileButton;


    // ==========================================
    // CONFIGURAÇÕES VISUAIS
    // ==========================================

    private readonly radius = 34;

    private readonly touchSize = 120;

    private readonly idleAlpha = 0.4;

    private readonly pressedAlpha = 0.85;

    private readonly color = 0xe8d5b5;

    private readonly horizontalMargin = 76;

    private readonly verticalMargin = 76;

    private readonly depth = 1000;


    // ==========================================
    // ESTADOS DOS CONTROLES
    // ==========================================

    private jumpPressed = false;

    private dashPressed = false;


    // Identifica os dedos pressionando cada botão.
    // Permite utilizar os dois simultaneamente.

    private readonly jumpPointers = new Set<number>();

    private readonly dashPointers = new Set<number>();


    // ==========================================
    // CONTROLE DE DESTRUIÇÃO
    // ==========================================

    private destroyed = false;


    // ==========================================
    // CONSTRUTOR
    // ==========================================

    constructor(scene: Phaser.Scene) {

        this.scene = scene;


        // ==========================================
        // IDENTIFICAÇÃO DO DISPOSITIVO
        // ==========================================

        const device = this.scene.sys.game.device;


        const coarsePointer =

            typeof window !== 'undefined' &&

            window.matchMedia('(pointer: coarse)').matches;


        // Exibe os controles em dispositivos móveis
        // ou com interface principal de toque.

        this.enabled =

            device.input.touch &&

            (!device.os.desktop || coarsePointer);


        // Não cria os botões no desktop tradicional.

        if (!this.enabled) {

            return;
        }


        // ==========================================
        // SUPORTE A MULTITOUCH
        // ==========================================

        // Garante a disponibilidade de dois dedos,
        // além do ponteiro do mouse.

        const pointerCount =

            this.scene.input.manager.pointers.length;


        if (pointerCount < 3) {

            this.scene.input.addPointer(

                3 - pointerCount
            );
        }


        // ==========================================
        // CRIAÇÃO DOS CONTROLES
        // ==========================================

        this.createJumpButton();

        this.createDashButton();

        this.updateLayout();


        // ==========================================
        // EVENTOS DE TOQUE
        // ==========================================

        this.scene.input.on(

            'pointerup',

            this.releasePointer,

            this
        );


        this.scene.input.on(

            'pointerupoutside',

            this.releasePointer,

            this
        );


        // Evita manter botões pressionados
        // quando o ponteiro sai do jogo.

        this.scene.input.on(

            'gameout',

            this.reset,

            this
        );


        // ==========================================
        // REDIMENSIONAMENTO
        // ==========================================

        this.scene.scale.on(

            'resize',

            this.updateLayout,

            this
        );


        // ==========================================
        // EVENTOS DE CICLO DE VIDA
        // ==========================================

        this.scene.events.on(

            Phaser.Scenes.Events.PAUSE,

            this.reset,

            this
        );


        this.scene.sys.game.events.on(

            Phaser.Core.Events.BLUR,

            this.reset,

            this
        );


        this.scene.events.once(

            Phaser.Scenes.Events.SHUTDOWN,

            this.destroy,

            this
        );
    }


    // ==========================================
    // CRIAÇÃO DO BOTÃO DE PULO
    // ==========================================

    private createJumpButton(): void {


        this.jumpButton = this.createButton('jump');


        this.jumpButton.touchArea.on(

            'pointerdown',

            (pointer: Phaser.Input.Pointer) => {


                // Evita registrar o mesmo toque
                // mais de uma vez.

                if (

                    this.jumpPointers.has(pointer.id)

                ) {

                    return;
                }


                this.jumpPointers.add(pointer.id);


                // Registra um novo comando de pulo.

                this.jumpPressed = true;


                this.updateButtonAlpha();
            }
        );
    }


    // ==========================================
    // CRIAÇÃO DO BOTÃO DE DASH
    // ==========================================

    private createDashButton(): void {


        this.dashButton = this.createButton('dash');


        this.dashButton.touchArea.on(

            'pointerdown',

            (pointer: Phaser.Input.Pointer) => {


                if (

                    this.dashPointers.has(pointer.id)

                ) {

                    return;
                }


                this.dashPointers.add(pointer.id);


                // Registra um novo comando de dash.

                this.dashPressed = true;


                this.updateButtonAlpha();
            }
        );
    }


    // ==========================================
    // CRIAÇÃO VISUAL DO BOTÃO
    // ==========================================

    private createButton(

        type: 'jump' | 'dash'

    ): MobileButton {


        const visual = this.scene.add.graphics();


        visual.setDepth(this.depth);

        visual.setScrollFactor(0);


        // ==========================================
        // FUNDO DISCRETO
        // ==========================================

        visual.fillStyle(0x241c20, 0.35);


        visual.fillCircle(

            0,

            0,

            this.radius
        );


        // ==========================================
        // CONTORNO
        // ==========================================

        visual.lineStyle(

            2,

            this.color,

            1
        );


        visual.strokeCircle(

            0,

            0,

            this.radius
        );


        // ==========================================
        // SÍMBOLO DO BOTÃO
        // ==========================================

        visual.lineStyle(

            3,

            this.color,

            1
        );


        if (type === 'jump') {

            this.drawJumpIcon(visual);

        } else {

            this.drawDashIcon(visual);
        }


        // Opacidade inicial discreta.

        visual.setAlpha(this.idleAlpha);


        // ==========================================
        // ÁREA DE TOQUE
        // ==========================================

        // A área interativa é maior que
        // a representação visual.

        const touchArea = this.scene.add.zone(

            0,

            0,

            this.touchSize,

            this.touchSize
        );


        touchArea.setOrigin(0.5);

        touchArea.setScrollFactor(0);

        touchArea.setDepth(this.depth + 1);


        touchArea.setInteractive();


        return {

            visual,

            touchArea
        };
    }


    // ==========================================
    // ÍCONE DE PULO
    // ==========================================

    private drawJumpIcon(

        graphics: Phaser.GameObjects.Graphics

    ): void {


        // Haste da seta.

        graphics.beginPath();

        graphics.moveTo(0, 14);

        graphics.lineTo(0, -14);

        graphics.strokePath();


        // Extremidade da seta.

        graphics.beginPath();

        graphics.moveTo(-11, -3);

        graphics.lineTo(0, -14);

        graphics.lineTo(11, -3);

        graphics.strokePath();
    }


    // ==========================================
    // ÍCONE DE DASH
    // ==========================================

    private drawDashIcon(

        graphics: Phaser.GameObjects.Graphics

    ): void {


        // Primeira seta.

        graphics.beginPath();

        graphics.moveTo(-15, -11);

        graphics.lineTo(-4, 0);

        graphics.lineTo(-15, 11);

        graphics.strokePath();


        // Segunda seta.

        graphics.beginPath();

        graphics.moveTo(2, -11);

        graphics.lineTo(13, 0);

        graphics.lineTo(2, 11);

        graphics.strokePath();
    }


    // ==========================================
    // POSICIONAMENTO DOS BOTÕES
    // ==========================================

    private updateLayout(): void {


        const { width, height } = this.scene.scale;


        const buttonY =

            height - this.verticalMargin;


        // ==========================================
        // PULO - CANTO INFERIOR ESQUERDO
        // ==========================================

        if (this.jumpButton) {

            this.jumpButton.visual.setPosition(

                this.horizontalMargin,

                buttonY
            );


            this.jumpButton.touchArea.setPosition(

                this.horizontalMargin,

                buttonY
            );
        }


        // ==========================================
        // DASH - CANTO INFERIOR DIREITO
        // ==========================================

        if (this.dashButton) {

            this.dashButton.visual.setPosition(

                width - this.horizontalMargin,

                buttonY
            );


            this.dashButton.touchArea.setPosition(

                width - this.horizontalMargin,

                buttonY
            );
        }
    }


    // ==========================================
    // LIBERAÇÃO DOS BOTÕES
    // ==========================================

    private releasePointer(

        pointer: Phaser.Input.Pointer

    ): void {


        this.jumpPointers.delete(pointer.id);

        this.dashPointers.delete(pointer.id);


        this.updateButtonAlpha();
    }


    // ==========================================
    // ATUALIZAÇÃO DA OPACIDADE
    // ==========================================

    private updateButtonAlpha(): void {


        this.jumpButton?.visual.setAlpha(

            this.jumpPointers.size > 0

                ? this.pressedAlpha

                : this.idleAlpha
        );


        this.dashButton?.visual.setAlpha(

            this.dashPointers.size > 0

                ? this.pressedAlpha

                : this.idleAlpha
        );
    }


    // ==========================================
    // CONSUMO DO COMANDO DE PULO
    // ==========================================

    /**
     * Retorna true apenas uma vez
     * para cada novo toque no botão.
     */
    public consumeJumpPressed(): boolean {


        const pressed = this.jumpPressed;


        this.jumpPressed = false;


        return pressed;
    }


    // ==========================================
    // PULO PRESSIONADO
    // ==========================================

    /**
     * Permite manter o pulo pressionado
     * e controlar a altura do salto.
     */
    public get isJumpHeld(): boolean {

        return this.jumpPointers.size > 0;
    }


    // ==========================================
    // CONSUMO DO COMANDO DE DASH
    // ==========================================

    public consumeDashPressed(): boolean {


        const pressed = this.dashPressed;


        this.dashPressed = false;


        return pressed;
    }


    // ==========================================
    // REINICIALIZAÇÃO DOS CONTROLES
    // ==========================================

    public reset(): void {


        this.jumpPressed = false;

        this.dashPressed = false;


        this.jumpPointers.clear();

        this.dashPointers.clear();


        this.updateButtonAlpha();
    }


    // ==========================================
    // DESTRUIÇÃO DOS CONTROLES
    // ==========================================

    public destroy(): void {


        if (this.destroyed) {

            return;
        }


        this.destroyed = true;


        if (!this.enabled) {

            return;
        }


        this.reset();


        // Remove os eventos de toque.

        this.scene.input.off(

            'pointerup',

            this.releasePointer,

            this
        );


        this.scene.input.off(

            'pointerupoutside',

            this.releasePointer,

            this
        );


        this.scene.input.off(

            'gameout',

            this.reset,

            this
        );


        // Remove o evento de redimensionamento.

        this.scene.scale.off(

            'resize',

            this.updateLayout,

            this
        );


        // Remove os eventos da cena.

        this.scene.events.off(

            Phaser.Scenes.Events.PAUSE,

            this.reset,

            this
        );


        this.scene.events.off(

            Phaser.Scenes.Events.SHUTDOWN,

            this.destroy,

            this
        );


        // Remove o evento de perda de foco.

        this.scene.sys.game.events.off(

            Phaser.Core.Events.BLUR,

            this.reset,

            this
        );


        // Remove os elementos visuais e interativos.

        this.jumpButton?.visual.destroy();

        this.jumpButton?.touchArea.destroy();


        this.dashButton?.visual.destroy();

        this.dashButton?.touchArea.destroy();


        this.jumpButton = undefined;

        this.dashButton = undefined;
    }
}