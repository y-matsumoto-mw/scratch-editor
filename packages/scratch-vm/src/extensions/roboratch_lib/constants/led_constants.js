class LedConstants {
/**
     * LED点灯状態の初期値カラーコード
     * @constant {string}
     * @static
     * @memberof LedConstants
     */
    static DEFAULT_COLOR_ON = '#ffffff';
    /**
     * LED消灯状態の初期値カラーコード
     * @constant {string}
     * @static
     * @memberof LedConstants
     */
    static DEFAULT_COLOR_OFF = '#000000';

    /**
     * RGBオブジェクト 黒
     * @constant {Object}
     * @static
     * @memberof LedConstants
     */
    static RGB_BLACK = Object.freeze({
        r: 0,
        g: 0,
        b: 0
    });
    /**
     * RGBオブジェクト 白
     * @constant {Object}
     * @static
     * @memberof LedConstants
     */
    static RGB_WHITE = Object.freeze({
        r: 255,
        g: 255,
        b: 255
    });
    
    /**
     * カラーコード10進表記の最小値
     * @constant {number}
     * @static
     * @memberof LedConstants
     */
    static DEC_COLOR_MIN = 0;

    /**
     * カラーコード10進表記の最大値
     * @constant {number}
     * @static
     * @memberof LedConstants
     */
    static DEC_COLOR_MAX = 255;

    /**
     * LEDの状態 消灯
     * @constant {boolean}
     * @static
     * @memberof LedConstants
     */
    static LED_STATUS_OFF = false;
    /**
     * LEDの状態 点灯
     * @constant {boolean}
     * @static
     * @memberof LedConstants
     */
    static LED_STATUS_ON = true;

    /**
     * LEDのON/OFF状態(数字)のマップ
     * @type {{OFF: string, ON: string}}
     * @static
     * @memberof LedConstants
     */
    static STATUS = {
        OFF: '0',
        ON: '1'
    };

    /**
     * ステータス値の変換 String型→boolean
     * @param {*} value 変換前の値
     * @returns 変換後の値
     * @memberof LedConstants
     */
    static StatusToBoolean (value) {
        return value === this.STATUS.ON;
    }

    /**
     * LED状態メニューの定義、生成時にMenuUtilクラスのメソッドで多言語対応処理を行う
     * @memberof LedConstants
     */
    static STATUS_MENU_DEF = [
        {
            key: 'OFF',
            id: 'roboratch.led.switch.off',
            defaultMessage: 'OFF'
        },
        {
            key: 'ON',
            id: 'roboratch.led.switch.on',
            defaultMessage: 'ON'
        }
    ];

    /**
     * LEDの色番号
     * @type {{RED: string, GREEN: string, BLUE: string, RGB: string}}
     * @static
     * @memberof LedConstants
     */
    static COLOR_TYPE = {
        RED: '0',
        GREEN: '1',
        BLUE: '2',
        RGB: '3'
    };

    /**
     * 色種別メニューの定義、生成時にMenuUtilクラスのメソッドで多言語対応処理を行う
     * @memberof LedConstants
     */
    static COLOR_TYPE_MENU_DEF = [
        {
            key: 'RED',
            id: 'roboratch.led.color.red',
            defaultMessage: 'Red'
        },
        {
            key: 'GREEN',
            id: 'roboratch.led.color.green',
            defaultMessage: 'Green'
        },
        {
            key: 'BLUE',
            id: 'roboratch.led.color.blue',
            defaultMessage: 'Blue'
        },
        {
            key: 'RGB',
            id: 'roboratch.led.color.full',
            defaultMessage: 'full'
        }
    ];

    /**
     * 色ブロックの選択肢 カラーコード
     * @static
     * @memberof LedConstants
     */
    static COLOR_CODE = {
        WHITE: '#ffffff',
        RED: '#ff0000',
        ORANGE: '#e64000',
        YELLOW: '#ff8000',
        GREEN: '#008000',
        SKYBLUE: '#00ffff',
        BLUE: '#0000ff',
        PURPLE: '#a514a5',
        BLACK: '#000000'
    };

    /**
     * 色の名前メニューの定義、生成時にMenuUtilクラスのメソッドで多言語対応処理を行う
     * @memberof LedConstants
     */
    static COLOR_CODE_MENU_DEF = [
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
        },
        {
            key: 'BLACK',
            id: 'roboratch.led.switch.off',
            defaultMessage: 'OFF'
        }
    ];

}module.exports = LedConstants;
