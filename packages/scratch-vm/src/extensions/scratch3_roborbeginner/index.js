const formatMessage = require('format-message'); // 多言語対応用
const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const ColorUtil = require('../../util/color.js'); // 16進->10進変換 hexToRgbメソッドを利用
const {CommonConstants, LedConstants, MotorConstants} = require('../roboratch_lib/constants'); // RoboRatch用定数クラス
const {MotorMenu, LedMenu, SpeakMenu} = require('../roboratch_lib/menu');
const RoboRatchManager = require('../roboratch_lib/roboratch_manager.js');
const RoboMakeCommand = require('../roboratch_lib/roboratch_make_command.js');


/**
 * Icon svg to be displayed at the left edge of each extension block, encoded as a data URI.
 * 拡張機能を使用するプログラム画面の各ブロックの先頭に表示するアイコン
 * @type {string}
 */
 
// eslint-disable-next-line @stylistic/max-len
const blockIconURI = 'data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiPz4KPHN2ZyBpZD0iUm9ib0xpZ2h0IiB3aWR0aD0iMzg4Ljg1IiBoZWlnaHQ9IjM4Mi4xNyIgdmVyc2lvbj0iMS4xIiB2aWV3Qm94PSIwIDAgMzg4Ljg1IDM4Mi4xNyIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48c3R5bGU+LmNscy0xe2ZpbGw6IzMzMDt9LmNscy0ye3N0cm9rZS1saW5lam9pbjpyb3VuZDtzdHJva2Utd2lkdGg6NC44OXB4O30uY2xzLTIsLmNscy0zLC5jbHMtNHtmaWxsOm5vbmU7fS5jbHMtMiwuY2xzLTMsLmNscy01e3N0cm9rZTojMzMwO30uY2xzLTMsLmNscy00LC5jbHMtNiwuY2xzLTUsLmNscy03LC5jbHMtOHtzdHJva2UtbWl0ZXJsaW1pdDoxMDt9LmNscy0zLC5jbHMtNiwuY2xzLTUsLmNscy03LC5jbHMtOHtzdHJva2Utd2lkdGg6NXB4O30uY2xzLTR7c3Ryb2tlOiMzZmY7c3Ryb2tlLWxpbmVjYXA6cm91bmQ7c3Ryb2tlLXdpZHRoOjEwcHg7fS5jbHMtNntmaWxsOiMyMzE4MTU7fS5jbHMtNiwuY2xzLTcsLmNscy04e3N0cm9rZTojNDAyMTBmO30uY2xzLTl7ZmlsbDojMGMwO30uY2xzLTV7ZmlsbDojZmZmO30uY2xzLTEwe2ZpbGw6IzNmZjt9LmNscy03e2ZpbGw6I2NjOTt9LmNscy04e2ZpbGw6I2Y4YzI4NDt9PC9zdHlsZT48L2RlZnM+PGcgaWQ9ImxlZnQtbGVnIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtLjU3ODQ1IC0zLjkyKSI+PHJlY3QgY2xhc3M9ImNscy03IiB4PSIyMzIuMzEiIHk9IjI4NS4yIiB3aWR0aD0iMzIiIGhlaWdodD0iODcuNTIiLz48cmVjdCBjbGFzcz0iY2xzLTYiIHg9IjIxNi4yMiIgeT0iMzQwLjY1IiB3aWR0aD0iODUuOTkiIGhlaWdodD0iNDIuOTMiLz48L2c+PGcgaWQ9InJpZ2h0LWxlZyIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoLS41Nzg0NSAtMy45MikiPjxyZWN0IGNsYXNzPSJjbHMtNyIgdHJhbnNmb3JtPSJyb3RhdGUoMTgwLDE0MS43NywzMjguOTYpIiB4PSIxMjUuNzciIHk9IjI4NS4yIiB3aWR0aD0iMzIiIGhlaWdodD0iODcuNTIiLz48cmVjdCBjbGFzcz0iY2xzLTYiIHRyYW5zZm9ybT0icm90YXRlKDE4MCwxMzAuODYsMzYyLjEyKSIgeD0iODcuODYiIHk9IjM0MC42NSIgd2lkdGg9Ijg1Ljk5IiBoZWlnaHQ9IjQyLjkzIi8+PC9nPjxnIGlkPSJib2R5LWNvbG9yIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtLjU3ODQ1IC0zLjkyKSI+PHBhdGggY2xhc3M9ImNscy05IiBkPSJtMzQ0LjIzIDE1Ny40LTQ2Ljc1IDE1MC40MmgtMjA0LjE0bC00Ny42NS0xNTAuNDJjLTAuMDEtODIuNDQgNjYuODItMTQ5LjI3IDE0OS4yNi0xNDkuMjdzMTQ5LjI3IDY2LjgzIDE0OS4yNyAxNDkuMjd6IiBmaWxsPSIjMGMwIi8+PC9nPjxnIGlkPSJib2R5LWxpbmUiIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0uNTc4NDUgLTMuOTIpIj48cGF0aCBjbGFzcz0iY2xzLTMiIGQ9Im0zNDQuOSAxNTUuNjljMC04Mi40NC02Ni44My0xNDkuMjctMTQ5LjI3LTE0OS4yN3MtMTQ5LjI3IDY2LjgzLTE0OS4yNyAxNDkuMjciLz48cGF0aCBjbGFzcz0iY2xzLTMiIGQ9Im0zMDguNDYgMTU0LjkxYzAtNTguNTIzLTUwLjUxNi0xMDUuOTYtMTEyLjgzLTEwNS45Ni02Mi4zMTUgMC0xMTIuODMgNDcuNDQyLTExMi44MyAxMDUuOTYiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzMzMCIgc3Ryb2tlLW1pdGVybGltaXQ9IjEwIiBzdHJva2Utd2lkdGg9IjVweCIvPjxwb2x5Z29uIGNsYXNzPSJjbHMtMiIgcG9pbnRzPSI0Ni4zNiAxNTUuNjkgMzQ1LjA1IDE1NS42OSAyOTguMTUgMzA2LjExIDk0LjAxIDMwNi4xMSIvPjwvZz48ZyBpZD0iTGlnaHQiIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0uNTc4NDUgLTMuOTIpIj48Y2lyY2xlIGNsYXNzPSJjbHMtMTAiIGN4PSIxOTQuNSIgY3k9IjIwNi4zOSIgcj0iMTcuMzgiIGZpbGw9IiMzZmYiLz48bGluZSBjbGFzcz0iY2xzLTQiIHgxPSIxOTQuNSIgeDI9IjE5NC41IiB5MT0iMTgwLjQ0IiB5Mj0iMTM1LjUiIHN0cm9rZT0iIzNmZiIvPjxsaW5lIGNsYXNzPSJjbHMtNCIgeDE9IjE3Ni4xNSIgeDI9IjE0NC4zNyIgeTE9IjE4OC4wNCIgeTI9IjE1Ni4yNiIgc3Ryb2tlPSIjM2ZmIi8+PGxpbmUgY2xhc3M9ImNscy00IiB4MT0iMTY4LjU1IiB4Mj0iMTIzLjYxIiB5MT0iMjA2LjM5IiB5Mj0iMjA2LjM5IiBzdHJva2U9IiMzZmYiLz48bGluZSBjbGFzcz0iY2xzLTQiIHgxPSIxNzYuMTUiIHgyPSIxNDQuMzciIHkxPSIyMjQuNzQiIHkyPSIyNTYuNTIiIHN0cm9rZT0iIzNmZiIvPjxsaW5lIGNsYXNzPSJjbHMtNCIgeDE9IjE5NC41IiB4Mj0iMTk0LjUiIHkxPSIyMzIuMzQiIHkyPSIyNzcuMjkiIHN0cm9rZT0iIzNmZiIvPjxsaW5lIGNsYXNzPSJjbHMtNCIgeDE9IjIxMi44NSIgeDI9IjI0NC42MyIgeTE9IjE4OC4wNCIgeTI9IjE1Ni4yNiIgc3Ryb2tlPSIjM2ZmIi8+PGxpbmUgY2xhc3M9ImNscy00IiB4MT0iMjEyLjg1IiB4Mj0iMjQ0LjYzIiB5MT0iMjI0Ljc0IiB5Mj0iMjU2LjUyIiBzdHJva2U9IiMzZmYiLz48bGluZSBjbGFzcz0iY2xzLTQiIHgxPSIyMjAuNDUiIHgyPSIyNjUuMzkiIHkxPSIyMDYuMzkiIHkyPSIyMDYuMzkiIHN0cm9rZT0iIzNmZiIvPjwvZz48ZyBpZD0ibGVmdC1leWUiIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0uNTc4NDUgLTMuOTIpIj48Y2lyY2xlIGNsYXNzPSJjbHMtNSIgY3g9IjI3MC4yIiBjeT0iMTExLjk4IiByPSIzMi4wMiIvPjxjaXJjbGUgY2xhc3M9ImNscy0xIiBjeD0iMjcwLjIiIGN5PSIxMTEuOTgiIHI9IjIwLjkxIi8+PC9nPjxnIGlkPSJyaWdodC1leWUiIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0uNTc4NDUgLTMuOTIpIj48Y2lyY2xlIGNsYXNzPSJjbHMtNSIgY3g9IjExOS44IiBjeT0iMTExLjk4IiByPSIzMi4wMiIvPjxjaXJjbGUgY2xhc3M9ImNscy0xIiBjeD0iMTE5LjgiIGN5PSIxMTEuOTgiIHI9IjIwLjkxIi8+PC9nPjxyZWN0IGlkPSJsZWZ0LWFybSIgY2xhc3M9ImNscy04IiB0cmFuc2Zvcm09InJvdGF0ZSgtMjUpIiB4PSIyMDMuMjUiIHk9IjI4MS4yOSIgd2lkdGg9IjI5LjE0IiBoZWlnaHQ9IjE0NS44NyIgcng9IjE0LjU3IiByeT0iMTQuNTciLz48cmVjdCBpZD0icmlnaHQtYXJtIiBjbGFzcz0iY2xzLTgiIHRyYW5zZm9ybT0icm90YXRlKDIwNSkiIHg9Ii0xNDkuMTYiIHk9Ii0yNjIuODIiIHdpZHRoPSIyOS4xNCIgaGVpZ2h0PSIxNDUuODciIHJ4PSIxNC41NyIgcnk9IjE0LjU3Ii8+PC9zdmc+Cg==';

