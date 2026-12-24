const SpeakConstants = require('../constants/speak_constants');
const MenuUtil = require('./menu_util');

class LedMenu {
    static getSpeakGreetingMenu () {
        return MenuUtil.createMenu(
            SpeakConstants.GREETING_MENU_DEF,
            SpeakConstants.GREETING
        );
    }

    static getSpeakRPSMenu () {
        return MenuUtil.createMenu(
            SpeakConstants.RPS_MENU_DEF,
            SpeakConstants.RPS
        );
    }

    static getSpeakColorNameMenu () {
        return MenuUtil.createMenu(
            SpeakConstants.COLOR_NAME_MENU_DEF,
            SpeakConstants.COLOR_NAME
        );
    }
    static getSpeakNumberMenu () {
        return MenuUtil.createNumberMenu(0, 9, 0);
    }
}

module.exports = LedMenu;
