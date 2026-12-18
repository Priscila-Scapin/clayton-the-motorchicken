import { AUTO, Game, Scale } from 'phaser';

import { Boot } from './scenes/Boot';
import { GameOver } from './scenes/GameOver';
import { Game as MainGame } from './scenes/Game';
import { MainMenu } from './scenes/MainMenu';
import { Preloader } from './scenes/Preloader';


// ==========================================
// CONFIGURAÇÕES DO JOGO
// ==========================================

const config: Phaser.Types.Core.GameConfig = {


    // ==========================================
    // RENDERIZAÇÃO
    // ==========================================

    type: AUTO,

    width: 1024,

    height: 768,

    parent: 'game-container',

    backgroundColor: '#180110',


    // ==========================================
    // ESCALONAMENTO RESPONSIVO
    // ==========================================

    scale: {

        // Adapta o jogo ao tamanho da tela,
        // preservando suas proporções.

        mode: Scale.FIT,


        // Centraliza horizontal e verticalmente.

        autoCenter: Scale.CENTER_BOTH,


        // Mantém a resolução interna original.

        width: 1024,

        height: 768
    },


    // ==========================================
    // CONTROLES E MULTITOUCH
    // ==========================================

    input: {

        // Permite utilizar dois dedos simultaneamente.
        //
        // Exemplo:
        // - Um dedo mantém o pulo pressionado.
        // - Outro dedo executa o dash.

        activePointers: 2
    },


    // ==========================================
    // CONFIGURAÇÕES DA FÍSICA
    // ==========================================

    physics: {

        default: 'arcade',

        arcade: {

            debug: false,

            gravity: {

                x: 900,

                y: 900
            }
        }
    },


    // ==========================================
    // CENAS DO JOGO
    // ==========================================

    scene: [

        Boot,

        Preloader,

        MainMenu,

        MainGame,

        GameOver
    ]
};


// ==========================================
// INICIALIZAÇÃO DO JOGO
// ==========================================

const StartGame = (parent: string) => {

    return new Game({

        ...config,

        parent
    });
};


export default StartGame;