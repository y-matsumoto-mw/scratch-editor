const MathUtil = require('../../util/math-util');
const LedConstants = require('../roboratch_lib/constants/led_constants');

class RoboRatchValidation{

    /**
     * 明るさの調整
     * @param {*} brightness 調整前の明るさ
     * @returns 調整後の明るさ
     */
    static validBrightness (brightness) {
        // 入力されたカラーコードの値を0~255に収まるように調整
        brightness = MathUtil.clamp(
            brightness,
            LedConstants.DEC_COLOR_MIN,
            LedConstants.DEC_COLOR_MAX
        );
        // if (number < 0){
        //     number = 0;
        // } else if (number > 255){
        //     number = 255;
        // }
        return brightness;
    }
}
module.exports = RoboRatchValidation;
