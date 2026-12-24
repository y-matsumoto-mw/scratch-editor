const JSONRPC = require('../util/jsonrpc');
const log = require('../util/log.js');

/**
 * ’GATT operation in progress’が発生した場合の待ち時間(milliseconds)
 * @type {number}
 */
const BLE_SEND_INTERVAL = 100;

/**
 * デバイス選択時に’NotFoundError’が発生した場合の待ち時間(milliseconds)
 * @type {number}
 */
// const BLE_CHOOSE_DEVICE_INTERVAL = 10000;

/**
 * デバイス選択時のタイムアウト時間(milliseconds)
 * @type {number}
 */
const BLE_DISCOVER_TIMEOUT = 15000;

class WebBle extends JSONRPC {
    /**
     * A BLE peripheral socket object.  It handles connecting, over web sockets, to
     * BLE peripherals, and reading and writing data to them.
     * @param {Runtime} runtime - the Runtime for sending/receiving GUI update events.
     * @param {string} extensionId - the id of the extension using this socket.
     * @param {object} peripheralOptions - the list of options for peripheral discovery.
     * @param {object} connectCallback - a callback for connection.
     * @param {object} resetCallback - a callback for resetting extension state.
     * @param isSingleUse
     * @oaram {boolean} isSingleUse - the flag for Single or Multi
     */
    constructor (
        runtime,
        extensionId,
        peripheralOptions,
        connectCallback,
        resetCallback = null,
        isSingleUse = true
    ) {
        super();

        this._socket = runtime.getScratchLinkSocket('WebBLE');
        log.debug(`webble#constructor`);
        log.debug(peripheralOptions);
        this._availablePeripherals = {};
        this._connectCallback = connectCallback;
        this._connected = false;
        this._characteristicDidChangeCallback = null;
        this._resetCallback = resetCallback;
        this._discoverTimeoutID = null;
        this._extensionId = extensionId;
        this._peripheralOptions = peripheralOptions;
        this._runtime = runtime;
        this._device = null;
        this._server = null;
        this._tx = null;
        this._rx = null;
        this._isSingleUse = isSingleUse; // 単体接続の場合イベント発火が必要なためフラグで判断

        // this.requestPeripheral();
    }

    get device (){
        return this._device;
    }
    /**
     * Request connection to the peripheral.
     * If the web socket is not yet open, request when the socket promise resolves.
     */
    async requestPeripheral () {
        log.debug('webble#requestPeripheral');

        this._availablePeripherals = {};

        if (this._discoverTimeoutID) {
            window.clearTimeout(this._discoverTimeoutID);
            this._discoverTimeoutID = null;
        }

        this._discoverTimeoutID = window.setTimeout(
            this._handleDiscoverTimeout.bind(this),
            BLE_DISCOVER_TIMEOUT
        );

        try {
            const device = await navigator.bluetooth.requestDevice(
                this._peripheralOptions
            );

            log.debug(`WebBle#requestPeripheral:${device.id}`);

            this._availablePeripherals[device.id] = device;

            this._device = device;

            // if (this._isSingleUse) {
            this._runtime.emit(
                this._runtime.constructor.PERIPHERAL_LIST_UPDATE,
                this._availablePeripherals
            );
            // }

            if (this._discoverTimeoutID) {
                window.clearTimeout(this._discoverTimeoutID);

                this._discoverTimeoutID = null;
            }
            return device;
        } catch (e) {
            console.log(`WebBle#requestPeripheral:${e}`);

            this.handleDisconnectError(e);

            return null;
        }
    }
    // requestPeripheral() {
    //     console.log(`webble#requestPeripheral\n`);
    //     this._availablePeripherals = {};
    //     // タイムアウトIDの初期化
    //     if (this._discoverTimeoutID) {
    //         window.clearTimeout(this._discoverTimeoutID);
    //         this._discoverTimeoutID = null;
    //     }
    //     // タイムアウトのセット
    //     this._discoverTimeoutID = window.setTimeout(
    //         this._handleDiscoverTimeout.bind(this),
    //         BLE_DISCOVER_TIMEOUT,
    //     );

    //     // デバイス探査
    //     navigator.bluetooth
    //         .requestDevice(this._peripheralOptions)
    //         .then((device) => {
    //             console.log(`Webble#requestPeripheral:device:${device}\n`);

    //             this._availablePeripherals[device.id] = device;
    //             if (this._isSingleUse) {
    //                 // デバイスリストの更新を通知し、デバイス情報をScratchVMに渡す
    //                 console.log(
    //                     `WebBLE#requestPeripheral peripheral_list_update\n`,
    //                 );
    //                 this._runtime.emit(
    //                     this._runtime.constructor.PERIPHERAL_LIST_UPDATE,
    //                     this._availablePeripherals,
    //                 );
    //             }

    //             if (this._discoverTimeoutID) {
    //                 window.clearTimeout(this._discoverTimeoutID);
    //                 this._discoverTimeoutID = null;
    //             }
    //             this._device = device; // 切断する際に使用するように_deviceを用意
    //             return device;
    //         })
    //         .catch((e) => {
    //             console.log(`Webble#requestPeripheral:catch:${e}\n`);
    //             this.handleDisconnectError(e);
    //         });
    // }

