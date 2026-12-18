
import { Scene, GameObjects } from 'phaser';

export class MainMenu extends Scene {

    background!: GameObjects.Image;
    playButton!: GameObjects.Image;

    private menuMusicStarted = false;
    private isButtonPressed = false;
    private isStartingGame = false;

    constructor() {
        super('MainMenu');
    }

    create() {

        const { width, height } = this.scale;

        // Reinicia os estados do menu.
        this.menuMusicStarted = false;
        this.isButtonPressed = false;
        this.isStartingGame = false;


        // ==========================================
        // BACKGROUND
        // ==========================================

        // O título já está incorporado à imagem.
        this.background = this.add.image(
            width / 2,
            height / 2,
            'menu-background'
        );

        this.background.setDisplaySize(width, height);


        // ==========================================
        // BOTÃO PLAY
        // ==========================================

        this.playButton = this.add.image(
            width / 2,
            height * 0.85,
            'menu-normal-button'
        );

        // Define o tamanho preservando a proporção
        // original da imagem.
        const buttonWidth = width * 0.32;

        const buttonScale =
            buttonWidth / this.playButton.width;

        this.playButton
            .setScale(buttonScale)
            .setInteractive({
                useHandCursor: true
            });


        // ==========================================
        // HOVER
        // ==========================================

        // Aumenta discretamente o botão quando
        // o mouse passa sobre ele.
        this.playButton.on('pointerover', () => {

            if (this.isButtonPressed || this.isStartingGame) {
                return;
            }

            this.playButton.setScale(
                buttonScale * 1.03
            );

        });


        // ==========================================
        // ESTADO NORMAL
        // ==========================================

        // Restaura a textura e a escala original
        // quando o mouse sai do botão.
        this.playButton.on('pointerout', () => {

            if (this.isStartingGame) {
                return;
            }

            this.isButtonPressed = false;

            this.playButton
                .setTexture('menu-normal-button')
                .setScale(buttonScale);

        });


        // ==========================================
        // ESTADO PRESSIONADO
        // ==========================================

        this.playButton.on('pointerdown', () => {

            if (this.isStartingGame) {
                return;
            }

            this.isButtonPressed = true;

            this.playButton
                .setTexture('menu-pressed-button')
                .setScale(buttonScale);

        });


        // ==========================================
        // CONFIRMAÇÃO DO CLIQUE
        // ==========================================

        this.playButton.on('pointerup', () => {

            if (!this.isButtonPressed || this.isStartingGame) {
                return;
            }

            console.log('Botão PLAY clicado');

            this.isButtonPressed = false;
            this.isStartingGame = true;

            // Impede múltiplos cliques.
            this.playButton.disableInteractive();

            // Mantém o estado pressionado visível
            // antes de iniciar o jogo.
            this.time.delayedCall(120, () => {

                // Interrompe a música do menu.
                this.sound.stopByKey('menu-theme');

                this.menuMusicStarted = false;

                // Inicia o jogo.
                this.scene.start('Game');

            });

        });


        // ==========================================
        // MÚSICA DO MENU
        // ==========================================

        this.startMenuMusic();

    }


    private startMenuMusic(): void {

        // Evita iniciar a mesma música mais de uma vez.
        if (this.menuMusicStarted) {
            return;
        }

        const playMusic = () => {

            // Verifica se o menu ainda está ativo.
            if (!this.scene.isActive('MainMenu')) {
                return;
            }

            if (this.menuMusicStarted || this.isStartingGame) {
                return;
            }

            this.sound.play('menu-theme', {
                loop: true,
                volume: 0.5
            });

            this.menuMusicStarted = true;

        };

        // Aguarda a liberação do áudio pelo navegador,
        // se necessário.
        if (this.sound.locked) {

            this.sound.once('unlocked', playMusic);

        } else {

            playMusic();

        }

    }

}
