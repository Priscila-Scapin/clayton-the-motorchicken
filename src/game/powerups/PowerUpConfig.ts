import type { PowerUpType, PowerUpConfig } from './types';

export const POWER_UP_CONFIG: Record<PowerUpType, PowerUpConfig> = {

    // Moeda: apenas contabiliza a coleta.
    coin: {},

    // Milk-shake: ativa o Super Dash.
    milkshake: {
        duration: 3000,
        speedMultiplier: 2.5,
    },

    // Folhinha: reduz temporariamente a velocidade.
    leaf: {
        duration: 5000,
        speedMultiplier: 0.6,
        recoveryDuration: 1500,
    },
};