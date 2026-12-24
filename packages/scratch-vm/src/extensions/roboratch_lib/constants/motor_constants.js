class MotorConstants {
    static ANGLE_MIN = 0;
    static ANGLE_CENTER = 90;
    static ANGLE_MAX = 180;

    static SPEED_SLOW = 8;
    static SPEED_NORMAL = 5;
    static SPEED_QUICK = 2;

    static TIRE_PARTS_RANGE = 18;
    static TIRE_PARTS_NEUTRAL = 90;
    static TIRE_PARTS_DEFAULT_SPEED = 1;

    static PARTS_ANGLE = {
        HEAD: {
            min: 0,
            max: 180,
            step: 15,
            center: 90,
            defaultValue: '90'
        },
        LEG: {
            min: 45,
            max: 135,
            step: 15,
            center: 90,
            defaultValue: '90'
        },
        HEEL: {
            min: 45,
            max: 135,
            step: 15,
            center: 90,
            defaultValue: '90'
        },
        ARM: {
            min: 0,
            max: 180,
            step: 15,
            center: 90,
            defaultValue: '90'
        },
        SHOULDER: {
            min: 0,
            max: 180,
            step: 15,
            center: 90,
            defaultValue: '90'
        }
    };

    /**
     * 角度の刻み幅
     */
    static ANGLE_STEP = 15;

    /**
     * 回転動作をさせる部位
     * @static
     * @memberof ConstantsRoboRatch
     */
    static PARTS = {
        HEAD: '0', // 頭
        RIGHT_LEG: '1', // 右足
        LEFT_LEG: '2', // 左足
        RIGHT_HEEL: '3', // 右かかと
        LEFT_HEEL: '4', // 左かかと
        RIGHT_ARM: '5', // 右うで
        LEFT_ARM: '6', // 左うで
        RIGHT_SHOULDER: '7', // 右かた
        LEFT_SHOULDER: '8' // 左かた
    };

    /**
     * 回転動作をさせる部位
     * @static
     * @memberof ConstantsRoboRatch
     */
    static JR_PARTS = {
        PEN: '0',
        RIGHT_TIRE: '5', // 右タイヤ(右うで)
        LEFT_TIRE: '6' // 左タイヤ(左うで)
    };

    /**
     * 回転させる速度[ms] 3段階
     * @type {string}
     * @static
     * @memberof ConstantsRoboRatch
     */
    static PARTS_SPEED = {
        SLOW: String(this.SPEED_SLOW),
        NORMAL: String(this.SPEED_NORMAL),
        QUICK: String(this.SPEED_QUICK)
    };

    /**
     * Jr用タイヤを回転させる向き
     * @type {{1-3:String}}
     * @static
     * @memberof ConstantsRoboRatch
     */
    static TIRE_PARTS_DIRECTION = {
        FORWARD: '1',
        // STOP: '0',
        BACK: '-1'
    };

    /**
     * PWM位置リスト
     * @type {string}
     * @static
     * @memberof ConstantsRoboRatch
     */
    static PWM_POSITION = {
        MIN: '0', // :最小
        MID: '1', // :中央
        MAX: '2' // :最大
    };

    /**
     * 多言語対応：モーターパーツの選択肢文字列を生成
     * @readonly
     * @static
     * @memberof ConstantsRoboRatch
     */
    static PARTS_MENU_DEF = [
        {
            key: 'HEAD',
            id: 'roboratch.parts.head',
            defaultMessage: 'Head',
            level: 1
        },
        {
            key: 'RIGHT_LEG',
            id: 'roboratch.parts.leg.right',
            defaultMessage: 'Right Leg',
            level: 1
        },
        {
            key: 'LEFT_LEG',
            id: 'roboratch.parts.leg.left',
            defaultMessage: 'Left Leg',
            level: 1
        },
        {
            key: 'RIGHT_HEEL',
            id: 'roboratch.parts.heel.right',
            defaultMessage: 'Right Heel',
            level: 2
        },
        {
            key: 'LEFT_HEEL',
            id: 'roboratch.parts.heel.left',
            defaultMessage: 'Left Heel',
            level: 2
        },
        {
            key: 'RIGHT_ARM',
            id: 'roboratch.parts.arm.right',
            defaultMessage: 'Right Arm',
            level: 2
        },
        {
            key: 'LEFT_ARM',
            id: 'roboratch.parts.arm.left',
            defaultMessage: 'Left Arm',
            level: 2
        },
        {
            key: 'RIGHT_SHOULDER',
            id: 'roboratch.parts.shoulder.right',
            defaultMessage: 'Right Shoulder',
            level: 3
        },
        {
            key: 'LEFT_SHOULDER',
            id: 'roboratch.parts.shoulder.left',
            defaultMessage: 'Left Shoulder',
            level: 3
        }

    ];

    /**
     * 多言語対応：モーターパーツの選択肢文字列を生成
     * @readonly
     * @static
     * @memberof ConstantsRoboRatch
     * @returns {Array<{text:object,value:string}>} {text:formatMessageで表示文字列生成,value:関数に渡される値}
     */
    static TIRE_PARTS_MENU_DEF = [
        {
            key: 'RIGHT_TIRE',
            id: 'roboratch.parts.tire.right',
            defaultMessage: 'Right Tire'
        },
        {
            key: 'LEFT_TIRE',
            id: 'roboratch.parts.tire.left',
            defaultMessage: 'Left Tire'
        }
    ];

    /**
     * 多言語対応：サーボモータ用ブロックの選択肢文字列を生成
     * @readonly
     * @static
     * @memberof ConstantsRoboRatch
     * @returns {Array<{text:object,value:string}>} {text:formatMessageで表示文字列生成,value:関数に渡される値}
     */
    static PARTS_SPEED_MENU_DEF = [
        {
            key: 'SLOW',
            id: 'roboratch.parts.speed.slow',
            defaultMessage: 'Slow'
        },
        {
            key: 'NORMAL',
            id: 'roboratch.parts.speed.normal',
            defaultMessage: 'Normal',
            default: true
        },
        {
            key: 'QUICK',
            id: 'roboratch.parts.speed.quick',
            defaultMessage: 'Quick'
        }
    ];

    /**
     * 多言語対応：タイヤの方向 選択肢文字列を生成
     * @readonly
     * @static
     * @memberof ConstantsRoboRatch
     * @returns {Array<{text:object,value:string}>} {text:formatMessageで表示文字列生成,value:関数に渡される値}
     */
    static TIRE_DIRECTION_MENU_DEF = [
        {
            key: 'FORWARD',
            id: 'roboratch.jr.parts.tire.direction.forward',
            defaultMessage: 'forward'
        },
        {
            key: 'BACK',
            id: 'roboratch.jr.parts.tire.direction.back',
            defaultMessage: 'Back'
        }
    ];
    /**
     * 多言語対応：PWMの指定ブロックの選択肢文字列を生成
     * @readonly
     * @static
     * @memberof ConstantsRoboRatch
     * @returns {Array<{text:object,value:string}>} {text:formatMessageで表示文字列生成,value:関数に渡される値}
     */
    static PWM_POSITION_MENU_DEF = [
        {
            key: 'MIN',
            id: 'roboratch.setting.pwm.position.min',
            defaultMessage: 'Minimum'
        },
        {
            key: 'MID',
            id: 'roboratch.setting.pwm.position.median',
            defaultMessage: 'Median'
        },
        {
            key: 'MAX',
            id: 'roboratch.setting.pwm.position.max',
            defaultMessage: 'Maximum'
        }
    ];


    // /**
    //  * 回転させる時間の間隔[ms] 数値が大きい方がゆっくりと動く
    //  * @type {{1-9:String}}
    //  * @static
    //  * @memberof ConstantsRoboRatch
    //  */
    // static PARTS_SPEED = {
    //     1: '1',
    //     2: '2',
    //     3: '3',
    //     4: '4',
    //     5: '5',
    //     6: '6',
    //     7: '7',
    //     8: '8',
    //     9: '9',
    //     10: '10'
    // };

    // /**
    //  * Jr用タイヤを回転させる向き
    //  * @type {{1-3:String}}
    //  * @static
    //  * @memberof ConstantsRoboRatch
    //  */
    // static TIRE_PARTS_DIRECTION = {
    //     FORWARD: '1',
    //     // STOP: '0',
    //     BACK: '-1'
    // };

    // /**
    //  * Jr用タイヤの回転速度 数値が大きい方が速い(回転の幅が大きい)
    //  * @type {{0-10:String}}
    //  * @static
    //  * @memberof ConstantsRoboRatch
    //  */
    // // static LIST_TIRE_PARTS_SPEED = {
    // //     SLOW: '30',
    // //     NORMAL: '60',
    // //     QUICK: '90'
    // // };
    // static TIRE_PARTS_POWER = {
    //     0: '-5',
    //     1: '-4',
    //     2: '-3',
    //     3: '-2',
    //     4: '-1',
    //     5: '0',
    //     6: '1',
    //     7: '2',
    //     8: '3',
    //     9: '4',
    //     10: '5'
    // };
    // // 角度の間隔
    // static TIRE_PARTS_RANGE = 18;
    // // 停止状態になる位置
    // static TIRE_PARTS_NEUTRAL = 90;

    // /**
    //  * 回転させる角度 頭腕用、15度刻み
    //  * @type {{0-180:String}}
    //  * @static
    //  * @memberof ConstantsRoboRatch
    //  */
    // static PARTS_ANGLE_HEAD_ARM = {
    //     0: '0',
    //     15: '15',
    //     30: '30',
    //     45: '45',
    //     60: '60',
    //     75: '75',
    //     90: '90',
    //     105: '105',
    //     120: '120',
    //     135: '135',
    //     150: '150',
    //     165: '165',
    //     180: '180'
    // };

    // /**
    //  * 回転させる角度 あし用 45度から15度刻みで135度まで
    //  * @type {{45-135:String}}
    //  * @static
    //  * @memberof ConstantsRoboRatch
    //  */
    // static PARTS_ANGLE_LEG = {
    //     45: '45',
    //     60: '60',
    //     75: '75',
    //     90: '90',
    //     105: '105',
    //     120: '120',
    //     135: '135'
    // };
    // /**
    //  * 回転させる角度 かかと用 45度から15度刻みで135度まで
    //  * @type {string}
    //  * @static
    //  * @memberof ConstantsRoboRatch
    //  */
    // static PARTS_ANGLE_HEEL = {
    //     45: '45',
    //     60: '60',
    //     75: '75',
    //     90: '90',
    //     105: '105',
    //     120: '120',
    //     135: '135'
    // };

    // /**
    //  * 多言語対応：サーボモータ用角度(頭、うで)の選択肢文字列を生成
    //  * @readonly
    //  * @static
    //  * @memberof ConstantsRoboRatch
    //  * @returns {Array<{text:object,value:string}>} {text:formatMessageで表示文字列生成,value:関数に渡される値}
    //  */
    // static get L10N_ANGLE_HEAD_ARM_MENU () {
    //     return [
    //         {
    //             text: this.LIST_PARTS_ANGLE_HEAD_ARM[0],
    //             value: this.LIST_PARTS_ANGLE_HEAD_ARM[0]
    //         },
    //         {
    //             text: this.LIST_PARTS_ANGLE_HEAD_ARM[15],
    //             value: this.LIST_PARTS_ANGLE_HEAD_ARM[15]
    //         },
    //         {
    //             text: this.LIST_PARTS_ANGLE_HEAD_ARM[30],
    //             value: this.LIST_PARTS_ANGLE_HEAD_ARM[30]
    //         },
    //         {
    //             text: this.LIST_PARTS_ANGLE_HEAD_ARM[45],
    //             value: this.LIST_PARTS_ANGLE_HEAD_ARM[45]
    //         },
    //         {
    //             text: this.LIST_PARTS_ANGLE_HEAD_ARM[60],
    //             value: this.LIST_PARTS_ANGLE_HEAD_ARM[60]
    //         },
    //         {
    //             text: this.LIST_PARTS_ANGLE_HEAD_ARM[75],
    //             value: this.LIST_PARTS_ANGLE_HEAD_ARM[75]
    //         },
    //         {
    //             text: formatMessage({
    //                 id: 'roboratch.parts.angle.center',
    //                 defaultMessage: '90(center)',
    //                 description: 'The angle of roboratch motor is center.'
    //             }),
    //             value: this.LIST_PARTS_ANGLE_HEAD_ARM[90]
    //         },
    //         {
    //             text: this.LIST_PARTS_ANGLE_HEAD_ARM[105],
    //             value: this.LIST_PARTS_ANGLE_HEAD_ARM[105]
    //         },
    //         {
    //             text: this.LIST_PARTS_ANGLE_HEAD_ARM[120],
    //             value: this.LIST_PARTS_ANGLE_HEAD_ARM[120]
    //         },
    //         {
    //             text: this.LIST_PARTS_ANGLE_HEAD_ARM[135],
    //             value: this.LIST_PARTS_ANGLE_HEAD_ARM[135]
    //         },
    //         {
    //             text: this.LIST_PARTS_ANGLE_HEAD_ARM[150],
    //             value: this.LIST_PARTS_ANGLE_HEAD_ARM[150]
    //         },
    //         {
    //             text: this.LIST_PARTS_ANGLE_HEAD_ARM[165],
    //             value: this.LIST_PARTS_ANGLE_HEAD_ARM[165]
    //         },
    //         {
    //             text: this.LIST_PARTS_ANGLE_HEAD_ARM[180],
    //             value: this.LIST_PARTS_ANGLE_HEAD_ARM[180]
    //         }
    //     ];
    // }

    // /**
    //  * 多言語対応：サーボモータ用角度(あし)の選択肢文字列を生成
    //  * @readonly
    //  * @static
    //  * @memberof ConstantsRoboRatch
    //  * @returns {Array<{text:object,value:string}>} {text:formatMessageで表示文字列生成,value:関数に渡される値}
    //  */
    // static get L10N_ANGLE_LEG_MENU () {
    //     return [
    //         {
    //             text: this.LIST_PARTS_ANGLE_LEG[45],
    //             value: this.LIST_PARTS_ANGLE_LEG[45]
    //         },
    //         {
    //             text: this.LIST_PARTS_ANGLE_LEG[60],
    //             value: this.LIST_PARTS_ANGLE_LEG[60]
    //         },
    //         {
    //             text: this.LIST_PARTS_ANGLE_LEG[75],
    //             value: this.LIST_PARTS_ANGLE_LEG[75]
    //         },
    //         {
    //             text: formatMessage({
    //                 id: 'roboratch.parts.angle.center',
    //                 defaultMessage: '90(center)',
    //                 description: 'The angle of roboratch motor is center.'
    //             }),
    //             value: this.LIST_PARTS_ANGLE_LEG[90]
    //         },
    //         {
    //             text: this.LIST_PARTS_ANGLE_LEG[105],
    //             value: this.LIST_PARTS_ANGLE_LEG[105]
    //         },
    //         {
    //             text: this.LIST_PARTS_ANGLE_LEG[120],
    //             value: this.LIST_PARTS_ANGLE_LEG[120]
    //         },
    //         {
    //             text: this.LIST_PARTS_ANGLE_LEG[135],
    //             value: this.LIST_PARTS_ANGLE_LEG[135]
    //         }
    //     ];
    // }

    // /**
    //  * 多言語対応：サーボモータ用角度(かかと)の選択肢文字列を生成
    //  * @readonly
    //  * @static
    //  * @memberof ConstantsRoboRatch
    //  * @returns {Array<{text:object,value:string}>} {text:formatMessageで表示文字列生成,value:関数に渡される値}
    //  */
    // static get L10N_ANGLE_HEEL_MENU () {
    //     return [
    //         {
    //             text: this.LIST_PARTS_ANGLE_HEEL[45],
    //             value: this.LIST_PARTS_ANGLE_HEEL[45]
    //         },
    //         {
    //             text: this.LIST_PARTS_ANGLE_HEEL[60],
    //             value: this.LIST_PARTS_ANGLE_HEEL[60]
    //         },
    //         {
    //             text: this.LIST_PARTS_ANGLE_HEEL[75],
    //             value: this.LIST_PARTS_ANGLE_HEEL[75]
    //         },
    //         {
    //             text: formatMessage({
    //                 id: 'roboratch.parts.angle.center',
    //                 defaultMessage: '90(center)',
    //                 description: 'The angle of roboratch motor is center.'
    //             }),
    //             value: this.LIST_PARTS_ANGLE_HEEL[90]
    //         },
    //         {
    //             text: this.LIST_PARTS_ANGLE_HEEL[105],
    //             value: this.LIST_PARTS_ANGLE_HEEL[105]
    //         },
    //         {
    //             text: this.LIST_PARTS_ANGLE_HEEL[120],
    //             value: this.LIST_PARTS_ANGLE_HEEL[120]
    //         },
    //         {
    //             text: this.LIST_PARTS_ANGLE_HEEL[135],
    //             value: this.LIST_PARTS_ANGLE_HEEL[135]
    //         }
    //     ];
    // }

    // /**
    //  * 多言語対応：Jrのタイヤブロックの選択肢文字列を生成
    //  * @readonly
    //  * @static
    //  * @memberof ConstantsRoboRatch
    //  * @returns {Array<{text:object,value:string}>} {text:formatMessageで表示文字列生成,value:関数に渡される値}
    //  */
    // static get L10N_PARTS_TIRE_SPEED_MENU () {
    //     return [
    //         {
    //             text: formatMessage({
    //                 id: 'roboratch.parts.speed.slow',
    //                 defaultMessage: 'Slow',
    //                 description: 'The speed of roboratch motor is slow.'
    //             }),
    //             value: this.LIST_TIRE_PARTS_SPEED.SLOW
    //         },
    //         {
    //             text: formatMessage({
    //                 id: 'roboratch.parts.speed.normal',
    //                 defaultMessage: 'normal',
    //                 description: 'The speed of roboratch motor is normal.'
    //             }),
    //             value: this.LIST_TIRE_PARTS_SPEED.NORMAL
    //         },
    //         {
    //             text: formatMessage({
    //                 id: 'roboratch.parts.speed.quick',
    //                 defaultMessage: 'Quick',
    //                 description: 'The speed of roboratch motor is quick.'
    //             }),
    //             value: this.LIST_TIRE_PARTS_SPEED.QUICK
    //         }
    //     ];
    // }

}module.exports = MotorConstants;
