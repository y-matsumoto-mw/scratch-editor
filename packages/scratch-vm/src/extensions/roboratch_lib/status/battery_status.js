const BatteryConstants = require('../constants/battery_constants');
class BatteryStatus {
    static EVENT = {
        EMERGENCY: 'EMERGENCY',
        LOW_BATTERY: 'LOW_BATTERY',
        RECOVERED: 'RECOVERED'
    };

    constructor() {
        this.reset();
        this.rawValue = BatteryConstants.BATTERY_RAW_VALUE_INITIAL;
    }

    reset () {
        // 測定値
        // this.rawValue = null;
        this.rawValue = BatteryConstants.BATTERY_RAW_VALUE_INITIAL;
        this.voltage = null;
        this.averageValue = null;
        this.averageVoltage = null;

        // 平均計算
        this._lvArray = [];

        // 判定カウンター
        this._emergencyCnt = 0;
        this._lowerCount = 0;
        this._recoverCnt = 0;

        // 判定状態
        this.isEmergency = false;
        this.isBatteryLow = false;
    }

    /**
     * ADC値を電圧へ変換
     * @param {*} value 変換対象の値
     * @returns 変換結果
     */
    _calcVoltage(value) {
        return (
            BatteryConstants.ADC_REFERENCE_VOLTAGE /
            BatteryConstants.ADC_RESOLUTION
        ) * value * BatteryConstants.VOLTAGE_DIVIDER;
    }

    /**
     * ADC値を受け取ってバッテリー状態を更新
     *
     * @param {number|string} value ADC値
     * @returns {Array} 発生したイベント
     */
    update (value) {
        const events = [];
        const rawValue = Number(value);

        // 値が異常値だった場合、なにもしない
        if (
            !Number.isFinite(rawValue) ||
            !Number.isInteger(rawValue) ||
            rawValue <= 0 ||
            rawValue > 4095
        ) {
            return events;
        }

        // 最新値を保持
        this.rawValue = rawValue;
        this.voltage = this._calcVoltage(rawValue);

        // 瞬間的な電圧低下を判定
        this._checkEmergency(events);

        // 平均電圧を更新
        this._updateAverage(events);

        // 回復判定
        this._checkRecovery(events);

        return events;
    }

    /**
     * 緊急電圧低下の判定
     */
    _checkEmergency (events) {
        if (
            this.voltage <
            BatteryConstants.BATTERY_EMERGENCY_LINE
        ) {
            // 緊急状態を下回っていたら、緊急状態カウントを増やす
            this._emergencyCnt++;
        } else {
            // 下回っていなかったらカウント初期化
            this._emergencyCnt = 0;
        }

        if (
            this._emergencyCnt >=
                BatteryConstants.BATTERY_EMERGENCY_COUNT_SEND_CMD &&
            !this.isEmergency
        ) {
            // 緊急状態信号を送信する必要がある状況下
            this.isEmergency = true;

            events.push({
                type: BatteryStatus.EVENT.EMERGENCY,
                voltage: this.voltage
            });
        }
    }

    /**
     * 平均電圧の更新
     */
    _updateAverage (events) {
        this._lvArray.push(this.rawValue);

        if (
            this._lvArray.length <
            BatteryConstants.BATTERY_LEVEL_ARRAY_SIZE
        ) {
            return;
        }

        const sum = this._lvArray.reduce(
            (total, value) => total + value,
            0
        );

        this.averageValue = sum / this._lvArray.length;
        this.averageVoltage =
            this._calcVoltage(this.averageValue);

        // 次の測定期間へ
        this._lvArray.length = 0;

        // 平均電圧で判定
        this._checkLowBattery(events);
    }

    /**
     * 継続的な低電圧を判定
     */
    _checkLowBattery(events) {
        if (
            this.averageVoltage <
            BatteryConstants.BATTERY_BASE_LINE
        ) {
            this._lowerCount++;

        } else if (
            this.averageVoltage >=
            BatteryConstants.BATTERY_RECOVER_LINE
        ) {
            this._lowerCount = 0;
        }

        if (
            this._lowerCount >=
                BatteryConstants.BATTERY_LOWER_COUNT &&
            !this.isBatteryLow
        ) {
            this.isBatteryLow = true;

            events.push({
                type: BatteryStatus.EVENT.LOW_BATTERY,
                voltage: this.averageVoltage
            });
        }
    }

    /**
     * 電圧回復の確認
     */
    _checkRecovery(events) {
        if (!this.isEmergency && !this.isBatteryLow) {
            this._recoverCnt = 0;
            return;
        }

        if (
            this.voltage >=
            BatteryConstants.BATTERY_RECOVER_LINE
        ) {
            this._recoverCnt++;
        } else {
            this._recoverCnt = 0;
        }

        if (
            this._recoverCnt <
            BatteryConstants.BATTERY_RECOVER_COUNT
        ) {
            return;
        }

        // 電圧が回復
        this.isEmergency = false;
        this.isBatteryLow = false;

        this._emergencyCnt = 0;
        this._lowerCount = 0;
        this._recoverCnt = 0;

        // 古い測定値を持ち越さない
        this._lvArray.length = 0;

        events.push({
            type: BatteryStatus.EVENT.RECOVERED,
            voltage: this.voltage
        });
    }

    /**
     * バッテリー表示レベル
     * 0: 90
     * 1: 60
     * 2: 20
     * 3: 10
     * 4: 0
     * @returns {number|null} バッテリー表示レベルのインデックス。電圧が数値でない場合は null。
     */
    getLevelIndex () {
        const voltage = this.averageVoltage;

        if (!Number.isFinite(voltage)) {
            return null;
        }

        const levels =
            BatteryConstants.BATTERY_DISPLAY_LEVELS;

        const index = levels.findIndex(
            threshold => voltage >= threshold
        );

        return index === -1 ? levels.length : index;
    }

    getVoltage() {
        return this.voltage;
    }

    getAverageVoltage() {
        return this.averageVoltage;
    }

    getRawValue() {
        return this.rawValue;
    }

    getAverageValue() {
        return this.averageValue;
    }

} module.exports = BatteryStatus;
