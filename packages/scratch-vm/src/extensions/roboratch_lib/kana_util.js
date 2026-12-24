/**
 * @file overview かたかなローマ字変換処理
 * 参照元:https://shanabrian.com/web/javascript/kana-to-roman.php
 */
/**
 * ひらがな->ローマ字変換マップ
 * 通常のローマ字ではなく音声合成チップATP3011F4に対応したローマ字に変換
 * @constant {Object}
 * @type {*}
 */
const romanMap = new Map([
    ['あ', 'a'], ['い', 'i'], ['う', 'u'], ['え', 'e'], ['お', 'o'],
    ['か', 'ka'], ['き', 'ki'], ['く', 'ku'], ['け', 'ke'], ['こ', 'ko'],
    ['さ', 'sa'], ['し', 'si'], ['す', 'su'], ['せ', 'se'], ['そ', 'so'],
    ['た', 'ta'], ['ち', 'ti'], ['つ', 'tu'], ['て', 'te'], ['と', 'to'],
    ['な', 'na'], ['に', 'ni'], ['ぬ', 'nu'], ['ね', 'ne'], ['の', 'no'],
    ['は', 'ha'], ['ひ', 'hi'], ['ふ', 'hu'], ['へ', 'he'], ['ほ', 'ho'],
    ['ま', 'ma'], ['み', 'mi'], ['む', 'mu'], ['め', 'me'], ['も', 'mo'],
    ['や', 'ya'], ['ゆ', 'yu'], ['よ', 'yo'],
    ['ら', 'ra'], ['り', 'ri'], ['る', 'ru'], ['れ', 're'], ['ろ', 'ro'],
    ['わ', 'wa'], ['ゐ', 'i'], ['ゑ', 'e'], ['を', 'wo'],
    ['ん', 'n'],
    ['が', 'ga'], ['ぎ', 'gi'], ['ぐ', 'gu'], ['げ', 'ge'], ['ご', 'go'],
    ['ざ', 'za'], ['じ', 'zi'], ['ず', 'zu'], ['ぜ', 'ze'], ['ぞ', 'zo'],
    ['だ', 'da'], ['ぢ', 'di'], ['づ', 'du'], ['で', 'de'], ['ど', 'do'],
    ['ば', 'ba'], ['び', 'bi'], ['ぶ', 'bu'], ['べ', 'be'], ['ぼ', 'bo'],
    ['ぱ', 'pa'], ['ぴ', 'pi'], ['ぷ', 'pu'], ['ぺ', 'pe'], ['ぽ', 'po'],
    ['いぇ', 'ye'], ['うぃ', 'wi'], ['うぇ', 'we'],
    ['きゃ', 'kya'], ['きゅ', 'kyu'], ['きょ', 'kyo'],
    ['しゃ', 'sya'], ['しゅ', 'syu'], ['しぇ', 'sye'], ['しょ', 'syo'],
    ['すぃ', 'swi'],
    ['ちゃ', 'tya'], ['ちゅ', 'tyu'], ['ちぇ', 'tye'], ['ちょ', 'tyo'],
    ['つぁ', 'tsa'], ['つぃ', 'tsi'], ['とぅ', 'twu'], ['つぇ', 'tse'], ['つぉ', 'tso'],
    ['てぃ', 'thi'], ['てゅ', 'thu'],
    ['にゃ', 'nya'], ['にゅ', 'nyu'], ['にぇ', 'nye'], ['にょ', 'nyo'],
    ['ひゃ', 'hya'], ['ひゅ', 'hyu'], ['ひぇ', 'hye'], ['ひょ', 'hyo'],
    ['ふぁ', 'fa'], ['ふぃ', 'fi'], ['ふぇ', 'fe'], ['ふぉ', 'fo'],
    ['みゃ', 'mya'], ['みゅ', 'myu'], ['みぇ', 'mye'], ['みょ', 'myo'],
    ['りゃ', 'rya'], ['りゅ', 'ryu'], ['りぇ', 'rye'], ['りょ', 'ryo'],
    ['ヴぁ', 'va'], ['ヴぃ', 'vi'], ['ヴ', 'vu'], ['ヴぇ', 've'], ['ヴぉ', 'vo'],
    ['ぎゃ', 'gya'], ['ぎゅ', 'gyu'], ['ぎぇ', 'gye'], ['ぎょ', 'gyo'],
    ['じゃ', 'ja'], ['じゅ', 'ju'], ['じぇ', 'je'], ['じょ', 'jo'],
    ['ずぃ', 'zwi'],
    ['ぢゃ', 'zya'], ['ぢゅ', 'zyu'], ['ぢぇ', 'zye'], ['ぢょ', 'zyo'],
    ['でぃ', 'dhi'], ['でゅ', 'dhu'], ['どぅ', 'dwu'],
    ['びゃ', 'bya'], ['びゅ', 'byu'], ['びぇ', 'bye'], ['びょ', 'byo'],
    ['ぴゃ', 'pya'], ['ぴゅ', 'pyu'], ['ぴぇ', 'pye'], ['ぴょ', 'pyo'],
    ['ぁ', 'a'], ['ぃ', 'i'], ['ぅ', 'u'], ['ぇ', 'e'], ['ぉ', 'o'],
    ['ゃ', 'ya'], ['ゅ', 'yu'], ['ょ', 'yo'], ['ゎ', 'wa'],
    ['っ', 'xtu'],
    ['ー', '-'],
    ['-', '-'],
    ['～', '-'],
    ['、', ','],
    ['，', ','],
    [',', ','],
    ['。', '.'],
    ['.', '.'],
    ['？', '?'],
    ['?', '?'],
    ['_', '_'],
    ["'", "'"]
]);


