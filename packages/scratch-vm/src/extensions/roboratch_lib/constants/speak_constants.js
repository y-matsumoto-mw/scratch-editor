class SpeakConstants {

    static TAG_FOR_NUMERIC_START = '<NUMK VAL=';
    static TAG_FOR_NUMERIC_END = '>';

    static VOICE_WORD_LENGTH_FULL = 13; // 全角の最大文字数
    static VOICE_WORD_LENGTH_HALF = this.VOICE_WORD_LENGTH_FULL * 2; // 半角の最大文字数

    // 数値の桁数 半角の最大文字数から、ICのタグ文字数を引いて算出
    static NUMERIC_WORD_LENGTH_MAX =
        this.VOICE_WORD_LENGTH_HALF - (this.TAG_FOR_NUMERIC_START.length + this.TAG_FOR_NUMERIC_END.length);

    /**
     * おはなしブロックの選択肢 あいさつ
     * node-module/scratch-l10n/locales/editor-msgs.jsで発音をひらがなで指定
     * @static
     * @memberof ConstantsRoboRatch
     */
    static GREETING = {
        MORNING: 'roboratch.speak.word.greeting.morning.value',
        HELLO: 'roboratch.speak.word.greeting.hello.value',
        EVENING: 'roboratch.speak.word.greeting.evening.value',
        THANKYOU: 'roboratch.speak.word.greeting.thankyou.value',
        MEETYOU: 'roboratch.speak.word.greeting.meetyou.value',
        ATTENTION: 'roboratch.speak.word.greeting.attention.value'
    };
    /**
     * おはなしブロックの選択肢 じゃんけん
     * node-module/scratch-l10n/locales/editor-msgs.jsで発音をひらがなで指定
     * @static
     * @memberof ConstantsRoboRatch
     */
    static RPS = {
        RPS: 'roboratch.speak.word.rps.rock-paper-scissors.value',
        DRAW_RESTART: 'roboratch.speak.word.rps.draw-restart.value',
        ROCK: 'roboratch.speak.word.rps.rock.value',
        PAPER: 'roboratch.speak.word.rps.paper.value',
        SCISSORS: 'roboratch.speak.word.rps.scissors.value',
        DRAW: 'roboratch.speak.word.rps.draw.value',
        WIN: 'roboratch.speak.word.rps.win.value',
        LOSE: 'roboratch.speak.word.rps.lose.value'
    };

    /**
     * おはなしブロックの選択肢 色の名前
     * node-module/scratch-l10n/locales/editor-msgs.jsで発音をひらがなで指定
     * @static
     * @memberof ConstantsRoboRatch
     */
    static COLOR_NAME = {
        WHITE: 'roboratch.speak.word.color.white.value',
        RED: 'roboratch.speak.word.color.red.value',
        ORANGE: 'roboratch.speak.word.color.orange.value',
        YELLOW: 'roboratch.speak.word.color.yellow.value',
        GREEN: 'roboratch.speak.word.color.green.value',
        SKYBLUE: 'roboratch.speak.word.color.skyblue.value',
        BLUE: 'roboratch.speak.word.color.blue.value',
        PURPLE: 'roboratch.speak.word.color.purple.value'
    };
    /**
     * 多言語対応：はなす(あいさつ) ブロックの選択肢文字列を生成
     * @readonly
     * @static
     * @memberof ConstantsRoboRatch
     */
    static GREETING_MENU_DEF = [
        {
            key: 'MORNING',
            id: 'roboratch.speak.word.greeting.morning',
            defaultMessage: 'Good morning'
        },
        {
            key: 'HELLO',
            id: 'roboratch.speak.word.greeting.hello',
            defaultMessage: 'hello'
        },
        {
            key: 'EVENING',
            id: 'roboratch.speak.word.greeting.evening',
            defaultMessage: 'good evening'
        },
        {
            key: 'THANKYOU',
            id: 'roboratch.speak.word.greeting.thankyou',
            defaultMessage: 'thank you'
        },
        {
            key: 'MEETYOU',
            id: 'roboratch.speak.word.greeting.meetyou',
            defaultMessage: 'nice to meet you'
        },
        {
            key: 'ATTENTION',
            id: 'roboratch.speak.word.greeting.attention',
            defaultMessage: 'stand to attention'
        }
    ];

    /**
     * 多言語対応：はなす(じゃんけん) ブロックの選択肢文字列を生成
     * @readonly
     * @static
     * @memberof ConstantsRoboRatch
     */
    static RPS_MENU_DEF = [
        {
            key: 'RPS',
            id: 'roboratch.speak.word.rps.rock-paper-scissors',
            defaultMessage: 'Rock Paper Scissors Go'
        },
        {
            key: 'DRAW_RESTART',
            id: 'roboratch.speak.word.rps.draw-restart',
            defaultMessage: 'Draw. Ready set go.'
        },
        {
            key: 'ROCK',
            id: 'roboratch.speak.word.rps.rock',
            defaultMessage: 'rock.'
        },
        {
            key: 'PAPER',
            id: 'roboratch.speak.word.rps.paper',
            defaultMessage: 'paper.'
        },
        {
            key: 'SCISSORS',
            id: 'roboratch.speak.word.rps.scissors',
            defaultMessage: 'scissors.'
        },
        {
            key: 'DRAW',
            id: 'roboratch.speak.word.rps.draw',
            defaultMessage: 'we draw.'
        },
        {
            key: 'WIN',
            id: 'roboratch.speak.word.rps.win',
            defaultMessage: 'I win.'
        },
        {
            key: 'LOSE',
            id: 'roboratch.speak.word.rps.lose',
            defaultMessage: 'I lose.'
        }
    ];
    /**
     * 多言語対応：はなす(色の名前) ブロックの選択肢文字列を生成
     * @readonly
     * @static
     * @memberof ConstantsRoboRatch
     */
    static COLOR_NAME_MENU_DEF = [
        {
            key: 'WHITE',
            id: 'roboratch.speak.word.color.white',
            defaultMessage: 'white'
        },
        {
            key: 'RED',
            id: 'roboratch.speak.word.color.red',
            defaultMessage: 'red'
        },
        {
            key: 'ORANGE',
            id: 'roboratch.speak.word.color.orange',
            defaultMessage: 'orange'
        },
        {
            key: 'YELLOW',
            id: 'roboratch.speak.word.color.yellow',
            defaultMessage: 'yellow'
        },
        {
            key: 'GREEN',
            id: 'roboratch.speak.word.color.green',
            defaultMessage: 'green'
        },
        {
            key: 'SKYBLUE',
            id: 'roboratch.speak.word.color.skyblue',
            defaultMessage: 'skyblue'
        },
        {
            key: 'BLUE',
            id: 'roboratch.speak.word.color.blue',
            defaultMessage: 'blue'
        },
        {
            key: 'PURPLE',
            id: 'roboratch.speak.word.color.purple',
            defaultMessage: 'purple'
        }
    ];

}
module.exports = SpeakConstants;