    /**
     * Try connecting to the input peripheral id, and then call the connect
     * callback if connection is successful.
     * @param {Array} uuid - the id of the peripheral to connect to
     * @param {object} onCharacteristicChanged event handler
     */
    connectPeripheral (uuid, onCharacteristicChanged = null) {
        log.debug(`webble#connectPeripheral\n`);

        return this._device.gatt
            .connect()
            .then(server => {
                // デバイス接続処理
                // if (this._isSingleUse) {
                this._runtime.emit(
                    this._runtime.constructor.USER_PICKED_PERIPHERAL,
                    this._availablePeripherals
                );
                // }
                if (this._discoverTimeoutID) {
                    window.clearTimeout(this._discoverTimeoutID);
                    this._discoverTimeoutID = null;
                }
                log.debug('Webble#Bluetooth Server OK:\n');
                this._connected = true;
                if (this._isSingleUse) {
                    this._runtime.emit(
                        this._runtime.constructor.PERIPHERAL_CONNECTED
                    );
                }
                return server.getPrimaryService(uuid.service);
            })
            .then(service => {
                log.debug('webble#Bluetooth Service OK:\n');
                return Promise.all([
                    service.getCharacteristic(uuid.txChar),
                    service.getCharacteristic(uuid.rxChar)
                ]);
            })
            .then(Characteristics => {
                // RoboRatchからのデータを受信するキャラクタリスティックを取得
                this._tx = Characteristics[0];
                // 受信処理の開始
                this._tx.addEventListener(
                    'characteristicvaluechanged',
                    onCharacteristicChanged
                );
                this._tx.startNotifications();
                // RoboRatchへデータを送出するキャラクタリスティックを取得
                this._rx = Characteristics[1];
                log.info('webble#ロボラッチにBluetooth接続しました。');
                // 接続状態を変更
                this._connected = true;
                // if (this._isSingleUse) {
                // ScratchVMに接続完了を通知
                this._runtime.emit(
                    this._runtime.constructor.PERIPHERAL_CONNECTED
                );
                // }
                if (this._discoverTimeoutID) {
                    window.clearTimeout(this._discoverTimeoutID);
                    this._discoverTimeoutID = null;
                }
                this._connectCallback();
            })
            .catch(e => {
                // log.error(`Webble#connectPeripheral:${e}\n`);
                log.error(`Webble#connectPeripheral:\n${e.stack || e}`);
                this._handleRequestError(e);
                throw e;
            });
    }

    /**
     * Close the websocket.
     */
    disconnect () {
        log.debug(`webble#disconnect\n`);
        if (this._connected) {
            this._connected = false;
        }

        // this._device = null;
        if (this._discoverTimeoutID) {
            window.clearTimeout(this._discoverTimeoutID);
            this._discoverTimeoutID = null;
        }

        // if (this._isSingleUse) {
        // Sets connection status icon to orange
        this._runtime.emit(
            this._runtime.constructor.PERIPHERAL_DISCONNECTED
        );
        // }
    }

    /**
     * @returns {bool} whether the peripheral is connected.
     */
    isConnected () {
        // console.log(`webble#isConnected\n`);
        return this._connected;
    }

    /**
     * Write data to the specified ble service.
     * @param {string} message - the message t
     * @param {boolean} withResponse - if true, resolve after peripheral's response.
     */
    async write (message, withResponse = false) {
        if (!this._device || !this._device.gatt.connected) {
            this._resetCallback();
            return;
        }
        const encodeMsg = new TextEncoder().encode(`${message}\r`);
        try {
            if (withResponse) {
                // 応答あり
                await this._rx.writeValue(encodeMsg);
            } else {
                // 応答なし
                await this._rx.writeValueWithoutResponse(encodeMsg);
                // console.log(`Webble#write:${encodeMsg}\n`);
            }
        } catch (e) {
            log.error(`webble#write${e}:${message}\n`);
            if (e.message.indexOf('GATT operation already in progress.') < -1) {
                this.handleDisconnectError(e);
            } else {
                setTimeout(() => {
                    this.write(message, false);
                }, BLE_SEND_INTERVAL);
            }
        }
        return;
    }

    _sleep (ms) {
        return new Promise(resolve => window.setTimeout(resolve, ms));
    }

    /**
     * Handle an error resulting from losing connection to a peripheral.
     *
     * This could be due to:
     * - battery depletion
     * - going out of bluetooth range
     * - being powered down
     *
     * Disconnect the socket, and if the extension using this socket has a
     * reset callback, call it. Finally, emit an error to the runtime.
     */
    handleDisconnectError (/* e */) {
        // log.error(`BLE error: ${JSON.stringify(e)}`);
        log.debug(`webble#handleDisconnectError\n`);

        if (!this._connected) return;

        this.disconnect();

        if (this._resetCallback) {
            this._resetCallback();
        }

        // if (this._isSingleUse) {
        this._runtime.emit(
            this._runtime.constructor.PERIPHERAL_CONNECTION_LOST_ERROR,
            {
                message: `Scratch lost connection to`,
                extensionId: this._extensionId
            }
        );
        // }
    }
    _handleRequestError (e) {
        // log.error(`BLE error: ${JSON.stringify(e)}`);
        log.error(`webble#_handleRequestError:${e}\n`);
        // if (this._isSingleUse) {
        this._runtime.emit(
            this._runtime.constructor.PERIPHERAL_REQUEST_ERROR,
            {
                message: `Scratch lost connection to`,
                extensionId: this._extensionId
            }
        );
        // }
    }

    _handleDiscoverTimeout () {
        log.warn(`webble#_handleDiscoverTimeout\n`);
        if (this._discoverTimeoutID) {
            window.clearTimeout(this._discoverTimeoutID);
        }
        // if (this._isSingleUse) {
        this._runtime.emit(
            this._runtime.constructor.PERIPHERAL_SCAN_TIMEOUT
        );
        // }
    }
}

module.exports = WebBle;
