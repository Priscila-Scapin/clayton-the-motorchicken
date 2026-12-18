import * as Phaser from 'phaser';

import { PowerUp } from './entities/PowerUp';

import { LeafEffect } from './effects/leafEffect';

import { MilkshakeEffect } from './effects/milkShakeEffects';

import type { PowerUpType } from './types';


/**
 * Gerencia os coletáveis durante a partida.
 *
 * Responsabilidades:
 *
 * - Criar os coletáveis.
 * - Detectar e processar coletas.
 * - Reproduzir os efeitos sonoros.
 * - Ativar e atualizar os efeitos.
 * - Combinar modificadores de velocidade.
 * - Controlar a invulnerabilidade.
 * - Contabilizar as moedas.
 * - Remover itens que saíram da tela.
 */
export class PowerUpManager {


    // ==========================================
    // REFERÊNCIAS
    // ==========================================

    private readonly scene: Phaser.Scene;

    private readonly player: Phaser.GameObjects.GameObject;


    // ==========================================
    // POWER-UPS ATIVOS NO CENÁRIO
    // ==========================================

    private powerUps: PowerUp[] = [];


    private readonly colliders = new Map<

        PowerUp,

        Phaser.Physics.Arcade.Collider

    >();


    // ==========================================
    // MODIFICADORES DE VELOCIDADE
    // ==========================================

    private readonly speedModifiers =

        new Map<string, number>();


    // ==========================================
    // INVULNERABILIDADE
    // ==========================================

    private readonly invincibilitySources =

        new Set<string>();


    // ==========================================
    // EFEITOS DISPONÍVEIS
    // ==========================================

    private readonly milkshakeEffect: MilkshakeEffect;

    private readonly leafEffect: LeafEffect;


    // ==========================================
    // CONTADOR DE MOEDAS
    // ==========================================

    private collectedCoins: number = 0;


    // ==========================================
    // ESTADO DO GERENCIADOR
    // ==========================================

    private destroyed: boolean = false;


    // ==========================================
    // CONSTRUTOR
    // ==========================================

    constructor(

        scene: Phaser.Scene,

        player: Phaser.GameObjects.GameObject
    ) {

        this.scene = scene;

        this.player = player;


        // ==========================================
        // EFEITO DO MILK-SHAKE
        // ==========================================

        this.milkshakeEffect = new MilkshakeEffect(


            // Controla o aumento da velocidade.

            (multiplier, active) => {

                this.setSpeedModifier(

                    'milkshake',

                    multiplier,

                    active
                );
            },


            // Controla a invulnerabilidade.

            (active) => {

                this.setInvincibility(

                    'milkshake',

                    active
                );
            }
        );


        // ==========================================
        // EFEITO DA FOLHINHA
        // ==========================================

        this.leafEffect = new LeafEffect(


            // Controla a desaceleração
            // e a recuperação gradual.

            (multiplier, active) => {

                this.setSpeedModifier(

                    'leaf',

                    multiplier,

                    active
                );
            }
        );


        // ==========================================
        // LIMPEZA AO ENCERRAR A CENA
        // ==========================================

        this.scene.events.once(

            Phaser.Scenes.Events.SHUTDOWN,

            this.destroy,

            this
        );
    }


    // ==========================================
    // CRIAÇÃO DOS POWER-UPS
    // ==========================================

    public spawn(

        type: PowerUpType,

        x: number,

        y: number

    ): void {


        if (this.destroyed) {

            return;
        }


        // Cria o coletável.

        const powerUp = new PowerUp(

            this.scene,

            type,

            x,

            y
        );


        // Registra a colisão com Clayton.

        const collider = this.scene.physics.add.overlap(

            this.player as
                Phaser.Types.Physics.Arcade.GameObjectWithBody,

            powerUp,

            () => this.collect(powerUp)
        );


        // Armazena a referência da colisão.

        this.colliders.set(

            powerUp,

            collider
        );


        // Adiciona o coletável à lista.

        this.powerUps.push(powerUp);
    }


    // ==========================================
    // COLETA DOS POWER-UPS
    // ==========================================

