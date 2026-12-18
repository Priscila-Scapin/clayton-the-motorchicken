import * as Phaser from 'phaser';

import { Vilain } from './entities/vilain';

import {
    VILAIN_TYPES
} from '../visuals/vilainVisuals';

import type {
    VilainType
} from '../visuals/vilainVisuals';


// ==========================================
// CONTRATO DE COMUNICAÇÃO COM O GAME
// ==========================================

interface VilainManagerCallbacks {

    // Informa se Clayton está executando o dash.

    isDashing: () => boolean;


    // Executado quando Clayton colide sem estar em dash.

    onPlayerHit: () => void;


    // Executado quando Clayton derrota um vilão.

    onVilainDefeated?: () => void;

}


// ==========================================
// GERENCIADOR DE VILÕES
// ==========================================

export class VilainsManager {

    // Cena responsável pela execução do jogo.

    private readonly scene: Phaser.Scene;


    // Referência ao personagem.

    private readonly player: Phaser.GameObjects.Rectangle;


    // Funções fornecidas pela cena principal.

    private readonly callbacks: VilainManagerCallbacks;


    // Vilões atualmente ativos.

    private vilains: Vilain[] = [];


    // Registros de colisão dos vilões.

    private readonly colliders = new Map<
        Vilain,
        Phaser.Physics.Arcade.Collider
    >();


    // Distância percorrida desde a última geração.

    private vilainDistance: number = 0;


    // Distância entre as gerações de vilões.

    private readonly spawnDistance: number = 1800;


    // Distância inicial do vilão em relação à borda direita.

    private readonly spawnOffset: number = 50;


    // Altura dos vilões.

    private readonly vilainHeight: number = 60;


    // ==========================================
    // CONFIGURAÇÃO DOS VILÕES AÉREOS
    // ==========================================

    private readonly vultureHeightOffset: number = 110;


    // ==========================================
    // CONSTRUTOR
    // ==========================================

    constructor(
        scene: Phaser.Scene,
        player: Phaser.GameObjects.Rectangle,
        callbacks: VilainManagerCallbacks
    ) {

        this.scene = scene;

        this.player = player;

        this.callbacks = callbacks;

    }


    // ==========================================
    // ATUALIZAÇÃO
    // ==========================================

    public update(
        deltaSeconds: number,
        effectiveSpeed: number
    ): void {

        // Acumula a distância percorrida pelo cenário.

        this.vilainDistance +=

            effectiveSpeed * deltaSeconds;


        // Verifica se chegou o momento de gerar outro vilão.

        if (this.vilainDistance >= this.spawnDistance) {

            this.spawn(effectiveSpeed);

            this.vilainDistance = 0;

        }


        // ==========================================
        // MOVIMENTAÇÃO DOS VILÕES
        // ==========================================

        for (const vilain of this.vilains) {

            // Não movimenta vilões que já estão
            // executando a animação de derrota.

            if (!vilain.active || vilain.defeating) {

                continue;

            }


            // Atualiza a velocidade e a posição visual.

            vilain.setSpeed(effectiveSpeed);

        }


        // Remove os vilões que saíram da tela.

        this.removeOffscreenVilains();

    }


    // ==========================================
    // SELEÇÃO ALEATÓRIA DOS VILÕES
    // ==========================================

    private getRandomType(): VilainType {

        const index = Phaser.Math.Between(

            0,

            VILAIN_TYPES.length - 1

        );


        return VILAIN_TYPES[index]!;

    }


    // ==========================================
    // POSICIONAMENTO DOS VILÕES
    // ==========================================

    private getSpawnY(
        type: VilainType,
        height: number
    ): number {

        // Posição dos vilões terrestres.

        const groundY =

            height - 40 - (this.vilainHeight / 2);


        // ==========================================
        // ABUTRE
        // ==========================================

        // O abutre aparece acima da estrada.

        if (type === 'vulture') {

            return groundY - this.vultureHeightOffset;

        }


        // ==========================================
        // LAGARTO E ET
        // ==========================================

        // Os demais vilões aparecem na estrada.

        return groundY;

    }


    // ==========================================
    // GERAÇÃO DE VILÕES
    // ==========================================

