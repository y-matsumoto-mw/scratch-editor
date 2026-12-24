class SensorConstants{

    // 読み込みデータの形式 S(電圧),距離センサ値E,L照度センサ左,R照度センサ右 L,Rはない場合もあり
    static READ_DATA_REGEX_PATTERN = /^S(\d+),(\d+)E(?:,L(\d+),R(\d+))?$/;
        

    /**
     * センサー種別
     * @static
     * @memberof ConstantsRoboRatch
     */
    static TYPES = {
        ULTRASONIC: 'ultrasonic',
        TRACKER: 'tracker'
    };

    static SETTINGS = {
        ultrasonic: {
            sampleSize: 5,
            ignoreZero: true,
            defaultValue: 999
        },
        tracker: {
            sampleSize: 1,
            ignoreZero: true,
            defaultValue: 9999
        }
    };

} module.exports = SensorConstants;
