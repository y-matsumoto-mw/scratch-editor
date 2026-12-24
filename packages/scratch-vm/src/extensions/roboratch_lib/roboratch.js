const {CommonConstants, SensorConstants, BatteryConstants} = require('./constants'); // RoboRatch用定数クラス
// const SensorConstants = require('./constants/sensor_constants.js');
// const ColorUtil = require('../../util/color.js'); // 16進->10進変換 hexToRgbメソッドを利用
// const MathUtil = require('../../util/math-util');
const WebBle = require('../../io/webble');
const {LedStatus, SensorStatus, BatteryStatus} = require('./status');
// const LedStatus = require('./status/led_status.js');
// const SensorStatus = require('./status/sensor_status.js');
const log = require('../../util/log.js');
const BleDeviceInfo = require('./ble_deviceInfo'); // RoboRatch用デバイス情報JSON読み込み、フィルタ情報配列生成用

class RoboRatch {
    /**
     * Construct a RoboRatch communication object.
     * @param {Runtime} runtime - the Scratch 3.0 runtime
     * @param {string} extensionId - the id of the extension
     */
    constructor (runtime, extensionId) {
        /**
         * The Scratch 3.0 runtime used to trigger the green flag button.
         * @type {Runtime}
         * @private
         */
        this._runtime = runtime;
        /**
         * デバイスとの接続状態 true:接続中、false:接続なし
         * @type {boolean}
         * @private
         */
        this._isConnected = false;
        this._filterList = CommonConstants.DEFAULT_BLE_FILTER_LIST;

        this._makeBleFilters();
        // LEDの情報管理オブジェクト生成
        this._led = new LedStatus();
        // センサーの情報管理オブジェクト生成
        this._ultrasonic = new SensorStatus(SensorConstants.TYPES.ULTRASONIC);
        this._trackerLeft = new SensorStatus(SensorConstants.TYPES.TRACKER);
        this._trackerRight = new SensorStatus(SensorConstants.TYPES.TRACKER);

        this._batteryStatus = new BatteryStatus();

        // バッテリー停止コマンドの送信管理
        this._batteryStopSending = false;
        this._pendingBatteryStop = null;

        // 停止要求が発生したことを保持
        this._batteryStopRequired = false;

        // バッテリの算出情報
        this._batteryCalcInfo = {
            lvArray: null,
            lowerCount: BatteryConstants.BATTERY_LOWER_COUNT_INITIAL,
            emergencyCnt: BatteryConstants.BATTERY_EMERGENCY_COUNT_INITIAL
        };

        this._filterList = null;

        // デバイスID
        this._deviceId = null;
        // デバイス名
        this._deviceName = '';

        /**
         * WebBluetoothのデバイス情報
         * @type {BluetoothDevice}
         * @private
         */
        // this._device = null;
        this.send = this.send.bind(this);
        this.scan = this.scan.bind(this);
        this.connect = this.connect.bind(this);
        this.isConnected = this.isConnected.bind(this);
        this.disconnect = this.disconnect.bind(this);
        this._readDataByBle = this._readDataByBle.bind(this);
        this._onConnect = this._onConnect.bind(this);


        /**
         * The id of the extension this peripheral belongs to.
         */
        this._extensionId = extensionId;

        // BLEデバイスのオブジェクト格納用変数 宣言と初期化
        this._webBle = null;

        // ロボラッチが保持する変数(バッテリ情報、カラーコードなど)の初期化
        this._device = this;
        // デバイスの情報をログやバッテリ状態の値にセット
        // this._fileWriteStream = null;
        // this._isLogging = false; // ログ取得中: true,ログ停止中: false
    }

    get led (){
        return this._led;
    }

    get ultrasonic (){
        return this._ultrasonic;
    }

    get trackerLeft (){
        return this._trackerLeft;
    }

    get trackerRight (){
        return this._trackerRight;
    }

    get batteryStatus (){
        return this._batteryStatus;
    }

    get deviceId () {
        return this._deviceId;
    }

    get deviceName () {
        return this._deviceName;
    }
    /**
     * ログ取得モードの確認
     * @returns ログ取得モード
     */
    get isLogging () {
        return this._isLogging;
    }
    /**
     * BLEフィルタの取得
     * @returns {object} BLEフィルタ
     * @memberof RoboRatch
     */
    get filterList () {
        return this._filterList;
    }