    private collect(

        powerUp: PowerUp

    ): void {


        // Evita processar coletas duplicadas.

        if (

            this.destroyed ||

            powerUp.collected ||

            !powerUp.active

        ) {

            return;
        }


        const type = powerUp.type;


        // Remove o coletável e sua colisão.

        this.removePowerUp(

            powerUp,

            true
        );


        // ==========================================
        // EXECUÇÃO DOS EFEITOS
        // ==========================================

        switch (type) {


            // ==========================================
            // MOEDA
            // ==========================================

            case 'coin':

                // Incrementa o contador.

                this.collectedCoins++;


                // Reproduz o áudio da coleta.

                this.playCollectionSound(

                    'coin-sound',

                    0.5
                );

                break;


            // ==========================================
            // MILK-SHAKE
            // ==========================================

            case 'milkshake':

                // Ativa ou renova o Super Dash.

                this.milkshakeEffect.activate();


                // Reproduz o áudio do milk-shake.

                this.playCollectionSound(

                    'milkshake-sound',

                    0.7
                );

                break;


            // ==========================================
            // FOLHINHA
            // ==========================================

            case 'leaf':

                // Ativa ou renova a desaceleração.

                this.leafEffect.activate();


                // Reproduz o áudio da folhinha.

                this.playCollectionSound(

                    'leaf-sound',

                    0.6
                );

                break;
        }
    }


    // ==========================================
    // EFEITOS SONOROS
    // ==========================================

    /**
     * Reproduz o som correspondente à coleta.
     *
     * O efeito sonoro não interrompe
     * a música principal do jogo.
     */
    private playCollectionSound(

        key: string,

        volume: number

    ): void {


        // Verifica se o áudio foi carregado.

        if (!this.scene.cache.audio.exists(key)) {

            console.warn(

                '[POWER-UPS] Áudio não encontrado:',

                key
            );

            return;
        }


        // Reproduz o efeito sonoro uma única vez.

        this.scene.sound.play(

            key,

            {

                volume,

                loop: false
            }
        );
    }


    // ==========================================
    // ATUALIZAÇÃO DO GERENCIADOR
    // ==========================================

    /**
     * Atualiza os efeitos e os coletáveis ativos.
     *
     * delta: tempo em milissegundos.
     * baseSpeed: velocidade determinada pela dificuldade.
     *
     * Retorna a velocidade efetiva da partida.
     */
    public update(

        delta: number,

        baseSpeed: number

    ): number {


        if (this.destroyed) {

            return baseSpeed;
        }


        // ==========================================
        // ATUALIZAÇÃO DOS EFEITOS
        // ==========================================

        const elapsed = Math.max(0, delta);


        this.milkshakeEffect.update(elapsed);

        this.leafEffect.update(elapsed);


        // ==========================================
        // VELOCIDADE EFETIVA
        // ==========================================

        const effectiveSpeed =

            this.getEffectiveSpeed(baseSpeed);


        // ==========================================
        // ATUALIZAÇÃO DOS COLETÁVEIS
        // ==========================================

        for (const powerUp of [...this.powerUps]) {


            // Remove objetos inválidos
            // ou que saíram da tela.

            if (

                !powerUp.active ||

                powerUp.collected ||

                powerUp.x < -128

            ) {

                this.removePowerUp(powerUp);

                continue;
            }


            // Acompanha a velocidade efetiva
            // do cenário.

            powerUp.setSpeed(effectiveSpeed);
        }


        return effectiveSpeed;
    }


    // ==========================================
    // MODIFICADORES DE VELOCIDADE
    // ==========================================

    public setSpeedModifier(

        source: string,

        multiplier: number,

        active: boolean

    ): void {


        if (active) {

            this.speedModifiers.set(

                source,

                multiplier
            );

        } else {

            this.speedModifiers.delete(source);
        }
    }


    // ==========================================
    // CÁLCULO DA VELOCIDADE EFETIVA
    // ==========================================

