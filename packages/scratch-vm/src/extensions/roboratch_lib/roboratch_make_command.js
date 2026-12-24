const {CommonConstants,MotorConstants,SpeakConstants} = require('../roboratch_lib/constants'); // RoboRatch用定数クラス
// const SpeakConstants = require('../roboratch_lib/constants/speak_constants.js');
// const MotorConstants = require('../roboratch_lib/constants/motor_constants.js'); // RoboRatch用定数クラス
// const ColorUtil = require('../../util/color.js'); // 16進->10進変換 hexToRgbメソッドを利用
const KanaUtil = require('../roboratch_lib/kana_util'); // RoboRatch用かな->ローマ字変換用
// const MathUtil = require('../../util/math-util');
const formatMessage = require('format-message'); // 多言語対応用


class RoboRatchMakeCommand {

    /**
     * サーボの部品番号、角度、速度指示用 #Aコマンド生成
     * @param {string} mno パーツ番号
     * @param {string} angle 角度
     * @param {string} speed 速度
     * @returns コマンド文字列
     * @memberof Scratch3Roboratches
     */
    static makeCmdBodyPartsAngleSpeed (mno,angle,speed) {
        // 角度は、マイナスで来ることも想定して絶対値を取得
        angle = Math.abs(Number(angle));
        // 角度が最大値を超えてたら最大値にする
        if (angle > MotorConstants.ANGLE_MAX){
            angle = MotorConstants.ANGLE_MAX;
        }
        // #Aコマンドを生成する。
        const partsNoStr = (`00${mno}`).slice(-2);
        const angleStr = (`000${angle}`).slice(-3);
        const speedStr = (`0000${speed}`).slice(-4);
        const cmdStr = `${CommonConstants.COMMAND.SERVO}${partsNoStr}${angleStr}${speedStr}`;
        console.log(`サーボを動作させるコマンドを生成: ${cmdStr}\n`);
        return cmdStr;
    }

    /**
     * タイヤの動かす角度を算出して、サーボを動かすコマンドを発行
     * @param {*} mno 部品番号
     * @param {*} direction 向き
     * @param {*} power 向き
     * @returns コマンド文字列
     * @memberof Scratch3RoboRJr
     */
    static makeCmdTire (mno, direction, power) {
        const powerNum = Number.parseInt(power, 10);
        const directNum = Number.parseInt(direction, 10);
        let angle = 0;
        const range = MotorConstants.TIRE_PARTS_RANGE;
        let cmdStr = '';
        if (power >= 0 && power <= 5) { // パワーが0～5か？ 範囲外の扱いを検討必要
            angle = MotorConstants.TIRE_PARTS_NEUTRAL + (directNum * powerNum * range);

            console.log(`タイヤ: angle ${angle}\n`);
            cmdStr = this.makeCmdBodyPartsAngleSpeed(
                mno,
                angle,
                MotorConstants.TIRE_PARTS_DEFAULT_SPEED
            );
        }
        return cmdStr;
    }