    /**
     * BLEフィルタのセット
     * @param {object} filterList WebBleオブジェクト or null
     * @memberof RoboRatch
     */
    set filterList (filterList) {
        // console.log(`RoboRatch#setFilterList`);
        this._filterList = filterList;
    }

    /**
     * 接続済みBLEデバイスの取得
     * @returns {object} WebBleオブジェクト or null
     * @memberof RoboRatch
     */
    get webBle () {
        return this._webBle;
    }

    /**
     * 接続済みBLEデバイスの設定
     * @param {object} bleDevice WebBleオブジェクト or null
     * @memberof RoboRatch
     */
    set webBle (bleDevice) {
        this._webBle = bleDevice;
    }

    /**
     * BLEフィルタ生成用処理
     * @memberof RoboRatchManager
     */
    _makeBleFilters () {
        BleDeviceInfo.makeFilterList()
            .then(filters => {
                // console.log('done make filter');
                log.debug('done make filter');
                this._filterList = filters;
            })
            .catch(e => {
                // console.log(`error:${e}`);
                log.error(`RoboRatchManager#_makeBleFilters:error:${e}`);
                this._filterList = CommonConstants.DEFAULT_BLE_FILTER_LIST;
            });
    }
    /**
     * 接続情報をセット
     * @param {*} bleDevice webBLEオブジェクト
     */
    setConnectionInfo (bleDevice) {
        this._webBle = bleDevice;

        if (bleDevice && bleDevice.device) {
            this._deviceId = bleDevice.device.id;
            this._deviceName = bleDevice.device.name || 'None';
        }
        log.debug(`RoboRatch#setConnectionInfo:${this._deviceId},${this._deviceName}\n`);
    }

    /**
     *  接続情報をクリア
     */
    clearConnection () {
        this._webBle = null;
        this._isConnected = false;
    }

    /**
     * ランタイムのスキャン処理で呼び出されるメソッド
     * src/engine/runtime.js scanForPeripheralから呼ばれる
     * 拡張機能追加時、接続ステータスのアイコンクリック時に呼ばれる
     * @memberof RoboRatch
     * @returns 発見したBLEデバイス
     */
    async scan () {
        log.debug(`RoboRatch#scan\n`);

        // filterがnullだったら暫定の固定フィルタをセット
        const filters = this._filterList || CommonConstants.DEFAULT_BLE_FILTER_LIST;

        this._discoverTimeoutID = window.setTimeout(
            this._handleDiscoverTimeout.bind(this),
            15000
        );
        log.debug(`RoboRatch#scan:filterList ${this._filterList}\n`);
        if (!this._webBle) {
            log.debug('roboratch#scan: !this._webBle\n');
            this._webBle = new WebBle(
                this._runtime,
                this._extensionId,
                {filters: filters},
                this._onConnect,
                this._resetBleStatus
            );
        }
        return await this._webBle.requestPeripheral();
    }

    /**
     * ランタイムの接続処理として呼び出されるメソッド
     * src/engine/runtime.js connectPeripheralから呼ばれる
     * @param {number} id - the id of the peripheral to connect to.
     * @returns WebBleデバイス
     * @memberof RoboRatch
     */
    connect (id = this._deviceId) {
        log.debug(`RoboRatch#connect id:${id}`);

        if (!this._webBle) {
            return Promise.reject(
                new Error('RoboRatch#WebBLE is not initialized')
            );
        }

        this.setConnectionInfo(this._webBle);

        return this._webBle.connectPeripheral(
            CommonConstants.BLE_UUID,
            this._readDataByBle.bind(this)
        );
    }

    /**
     * スキャンと接続
     * @returns RoboRatchインスタンス
     */
    async scanAndConnect() {
        log.debug(`Robboratch#scanAndConnect\n`);

        await this.scan();
        await this.connect();

        return this;
    }

    /**
     * ランタイムの接続処理として呼び出されるメソッド
     * src/engine/runtime.js getPeripheralIsConnectedから呼ばれる
     * @returns {boolean} 接続状態(true:接続中、false:未接続)
     * @memberof RoboRatch
     */
    isConnected () {
        let connected = false;
        if (this._webBle) {
            connected = this._webBle.isConnected();
        }
        // console.log(`RoboRatch:isConnected:${connected}\n`);
        this._isConnected = connected;
        return connected;
    }
    /**
     * ランタイムの切断処理として呼び出されるメソッド
     * src/engine/runtime.js disconnectPeripheralから呼ばれる
     * Disconnect from RoboRatch.
     * @memberof RoboRatch
     */
    disconnect () {
        if (this._isLogging) {
            // ログ取得を停止
            this.stopLogging();
        }
        this._webBle.disconnect();
        // this.clearConnection();
    }
    
