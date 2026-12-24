class LocalStorageProvider {
    constructor () {
        this._stream = null;
    }

    async open (fileName, headers = []) {
        const pickerOpts = {
            startIn: 'documents',
            suggestedName: fileName,
            types: [
                {
                    accept: {
                        'text/csv': ['.csv']
                    }
                }
            ]
        };

        const fileHandle = await window.showSaveFilePicker(pickerOpts);

        this._stream = await fileHandle.createWritable();

        if (headers.length > 0) {
            await this._stream.write(`${headers.join(',')}\n`);
        }
    }

    async write (values) {
        if (!this._stream) {
            return;
        }

        const line = values.map(v => `"${v}"`).join(',');

        await this._stream.write(`${line}\n`);
    }

    async close () {
        if (!this._stream) {
            return;
        }

        await this._stream.close();

        this._stream = null;
    }

    //     // ログ取得処理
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
}

module.exports = LocalStorageProvider;
