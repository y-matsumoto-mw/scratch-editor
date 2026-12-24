const RoboRatch = require('./roboratch');
const {CommonConstants} = require('../roboratch_lib/constants'); // RoboRatch用定数クラス
// const WebBle = require('../../io/webble');
const RoboRatchLogger = require('./roboratch_logger');
const LocalStorageProvider = require('./local_storage_provider');
const log = require('../../util/log.js');
/**
 * BLE フィルタ情報格納用
 * @type {Array<string>}
 * @see {@link https://developer.mozilla.org/en-US/docs/Web/API/Bluetooth/requestDevice}
 */

class RoboRatchManager {
    static _instance = null;

    static getInstance (runtime) {
        if (!RoboRatchManager._instance) {
            RoboRatchManager._instance = new RoboRatchManager(runtime);
        }

        return RoboRatchManager._instance;
    }

    constructor (runtime) {
        this._runtime = runtime;
        // this._filterList = CommonConstants.DEFAULT_BLE_FILTER_LIST;

        // this._makeBleFilters();
 
        /**
         * 1台 接続済みロボラッチ 複数の拡張機能で共有するデバイス
         */
        // this._singleDevice = null;

        /**
         * 複数台接続管理
         * key: deviceId
         * value: RoboRatch
         * @type {Map<string, RoboRatch>}
         */
        // this._multiDevices = new Map();

        // ロボラッチ管理用マップ
        this._roboSlots = new Map();
        for (let i = CommonConstants.DEFAULT_ROBORATCH_SLOT; i < CommonConstants.ROBORATCH_SLOT_COUNT; i++) {
            this._roboSlots.set(i, null);
        }
        /** VMへの登録済み拡張機能 */
        this._registeredExtensions = new Set();

        // スレッド毎のスロット番号管理
        this._threadRoboSlotNoMap = new WeakMap();

        // ターゲット(スプライトや背景)毎のスロット番号管理 → Slot
        this._targetRoboSlotNoMap = new WeakMap();

        // ログ管理用
        this._logger = new RoboRatchLogger(new LocalStorageProvider());
    }

    // ログ管理用のgetter
    get logger () {
        return this._logger;
    }
    // /**
    //  * BLEフィルタ生成用処理
    //  * @memberof RoboRatchManager
    //  */
    // _makeBleFilters () {
    //     BleDeviceInfo.makeFilterList()
    //         .then(filters => {
    //             // console.log('done make filter');
    //             log.debug('done make filter');
    //             this._filterList = filters;
    //         })
    //         .catch(e => {
    //             // console.log(`error:${e}`);
    //             log.error(`RoboRatchManager#_makeBleFilters:error:${e}`);
    //             this._filterList = CommonConstants.DEFAULT_BLE_FILTER_LIST;
    //         });
    // }

    /**
     * 単体用 ロボラッチデバイスの生成,BLEフィルタのセット、VMの拡張機能・デバイス管理に登録
     * @param extensionId 拡張機能Id
     * @returns ロボラッチデバイス
     */
    getOrCreateSingleDevice (extensionId) {
        let device = this._roboSlots.get(CommonConstants.DEFAULT_ROBORATCH_SLOT);
        if (device === null) {
            device = new RoboRatch(this._runtime, extensionId);
            this._roboSlots.set(CommonConstants.DEFAULT_ROBORATCH_SLOT, device);
        }
        // device.filterList = this._filterList;
        this.registerExtensionId(extensionId);
        this.changeRegisterExtension();
        return device;
    }

    /**
     * VMへの拡張機能IDの登録
     * @param {*} extensionId
     * @memberof RoboRatchManager
     */
    registerExtensionId (extensionId) {
        if (!this._registeredExtensions.has(extensionId)) {
            this._registeredExtensions.add(extensionId);
        }
    }