    /**
     * Send a message to the peripheral BLE socket.
     * @param {string} message - the message to write
     * @memberof RoboRatch
     */
    async send (message) {
        if (!this.isConnected()) {
            this._resetBleStatus();
            return;
        }
        await this._webBle.write(`${message}\r`, false);
        // await this._sleep(10);
        log.debug(`${this._deviceName} RoboRatch#send コマンド: ${message}\n`);
        // if (this._device._logging) {
        // if (this._isLogging) {
        //     // ログ取得中の場合、書き込み処理に送信データを渡す
        //     // this._device._writeLog(
        //     //  `${this._device._batteryLevelValue},${this._calcVoltage(this._device._batteryLevelValue)},${message}`);
        //     this._writeLog(
        //         `${this._deviceName},${this._batteryRawValue},${this._calcVoltage(this._batteryRawValue)},${message}`
        //     );
        // }
    }
    _sleep (ms) {
        return new Promise(resolve => window.setTimeout(resolve, ms));
    }
    /**
     * デバイス接続完了後の処理
     * @memberof RoboRatch
     */
    _onConnect () {
        log.debug(`${this._deviceName} ロボラッチ:Bluetooth接続しました。`);
        // this._device = this;
    }

    // バッテリ情報の更新
    _updateBattery (value) {
        // バッテリー状態を更新
        const events = this._batteryStatus.update(value);

        // 計算結果からイベントを処理
        for (const event of events) {
            this._handleBatteryEvent(event);
        }
    }
    /**
     * RoboRatchからのデータ受信処理、BLEの受信用イベントハンドラとして登録しておく
     * @param {event} e イベント情報
     * @memberof RoboRatch
     */
    _readDataByBle (e) {
        // console.log(`roboratch#_readDataByBle:${e}\n`);
        const text = new TextDecoder().decode(e.target.value);

        const readParam = this._parseReadData(text);

        if (!readParam) {
            log.warn(
                `RoboRatch#_readDataByBle: Parse error: ${JSON.stringify(text)}`
            );
            return;
        }
        // 電圧値の更新
        if (readParam.voltage > 0) {
            this._updateBattery(readParam.voltage);
        }
        // 距離の値の更新
        if (readParam.distance > 0) {
            this._ultrasonic.update(readParam.distance);
        }

        // トラッカー情報がある場合だけ更新
        if (readParam.trackLeft !== null) {
            if (readParam.trackLeft > 0) {
                this._trackerLeft.update(readParam.trackLeft);
            }
            if (readParam.trackRight > 0) {
                this._trackerRight.update(readParam.trackRight);
            }
        }
    }

    /**
     * 読み込んだデータの分解
     * @param {string} data 読み込みデータ
     * @returns 分解後の読み込みデータ
     */
    _parseReadData (data) {
        const match = data.match(
            SensorConstants.READ_DATA_REGEX_PATTERN
        );

        if (!match) {
            return null;
        }

        return {
            voltage: Number(match[1]),
            distance: Number(match[2]),
            trackLeft: match[3] ? Number(match[3]) : null,
            trackRight: match[4] ? Number(match[4]) : null
        };
    }
    
    /**
     * 停止要求が発生しているか
     * @returns 停止要求の発生状況
     */
    isBatteryStopRequired () {
        return this._batteryStopRequired;
    }

    /**
     * BLEデバイスの情報を初期化する
     * @memberof RoboRatch
     */
    _resetBleStatus () {
        //  this._device = null;
        this._isConnected = false;
        this._runtime.emit(this._runtime.constructor.PERIPHERAL_DISCONNECTED);
        if (this._discoverTimeoutID) {
            window.clearTimeout(this._discoverTimeoutID);
            this._discoverTimeoutID = null;
        }
    }

    /**
     * BLEデバイス検出のタイムアウトイベント用ハンドラ
     * @memberof RoboRatch
     */
    _handleDiscoverTimeout () {
        if (this._discoverTimeoutID) {
            window.clearTimeout(this._discoverTimeoutID);
        }
        this._runtime.emit(this._runtime.constructor.PERIPHERAL_SCAN_TIMEOUT);
    }

