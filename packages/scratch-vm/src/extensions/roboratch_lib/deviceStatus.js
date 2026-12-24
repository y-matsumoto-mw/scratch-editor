class DeviceStatus {
    constructor (device) {
        this.id = device.id;
        this.name = device.name || 'Unknown';
        this.connected = false;
        this.lastSeen = Date.now();
    }
}
