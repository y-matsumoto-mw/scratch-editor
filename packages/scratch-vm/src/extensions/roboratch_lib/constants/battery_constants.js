class BatteryConstants {
/**
     * バッテリー値の平均算出の対象データ数
     * @static
     * @memberof BatteryConstants
     */
    static BATTERY_LEVEL_ARRAY_SIZE = 50; // 50回分データ蓄積
    // static BATTERY_BASE_LINE = 4.4; // リセット判断のバッテリ基準値

    // 受信データから電圧に変換するときに必要な数値
    //  (3.3 / 4096) * Number(value) * 2;
    // @see https://rikeinoyohaku.com/adc-resolution-voltage-conversion/
    static ADC_REFERENCE_VOLTAGE = 3.3;
    static ADC_RESOLUTION = 4096;
    static ADC_MAX_VALUE = 4095;
    static VOLTAGE_DIVIDER = 2;

    // 平均計算に使用するデータ数
    static BATTERY_LEVEL_ARRAY_SIZE = 50;

    /**
     * リセットコマンド送信の基準値
     * @static
     * @memberof BatteryConstants
     */
    static BATTERY_BASE_LINE = 4.05; // リセット判断のバッテリ基準値
    static BATTERY_RECOVER_LINE = 4.19; // リセット判断のバッテリ基準値 回復と見なす値
    static BATTERY_LOWER_COUNT = 10; // 基準値を下回った回数
    
    static BATTERY_EMERGENCY_LINE = 3.5; // 緊急リセット判断のバッテリ基準値
    static BATTERY_EMERGENCY_COUNT_MAX = 50; // 緊急リセット判断後の処理回数カウント最大値
    static BATTERY_EMERGENCY_COUNT_SEND_CMD = 5; // 緊急リセット信号を送る基準カウント

    // 電圧回復判定
    static BATTERY_RECOVER_COUNT = 5;

    /**
     * バッテリ関連の初期値
     * @static
     * @memberof BatteryConstants
     */
    static BATTERY_LEVEL_VALUE_INITIAL = 9999.99;
    static BATTERY_RAW_VALUE_INITIAL = 9999;
    static BATTERY_LOWER_COUNT_INITIAL = 0;
    static BATTERY_EMERGENCY_COUNT_INITIAL = 0; // 緊急リセット判断後の処理回数カウント初期値

    // Scratch表示用レベル判定
    static BATTERY_DISPLAY_LEVELS = [
        4.5,
        4.3,
        4.2,
        4.1
    ];

} module.exports = BatteryConstants;