/**
 * Icon svg to be displayed in the category menu, encoded as a data URI.
 * 拡張機能を使用するプログラム画面の「ブロック」欄に表示するメニューアイコン
 * @type {string}
 */
 
// eslint-disable-next-line @stylistic/max-len
const menuIconURI = 'data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiPz4KPHN2ZyBpZD0iUm9ib0xpZ2h0IiB3aWR0aD0iMzg4Ljg1IiBoZWlnaHQ9IjM4Mi4xNyIgdmVyc2lvbj0iMS4xIiB2aWV3Qm94PSIwIDAgMzg4Ljg1IDM4Mi4xNyIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48c3R5bGU+LmNscy0xe2ZpbGw6IzMzMDt9LmNscy0ye3N0cm9rZS1saW5lam9pbjpyb3VuZDtzdHJva2Utd2lkdGg6NC44OXB4O30uY2xzLTIsLmNscy0zLC5jbHMtNHtmaWxsOm5vbmU7fS5jbHMtMiwuY2xzLTMsLmNscy01e3N0cm9rZTojMzMwO30uY2xzLTMsLmNscy00LC5jbHMtNiwuY2xzLTUsLmNscy03LC5jbHMtOHtzdHJva2UtbWl0ZXJsaW1pdDoxMDt9LmNscy0zLC5jbHMtNiwuY2xzLTUsLmNscy03LC5jbHMtOHtzdHJva2Utd2lkdGg6NXB4O30uY2xzLTR7c3Ryb2tlOiMzZmY7c3Ryb2tlLWxpbmVjYXA6cm91bmQ7c3Ryb2tlLXdpZHRoOjEwcHg7fS5jbHMtNntmaWxsOiMyMzE4MTU7fS5jbHMtNiwuY2xzLTcsLmNscy04e3N0cm9rZTojNDAyMTBmO30uY2xzLTl7ZmlsbDojMGMwO30uY2xzLTV7ZmlsbDojZmZmO30uY2xzLTEwe2ZpbGw6IzNmZjt9LmNscy03e2ZpbGw6I2NjOTt9LmNscy04e2ZpbGw6I2Y4YzI4NDt9PC9zdHlsZT48L2RlZnM+PGcgaWQ9ImxlZnQtbGVnIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtLjU3ODQ1IC0zLjkyKSI+PHJlY3QgY2xhc3M9ImNscy03IiB4PSIyMzIuMzEiIHk9IjI4NS4yIiB3aWR0aD0iMzIiIGhlaWdodD0iODcuNTIiLz48cmVjdCBjbGFzcz0iY2xzLTYiIHg9IjIxNi4yMiIgeT0iMzQwLjY1IiB3aWR0aD0iODUuOTkiIGhlaWdodD0iNDIuOTMiLz48L2c+PGcgaWQ9InJpZ2h0LWxlZyIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoLS41Nzg0NSAtMy45MikiPjxyZWN0IGNsYXNzPSJjbHMtNyIgdHJhbnNmb3JtPSJyb3RhdGUoMTgwLDE0MS43NywzMjguOTYpIiB4PSIxMjUuNzciIHk9IjI4NS4yIiB3aWR0aD0iMzIiIGhlaWdodD0iODcuNTIiLz48cmVjdCBjbGFzcz0iY2xzLTYiIHRyYW5zZm9ybT0icm90YXRlKDE4MCwxMzAuODYsMzYyLjEyKSIgeD0iODcuODYiIHk9IjM0MC42NSIgd2lkdGg9Ijg1Ljk5IiBoZWlnaHQ9IjQyLjkzIi8+PC9nPjxnIGlkPSJib2R5LWNvbG9yIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtLjU3ODQ1IC0zLjkyKSI+PHBhdGggY2xhc3M9ImNscy05IiBkPSJtMzQ0LjIzIDE1Ny40LTQ2Ljc1IDE1MC40MmgtMjA0LjE0bC00Ny42NS0xNTAuNDJjLTAuMDEtODIuNDQgNjYuODItMTQ5LjI3IDE0OS4yNi0xNDkuMjdzMTQ5LjI3IDY2LjgzIDE0OS4yNyAxNDkuMjd6IiBmaWxsPSIjMGMwIi8+PC9nPjxnIGlkPSJib2R5LWxpbmUiIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0uNTc4NDUgLTMuOTIpIj48cGF0aCBjbGFzcz0iY2xzLTMiIGQ9Im0zNDQuOSAxNTUuNjljMC04Mi40NC02Ni44My0xNDkuMjctMTQ5LjI3LTE0OS4yN3MtMTQ5LjI3IDY2LjgzLTE0OS4yNyAxNDkuMjciLz48cGF0aCBjbGFzcz0iY2xzLTMiIGQ9Im0zMDguNDYgMTU0LjkxYzAtNTguNTIzLTUwLjUxNi0xMDUuOTYtMTEyLjgzLTEwNS45Ni02Mi4zMTUgMC0xMTIuODMgNDcuNDQyLTExMi44MyAxMDUuOTYiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzMzMCIgc3Ryb2tlLW1pdGVybGltaXQ9IjEwIiBzdHJva2Utd2lkdGg9IjVweCIvPjxwb2x5Z29uIGNsYXNzPSJjbHMtMiIgcG9pbnRzPSI0Ni4zNiAxNTUuNjkgMzQ1LjA1IDE1NS42OSAyOTguMTUgMzA2LjExIDk0LjAxIDMwNi4xMSIvPjwvZz48ZyBpZD0iTGlnaHQiIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0uNTc4NDUgLTMuOTIpIj48Y2lyY2xlIGNsYXNzPSJjbHMtMTAiIGN4PSIxOTQuNSIgY3k9IjIwNi4zOSIgcj0iMTcuMzgiIGZpbGw9IiMzZmYiLz48bGluZSBjbGFzcz0iY2xzLTQiIHgxPSIxOTQuNSIgeDI9IjE5NC41IiB5MT0iMTgwLjQ0IiB5Mj0iMTM1LjUiIHN0cm9rZT0iIzNmZiIvPjxsaW5lIGNsYXNzPSJjbHMtNCIgeDE9IjE3Ni4xNSIgeDI9IjE0NC4zNyIgeTE9IjE4OC4wNCIgeTI9IjE1Ni4yNiIgc3Ryb2tlPSIjM2ZmIi8+PGxpbmUgY2xhc3M9ImNscy00IiB4MT0iMTY4LjU1IiB4Mj0iMTIzLjYxIiB5MT0iMjA2LjM5IiB5Mj0iMjA2LjM5IiBzdHJva2U9IiMzZmYiLz48bGluZSBjbGFzcz0iY2xzLTQiIHgxPSIxNzYuMTUiIHgyPSIxNDQuMzciIHkxPSIyMjQuNzQiIHkyPSIyNTYuNTIiIHN0cm9rZT0iIzNmZiIvPjxsaW5lIGNsYXNzPSJjbHMtNCIgeDE9IjE5NC41IiB4Mj0iMTk0LjUiIHkxPSIyMzIuMzQiIHkyPSIyNzcuMjkiIHN0cm9rZT0iIzNmZiIvPjxsaW5lIGNsYXNzPSJjbHMtNCIgeDE9IjIxMi44NSIgeDI9IjI0NC42MyIgeTE9IjE4OC4wNCIgeTI9IjE1Ni4yNiIgc3Ryb2tlPSIjM2ZmIi8+PGxpbmUgY2xhc3M9ImNscy00IiB4MT0iMjEyLjg1IiB4Mj0iMjQ0LjYzIiB5MT0iMjI0Ljc0IiB5Mj0iMjU2LjUyIiBzdHJva2U9IiMzZmYiLz48bGluZSBjbGFzcz0iY2xzLTQiIHgxPSIyMjAuNDUiIHgyPSIyNjUuMzkiIHkxPSIyMDYuMzkiIHkyPSIyMDYuMzkiIHN0cm9rZT0iIzNmZiIvPjwvZz48ZyBpZD0ibGVmdC1leWUiIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0uNTc4NDUgLTMuOTIpIj48Y2lyY2xlIGNsYXNzPSJjbHMtNSIgY3g9IjI3MC4yIiBjeT0iMTExLjk4IiByPSIzMi4wMiIvPjxjaXJjbGUgY2xhc3M9ImNscy0xIiBjeD0iMjcwLjIiIGN5PSIxMTEuOTgiIHI9IjIwLjkxIi8+PC9nPjxnIGlkPSJyaWdodC1leWUiIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0uNTc4NDUgLTMuOTIpIj48Y2lyY2xlIGNsYXNzPSJjbHMtNSIgY3g9IjExOS44IiBjeT0iMTExLjk4IiByPSIzMi4wMiIvPjxjaXJjbGUgY2xhc3M9ImNscy0xIiBjeD0iMTE5LjgiIGN5PSIxMTEuOTgiIHI9IjIwLjkxIi8+PC9nPjxyZWN0IGlkPSJsZWZ0LWFybSIgY2xhc3M9ImNscy04IiB0cmFuc2Zvcm09InJvdGF0ZSgtMjUpIiB4PSIyMDMuMjUiIHk9IjI4MS4yOSIgd2lkdGg9IjI5LjE0IiBoZWlnaHQ9IjE0NS44NyIgcng9IjE0LjU3IiByeT0iMTQuNTciLz48cmVjdCBpZD0icmlnaHQtYXJtIiBjbGFzcz0iY2xzLTgiIHRyYW5zZm9ybT0icm90YXRlKDIwNSkiIHg9Ii0xNDkuMTYiIHk9Ii0yNjIuODIiIHdpZHRoPSIyOS4xNCIgaGVpZ2h0PSIxNDUuODciIHJ4PSIxNC41NyIgcnk9IjE0LjU3Ii8+PC9zdmc+Cg==';