/**
 * ひらがな処理用クラス
 */
class KanaUtil {

    /**
     * ひらがなから対応するローマ字を取得
     * @param {string} kana 元となるひらがな
     * @returns {string} 見つかった場合は対応するローマ字、数字の場合は見つからなかったら元のひらがなを返す
     */
    static getRoman (kana) {
        let resultStr = kana;
        if (romanMap.has(kana)) {
            // マップにある場合
            resultStr = romanMap.get(kana);
        } else if (KanaUtil.isNotNumberAlphabet(kana)) {
            // 英数字ではない場合
            resultStr = null;
        }
        return resultStr;
    }

    /**
     * 対象の文字が小文字か判定
     * @param {string} checkChar 元となるひらがな
     * @returns {boolean} 小文字の場合はtrue、そうでない場合はfalseを返す
     */
    static isSmallChar (checkChar) {
        if (checkChar.match(/^[ぁぃぅぇぉゃゅょァィゥェォャュョ]$/) !== null) {
            // 該当する文字あり
            return true;
        }
        // 該当する文字なし
        return false;
        // return !!remStr.slice(0, 1).match(/^[ぁぃぅぇぉゃゅょァィゥェォャュョ]$/);
    }

    /**
     * 対象の文字がひらがなかを判定
     * @param {string} checkChar 元となるひらがな
     * @returns {boolean} かなの場合はtrue、そうでない場合はfalseを返す
     */
    static isKana (checkChar) {
        if (checkChar.match(/^[\u{3041}-\u{3093}\u{30A1}-\u{30F4}]$/u) !== null) {
            // 該当する文字あり
            return true;
        }
        // 該当する文字なし
        return false;
    }
    /**
     * ひらがなまたはカタカナからローマ字へ変換
     * @param {string} targetStr ローマ字へ変換する文字列（変換元の文字列）
     * @returns {string} ローマ字へ変換された文字列を返す
     */
    //    static kanaToRoman (targetStr, type, options) {
    static kanaToRoman (targetStr) {

        if (typeof targetStr !== 'string' && typeof targetStr !== 'number') {
            // throw '変換する対象が文字列ではありません。';
            return null; // 変換対象が文字列もしくは数値型ではない場合、nullを返す
        }

        // ターゲットの文字列をひらがなに変換
        // ァ(\u30a1)~ン(\u30f3)をぁ(\u3041)~ん(\u3093)に変換
        targetStr = targetStr.replace(/[\u30a1-\u30f3]/g, match => String.fromCharCode(match.charCodeAt(0) - 0x60));

        // console.log(`UtilKana#KanatoRoman 85 ${targetStr}\n`);

        if (targetStr.slice(0, 1).match(/^っ$/)) {
            // 先頭が"っ"だったら、先頭を削る
            targetStr = targetStr.slice(1);
        }
        if (targetStr.slice(-1).match(/^っ$/)) {
            // 末尾が"っ"だったら、末尾を削る
            targetStr = targetStr.slice(0, -1);
        }
        // console.log(`UtilKana#KanatoRoman 95 ${targetStr}\n`);

        let remStr = String(targetStr); // 変換対象文字列を格納
        let result = ''; // 結果を格納
        let targetChar; // 切り出した文字列
        let roman; // 変換後の文字列
        let targetIndex = 0;
        let sokuonFlg = false; // 促音対応が必要性判断のフラグ trueの場合促音対応必要

        while (remStr.length > 0) {
            // 変換対象文字を取得
            targetChar = remStr.slice(0, 1);
            targetIndex++; // 変更対象文字位置を1増やす
            if (this.isNotNumber(targetChar) || this.isSmallChar(targetChar)) {
                // 対象が数字でも、小文字でもない場合
                // 対象が「っ」か？
                if (targetChar.match(/^(っ|ッ)$/)) {
                    if (this.isKana(remStr.slice(targetIndex, targetIndex + 1))) {
                        // 次の文字が「かな」だった場合、変換対象を次の文字に変更
                        targetChar = remStr.slice(targetIndex, targetIndex + 1);
                        sokuonFlg = true; // 促音フラグを立てる
                        targetIndex++; // 変更対象文字位置を1増やす
                    }
                }
                // その次の文字が小文字かを確認、拗音ありか？
                if (this.isSmallChar(remStr.slice(targetIndex, targetIndex + 1))) {
                    // 小文字だったら連結 変換対象文字列と連結
                    const checkChar = targetChar + remStr.slice(targetIndex, targetIndex + 1);
                    if (romanMap.has(checkChar)) {
                        // 拗音と連結した文字列がMapにあれば、ローマ字変換対象にする
                        targetChar = checkChar;
                        targetIndex++; // 変更文字数位置を1増やす
                    }
                }
            }
            // ローマ字変換処理
            roman = this.getRoman(targetChar);
            if (roman !== null && sokuonFlg === true) {
                // 促音ありの場合、変換できたローマ字の先頭のアルファベットを重ねる
                roman = roman.slice(0, 1) + roman;
                // console.log(`UtilKana#kanaToRoman: roman:${roman}\n`);
            }

            // 結果文字列に対象文字をローマ字変換した文字列を追加
            result += roman;
            // 変換対象文字列を削る
            remStr = remStr.slice(targetIndex);
            // console.log(`UtilKana#kanaToRoman: remStr:${remStr}:result:${result}\n`);
            targetIndex = 0;
            sokuonFlg = false;
        }

        return result;
    }

