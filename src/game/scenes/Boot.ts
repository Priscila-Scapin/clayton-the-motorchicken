import { Scene } from 'phaser';

export class Boot extends Scene {

    constructor() {
        super('Boot');
    }


    // ==========================================
    // CARREGAMENTO DOS ASSETS DO PRELOADER
    // ==========================================

    preload() {

        // Define a cor de fundo durante a inicialização.

        this.cameras.main.setBackgroundColor('#0f0f0f');


        // Carrega a logo da Caipora Lab.
        // Localização: public/assets/logo.png

        this.load.image(
            'studio-logo',
            'assets/logo.png'
        );
    }


    // ==========================================
    // INICIALIZAÇÃO DO PRELOADER
    // ==========================================

    create() {

        this.scene.start('Preloader');

    }
}