/**
 * Class for the new blocks in Scratch 3.0
 * 新しいブロックを生成するためのクラス
 */
class Scratch3RoboRBeginner {
    /**
     * コンストラクタ：拡張機能一覧で選択されるとクラス生成され、最初に呼ばれる処理
     * @param {Runtime} runtime - the runtime instantiating this block package.
     * @param {string} extensionId - the id of the extension
     * @class
     */
    constructor (runtime) {
        /**
         * The runtime instantiating this block package.
         * @type {Runtime}
         */
        this.runtime = runtime;

        this._manager = RoboRatchManager.getInstance(runtime);
        // ロボラッチとの通信処理を生成
        this._robodevice = this._manager.getOrCreateSingleDevice(CommonConstants.EXTENSION_ID_BEGINNER);

    }

    /**
     * 拡張ブロックの設定
     * @returns {object} metadata for this extension and its blocks.
     * @memberof Scratch3RoboRBeginner
     */
    getInfo () {
        return {
            id: CommonConstants.EXTENSION_ID_BEGINNER,
            name: formatMessage({
                id: 'roboratch.block.title.beginner',
                default: 'Roboratch',
                description: 'show block list name'
            }),
            menuIconURI: menuIconURI,
            blockIconURI: blockIconURI,
            showStatusButton: true,
            color1: '#0000cd', // midium blue ブロックの色
            color2: '#00008b', // darakblue 選択メニューの色
            color3: '#e6e6fa', // lavender 枠線

            blocks: [
                // 記述順でブロックリストに表示される
                {
                    // おはなしブロック用
                    opcode: 'speakGreeting',
                    blockType: BlockType.COMMAND,
                    // text: 'あいさつ [TEXT]',
                    text: formatMessage({
                        id: 'roboratch.block.speak.greeting',
                        default: 'Speak1 [TEXT]',
                        description: 'when speak Roboratch '
                    }),
                    arguments: {
                        TEXT: {
                            type: ArgumentType.STRING,
                            menu: 'greetingMenu'
                        }
                    }
                },
                {
                    // おはなしブロック用
                    opcode: 'speakRockPaperScissors',
                    blockType: BlockType.COMMAND,
                    // text: 'じゃんけん [TEXT]',
                    text: formatMessage({
                        id: 'roboratch.block.speak.rps',
                        default: 'Speak2[TEXT]',
                        description: 'when speak Roboratch '
                    }),
                    arguments: {
                        TEXT: {
                            type: ArgumentType.STRING,
                            menu: 'rockPaperScissorsMenu'
                        }
                    }
                },
                {
                    // おはなしブロック用
                    opcode: 'speakColorName',
                    blockType: BlockType.COMMAND,
                    // text: '色の名前 [TEXT]',
                    text: formatMessage({
                        id: 'roboratch.block.speak.color',
                        default: 'Speak3[TEXT]',
                        description: 'when speak Roboratch '
                    }),
                    arguments: {
                        TEXT: {
                            type: ArgumentType.STRING,
                            menu: 'speakColorMenu'
                        }
                    }
                },
                {
                    // おはなしブロック用
                    opcode: 'speakNumber',
                    blockType: BlockType.COMMAND,
                    // text: '色の名前 [TEXT]',
                    text: formatMessage({
                        id: 'roboratch.block.speak.number',
                        default: 'Speak4[TEXT]',
                        description: 'when speak Roboratch '
                    }),
                    arguments: {
                        TEXT: {
                            type: ArgumentType.STRING,
                            menu: 'speakNumberMenu'
                        }
                    }
                },
                '---',
                {
                    // 色指定 リスト選択で入力 #RRGGBBの形式で取得
                    opcode: 'changeLedColorCode',
                    blockType: BlockType.COMMAND,
                    // text: 'ランプ [COLOR]',
                    text: formatMessage({
                        id: 'roboratch.block.lamp',
                        default: 'Lamp [COLOR]',
                        description: 'when control light color of Roboratch '
                    }),
                    arguments: {
                        COLOR: {
                            type: ArgumentType.STRING,
                            defaultValue: LedConstants.COLOR_CODE.WHITE,
                            menu: 'colorListMenu'
                        }
                    }
                },
                '---',
                {
                    // 頭パーツ用、ANGLEで角度指定、速度を選択肢で指定
                    opcode: 'headPartsAngleSpeed',
                    blockType: BlockType.COMMAND,
                    // text: '頭 [ANGLE]度',
                    text: formatMessage({
                        id: 'roboratch.block.parts.head.angle.speed',
                        default: 'HEAD [ANGLE]degrees speed[SPEED]',
                        description: 'when config to Roboratch for motors'
                    }),
                    arguments: {
                        ANGLE: {
                            type: ArgumentType.STRING,
                            defaultValue:
                                String(MotorConstants.ANGLE_CENTER),
                            menu: 'partsAngleMenuHeadArm'
                        },
                        SPEED: {
                            type: ArgumentType.STRING,
                            defaultValue:
                                MotorMenu.getBeginnerPartsDefaultValue(),
                            menu: 'partsSpeedMenu'
                        }
                    }
                },
                {
                    // 右足パーツ用、ANGLEで角度指定、速度を選択肢で指定
                    opcode: 'rightLegPartsAngleSpeed',
                    blockType: BlockType.COMMAND,
                    // text: '右足 [ANGLE]度 速度[SPEED]',
                    text: formatMessage({
                        id: 'roboratch.block.parts.leg.right.angle.speed',
                        default: 'Right Leg [ANGLE]degrees speed[SPEED]',
                        description: 'when config to Roboratch for motors'
                    }),
                    arguments: {
                        ANGLE: {
                            type: ArgumentType.STRING,
                            defaultValue:
                                String(MotorConstants.ANGLE_CENTER),
                            menu: 'partsAngleMenuLeg'
                        },
                        SPEED: {
                            type: ArgumentType.STRING,
                            defaultValue:
                                MotorMenu.getBeginnerPartsDefaultValue(),
                            menu: 'partsSpeedMenu'
                        }
                    }
                },
                {
                    // 左足パーツ用、ANGLEで角度指定、速度を選択肢で指定
                    opcode: 'leftLegPartsAngleSpeed',
                    blockType: BlockType.COMMAND,
                    // text: '左足 [ANGLE]度 速度[SPEED]',
                    text: formatMessage({
                        id: 'roboratch.block.parts.leg.left.angle.speed',
                        default: 'Left Leg [ANGLE]degrees speed[SPEED]',
                        description: 'when config to Roboratch for motors'
                    }),
                    arguments: {
                        ANGLE: {
                            type: ArgumentType.STRING,
                            defaultValue:
                                String(MotorConstants.ANGLE_CENTER),
                            menu: 'partsAngleMenuLeg'
                        },
                        SPEED: {
                            type: ArgumentType.STRING,
                            defaultValue:
                                MotorMenu.getBeginnerPartsDefaultValue(),
                            menu: 'partsSpeedMenu'
                        }
                    }
                },
                {
                    // 右かかとパーツ用、ANGLEで角度指定、速度を選択肢で指定
                    opcode: 'rightHeelPartsAngleSpeed',
                    blockType: BlockType.COMMAND,
                    // text: '右かかと [ANGLE]度 速度[SPEED]',
                    text: formatMessage({
                        id: 'roboratch.block.parts.heel.right.angle.speed',
                        default: 'Right Heel [ANGLE]degrees speed[SPEED]',
                        description: 'when config to Roboratch for motors'
                    }),
                    arguments: {
                        ANGLE: {
                            type: ArgumentType.STRING,
                            defaultValue:
                                String(MotorConstants.ANGLE_CENTER),
                            menu: 'partsAngleMenuHeel'
                        },
                        SPEED: {
                            type: ArgumentType.STRING,
                            defaultValue:
                                MotorMenu.getBeginnerPartsDefaultValue(),
                            menu: 'partsSpeedMenu'
                        }
                    }
                },
                {
                    // 左かかとパーツ用、ANGLEで角度指定、速度を選択肢で指定
                    opcode: 'leftHeelPartsAngleSpeed',
                    blockType: BlockType.COMMAND,
                    // text: '左かかと [ANGLE]度 速度[SPEED]',
                    text: formatMessage({
                        id: 'roboratch.block.parts.heel.left.angle.speed',
                        default: 'Left Heel [ANGLE]degrees speed[SPEED]',
                        description: 'when config to Roboratch for motors'
                    }),
                    arguments: {
                        ANGLE: {
                            type: ArgumentType.STRING,
                            defaultValue:
                                String(MotorConstants.ANGLE_CENTER),
                            menu: 'partsAngleMenuHeel'
                        },
                        SPEED: {
                            type: ArgumentType.STRING,
                            defaultValue:
                                MotorMenu.getBeginnerPartsDefaultValue(),
                            menu: 'partsSpeedMenu'
                        }
                    }
                },
                {
                    // 右うでパーツ用、ANGLEで角度指定、速度を選択肢で指定
                    opcode: 'rightArmPartsAngleSpeed',
                    blockType: BlockType.COMMAND,
                    // text: '右うで [ANGLE]度 速度[SPEED]',
                    text: formatMessage({
                        id: 'roboratch.block.parts.arm.right.angle.speed',
                        default: 'Right Arm [ANGLE]degrees speed[SPEED]',
                        description: 'when config to Roboratch for motors'
                    }),
                    arguments: {
                        ANGLE: {
                            type: ArgumentType.STRING,
                            defaultValue:
                                String(MotorConstants.ANGLE_CENTER),
                            menu: 'partsAngleMenuHeadArm'
                        },
                        SPEED: {
                            type: ArgumentType.STRING,
                            defaultValue:
                                MotorMenu.getBeginnerPartsDefaultValue(),
                            menu: 'partsSpeedMenu'
                        }
                    }
                },
                {
                    // 左うでパーツ用、ANGLEで角度指定、速度を選択肢で指定
                    opcode: 'leftArmPartsAngleSpeed',
                    blockType: BlockType.COMMAND,
                    // text: '左うで [ANGLE]度 速度[SPEED]',
                    text: formatMessage({
                        id: 'roboratch.block.parts.arm.left.angle.speed',
                        default: 'Left Arm [ANGLE]degrees speed[SPEED]',
                        description: 'when config to Roboratch for motors'
                    }),
                    arguments: {
                        ANGLE: {
                            type: ArgumentType.STRING,
                            defaultValue:
                                String(MotorConstants.ANGLE_CENTER),
                            menu: 'partsAngleMenuHeadArm'
                        },
                        SPEED: {
                            type: ArgumentType.STRING,
                            defaultValue:
                                MotorMenu.getBeginnerPartsDefaultValue(),
                            menu: 'partsSpeedMenu'
                        }
                    }
                }
            ],
            menus: {
                colorListMenu: {
                    items: LedMenu.getColorCodeMenu()
                },
                greetingMenu: {
                    items: SpeakMenu.getSpeakGreetingMenu()
                },
                rockPaperScissorsMenu: {
                    items: SpeakMenu.getSpeakRPSMenu()
                },
                speakColorMenu: {
                    items: SpeakMenu.getSpeakColorNameMenu()
                },
                partsAngleMenuHeadArm: {
                    items: MotorMenu.createPartAngleMenu(MotorConstants.PARTS_ANGLE.HEAD)
                },
                partsAngleMenuLeg: {
                    items: MotorMenu.createPartAngleMenu(MotorConstants.PARTS_ANGLE.LEG)
                },
                partsAngleMenuHeel: {
                    items: MotorMenu.createPartAngleMenu(MotorConstants.PARTS_ANGLE.HEEL)
                },
                partsSpeedMenu: {
                    items: MotorMenu.getPartsBeginnerSpeedMenu()
                }
            }
        };
    }