    private spawn(effectiveSpeed: number): void {

        const { width, height } = this.scene.scale;


        // Escolhe aleatoriamente um dos três vilões:
        //
        // - Lagarto
        // - Abutre
        // - Extraterrestre

        const type = this.getRandomType();


        // Calcula a posição inicial.

        const x = width + this.spawnOffset;

        const y = this.getSpawnY(type, height);


        // ==========================================
        // CRIAÇÃO DA ENTIDADE
        // ==========================================

        const vilain = new Vilain(

            this.scene,

            x,

            y,

            type

        );


        // Define a velocidade conforme a partida.

        vilain.setSpeed(effectiveSpeed);


        // Registra o vilão na lista de entidades ativas.

        this.vilains.push(vilain);


        // Configura a detecção de colisão com Clayton.

        this.registerCollision(vilain);

    }


    // ==========================================
    // REGISTRO DAS COLISÕES
    // ==========================================

    private registerCollision(vilain: Vilain): void {

        const collider = this.scene.physics.add.overlap(

            this.player,

            vilain,

            () => this.handleCollision(vilain)

        );


        // Armazena o registro da colisão para
        // permitir sua remoção posteriormente.

        this.colliders.set(vilain, collider);

    }


    // ==========================================
    // TRATAMENTO DAS COLISÕES
    // ==========================================

    private handleCollision(vilain: Vilain): void {

        // Ignora colisões com vilões inativos
        // ou que já estejam sendo derrotados.

        if (

            !vilain.active ||

            vilain.defeating

        ) {

            return;

        }


        // ==========================================
        // COLISÃO DURANTE O DASH
        // ==========================================

        if (this.callbacks.isDashing()) {


            // Desativa imediatamente novas colisões
            // com o vilão derrotado.

            const collider = this.colliders.get(vilain);


            if (collider) {

                collider.active = false;

            }


            // ==========================================
            // ANIMAÇÃO DE DERROTA
            // ==========================================

            // Executa a animação de derrota enquanto
            // o vilão pisca.
            //
            // A entidade somente será removida
            // após a finalização da animação.

            vilain.playDefeat(() => {

                this.removeVilain(vilain);

            });


            // Notifica a cena sobre a derrota.

            this.callbacks.onVilainDefeated?.();

            return;

        }


        // ==========================================
        // COLISÃO SEM DASH
        // ==========================================

        // Sem dash, qualquer colisão com um vilão
        // provoca o Game Over.

        this.callbacks.onPlayerHit();

    }


    // ==========================================
    // REMOÇÃO DO REGISTRO DE COLISÃO
    // ==========================================

    private removeCollider(vilain: Vilain): void {

        const collider = this.colliders.get(vilain);


        if (!collider) {

            return;

        }


        // Remove o registro do gerenciador.

        this.colliders.delete(vilain);


        // Destrói o registro físico de colisão.

        collider.destroy();

    }


    // ==========================================
    // REMOÇÃO DE VILÕES
    // ==========================================

    private removeVilain(vilain: Vilain): void {

        // Remove o registro de colisão.

        this.removeCollider(vilain);


        // Remove o vilão da lista de entidades ativas.

        this.vilains = this.vilains.filter(

            currentVilain => currentVilain !== vilain

        );


        // A animação de derrota pode já ter destruído
        // a entidade. Nesse caso, não destrói novamente.

        if (vilain.active) {

            vilain.destroy();

        }

    }


    // ==========================================
    // REMOÇÃO DOS VILÕES FORA DA TELA
    // ==========================================

    private removeOffscreenVilains(): void {

        // Utiliza uma cópia da lista, permitindo
        // remover entidades durante a iteração.

        for (const vilain of [...this.vilains]) {


            // Remove referências de entidades inativas.

            if (!vilain.active) {

                this.removeVilain(vilain);

                continue;

            }


            // Aguarda a finalização da derrota.

            if (vilain.defeating) {

                continue;

            }


            // Verifica se o vilão saiu completamente
            // da área visível da tela.

            if (vilain.x < -vilain.width) {

                this.removeVilain(vilain);

            }

        }

    }


    // ==========================================
    // DESTRUIÇÃO DO GERENCIADOR
    // ==========================================

    public destroy(): void {

        // Destrói todos os vilões e seus respectivos
        // registros de colisão.

        for (const vilain of [...this.vilains]) {

            this.removeVilain(vilain);

        }


        // Limpa a lista de entidades.

        this.vilains = [];


        // Limpa os registros de colisão restantes.

        this.colliders.clear();


        // Reinicia a distância acumulada.

        this.vilainDistance = 0;

    }

}