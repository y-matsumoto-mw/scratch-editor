const LoggerTypes = require('./roboratch_logger_types');

const LocalStorageProvider = require('./local_storage_provider');

class RoboRatchLogger {
    constructor () {
        this._isLogging = false;

        this._providerMap = {
            [LoggerTypes.BATTERY]: null,
            [LoggerTypes.BLE]: null,
            [LoggerTypes.ACTION]: null,
            [LoggerTypes.ERROR]: null
        };
        this._enabledTypes = new Set();
    }

    enable (type) {
        this._enabledTypes.add(type);
    }

    disable (type) {
        this._enabledTypes.delete(type);
    }

    clearTypes () {
        this._enabledTypes.clear();
    }

    isEnabled (type) {
        return this._enabledTypes.has(type);
    }

    async start () {
        if (this._isLogging) {
            return;
        }
        const timestamp = this._createFileTime();

        if (this.isEnabled(LoggerTypes.BATTERY)) {
            const provider = new LocalStorageProvider();

            await provider.open(`battery_${timestamp}.csv`, [
                'datetime',
                'slot',
                'deviceName',
                'rawValue',
                'avgValue',
                'voltage',
                'lowerCount',
                'emergencyCount',
                'lastCommand'
            ]);

            this._providerMap[LoggerTypes.BATTERY] = provider;
        }

        if (this.isEnabled(LoggerTypes.BLE)) {
            const provider = new LocalStorageProvider();

            await provider.open(`ble_${timestamp}.csv`, [
                'datetime',
                'slot',
                'deviceName',
                'event'
            ]);

            this._providerMap[LoggerTypes.BLE] = provider;
        }

        if (this.isEnabled(LoggerTypes.ACTION)) {
            const provider = new LocalStorageProvider();

            await provider.open(`action_${timestamp}.csv`, [
                'datetime',
                'slot',
                'deviceName',
                'command'
            ]);

            this._providerMap[LoggerTypes.ACTION] = provider;
        }

        if (this.isEnabled(LoggerTypes.ERROR)) {
            const provider = new LocalStorageProvider();

            await provider.open(`error_${timestamp}.csv`, [
                'datetime',
                'slot',
                'deviceName',
                'message'
            ]);

            this._providerMap[LoggerTypes.ERROR] = provider;
        }

        this._isLogging = true;
    }

    async stop () {
        for (const provider of Object.values(this._providerMap)) {
            if (provider) {
                await provider.close();
            }
        }

        this._isLogging = false;
    }

    async writeBattery (data) {
        if (!this._isLogging || !this.isEnabled(LoggerTypes.BATTERY)) {
            return;
        }

        await this._providerMap[LoggerTypes.BATTERY].write([
            this._timestamp(),
            data.slot,
            data.deviceName,
            data.rawValue,
            data.avgValue,
            data.voltage,
            data.lowerCount,
            data.emergencyCount,
            data.lastCommand
        ]);
    }

    async writeBle (data) {
        if (!this._isLogging || !this.isEnabled(LoggerTypes.BLE)) {
            return;
        }

        await this._providerMap[LoggerTypes.BLE].write([
            this._timestamp(),
            data.slot,
            data.deviceName,
            data.event
        ]);
    }

    async writeAction (data) {
        if (!this._isLogging || !this.isEnabled(LoggerTypes.ACTION)) {
            return;
        }

        await this._providerMap[LoggerTypes.ACTION].write([
            this._timestamp(),
            data.slot,
            data.deviceName,
            data.command
        ]);
    }

    async writeError (data) {
        if (!this._isLogging || !this.isEnabled(LoggerTypes.ERROR)) {
            return;
        }

        await this._providerMap[LoggerTypes.ERROR].write([
            this._timestamp(),
            data.slot,
            data.deviceName,
            data.message
        ]);
    }

    _timestamp () {
        const date = new Date();

        return date.toISOString().replace('T', ' ')
            .substring(0, 19);
    }

    _createFileTime () {
        return new Date().toISOString()
            .replace(/[-:T]/g, '')
            .substring(0, 14);
    }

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

module.exports = RoboRatchLogger;