    /**
     * 頭用
     * @param {*} args 選択された値
     * @param {*} util ブロック情報
     */
    async headPartsAngleSpeed (args, util) {
        await this._makeCmdBodyPartsAngleSpeed(
            this._manager.resolveRobot(util),
            MotorConstants.PARTS.HEAD,
            args.ANGLE,
            args.SPEED
        );
    }
    /**
     * 右足用
     * @param {*} args 選択された値
     * @param {*} util ブロック情報
     */
    async rightLegPartsAngleSpeed (args, util) {
        await this._makeCmdBodyPartsAngleSpeed(
            this._manager.resolveRobot(util),
            MotorConstants.PARTS.RIGHT_LEG,
            args.ANGLE,
            args.SPEED
        );
    }
    /**
     * 左足
     * @param {*} args 選択された値
     * @param {*} util ブロック情報
     */
    async leftLegPartsAngleSpeed (args, util) {
        await this._makeCmdBodyPartsAngleSpeed(
            this._manager.resolveRobot(util),
            MotorConstants.PARTS.LEFT_LEG,
            args.ANGLE,
            args.SPEED
        );
    }
    /**
     * 右かかと
     * @param {*} args 選択された値
     * @param {*} util ブロック情報
     */
    async rightHeelPartsAngleSpeed (args, util) {
        await this._makeCmdBodyPartsAngleSpeed(
            this._manager.resolveRobot(util),
            MotorConstants.PARTS.RIGHT_HEEL,
            args.ANGLE,
            args.SPEED
        );
    }
    /**
     * 左かかと
     * @param {*} args 選択された値
     * @param {*} util ブロック情報
     */
    async leftHeelPartsAngleSpeed (args, util) {
        await this._makeCmdBodyPartsAngleSpeed(
            this._manager.resolveRobot(util),
            MotorConstants.PARTS.LEFT_HEEL,
            args.ANGLE,
            args.SPEED
        );
    }
    /**
     * 右うで
     * @param {*} args 選択された値
     * @param {*} util ブロック情報
     */
    async rightArmPartsAngleSpeed (args, util) {
        await this._makeCmdBodyPartsAngleSpeed(
            this._manager.resolveRobot(util),
            MotorConstants.PARTS.RIGHT_ARM,
            args.ANGLE,
            args.SPEED
        );
    }
    /**
     * 左うで
     * @param {*} args 選択された値
     * @param {*} util ブロック情報
     */
    async leftArmPartsAngleSpeed (args, util) {
        await this._makeCmdBodyPartsAngleSpeed(
            this._manager.resolveRobot(util),
            MotorConstants.PARTS.LEFT_ARM,
            args.ANGLE,
            args.SPEED
        );
    }

