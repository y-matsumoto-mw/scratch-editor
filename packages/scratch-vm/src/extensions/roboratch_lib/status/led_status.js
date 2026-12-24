// const Constants = require('../roboratch_lib/constants'); // RoboRatch用定数クラス
const LedConstants = require('../constants/led_constants');
const ColorUtil = require('../../../util/color.js'); // 16進->10進変換 hexToRgbメソッドを利用

class LedStatus {

    constructor () {

        this._status = LedConstants.LED_STATUS_OFF;
        this._rgb = LedConstants.RGB_BLACK;
    }

    /**
     * ON/OFF
     */
    get status() {
        return this._status;
    }

    set status(status) {
        this._status = status;
    }

    isOn() {
        return this._status === LedConstants.LED_STATUS_ON;
    }

    isOff() {
        return this._status === LedConstants.LED_STATUS_OFF;
    }

    turnOn() {
        this._status = LedConstants.LED_STATUS_ON;
    }

    turnOff() {
        this._status = LedConstants.LED_STATUS_OFF;
    }

    /**
     * RGB
     */
    get rgb() {
        return {...this._rgb};
    }

    set rgb(rgb) {
        this._rgb = {
            r: Number(rgb.r),
            g: Number(rgb.g),
            b: Number(rgb.b)
        };
    }

    /**
     * R/G/B個別変更
     */
    setRed (value) {
        this._rgb.r = Number(value);
    }

    setGreen (value) {
        this._rgb.g = Number(value);
    }

    setBlue (value) {
        this._rgb.b = Number(value);
    }


    /**
     * ColorCode
     */
    get colorCode() {
        return ColorUtil.rgbToColorCode(this._rgb);
    }

    set colorCode(colorCode) {
        this._rgb =
            ColorUtil.colorCodeToRgb(colorCode);
    }

    /**
     * 黒判定
     */
    isBlack() {
        return (
            this._rgb.r === 0 &&
            this._rgb.g === 0 &&
            this._rgb.b === 0
        );
    }

    /**
     * LEDの状態と色情報を更新
     * @param {*} status 点灯か消灯かの状態
     * @param {*} rgb 色情報
     */
    update (status, rgb){
        console.log(`LedStatus#update:status:${status}:rgb:${rgb.r}${rgb.g}${rgb.b}\n`);
        this.status = status;
        this.rgb = rgb;
    }

    // 現在の値と指定された色要素(RGB)と明るさを元にRGBを算出
    getTempRGBFromBrightness (colorNo, brightness) {
        const rgb = this.rgb;

        // あかるさに指定された数値を0～255の範囲に制限する
        // brightness = this._validBrightness(Number(brightness));
        // 指定されたカラー番号の明るさを変更
        switch (colorNo) {
        case LedConstants.COLOR_TYPE.RED:
            rgb.r = brightness;
            break;
        case LedConstants.COLOR_TYPE.GREEN:
            rgb.g = brightness;
            break;
        case LedConstants.COLOR_TYPE.BLUE:
            rgb.b = brightness;
            break;
        case LedConstants.COLOR_TYPE.RGB:
            rgb.r = brightness;
            rgb.g = brightness;
            rgb.b = brightness;
            break;
        }
        return rgb;
    }


}
module.exports = LedStatus;