    /**
     * 漢字が含まれているかをチェック
     * @param {*} checkStr 対象文字列
     * @returns boolean 漢字あり true、なし false
     */
    static includeKanji (checkStr) {
        // 漢字の正規表現
        // eslint-disable-next-line max-len, @stylistic/max-len
        const regexpKanji = /([\u{3005}\u{3007}\u{303b}\u{3400}-\u{9FFF}\u{F900}-\u{FAFF}\u{20000}-\u{2FFFF}][\u{E0100}-\u{E01EF}\u{FE00}-\u{FE02}]?)/mu;
        // 漢字が含まれていたら、true、なければfalse
        return regexpKanji.test(checkStr);
    }

    /**
     * 半角カタカナが含まれているかをチェック
     * @param {*} checkStr 対象文字列
     * @returns boolean 半角カタカナあり true、なし false
     */
    static includeHankana (checkStr) {
        // 半角カタカナの正規表現
        const regexpHankana = /[\u{FF61}-\u{FF9F}]/mu;
        // 半角カタカナが含まれていたら、true、なければfalse
        return regexpHankana.test(checkStr);
    }

    /**
     * ひらがな、カタカナが含まれているかをチェック
     * @param {*} checkStr 対象文字列
     * @returns boolean あり true なし false
     */
    static includeKana (checkStr) {
        // ひらがなとカタカナの正規表現
        // eslint-disable-next-line max-len, @stylistic/max-len
        const regexpKana = /[\u{3041}-\u{3093}\u{30A1}-\u{30F4}]/mu;
        return regexpKana.test(checkStr);
    }