    /**
     * サーボの部品番号、角度、速度指示用 #Aコマンド生成
     * @param {*} roboDevice デバイス情報
     * @param {*} mno 部品番号
     * @param {*} angle 角度
     * @param {*} speed 速度(間隔)
     * @memberof Scratch3RoboRBeginner
     */
    async _makeCmdBodyPartsAngleSpeed (roboDevice, mno, angle, speed) {
        const cmdStr = RoboMakeCommand.makeCmdBodyPartsAngleSpeed(mno, angle, speed);

        await roboDevice.send(cmdStr);
        console.log(`サーボを動作させるコマンドの指示しました。: ${cmdStr}\n`);
        return;
    }

    /**
     * あいさつ用
     * @param {*} args 選択されたあいさつ文
     * @param {*} util ブロックの情報
     * @memberof Scratch3RoboRBeginner
     */
    speakGreeting (args, util) {
        const roboDevice = this._manager.resolveRobot(util);
        this._makeCmdVoice(args.TEXT, roboDevice);
    }

    /**
     * 話す じゃんけん
     * @param {*} args 選択された色の名前
     * @param {*} util ブロックの情報
     * @memberof Scratch3RoboRBeginner
     */
    speakRockPaperScissors (args, util) {
        const roboDevice = this._manager.resolveRobot(util);
        this._makeCmdVoice(args.TEXT, roboDevice);
    }