    /**
     * VMへの拡張機能とデバイスの紐づけ登録変更
     * @param {*} extensionId
     * @param {*} device
     * @memberof RoboRatchManager
     */
    changeRegisterExtension() {
        const device = this.getDeviceFromSlotNo(CommonConstants.DEFAULT_ROBORATCH_SLOT);

        for (const extensionId of this._registeredExtensions) {
            // 拡張機能用のデバイスを扱うオブジェクトとして登録、この処理により、デバイスの状態確認処理などがScratchVMから呼び出されて状態変更が可能になる
            this._runtime.registerPeripheralExtension(extensionId, device);
        }
    }
    // /** 不要かも？
    //  * 複数台用RoboRatch生成
    //  * @param device {object} BLEデバイス
    //  * @param extensionId 拡張機能名
    //  * @returns ロボラッチオブジェクト
    //  */
    // getOrCreateMultiDevice (device) {
    //     const deviceId = device.id;

    //     if (!this._multiDevices.has(deviceId)) {
    //         // デバイス情報に存在していなかったら、複数台扱いのロボラッチオブジェクトを生成
    //         this._multiDevices.set(deviceId, new RoboRatch(this._runtime, CommonConstants.EXTENSION_ID_MULTI));
    //     }
    //     return this._multiDevices.get(deviceId);
    // }

    // /** 不要かも？
    //  * 空のスロットを取得する
    //  * @returns スロット番号
    //  */
    // _getEmptySlot () {
    //     console.log([...this._roboSlots.entries()]);
    //     for (const [slot, robot] of this._roboSlots) {
    //         console.log(`slot=${slot}`, robot);
    //         if (robot === null) {
    //             return slot;
    //         }
    //     }
    //     return null;
    // }
    /**
     * 複数台を扱う拡張機能用のデバイススキャン、スキャン結果を接続可能デバイスに追加
     * @param slotNo スキャン結果を格納するスロット番号
     */
    async scanAndConnectDevice (slotNo) {
        if (slotNo === null) {
            return;
        }

        const roboDevice = new RoboRatch(
            this._runtime,
            CommonConstants.EXTENSION_ID_MULTI
        );

        await roboDevice.scanAndConnect();

        this._roboSlots.set(Number(slotNo), roboDevice);

        if (Number(slotNo) === CommonConstants.DEFAULT_ROBORATCH_SLOT) {
            this.changeRegisterExtension();
        }

        // // filterがnullだったら暫定の固定フィルタをセット
        // const filters = this._filterList || CommonConstants.DEFAULT_BLE_FILTER_LIST;
        // // console.log(
        // //     `RoboRatch#scanMultiDevice:filterList ${this._filterList}\n`
        // // );
        // log.debug(
        //     `RoboRatch#scanMultiDevice:filterList ${this._filterList}\n`
        // );

        // if (slotNo !== null){
        //     this._discoverTimeoutID = window.setTimeout(
        //         this._handleDiscoverTimeout.bind(this),
        //         15000
        //     );
        //     const roboDevice = new RoboRatch(this._runtime, CommonConstants.EXTENSION_ID_MULTI);
        //     const webBle = new WebBle(
        //         this._runtime,
        //         this._extensionId,
        //         {filters: filters},
        //         this._onConnect.bind(this),
        //         this._onDisconnect.bind(this),
        //         false
        //     );

        //     await webBle.requestPeripheral();
        //     // const roboDevice = this.getOrCreateMultiDevice(device);
        //     // const roboDevice = new RoboRatch(this._runtime, CommonConstants.EXTENSION_ID_MULTI);
        //     roboDevice.setConnectionInfo(webBle);

        //     await roboDevice.connect();

        //     this._roboSlots.set(Number(slotNo), roboDevice);

        //     if (Number(slotNo) === CommonConstants.DEFAULT_ROBORATCH_SLOT){
        //         this.changeRegisterExtension();
        //     }
        // }
    }

