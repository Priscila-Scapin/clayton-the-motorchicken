
import { PowerUpEffect } from '../types';
import { POWER_UP_CONFIG } from '../PowerUpConfig';

/**
 * Efeito da estrela.
 *
 * Responsabilidades:
 * - Aumentar temporariamente a velocidade.
 * - Conceder invulnerabilidade.
 * - Controlar a duração do efeito.
 */
export class StarEffect implements PowerUpEffect {

    private readonly duration: number;

    private readonly speedMultiplier: number;

    private elapsedTime: number = 0;

    private isActive: boolean = false;

    /**
     * Callbacks utilizados para comunicar a ativação
     * e desativação dos efeitos ao PowerUpManager.
     */
    constructor(
        private readonly onSpeedModifier: (
            multiplier: number,
            active: boolean
        ) => void,

        private readonly onInvincibilityChange: (
            active: boolean
        ) => void
    ) {
        const config = POWER_UP_CONFIG.star;

        this.duration = config.duration ?? 6000;
        this.speedMultiplier = config.speedMultiplier ?? 1.3;
    }

    /**
     * Ativa ou renova o efeito da estrela.
     */
    public activate(): void {

        // Reinicia o temporizador.
        this.elapsedTime = 0;

        // Evita reaplicar os modificadores
        // quando uma estrela é coletada durante o efeito.
        if (this.isActive) {
            return;
        }

        this.isActive = true;

        // Solicita ao gerenciador o aumento de velocidade.
        this.onSpeedModifier(this.speedMultiplier, true);

        // Ativa a invulnerabilidade.
        this.onInvincibilityChange(true);
    }

    /**
     * Atualiza o temporizador do efeito.
     *
     * delta é recebido em milissegundos pelo Phaser.
     */
    public update(delta: number): void {

        if (!this.isActive) {
            return;
        }

        this.elapsedTime += delta;

        if (this.elapsedTime >= this.duration) {
            this.deactivate();
        }
    }

    /**
     * Encerra o efeito e remove seus modificadores.
     */
    public deactivate(): void {

        if (!this.isActive) {
            return;
        }

        this.isActive = false;
        this.elapsedTime = 0;

        // Remove o modificador de velocidade da estrela.
        this.onSpeedModifier(this.speedMultiplier, false);

        // Desativa a invulnerabilidade.
        this.onInvincibilityChange(false);
    }

    /**
     * Informa se o efeito está ativo.
     */
    public get active(): boolean {
        return this.isActive;
    }
}