    /**
     * 話す 色の名前
     * @param {*} args 選択された色の名前
     * @param {*} util ブロックの情報
     * @memberof Scratch3RoboRBeginner
     */
    speakColorName (args, util) {
        const roboDevice = this._manager.resolveRobot(util);
        this._makeCmdVoice(args.TEXT, roboDevice);
    }
    /**
     * 話す 数
     * @param {*} args 選択された色の名前
     * @param {*} util ブロックの情報
     * @memberof Scratch3RoboRBeginner
     */
    speakNumber (args, util) {
        const roboDevice = this._manager.resolveRobot(util);
        this._makeCmdVoice(args.TEXT, roboDevice);
    }
    /**
     * 発声文字列生成、指示用 #Vコマンド生成
     * @param {*} inputtext TEXT:メッセージキー
     * @param {*} roboDevice デバイス情報
     * @memberof Scratch3RoboRBeginner
     */
    async _makeCmdVoice (inputtext,roboDevice) {
        const cmdStr = RoboMakeCommand.makeCmdVoiceFromSelected(inputtext);
        await roboDevice.send(cmdStr);
        console.log(`音声コマンドの指示をしました。: ${cmdStr}\n`);
        return;
    }

    /**
     * LEDの色指定用
     * @param {*} args COLOR:選択された値 #RRGGBB
     * @param {*} util ブロック情報
     * @memberof Scratch3RoboRBeginner
     */
    async changeLedColorCode (args,util) {

        const roboDevice = this._manager.resolveRobot(util);
        // #RRGGBBをrgbオブジェクトに変換
        const tempRgb = ColorUtil.hexToRgb(args.COLOR);
        const cmdStr = RoboMakeCommand.makeCmdLed(tempRgb);
        await roboDevice.send(cmdStr);
        console.log(`LEDの色コマンドの指示をしました。: ${cmdStr}\n`);
        // ロボラッチデバイスに状態を反映
        if (ColorUtil.isBlack(tempRgb)){
            // [消す]が選ばれたら、前回値を維持してステータスのみを変更
            roboDevice.led.update(LedConstants.LED_STATUS_OFF, roboDevice.led.rgb);
        } else {
            // ［消す］以外ならステータスをONにして、指定された色をセット
            roboDevice.led.update(LedConstants.LED_STATUS_ON, tempRgb);
        }
        return;
    }

}
module.exports = Scratch3RoboRBeginner;