    /**
     * 複数台を扱う拡張機能用のBLEデバイス接続処理
     * @param {*} slotNo スロット番号
     * @returns ロボラッチオブジェクトもしくはnull
     */
    async connectDevice (slotNo) {
        // console.log(`RoboRatchManager#connectDevice:${slotNo}\n`);
        log.debug(`RoboRatchManager#connectDevice:${slotNo}\n`);
        const roboDevice = this._roboSlots.get((Number(slotNo)));
        // const roboDevice = this._multiDevices.get(deviceId);
        log.debug(`deviceName:${roboDevice.deviceName}\n`);
        // const device = this._availableDevices[deviceId];
        if (!roboDevice) {
            return null;
        }
        // 接続処理
        await roboDevice.connect();

    }

    /**
     * 接続済みの台数の取得
     * @returns 接続済みの台数
     */
    getConnectedDevicesCount () {
        return [...this._roboSlots.values()]
            .filter(device =>
                device !== null &&
                device.isConnected()
            )
            .length;
    }

    /**
     * 接続可能台数
     * @returns 接続可能デバイスの数
     */
    getAvailableDevicesCount () {
        return [...this._roboSlots.values()]
            .filter(device =>
                device !== null &&
                !device.isConnected()
            )
            .length;
    }

    // getAllDevicesList () {
    //     return [...this._multiDevices.values()];
    // }

    /**
     * ロボラッチ一覧の生成
     * @returns ロボラッチスロットの内容
     * @memberof RoboRatchManager
     */
    getAllRobotMenu () {
        const menu = [];
        for (const [slotNo, robot] of this._roboSlots) {
            if (!robot) {
                menu.push({
                    text: `${slotNo}:×:未登録`,
                    value: String(slotNo)
                });
                continue;
            }
            menu.push({
                text: `${slotNo}:${robot.isConnected() ? '○' : '×'}:${robot.deviceName}`,
                value: String(slotNo)
            });
        }
        return menu;
    }


    /**
     * デバイスの切断
     * @param slotNo スロット番号
     * @memberof RoboRatchManager
     */
    async disconnectDevice (slotNo) {
        const device = this.getDeviceFromSlotNo(slotNo);
        if (!device) {
            return;
        }
        await device.disconnect();

        // Slot1はRuntimeに登録されているので残す
        if (Number(slotNo) === CommonConstants.DEFAULT_ROBORATCH_SLOT) {
            return;
        }
        // 複数用は削除
        this._roboSlots.set(Number(slotNo), null);
    }

    /**
     * 全デバイスの切断
     * @memberof RoboRatchManager
     */
    disconnectAll () {
        for (const [slotNo, device] of this._roboSlots) {
            if (!device) continue;
            
            device.disconnect();
            // Default Slotは残す
            if (slotNo !== CommonConstants.DEFAULT_ROBORATCH_SLOT) {
                this._roboSlots.set(Number(slotNo), null);
            }
        }
        // Thread情報初期化
        this._threadRoboSlotNoMap = new WeakMap();
    }

    /**
     * デバイスの接続状態取得
     * @param slotNo スロット番号
     * @returns 接続中:true
     * @memberof RoboRatchManager
     */
    isConnected (slotNo) {
        // const roboDevice = this._multiDevices.get(deviceId);
        const roboDevice = this._roboSlots.get(Number(slotNo));
        if (!roboDevice) {
            return false;
        }
        return roboDevice.isConnected();
    }

    /**
    * スロット番号からデバイスを取得する
    * @param {*} slotno スロット番号
    * @returns デバイス
    */
    getDeviceFromSlotNo (slotno) {
        // console.log(`RoboRatchManager#getDeviceFromSlotNo:${slotno}\n`);
        log.debug(`RoboRatchManager#getDeviceFromSlotNo:${slotno}\n`);

        return this._roboSlots.get(Number(slotno));
    }

    /**
     * スロット番号からデバイス名を取得する
     * @param {*} slotno スロット番号
     * @returns デバイス名
     */
    getDeviceNameFromSlotNo (slotno) {
        return this._roboSlots.get(Number(slotno))?.deviceName || '';
    }

    /**
     * スレッドにロボットを設定する
     * @param {*} thread スレッド
     * @param {*} slotno スロット番号
     * @memberof RoboRatchManager
     */
    setThreadRoboSlotNo (thread, slotno) {
        this._threadRoboSlotNoMap.set(thread, Number(slotno));
    }

