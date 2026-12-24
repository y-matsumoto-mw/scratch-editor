const formatMessage = require('format-message');

class MenuUtil {

    static createMenu (menuDef, valueMap) {
        return menuDef.map(item => ({
            text: formatMessage({
                id: item.id,
                default: item.defaultMessage
            }),
            value: valueMap[item.key]
        }));
    }

    static createAngleMenu (min, max, step, center = null) {
        const menu = [];
        for (let angle = min; angle <= max; angle += step) {
            const text =
                angle === center ? formatMessage({
                    id: 'roboratch.parts.angle.center',
                    default: `${angle}(center)`,
                    description: 'The angle of roboratch motor is center.'
                }) : String(angle);
            menu.push({
                text,
                value: String(angle)
            });
        }

        return menu;
    }


    static createNumberMenu (minDisplay, maxDisplay, offset) {
        const menu = [];
        for (let display = minDisplay; display <= maxDisplay; display++) {
            menu.push({
                text: String(display),
                value: String(display + offset)
            });
        }

        return menu;
    }

    static getDefaultValue (menuDef, valueMap) {
        const item = menuDef.find(x => x.default);
        return item ? valueMap[item.key] : null;
    }
}

module.exports = MenuUtil;