    /**
     * 英数字・記号の全角半角変換
     * @param {*} strVal 対象文字列
     * @returns 変換後の文字列
     */
    static fullToHalfWidth (strVal) {
        // 英数字、記号の半角変換
        return strVal.replace(/[！-～]/g, tmpStr => String.fromCharCode(tmpStr.charCodeAt(0) - 0xFEE0));
    }


    /**
     * 母音かnの位置をの取得
     * @param {*} str 対象文字列
     * @returns 文字の位置
     */
    static checkLastChar (str) {
        let cnt = 0;
        // 確認対象となる最後の1文字を取り出す
        let targetChar = str.slice(-1);
        // 母音、n、数字、記号が検出できるまで繰り返す
        while (KanaUtil.isNotVowel(targetChar)) {
            // 対象文字が母音、記号以外なら、ひとつ前の文字をチェック
            cnt--;
            targetChar = str.slice((cnt - 1), cnt);
        }
        // 母音、n
        return cnt;
    }

    /**
     * 対象文字が母音、数字、記号以外かをチェック
     * @param {*} checkChar 対象文字
     * @returns 母音・数字、記号以外 true
     */
    static isNotVowel (checkChar) {
        const regexp = /[^aiueon0-9\u{0020}\u{0027}\u{002C}-\u{002E}\u{003F}]/gu; // 母音、数字、記号以外
        // 対象の文字が母音、数字、記号以外ならtrue
        return regexp.test(checkChar);
    }

    /**
     * 対象文字が数字以外かをチェック
     * @param {*} checkChar 対象文字
     * @returns 数字以外のときtrue
     */
    static isNotNumber (checkChar) {
        const regexp = /[^0-9]/g; // 数字以外
        // 対象の文字が数字以外の場合 true
        return regexp.test(checkChar);
    }
    /**
     * 対象文字が数字・英字以外かをチェック
     * @param {*} checkChar 対象文字
     * @returns 対象文字が英数字以外 true
     */
    static isNotNumberAlphabet (checkChar) {
        const regexp = /[^0-9a-zA-Z]/g; // 英数字以外
        // 対象の文字が英数字以外の場合 true
        return regexp.test(checkChar);
    }

    /**
     * 無効な文字が含まれていないかをチェック
     * @param {*} checkChar 対象文字
     * @returns 含まれていたらtrue
     */
    static isIncludeInvalidChar (checkChar) {
        // 次の文字以外 半角英数字、半角コンマ、半角ピリオド、半角?、アンダーバー、
        // 全角空白、読点(、)、句点(。)、～、かな(ぁ～ん)、カナ(ァ～ヴ)、全角ハイフン(ー)、
        // ？(全角)、，(全角)、～
        // eslint-disable-next-line max-len, @stylistic/max-len
        const regexp = /[^0-9a-zA-Z\u{FF10}-\u{FF19}\u{0020}\u{0027}\u{002C}-\u{002E}\u{003F}\u{005F}\u{3000}-\u{3002}\u{301C}\u{3041}-\u{3093}\u{30A1}-\u{30F4}\u{30FC}\u{FF0C}\u{FF1F}\u{FF5E}]/gu;
        return regexp.test(checkChar);
    }

    /**
     * 数字のみで構成されているかをチェック
     * @param {*} value 対象文字列
     * @returns 数字のみ true
     */
    static isNumeric (value) {
        if (typeof value !== 'string') {
            return false;
        }
        // 0以上の整数・小数
        return /^\d+(\.\d+)?$/.test(value);
    }

}
module.exports = KanaUtil;
