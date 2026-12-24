const LedConstants = require('../constants/led_constants');
const MenuUtil = require('./menu_util');

class LedMenu {
    static getLedStatusMenu () {
        return MenuUtil.createMenu(
            LedConstants.STATUS_MENU_DEF,
            LedConstants.STATUS
        );
    }

    static getColorTypeMenu () {
        return MenuUtil.createMenu(
            LedConstants.COLOR_TYPE_MENU_DEF,
            LedConstants.COLOR_TYPE
        );
    }

    static getColorCodeMenu () {
        return MenuUtil.createMenu(
            LedConstants.COLOR_CODE_MENU_DEF,
            LedConstants.COLOR_CODE
        );
    }
}

module.exports = LedMenu;
