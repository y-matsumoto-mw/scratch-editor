const SensorConstants = require('../constants/sensor_constants');

class SensorStatus {
    constructor (type) {
        this._settings = SensorConstants.SETTINGS[type];

        if (!this._settings) {
            throw new Error(`Unknown sensor type: ${type}`);
        }

        this._type = type;
        this._sampleSize = this._settings.sampleSize; // 蓄積するサンプルデータの数
        this._ignoreZero = this._settings.ignoreZero; // 0を無視するかどうか

        this._values = []; // 値の蓄積
        this._latest = this._settings.defaultValue; // 最新値
        this._previous = this._settings.defaultValue; // 前回値
        this._average = null; // 平均値
        this._updatedAt = null; // 更新時刻
    }

    update (value) {
        if (!Number.isFinite(value)) return;

        // 無効値は更新しない
        if (this._ignoreZero && value === 0) return;

        // 現在値を前回値に保存
        this._previous = this._latest;
        this._latest = value;

        this._updatedAt = Date.now();

        this._values.push(value);

        if (this._values.length > this._sampleSize) {
            this._values.shift();
        }

        const sum = this._values.reduce((a, b) => a + b, 0);
        this._average = sum / this._values.length;
    }

    get latest () {
        return this._latest;
    }

    get previous (){
        return this._previous;
    }

    get average () {
        return this._average;
    }

    get updatedAt () {
        return this._updatedAt;
    }

    reset () {
        this._values = [];
        this._latest = this._settings.defaultValue;
        this._previous = this._settings.defaultValue;
        this._average = null;
        this._updatedAt = null;
    }
}

module.exports = SensorStatus;