    public getEffectiveSpeed(

        baseSpeed: number

    ): number {


        let effectiveSpeed = baseSpeed;


        for (

            const [source, multiplier]

            of this.speedModifiers

        ) {


            // O milk-shake tem prioridade
            // sobre a desaceleração da folhinha.

            if (

                source === 'leaf' &&

                this.isSuperDashActive

            ) {

                continue;
            }


            effectiveSpeed *= multiplier;
        }


        return effectiveSpeed;
    }


    // ==========================================
    // CONTROLE DA INVULNERABILIDADE
    // ==========================================

    public setInvincibility(

        source: string,

        active: boolean

    ): void {


        if (active) {

            this.invincibilitySources.add(source);

        } else {

            this.invincibilitySources.delete(source);
        }
    }


    /**
     * Informa se Clayton está invulnerável.
     */
    public get isInvincible(): boolean {

        return this.invincibilitySources.size > 0;
    }


    // ==========================================
    // ESTADO DO MILK-SHAKE
    // ==========================================

    public get isMilkshakeActive(): boolean {

        return this.milkshakeEffect.active;
    }


    // ==========================================
    // SUPER DASH AUTOMÁTICO
    // ==========================================

    public get isSuperDashActive(): boolean {

        return this.milkshakeEffect.isSuperDashActive;
    }


    // ==========================================
    // ESTADO DA FOLHINHA
    // ==========================================

    public get isLeafActive(): boolean {

        return (

            this.leafEffect.active &&

            !this.leafEffect.recovering
        );
    }


    // ==========================================
    // RECUPERAÇÃO DA FOLHINHA
    // ==========================================

    public get isLeafRecovering(): boolean {

        return this.leafEffect.recovering;
    }


    // ==========================================
    // ESTADO VISUAL DA FOLHINHA
    // ==========================================

    public get isLeafVisualActive(): boolean {

        // A aura verde permanece durante
        // a desaceleração e a recuperação.
        //
        // O fogo possui prioridade visual.

        return (

            this.leafEffect.active &&

            !this.isSuperDashActive
        );
    }


    // ==========================================
    // CONTADOR DE MOEDAS
    // ==========================================

    public get coinCount(): number {

        return this.collectedCoins;
    }


    // ==========================================
    // REMOÇÃO DOS COLETÁVEIS
    // ==========================================

    private removePowerUp(

        powerUp: PowerUp,

        collected: boolean = false

    ): void {


        // Recupera a colisão associada.

        const collider =

            this.colliders.get(powerUp);


        // Remove a colisão.

        if (collider) {

            if (collider.active) {

                collider.destroy();
            }


            this.colliders.delete(powerUp);
        }


        // Remove o item da lista.

        this.powerUps = this.powerUps.filter(

            item => item !== powerUp
        );


        // Processa a coleta quando necessário.

        if (collected && powerUp.active) {

            powerUp.collect();
        }


        // Garante a remoção definitiva do objeto.

        if (powerUp.scene) {

            powerUp.destroy();
        }
    }


    // ==========================================
    // LIMPEZA DO GERENCIADOR
    // ==========================================

    public destroy(): void {


        // Evita executar a limpeza duas vezes.

        if (this.destroyed) {

            return;
        }


        this.destroyed = true;


        // ==========================================
        // DESATIVAÇÃO DOS EFEITOS
        // ==========================================

        this.milkshakeEffect.deactivate();

        this.leafEffect.deactivate();


        // ==========================================
        // REMOÇÃO DOS COLETÁVEIS
        // ==========================================

        for (const powerUp of [...this.powerUps]) {

            this.removePowerUp(powerUp);
        }


        // ==========================================
        // LIMPEZA DAS REFERÊNCIAS
        // ==========================================

        this.powerUps = [];

        this.colliders.clear();

        this.speedModifiers.clear();

        this.invincibilitySources.clear();


        // ==========================================
        // REINICIALIZAÇÃO DO CONTADOR
        // ==========================================

        this.collectedCoins = 0;


        // ==========================================
        // REMOÇÃO DO LISTENER
        // ==========================================

        this.scene.events.off(

            Phaser.Scenes.Events.SHUTDOWN,

            this.destroy,

            this
        );
    }
}