import type * as Phaser from 'phaser';

/**
 * Identificadores dos coletáveis disponíveis no jogo.
 *
 * coin: moeda utilizada exclusivamente para pontuação.
 * milkshake: ativa o Super Dash temporário.
 * leaf: reduz temporariamente a velocidade.
 */
export type PowerUpType = 'coin' | 'milkshake' | 'leaf';


/**
 * Contrato dos efeitos dos power-ups.
 *
 * Cada efeito deverá implementar esse contrato.
 */
export interface PowerUpEffect {

    activate(): void;

    update(delta: number): void;

    deactivate(): void;
}


/**
 * Dados necessários para representar um coletável.
 */
export interface PowerUpData {

    type: PowerUpType;

    gameObject: Phaser.GameObjects.GameObject;

    collected: boolean;
}


/**
 * Configurações específicas de cada power-up.
 */
export interface PowerUpConfig {

    // Duração do efeito em milissegundos.
    duration?: number;

    // Multiplicador da velocidade atual.
    speedMultiplier?: number;

    // Tempo de recuperação gradual da velocidade.
    recoveryDuration?: number;
}