    /**
     * バッテリ情報によるイベントハンドラ
     * @param {*} event バッテリ関連イベント
     */
    _handleBatteryEvent (event) {

        // 状態変化をログへ記録
        // this._manager.log.writeBattery({
        //     level: this._batteryStatus.rawValue,
        //     voltage: event.voltage,
        //     event: event.type
        // });

        switch (event.type) {
        case BatteryStatus.EVENT.EMERGENCY:
            // 緊急電圧低下
            this._requestBatteryStop('#Q\r', 2);
            break;
        case BatteryStatus.EVENT.LOW_BATTERY:
            // 継続的な電圧低下
            this._requestBatteryStop('#R1\r', 1);
            break;
        case BatteryStatus.EVENT.RECOVERED:
            // 電圧回復
            this._onBatteryRecovered(event);
            break;
        default:
            break;
        }
    }

    /**
     * 電圧低下時の処理
     * @param {*} command #Q
     * @param {*} priority 優先度
     */
    _requestBatteryStop (command, priority) {
        // 停止要求情報
        const request = {
            command,
            priority
        };

        // 送信待機中の停止要求と比較
        if (
            !this._pendingBatteryStop ||
            priority > this._pendingBatteryStop.priority
        ) {
            // 停止要求情報を送信待ち情報として保持
            this._pendingBatteryStop = request;
        }

        // 送信処理を開始
        void this._processBatteryStop();
    }
    /**
     * 停止信号の送信
     */
    async _processBatteryStop () {
        // すでに送信処理中なら何もしない
        if (this._batteryStopSending) {
            return;
        }
        // 停止コマンド送信中フラグを立てる
        this._batteryStopSending = true;

        try {
            // 停止要求情報がある間繰り返す
            while (this._pendingBatteryStop) {
                // 保留中の停止要求情報を取得
                const request = this._pendingBatteryStop;
                // 停止要求情報を初期化
                this._pendingBatteryStop = null;
                try {
                    await this.send(request.command);
                    log.debug(
                        'Battery stop command sent:',
                        request.command
                    );
                } catch (error) {
                    log.error(
                        'Battery stop command failed:',
                        error
                    );
                }
            }
        } finally {
            // 停止コマンド送信中フラグをおろす
            this._batteryStopSending = false;
        }
    }

    /**
     * バッテリ回復イベント発生時の処理
     * @param {*} event イベント
     */
    _onBatteryRecovered (event) {
        log.debug(
            'Battery voltage recovered:',
            event.voltage
        );

        // 電圧回復の記録
        // 必要に応じてLoggerへ通知
    }

    // startLogging () {
    //     this._selectFile();
    //     // this._device._logging = true;
    //     this._isLogging = true;
    // }
    // stopLogging () {
    //     this._saveFile();
    //     // this._device._logging = false;
    //     this._isLogging = false;
    // }

    // // ログ取得処理
    // async _selectFile () {
    //     // yyyyMMDDhhmmss形式で文字列生成
    //     const strDate = new Date(Date.now() + (1000 * 60 * 60 * 9))
    //         .toISOString()
    //         .replace(/[^0-9]/g, '')
    //         .slice(0, 'YYYYMMDDhhmmss'.length);
    //     const fileName = `${strDate}.log`; // デフォルトのファイル名とする
    //     const pickerOpts = {
    //         startIn: 'documents',
    //         suggestedName: fileName,
    //         types: [
    //             {
    //                 accept: {
    //                     'text/plane': ['.log', '.txt']
    //                 }
    //             }
    //         ],
    //         multiple: false
    //     };
    //     const fileHandle = await window.showSaveFilePicker(pickerOpts);
    //     // this._device._fileWriteStream = await fileHandle.createWritable();
    //     // this._device._fileWriteStream.write(`datetime,avg,avg(v),cmd\n`);
    //     this._fileWriteStream = await fileHandle.createWritable();
    //     this._fileWriteStream.write(`datetime,deviceName,avg,avg(v),cmd\n`);
    //     return;
    // }

    // _writeLog (message) {
    //     const strDate = new Date(Date.now() + (1000 * 60 * 60 * 9))
    //         .toISOString()
    //         .replace('T', ' ')
    //         .substring(0, 19);
    //     // this._device._fileWriteStream.write(`${strDate},${message}\n`);
    //     this._fileWriteStream.write(`${strDate},${message}\n`);
    // }
    // async _saveFile () {
    //     // await this._device._fileWriteStream.close();
    //     // this._device._fileWriteStream = null;
    //     await this._fileWriteStream.close();
    //     this._fileWriteStream = null;
    // }
}
module.exports = RoboRatch;
