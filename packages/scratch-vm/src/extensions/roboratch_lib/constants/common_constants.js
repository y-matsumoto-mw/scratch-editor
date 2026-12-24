// const formatMessage = require('format-message'); // 多言語対応用

/**
 * 定数、国際化対応処理用クラス
 */
class CommonConstants {

    /**
     * BLEデバイス名の接頭語
     * @constant {string}
     * @static
     * @memberof ConstantsRoboRatch
     */
    static PREFIX_DEVICE_NAME = 'RoboR';

    /**
     * コマンドヘッダ
     */
    static COMMAND = {
        SERVO: '#A',
        LED: '#C',
        MEMORY: '#M',
        VOICE: '#V',
        PWM: '#P',
        EEPROM: '#W',
        DISTANCE: '#S',
        RESET: '#R',
        EMERGENCY_STOP: '#Q'
    };

    static RECORDING_MODE = {
        RESET: '0',
        START: '1',
        PLAY: '2',
        STOP: '9'
    };

    /**
     * ロボラッチ用拡張ブロックの名称、先頭を小文字roborで開始することでデバイス共用を実現
     * @constant {string}
     * @static
     * @memberof ConstantsRoboRatch
     */
    static EXTENSION_ID_BEGINNER = 'roborBeginner';
    static EXTENSION_ID_WORKSHOP = 'roborWorkshop';
    static EXTENSION_ID = 'roboratch';
    static EXTENSION_ID_JR = 'roborJr';
    static EXTENSION_ID_BIG = 'roborBig';
    static EXTENSION_ID_DEVELOP = 'roborDevelop';
    static EXTENSION_ID_MULTI = 'multiRoboRatch';
    static PREFIX_EXTENSION_ID = 'robor'; // デバイスを共有するための処理に利用


    /**
     * 複数台接続のスロット数
     * @constant {number}
     * @static
     * @memberof ConstantsRoboRatch
     */
    static ROBORATCH_SLOT_SIZE = 5;
    static DEFAULT_ROBORATCH_SLOT = 1; // デフォルトのスロット番号
    static ROBORATCH_SLOT_COUNT = this.DEFAULT_ROBORATCH_SLOT + this.ROBORATCH_SLOT_SIZE; // スロットの最大番号

    /**
     * BLEのUARTサービス用UUID
     * @enum {string}
     * @readonly
     * @memberof ConstantsRoboRatch
     */
    static BLE_UUID = {
        service: '6e400001-b5a3-f393-e0a9-e50e24dcca9e',
        rxChar: '6e400002-b5a3-f393-e0a9-e50e24dcca9e',
        txChar: '6e400003-b5a3-f393-e0a9-e50e24dcca9e'
    };

    /**
     * BLEデバイス一覧取得時のフィルタ、JSONファイルから取得できなかった場合に利用
     * @constant {Array<{{services:Array<String>,namePrefix:String}}>}
     * @static
     * @memberof ConstantsRoboRatch
     */
    static DEFAULT_BLE_FILTER_LIST = [
        {services: [this.BLE_UUID.service]},
        {namePrefix: this.PREFIX_DEVICE_NAME},
        {namePrefix: 'ESP32'} // TODO 暫定処置 初期接続時にJSONデータが読めていない
    ];

    /**
     * バッテリー値の平均算出の対象データ数
     * @static
     * @memberof ConstantsRoboRatch
     */
    static BATTERY_LEVEL_ARRAY_SIZE = 50; // 50回分データ蓄積
    // static BATTERY_BASE_LINE = 4.4; // リセット判断のバッテリ基準値
    /**
     * リセットコマンド送信の基準値
     * @static
     * @memberof ConstantsRoboRatch
     */
    static BATTERY_BASE_LINE = 4.05; // リセット判断のバッテリ基準値
    static BATTERY_RECOVER_LINE = 4.19; // リセット判断のバッテリ基準値 回復と見なす値
    static BATTERY_LOWER_COUNT = 10; // 基準値を下回った回数
    static BATTERY_EMERGENCY_LINE = 3.5; // 緊急リセット判断のバッテリ基準値
    static BATTERY_EMERGENCY_COUNT_MAX = 50; // 緊急リセット判断後の処理回数カウント最大値
    static BATTERY_EMERGENCY_COUNT_SEND_CMD = 5; // 緊急リセット信号を送る基準カウント

    /**
     * バッテリ関連の初期値
     * @static
     * @memberof ConstantsRoboRatch
     */
    static BATTERY_LEVEL_VALUE_INITIAL = 9999.99;
    static BATTERY_RAW_VALUE_INITIAL = 9999;
    static BATTERY_LOWER_COUNT_INITIAL = 0;
    static BATTERY_EMERGENCY_COUNT_INITIAL = 0; // 緊急リセット判断後の処理回数カウント初期値


}

module.exports = CommonConstants;
