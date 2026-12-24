const CommonConstants = require('./constants/common_constants');

/**
 * デバイス情報取得用クラス
 */
class BleDeviceInfo {

    /**
     * JSONファイルの読み込み処理
     * @param {string} url JSONファイルのパス名
     * @returns {Promise} JSONから読み込んだ値、読み込み処理の結果
     */
    static getJSON (url) {
        return fetch(url).then(response => response.json());
    }
    /**
     * BLEのフィルターを生成する処理
     * @returns {Array<string>} JSONファイルから生成したフィルタリスト
     */
    static makeFilterList () {
        let filterList = [];
        return this.getJSON('./static/roboratch-devices.json')
            .then(deviceJson => {
                console.log(deviceJson);
                // フィルターの1つ目にservicesのUUIDを指定
                // servicesのUUIDを指定していないと、接続可能なデバイスと判断されない
                filterList.push({services: [CommonConstants.BLE_UUID.service]});
                for (const obj of Object.entries(deviceJson)) {
                    // objには、要素1:番号、要素2:JSONファイルから読み込んだ値がkey:valueの形式で格納されている
                    if (obj[1].status) {
                        // 要素2のstatusの値がtrueのもののみ抽出
                        // {namePrefix: デバイス名}の形式で、リストに追加
                        filterList.push({namePrefix: obj[1].deviceName});
                    }
                }
                console.log('DeviceInfo#makeFilterList:', filterList);
                return filterList;
            })
            .catch(e => {
                console.error(e);
                filterList = CommonConstants.DEFAULT_BLE_FILTER_LIST;
            });
    }

    // /**
    //  *   BLEのフィルターを生成する処理 UUIDをデバイス毎にした場合のフィルタ 2026.11.24 複数台接続のお試し
    //  * @returns {Array<string>} JSONファイルから生成したフィルタリスト
    //  */
    // static createFilters() {
    //     let filterList = [];
    //     return this.getJSON('./static/roboratch-devices.json')
    //         .then(deviceJson => {
    //             console.log(deviceJson);
    //             // フィルターの1つ目にservicesのUUIDを指定
    //             // servicesのUUIDを指定していないと、接続可能なデバイスと判断されない

    //             for (const obj of Object.entries(deviceJson)) {
    //                 if (obj[1].status) {
    //                     filterList.push({
    //                         namePrefix: obj[1].deviceName,
    //                         services: [Constants.BLE_UUID.service]
    //                     });
    //                 }
    //             }
    //             console.log('DeviceInfo#createFilters:',filterList);
    //             return filterList;
    //         })
    //         .catch((e) => {
    //             console.error(e);
    //             filterList = Constants.DEFAULT_BLE_FILTER_LIST;
    //         });
    // }
}
module.exports = BleDeviceInfo;
