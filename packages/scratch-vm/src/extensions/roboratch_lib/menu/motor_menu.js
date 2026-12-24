const MotorConstants = require('../constants/motor_constants');
const MenuUtil = require('./menu_util');

class MotorMenu {

    // レベルに応じたパーツリストの作成
    // level1：うでのみ、level2：肩を除く、level3：すべて
    static getPartsMenuByLevel (level) {
        return MenuUtil.createMenu(
            MotorConstants.PARTS_MENU_DEF.filter(item => item.level <= level),
            MotorConstants.PARTS
        );
    }
    // 部品リストの生成
    static getPartsMenu () {
        return MenuUtil.createMenu(
            MotorConstants.PARTS_MENU_DEF,
            MotorConstants.PARTS
        );
    }

    // 速度3段階のメニュー生成
    static getPartsBeginnerSpeedMenu (){
        return MenuUtil.createMenu(
            MotorConstants.PARTS_SPEED_MENU_DEF,
            MotorConstants.PARTS_SPEED
        );
    }

    // Jr用タイヤパーツメニューの生成
    static getTirePartsMenu (){
        return MenuUtil.createMenu(
            MotorConstants.TIRE_PARTS_MENU_DEF,
            MotorConstants.JR_PARTS
        );
    }
    // Jr用タイヤの回転方向メニューの生成
    static getTireDirectionMenu () {
        return MenuUtil.createMenu(
            MotorConstants.TIRE_DIRECTION_MENU_DEF,
            MotorConstants.TIRE_PARTS_DIRECTION
        );
    }

    // PWMの位置決めメニューの生成
    static getPWMPositionMenu () {
        return MenuUtil.createMenu(
            MotorConstants.PWM_POSITION_MENU_DEF,
            MotorConstants.PWM_POSITION
        );
    }

    // Jr前に進む、後ろに進む選択の速度メニュー 0～5
    static getTirePowerMenu () {
        return MenuUtil.createNumberMenu(0, 5, 0);
    }

    // Jr 上級版の速度メニュー -5～5
    static getTireAdvancePowerMenu () {
        return MenuUtil.createNumberMenu(-5, 5, 0);
    }
    // ロボラッチの速度メニュー 1～10
    static getPartsSpeedMenu () {
        return MenuUtil.createNumberMenu(1, 10, 0);
    }

    static getBeginnerPartsDefaultValue (){
        return MenuUtil.getDefaultValue(
            MotorConstants.PARTS_SPEED_MENU_DEF,
            MotorConstants.PARTS_SPEED);

    }

    // static createPartAngleMenu (partKey) {
    static createPartAngleMenu (config) {
//        const config = MotorConstants.PARTS_ANGLE[partKey];

        return MenuUtil.createAngleMenu(
            config.min,
            config.max,
            config.step,
            config.center
        );
    }
}

module.exports = MotorMenu;
