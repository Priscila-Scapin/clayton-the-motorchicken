import type { PowerUpEffect } from '../types';

import { POWER_UP_CONFIG } from '../PowerUpConfig';


/**
 * Efeito da folhinha.
 *
 * Responsabilidades:
 * - Reduzir temporariamente a velocidade.
 * - Controlar a duração da desaceleração.
 * - Restaurar gradualmente a velocidade.
 *
 * Não concede imunidade.
 * Não altera a quantidade de moedas coletadas.
 */
export class LeafEffect implements PowerUpEffect {


    // ==========================================
    // CONFIGURAÇÕES
    // ==========================================

    private readonly duration: number;

    private readonly speedMultiplier: number;

    private readonly recoveryDuration: number;


    // ==========================================
    // TEMPORIZADORES
    // ==========================================

    private elapsedTime = 0;

    private recoveryElapsed = 0;


    // ==========================================
    // ESTADOS DO EFEITO
    // ==========================================

    private isActive = false;

    private isRecovering = false;

    private currentMultiplier = 1;


    // ==========================================
    // CONSTRUTOR
    // ==========================================

    constructor(

        private readonly onSpeedModifier: (
            multiplier: number,
            active: boolean
        ) => void

    ) {

        const config = POWER_UP_CONFIG.leaf;

        this.duration = config.duration ?? 5000;

        this.speedMultiplier = config.speedMultiplier ?? 0.6;

        this.recoveryDuration = config.recoveryDuration ?? 1500;
    }


    // ==========================================
    // ATIVAÇÃO DO EFEITO
    // ==========================================

    /**
     * Ativa ou renova o efeito da folhinha.
     */
    public activate(): void {

        // Reinicia os temporizadores.
        this.elapsedTime = 0;

        this.recoveryElapsed = 0;


        // Configura os estados.
        this.isActive = true;

        this.isRecovering = false;


        // Aplica o multiplicador de velocidade.
        this.currentMultiplier = this.speedMultiplier;


        // Notifica o gerenciador.
        this.onSpeedModifier(

            this.currentMultiplier,

            true
        );
    }


    // ==========================================
    // ATUALIZAÇÃO DO EFEITO
    // ==========================================

    /**
     * Atualiza a duração e a recuperação gradual.
     *
     * delta é recebido em milissegundos pelo Phaser.
     */
    public update(delta: number): void {

        if (!this.isActive) {

            return;
        }

        let remainingDelta = Math.max(0, delta);


        // ==========================================
        // FASE 1: DESACELERAÇÃO
        // ==========================================

        if (!this.isRecovering) {

            const elapsed = Math.min(

                remainingDelta,

                Math.max(
                    0,
                    this.duration - this.elapsedTime
                )
            );

            this.elapsedTime += elapsed;

            remainingDelta -= elapsed;


            // Verifica se a duração terminou.
            if (this.elapsedTime >= this.duration) {

                this.startRecovery();

            } else {

                return;
            }
        }


        // Verifica se o efeito foi encerrado.
        if (!this.isActive) {

            return;
        }


        // ==========================================
        // FASE 2: RECUPERAÇÃO GRADUAL
        // ==========================================

        this.recoveryElapsed += remainingDelta;


        // Calcula o progresso da recuperação.
        const progress = Math.min(

            this.recoveryElapsed / this.recoveryDuration,

            1
        );


        // Interpola o multiplicador de 0.6 até 1.0.
        this.currentMultiplier =

            this.speedMultiplier +

            (1 - this.speedMultiplier) * progress;


        // Atualiza o modificador de velocidade.
        this.onSpeedModifier(

            this.currentMultiplier,

            true
        );


        // Encerra o efeito após a recuperação.
        if (progress >= 1) {

            this.deactivate();
        }
    }


    // ==========================================
    // INICIALIZAÇÃO DA RECUPERAÇÃO
    // ==========================================

    private startRecovery(): void {

        // Permite desativar a recuperação gradual
        // pela configuração.
        if (this.recoveryDuration <= 0) {

            this.deactivate();

            return;
        }


        this.isRecovering = true;

        this.recoveryElapsed = 0;
    }


    // ==========================================
    // DESATIVAÇÃO DO EFEITO
    // ==========================================

    public deactivate(): void {

        if (!this.isActive) {

            return;
        }


        // Reinicia os estados.
        this.isActive = false;

        this.isRecovering = false;


        // Reinicia os temporizadores.
        this.elapsedTime = 0;

        this.recoveryElapsed = 0;


        // Restaura o multiplicador normal.
        this.currentMultiplier = 1;


        // Remove o modificador de velocidade.
        this.onSpeedModifier(

            1,

            false
        );
    }


    // ==========================================
    // ESTADO DO EFEITO
    // ==========================================

    /**
     * Informa se o efeito está ativo ou em recuperação.
     */
    public get active(): boolean {

        return this.isActive;
    }


    /**
     * Informa se a velocidade está sendo restaurada.
     */
    public get recovering(): boolean {

        return this.isRecovering;
    }


    /**
     * Retorna o multiplicador atual de velocidade.
     */
    public get multiplier(): number {

        return this.currentMultiplier;
    }
}