    /**
     * 音声コマンド文字列の生成
     * @param {*} inputStr 入力された文字列
     * @returns 音声コマンド
     */
    static makeCmdVoice (inputStr) {
        let isNotNum = true; // 数字のみではない場合 true
        if (inputStr === null || inputStr.length === 0) {
            // 文字列が空の場合何もしない
            return null;
        }
        if (KanaUtil.isIncludeInvalidChar(inputStr)){
            // 漢字か半角カタカナなど無効な文字を含む場合は、コマンドを送信しない
            return null;
        }
        
        if (typeof inputStr === 'string'){
            // 文字列の場合
            // 英数字・記号を半角に変換
            inputStr = KanaUtil.fullToHalfWidth(inputStr);
            if (KanaUtil.includeKana(inputStr)){
                // カタカナ、ひらがなを含む場合
                if (inputStr.length > SpeakConstants.VOICE_WORD_LENGTH_FULL){
                    // 文字数が13文字を超えている場合、先頭から13文字を対象とする
                    inputStr = inputStr.substring(0, SpeakConstants.VOICE_WORD_LENGTH_FULL);
                }
                inputStr = KanaUtil.kanaToRoman(inputStr);

            } else if (KanaUtil.isNumeric(inputStr)) {
                // 数字のみの場合、
                isNotNum = false;
                // 数字の最大桁数を超えている場合、先頭から最大文字数を対象とする
                inputStr = inputStr.substring(0, SpeakConstants.NUMERIC_WORD_LENGTH_MAX);

                // 桁読みタグをつけた文字列を生成
                inputStr = `${SpeakConstants.TAG_FOR_NUMERIC_START}${inputStr}${SpeakConstants.TAG_FOR_NUMERIC_END}`;

            } else if (inputStr.length > SpeakConstants.VOICE_WORD_LENGTH_HALF){
                // 英数字、記号のみの場合で、文字数が26文字を超えている場合、先頭から26文字を対象とする
                inputStr = inputStr.substring(0, SpeakConstants.VOICE_WORD_LENGTH_HALF);
                // 最後に母音(aiueo)、n、数字、記号が出現する位置(マイナス値)を取得
                const position = KanaUtil.checkLastChar(inputStr);
                if (position < 0){
                    // 最後の文字が母音(aiueo)、n、数字、記号ではない場合、
                    // 最後に母音、n、数字、記号が出現する位置まで切り取る
                    inputStr = inputStr.slice(0, position);
                }
            }
        } else {
            // 文字列ではない場合、文字列に変換
            inputStr = inputStr.toString();
            if (inputStr.length > SpeakConstants.VOICE_WORD_LENGTH_HALF){
                // 文字数が26文字を超えている場合、先頭から26文字を対象とする
                inputStr = inputStr.substring(0, SpeakConstants.VOICE_WORD_LENGTH_HALF);
            }
            
        }
        if (isNotNum){
            // 数字のみではない場合、小文字に統一
            inputStr = inputStr.toLowerCase();
        }
        // コマンドの生成
        const cmdStr = `${CommonConstants.COMMAND.VOICE}${inputStr}`;
        console.log(`音声コマンドを生成しました。: ${cmdStr}\n`);
        return cmdStr;
    }

    /**
     * 選択された文字列から音声コマンドを生成
     * @param {*} inputtext 選択された文字列のロケールプロパティ名
     * @returns 音声コマンド
     */
    static makeCmdVoiceFromSelected (inputtext) {
        const message = formatMessage({
            id: inputtext,
            default: 'roboratch desu',
            description: 'speak word'
        });

        // ローマ字バージョンの処理
        // const text = "#V" + args.TEXT.toLowerCase();
        // かな・カナ対応バージョンの処理
        // const kanatext = UtilKana.kanaToRoman(message, 'hepburn', {bmp: false, longSound: 'hyphen'});
        const kanatext = KanaUtil.kanaToRoman(message);
        const cmdStr = `${CommonConstants.COMMAND.VOICE}${kanatext}`;
        console.log(`音声コマンドを生成しました。: ${cmdStr}\n`);
        return cmdStr;
    }

    /**
     * LEDの色指示用 #Cコマンド生成
     * @param {string} rgb rgbプロパティ
     * @returns {string} #Cコマンド文字列
     * @memberof Scratch3Roboratches
     */
    static makeCmdLed (rgb) {
        // const colorRgb = ColorUtil.hexToRgb(code);
        const redDec = String(rgb.r).padStart(3, '0');
        const greenDec = String(rgb.g).padStart(3, '0');
        const blueDec = String(rgb.b).padStart(3, '0');
        // #C[r3][g3][b3]でコマンドを生成、REDの場合#C255000000
        const cmdStr = `${CommonConstants.COMMAND.LED}${redDec}${greenDec}${blueDec}`;
        console.log(`LEDの色コマンドを生成しました。: ${cmdStr}\n`);
        return cmdStr;
    }

}
module.exports = RoboRatchMakeCommand;