    /**
     * ターゲットにロボットを設定する
     * @param {*} target ターゲット
     * @param {*} slotno スロット番号
     * @memberof RoboRatchManager
     */
    setTargetRoboSlotNo (target, slotno) {
        this._targetRoboSlotNoMap.set(target, Number(slotno));
    }
    /**
     * スレッドに設定されたロボットのスロット番号を取得する
     * @param {object} thread スレッド
     * @returns {number} ロボットのスロット番号
     * @memberof RoboRatchManager
     */
    getThreadRoboSlotNo (thread) {
        return this._threadRoboSlotNoMap.get(thread) ?? CommonConstants.DEFAULT_ROBORATCH_SLOT;
    }

    /**
     * ターゲットに設定されたロボットのスロット番号を取得する
     * @param {object} target ターゲット
     * @returns {number} ロボットのスロット番号
     * @memberof RoboRatchManager
     */
    getTargetRoboSlotNo (target) {
        return this._targetRoboSlotNoMap.get(target) ?? CommonConstants.DEFAULT_ROBORATCH_SLOT;
    }

    /**
     * スレッドやターゲットからロボットを取得する
     * @param {object} util ブロックユーティリティ
     * @returns {RoboRatch} ロボラッチオブジェクト
     * @memberof RoboRatchManager
     */
    resolveRobot (util) {
        // console.log(`resolveRobot:thread=${util.thread},target=${util.target}`);
        const defaultrobot = this.getDeviceFromSlotNo(CommonConstants.DEFAULT_ROBORATCH_SLOT);

        // 1. Thread指定
        const threadSlot = this._threadRoboSlotNoMap.get(util.thread);

        if (threadSlot) {
            const robot = this.getDeviceFromSlotNo(threadSlot);
            if (robot) {
                return robot;
            }
        }

        // 2. Target指定
        const targetSlot = this._targetRoboSlotNoMap.get(util.target);
        if (targetSlot) {
            const robot = this.getDeviceFromSlotNo(targetSlot);
            if (robot) {
                return robot;
            }
        }

        // 3. デフォルト(slot1)
        return defaultrobot;
    }

    /**
     * デバイス接続完了後の処理
     * @param webBle
     * @memberof RoboRatch
     */
    // _onConnect (webBle) {
    _onConnect () {
        log.debug('RoboRatchManager#ロボラッチ:Bluetooth接続しました。');
        // log.debug('connected', webBle.device.id);
        // this._device = this;
        // this._runtime.requestBlocksUpdate();
        // this._runtime.emit(
        //     this._runtime.constructor.PROJECT_CHANGED
        // );

    }

    // _onDisconnect (webBle) {
    _onDisconnect () {
        log.debug('RoboRatchManager#ロボラッチ:Bluetooth切断しました。');

        // const deviceId = webBle.device.id;
        // this._runtime.requestBlocksUpdate();
        // this._runtime.emit(
        //     this._runtime.constructor.PROJECT_CHANGED
        // );

        // delete this._multiDevices[deviceId];
    }

    /**
     * BLEデバイスの情報を初期化する
     * @memberof RoboRatch
     */
    _resetBleStatus () {}

    /**
     * BLEデバイス検出のタイムアウトイベント用ハンドラ
     * @memberof RoboRatch
     */
    _handleDiscoverTimeout () {
        log.warn('RoboRatchManager:discoverTimeout');
        if (this._discoverTimeoutID) {
            window.clearTimeout(this._discoverTimeoutID);
        }
        // this._runtime.emit(this._runtime.constructor.PERIPHERAL_SCAN_TIMEOUT);
    }

    clearAvailableDevices () {
    //     this._multiDevices = {};
    }

    _notifyDeviceListChanged () {
        this._runtime.emit(
            'ROBORATCH_DEVICE_LIST_CHANGED'
        );
    }
}

module.exports = RoboRatchManager;
