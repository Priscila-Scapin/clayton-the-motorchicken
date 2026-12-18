import type { PowerUpEffect } from '../types';

import { POWER_UP_CONFIG } from '../PowerUpConfig';


/**
 * Efeito do milk-shake de morango.
 *
 * Responsabilidades:
 * - Aumentar temporariamente a velocidade.
 * - Ativar o Super Dash automático.
 * - Conceder invulnerabilidade temporária.
 * - Controlar a duração do efeito.
 * - Restaurar a velocidade normal.
 */
export class MilkshakeEffect implements PowerUpEffect {


    // ==========================================
    // CONFIGURAÇÕES
    // ==========================================

    private readonly duration: number;

    private readonly speedMultiplier: number;


    // ==========================================
    // ESTADO DO EFEITO
    // ==========================================

    private elapsedTime = 0;

    private isActive = false;


    // ==========================================
    // CONSTRUTOR
    // ==========================================

    constructor(

        // Controla o modificador de velocidade.
        private readonly onSpeedModifier: (
            multiplier: number,
            active: boolean
        ) => void,

        // Controla a invulnerabilidade.
        private readonly onInvincibility: (
            active: boolean
        ) => void

    ) {

        const config = POWER_UP_CONFIG.milkshake;

        this.duration = config.duration ?? 3000;

        this.speedMultiplier =
            config.speedMultiplier ?? 2.5;
    }


    // ==========================================
    // ATIVAÇÃO DO EFEITO
    // ==========================================

    /**
     * Ativa ou renova o Super Dash.
     */
    public activate(): void {

        // Reinicia a duração do efeito.
        this.elapsedTime = 0;

        this.isActive = true;


        // ==========================================
        // AUMENTO DE VELOCIDADE
        // ==========================================

        this.onSpeedModifier(

            this.speedMultiplier,

            true
        );


        // ==========================================
        // INVULNERABILIDADE
        // ==========================================

        this.onInvincibility(true);
    }


    // ==========================================
    // ATUALIZAÇÃO DO EFEITO
    // ==========================================

    /**
     * Atualiza o temporizador do Super Dash.
     *
     * delta é recebido em milissegundos pelo Phaser.
     */
    public update(delta: number): void {

        // Ignora atualizações quando o efeito
        // não está ativo.
        if (!this.isActive) {

            return;
        }


        // Acumula o tempo transcorrido.
        this.elapsedTime += Math.max(0, delta);


        // Verifica se a duração terminou.
        if (this.elapsedTime >= this.duration) {

            this.deactivate();
        }
    }


    // ==========================================
    // DESATIVAÇÃO DO EFEITO
    // ==========================================

    /**
     * Encerra completamente o Super Dash.
     */
    public deactivate(): void {

        // Evita desativações duplicadas.
        if (!this.isActive) {

            return;
        }


        // Reinicia os estados.
        this.isActive = false;

        this.elapsedTime = 0;


        // ==========================================
        // RESTAURAÇÃO DA VELOCIDADE
        // ==========================================

        this.onSpeedModifier(

            1,

            false
        );


        // ==========================================
        // REMOÇÃO DA INVULNERABILIDADE
        // ==========================================

        this.onInvincibility(false);
    }


    // ==========================================
    // ESTADO DO EFEITO
    // ==========================================

    public get active(): boolean {

        return this.isActive;
    }


    // ==========================================
    // ESTADO DO SUPER DASH
    // ==========================================

    public get isSuperDashActive(): boolean {

        return this.isActive;
    }


    // ==========================================
    // TEMPO RESTANTE
    // ==========================================

    public get remainingTime(): number {

        if (!this.isActive) {

            return 0;
        }

        return Math.max(

            0,

            this.duration - this.elapsedTime
        );
    }
}