const formatMessage = require('format-message'); // 多言語対応用
const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const {CommonConstants, MotorConstants} = require('../roboratch_lib/constants'); // RoboRatch用定数クラス
const MotorMenu = require('../roboratch_lib/menu/motor_menu');
const RoboRatchManager = require('../roboratch_lib/roboratch_manager.js');
const RoboMakeCommand = require('../roboratch_lib/roboratch_make_command.js');
const RoboValid = require('../roboratch_lib/roboratch_validation.js');


/**
 * Icon svg to be displayed at the left edge of each extension block, encoded as a data URI.
 * 拡張機能を使用するプログラム画面の各ブロックの先頭に表示するアイコン
 * @type {string}
 */
// eslint-disable-next-line max-len
const blockIconURI = 'data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiPz4KPHN2ZyBpZD0iUm9ib0xpZ2h0IiB3aWR0aD0iMzkwIiBoZWlnaHQ9IjM5MCIgdmVyc2lvbj0iMS4xIiB2aWV3Qm94PSIwIDAgMzkwIDM5MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+Um9ib1JhdGNoPC90aXRsZT48ZGVmcz48c3R5bGU+LmNscy0xe2ZpbGw6IzAwMDt9LmNscy0ye3N0cm9rZS1saW5lam9pbjpyb3VuZDtzdHJva2Utd2lkdGg6NC44OXB4O30uY2xzLTIsLmNscy0zLC5jbHMtNHtmaWxsOm5vbmU7fS5jbHMtMiwuY2xzLTMsLmNscy01e3N0cm9rZTojMDAwO30uY2xzLTMsLmNscy00LC5jbHMtNiwuY2xzLTUsLmNscy03LC5jbHMtOHtzdHJva2UtbWl0ZXJsaW1pdDoxMDt9LmNscy0zLC5jbHMtNiwuY2xzLTUsLmNscy03LC5jbHMtOHtzdHJva2Utd2lkdGg6NXB4O30uY2xzLTR7c3Ryb2tlOiNmZjM7c3Ryb2tlLWxpbmVjYXA6cm91bmQ7c3Ryb2tlLXdpZHRoOjEwcHg7fS5jbHMtNntmaWxsOiMyMzE4MTU7fS5jbHMtNiwuY2xzLTcsLmNscy04e3N0cm9rZTojNDAyMTBmO30uY2xzLTl7ZmlsbDojNzc3O30uY2xzLTV7ZmlsbDojZmZmO30uY2xzLTEwe2ZpbGw6I2ZmMzt9LmNscy03e2ZpbGw6I2NjOTt9LmNscy04e2ZpbGw6I2Y4YzI4NDt9PC9zdHlsZT48L2RlZnM+PGcgaWQ9ImxlZnQtbGVnIiBzdHJva2U9IiMwMDAwMGYiPjxyZWN0IGNsYXNzPSJjbHMtNyIgeD0iMjMyLjMxIiB5PSIyODUuMiIgd2lkdGg9IjMyIiBoZWlnaHQ9Ijg3LjUyIi8+PHJlY3QgY2xhc3M9ImNscy02IiB4PSIyMTYuMjIiIHk9IjM0MC42NSIgd2lkdGg9Ijg1Ljk5IiBoZWlnaHQ9IjQyLjkzIi8+PC9nPjxnIGlkPSJyaWdodC1sZWciIHN0cm9rZT0iIzAwMCI+PHJlY3QgY2xhc3M9ImNscy03IiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgyODMuNTQgNjU3LjkyKSByb3RhdGUoMTgwKSIgeD0iMTI1Ljc3IiB5PSIyODUuMiIgd2lkdGg9IjMyIiBoZWlnaHQ9Ijg3LjUyIi8+PHJlY3QgY2xhc3M9ImNscy02IiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgyNjEuNzIgNzI0LjI0KSByb3RhdGUoMTgwKSIgeD0iODcuODYiIHk9IjM0MC42NSIgd2lkdGg9Ijg1Ljk5IiBoZWlnaHQ9IjQyLjkzIi8+PC9nPjxnIGlkPSJib2R5LWxpbmUiIHN0cm9rZT0iIzAwMCI+PHBhdGggY2xhc3M9ImNscy05IiBkPSJtMzQ0LjIzIDE1Ny40LTQ2Ljc1IDE1MC40MmgtMjA0LjE0bC00Ny42NS0xNTAuNDJjLTAuMDEtODIuNDQgNjYuODItMTQ5LjI3IDE0OS4yNi0xNDkuMjdzMTQ5LjI3IDY2LjgzIDE0OS4yNyAxNDkuMjd6IiBmaWxsPSIjNjY2IiBzdHJva2U9IiM2NjYiLz48cGF0aCBjbGFzcz0iY2xzLTMiIGQ9Im0zNDQuOSAxNTUuNjljMC04Mi40NC02Ni44My0xNDkuMjctMTQ5LjI3LTE0OS4yN3MtMTQ5LjI3IDY2LjgzLTE0OS4yNyAxNDkuMjciIGZpbGw9IiMzMzMiLz48cGF0aCBjbGFzcz0iY2xzLTMiIGQ9Im0zMjIuNjkgMTUzLjMyYzAtNjUuNTg1LTU3LjI3Mi0xMTguNzUtMTI3LjkyLTExOC43NS03MC42NDkgMC0xMjcuOTIgNTMuMTY2LTEyNy45MiAxMTguNzUiIGZpbGw9IiM1NTUiIHN0cm9rZT0iIzAwMCIgc3Ryb2tlLW1pdGVybGltaXQ9IjEwIiBzdHJva2Utd2lkdGg9IjQuMTI4NHB4Ii8+PHBvbHlnb24gY2xhc3M9ImNscy0yIiBwb2ludHM9IjQ2LjM2IDE1NS42OSAzNDUuMDUgMTU1LjY5IDI5OC4xNSAzMDYuMTEgOTQuMDEgMzA2LjExIiBmaWxsPSIjMzMzIi8+PC9nPjxnIGlkPSJMaWdodCIgZmlsbD0iI2ZmMyIgc3Ryb2tlLXdpZHRoPSIwIj48Y2lyY2xlIGNsYXNzPSJjbHMtMTAiIGN4PSIxOTQuNSIgY3k9IjIwNi4zOSIgcj0iMTcuMzgiLz48cGF0aCBkPSJtMjA5LjU5IDE5MS4yYy0wLjc0NDY0LTAuNzQ0NjQtMS4yNjgzLTIuMTEzOC0xLjI2ODMtMy4zMTYyIDAtMS44MzQgMS43NzMyLTMuODIxIDE2Ljk3Ni0xOS4wMjQgMTUuODgtMTUuODggMTcuMTIzLTE2Ljk3NiAxOS4yNDMtMTYuOTc2IDIuNzc0OSAwIDQuNTc3MSAxLjc3MDEgNC41NzcxIDQuNDk1NyAwIDEuNjk2NC0yLjE2MzUgNC4xMDczLTE3LjA2NSAxOS4wMTYtMTUuMzQ2IDE1LjM1NC0xNy4yNzMgMTcuMDczLTE5LjEzIDE3LjA3My0xLjIxOTkgMC0yLjU4NDYtMC41MTkyMS0zLjMzMzctMS4yNjgzeiIvPjxwYXRoIGQ9Im0yMTcuMiAyMDkuNTljLTEuNjMwNi0xLjYzMDYtMS42MzA2LTQuNzEwOSAwLTYuMzQxNSAxLjIyNDQtMS4yMjQ0IDIuMTEzOC0xLjI2ODMgMjUuNjgzLTEuMjY4MyAyMy41NjkgMCAyNC40NTkgMC4wNDM5IDI1LjY4MyAxLjI2ODMgMC43MDQ2MSAwLjcwNDYxIDEuMjY4MyAyLjExMzggMS4yNjgzIDMuMTcwN3MtMC41NjM2OCAyLjQ2NjEtMS4yNjgzIDMuMTcwN2MtMS4yMjQ0IDEuMjI0NC0yLjExMzggMS4yNjgzLTI1LjY4MyAxLjI2ODMtMjMuNTY5IDAtMjQuNDU5LTAuMDQzOS0yNS42ODMtMS4yNjgzeiIvPjxwYXRoIGQ9Im0yMjUuMjkgMjQzLjk3Yy0xNS4yMDMtMTUuMjAzLTE2Ljk3Ni0xNy4xOS0xNi45NzYtMTkuMDI0IDAtMi42NjggMS45MjM3LTQuNTg0NSA0LjYwMi00LjU4NDUgMS44NTc0IDAgMy43ODM5IDEuNzE5NCAxOS4xMyAxNy4wNzMgMTQuOTAxIDE0LjkwOSAxNy4wNjUgMTcuMzIgMTcuMDY1IDE5LjAxNiAwIDIuNzI1Ni0xLjgwMjEgNC40OTU3LTQuNTc3MSA0LjQ5NTctMi4xMjAyIDAtMy4zNjMzLTEuMDk2Ni0xOS4yNDMtMTYuOTc3eiIvPjxwYXRoIGQ9Im0xOTEuMzEgMjgwLjQxYy0xLjM2Ni0xLjQ1NC0xLjM3ODgtMS42OTM0LTEuMzc4OC0yNS42ODMgMC0yMy4zNyAwLjA0NDMtMjQuMjYgMS4yNjgzLTI1LjQ4NCAxLjcwODktMS43MDg5IDUuMTQyMi0xLjY3NTIgNi43MTg4IDAuMDY1OCAxLjEzMzQgMS4yNTE3IDEuMjE5NCAyLjc1IDEuMzkyNiAyNC4yNTYgMC4xMDE1MyAxMi42MDcgMC4wMjI5IDIzLjU3MS0wLjE3NDY3IDI0LjM2NS0wLjk0NDIzIDMuNzkyNC01LjI5NzIgNS4xNzE2LTcuODI2MiAyLjQ3OTZ6Ii8+PHBhdGggZD0ibTE0MS4xIDI1OS42OGMtMC43NDQ2NC0wLjc0NDY0LTEuMjY4My0yLjExMzgtMS4yNjgzLTMuMzE2MiAwLTEuODM0IDEuNzczMi0zLjgyMSAxNi45NzYtMTkuMDI0IDE1Ljg4LTE1Ljg4IDE3LjEyMy0xNi45NzYgMTkuMjQzLTE2Ljk3NiAyLjc3NDkgMCA0LjU3NzEgMS43NzAxIDQuNTc3MSA0LjQ5NTcgMCAxLjY5NjQtMi4xNjM1IDQuMTA3My0xNy4wNjUgMTkuMDE2LTE1LjM0NiAxNS4zNTQtMTcuMjczIDE3LjA3My0xOS4xMyAxNy4wNzMtMS4yMTk4IDAtMi41ODQ2LTAuNTE5MjItMy4zMzM3LTEuMjY4M3oiLz48cGF0aCBkPSJtMTIwLjIyIDIwOS4xOGMtMC43MjI4OC0wLjkxODk5LTEuMzE0My0yLjE2NDYtMS4zMTQzLTIuNzY4MXMwLjU5MTQ0LTEuODQ5MiAxLjMxNDMtMi43NjgxbDEuMzE0My0xLjY3MDloMjQuNTg3YzIzLjgzNSAwIDI0LjYyMyAwLjAzOTEgMjUuNzQzIDEuMjc2NSAxLjQ4MTEgMS42MzY2IDEuNDgxMSA0LjY4ODUgMCA2LjMyNTEtMS4xMTk4IDEuMjM3NC0xLjkwOCAxLjI3NjUtMjUuNzQzIDEuMjc2NWgtMjQuNTg3eiIvPjxwYXRoIGQ9Im0xNTYuODEgMTc1LjQ5Yy0xNS4yMDMtMTUuMjAzLTE2Ljk3Ni0xNy4xOS0xNi45NzYtMTkuMDI0IDAtMi42NjgxIDEuOTIzNy00LjU4NDUgNC42MDItNC41ODQ1IDEuODU3NCAwIDMuNzgzOSAxLjcxOTQgMTkuMTMgMTcuMDczIDE0LjkwMSAxNC45MDkgMTcuMDY1IDE3LjMyIDE3LjA2NSAxOS4wMTYgMCAyLjcyNTYtMS44MDIxIDQuNDk1Ny00LjU3NzEgNC40OTU3LTIuMTIwMyAwLTMuMzYzMy0xLjA5NjYtMTkuMjQzLTE2Ljk3NnoiLz48cGF0aCBkPSJtMTkxLjIgMTgzLjU5Yy0xLjIyNDItMS4yMjQyLTEuMjY4My0yLjExMzgtMS4yNjgzLTI1LjU3MnYtMjQuMzA0bDEuNDY3Ny0xLjM3ODhjMS44MTE1LTEuNzAxOCA0LjI1MzctMS43NjcxIDYuMjMwMy0wLjE2NjU3bDEuNDk3MSAxLjIxMjN2MjQuNDA0YzAgMjMuMTA4LTAuMDY0MSAyNC40NzUtMS4yMDggMjUuNzM5LTEuNTc2NCAxLjc0MTktNS4wMDk1IDEuNzc1OS02LjcxODggMC4wNjY2eiIvPjwvZz48ZyBpZD0ibGVmdC1leWUiIHRyYW5zZm9ybT0idHJhbnNsYXRlKC05LjQ2MjUpIj48Y2lyY2xlIGNsYXNzPSJjbHMtNSIgY3g9IjI3MC4yIiBjeT0iMTExLjk4IiByPSIzMi4wMiIgc3Ryb2tlPSIjMDAwIi8+PGNpcmNsZSBjbGFzcz0iY2xzLTEiIGN4PSIyNzAuMiIgY3k9IjExMS45OCIgcj0iMjAuOTEiIGZpbGw9IiMwMDAwMGYiLz48L2c+PGcgaWQ9InJpZ2h0LWV5ZSIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoOC41MjEpIj48Y2lyY2xlIGNsYXNzPSJjbHMtNSIgY3g9IjExOS44IiBjeT0iMTExLjk4IiByPSIzMi4wMiIgc3Ryb2tlPSIjMDAwIi8+PGNpcmNsZSBjbGFzcz0iY2xzLTEiIGN4PSIxMTkuOCIgY3k9IjExMS45OCIgcj0iMjAuOTEiIGZpbGw9IiMwMDAwMGYiLz48L2c+PHJlY3QgaWQ9ImxlZnQtYXJtIiBjbGFzcz0iY2xzLTgiIHRyYW5zZm9ybT0idHJhbnNsYXRlKC02NS44NSAxNjguNzYpIHJvdGF0ZSgtMjUpIiB4PSIzMzMuMTIiIHk9IjE1OS45NyIgd2lkdGg9IjI5LjE0IiBoZWlnaHQ9IjE0NS44NyIgcng9IjE0LjU3IiByeT0iMTQuNTciIGZpbGw9IiNiM2IzYjMiIHN0cm9rZT0iIzAwMDAwZiIvPjxyZWN0IGlkPSJyaWdodC1hcm0iIGNsYXNzPSJjbHMtOCIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTE3Ljc3IDQ2MS44Nikgcm90YXRlKDIwNSkiIHg9IjI3Ljc0IiB5PSIxNTkuOTciIHdpZHRoPSIyOS4xNCIgaGVpZ2h0PSIxNDUuODciIHJ4PSIxNC41NyIgcnk9IjE0LjU3IiBmaWxsPSIjY2NjIiBzdHJva2U9IiMwMDAiLz48L3N2Zz4K';

/**
 * Icon svg to be displayed in the category menu, encoded as a data URI.
 * 拡張機能を使用するプログラム画面の「ブロック」欄に表示するメニューアイコン
 * @type {string}
 */
// eslint-disable-next-line max-len
const menuIconURI = 'data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiPz4KPHN2ZyBpZD0iUm9ib0xpZ2h0IiB3aWR0aD0iMzkwIiBoZWlnaHQ9IjM5MCIgdmVyc2lvbj0iMS4xIiB2aWV3Qm94PSIwIDAgMzkwIDM5MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+Um9ib1JhdGNoPC90aXRsZT48ZGVmcz48c3R5bGU+LmNscy0xe2ZpbGw6IzAwMDt9LmNscy0ye3N0cm9rZS1saW5lam9pbjpyb3VuZDtzdHJva2Utd2lkdGg6NC44OXB4O30uY2xzLTIsLmNscy0zLC5jbHMtNHtmaWxsOm5vbmU7fS5jbHMtMiwuY2xzLTMsLmNscy01e3N0cm9rZTojMDAwO30uY2xzLTMsLmNscy00LC5jbHMtNiwuY2xzLTUsLmNscy03LC5jbHMtOHtzdHJva2UtbWl0ZXJsaW1pdDoxMDt9LmNscy0zLC5jbHMtNiwuY2xzLTUsLmNscy03LC5jbHMtOHtzdHJva2Utd2lkdGg6NXB4O30uY2xzLTR7c3Ryb2tlOiNmZjM7c3Ryb2tlLWxpbmVjYXA6cm91bmQ7c3Ryb2tlLXdpZHRoOjEwcHg7fS5jbHMtNntmaWxsOiMyMzE4MTU7fS5jbHMtNiwuY2xzLTcsLmNscy04e3N0cm9rZTojNDAyMTBmO30uY2xzLTl7ZmlsbDojNzc3O30uY2xzLTV7ZmlsbDojZmZmO30uY2xzLTEwe2ZpbGw6I2ZmMzt9LmNscy03e2ZpbGw6I2NjOTt9LmNscy04e2ZpbGw6I2Y4YzI4NDt9PC9zdHlsZT48L2RlZnM+PGcgaWQ9ImxlZnQtbGVnIiBzdHJva2U9IiMwMDAwMGYiPjxyZWN0IGNsYXNzPSJjbHMtNyIgeD0iMjMyLjMxIiB5PSIyODUuMiIgd2lkdGg9IjMyIiBoZWlnaHQ9Ijg3LjUyIi8+PHJlY3QgY2xhc3M9ImNscy02IiB4PSIyMTYuMjIiIHk9IjM0MC42NSIgd2lkdGg9Ijg1Ljk5IiBoZWlnaHQ9IjQyLjkzIi8+PC9nPjxnIGlkPSJyaWdodC1sZWciIHN0cm9rZT0iIzAwMCI+PHJlY3QgY2xhc3M9ImNscy03IiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgyODMuNTQgNjU3LjkyKSByb3RhdGUoMTgwKSIgeD0iMTI1Ljc3IiB5PSIyODUuMiIgd2lkdGg9IjMyIiBoZWlnaHQ9Ijg3LjUyIi8+PHJlY3QgY2xhc3M9ImNscy02IiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgyNjEuNzIgNzI0LjI0KSByb3RhdGUoMTgwKSIgeD0iODcuODYiIHk9IjM0MC42NSIgd2lkdGg9Ijg1Ljk5IiBoZWlnaHQ9IjQyLjkzIi8+PC9nPjxnIGlkPSJib2R5LWxpbmUiIHN0cm9rZT0iIzAwMCI+PHBhdGggY2xhc3M9ImNscy05IiBkPSJtMzQ0LjIzIDE1Ny40LTQ2Ljc1IDE1MC40MmgtMjA0LjE0bC00Ny42NS0xNTAuNDJjLTAuMDEtODIuNDQgNjYuODItMTQ5LjI3IDE0OS4yNi0xNDkuMjdzMTQ5LjI3IDY2LjgzIDE0OS4yNyAxNDkuMjd6IiBmaWxsPSIjNjY2IiBzdHJva2U9IiM2NjYiLz48cGF0aCBjbGFzcz0iY2xzLTMiIGQ9Im0zNDQuOSAxNTUuNjljMC04Mi40NC02Ni44My0xNDkuMjctMTQ5LjI3LTE0OS4yN3MtMTQ5LjI3IDY2LjgzLTE0OS4yNyAxNDkuMjciIGZpbGw9IiMzMzMiLz48cGF0aCBjbGFzcz0iY2xzLTMiIGQ9Im0zMjIuNjkgMTUzLjMyYzAtNjUuNTg1LTU3LjI3Mi0xMTguNzUtMTI3LjkyLTExOC43NS03MC42NDkgMC0xMjcuOTIgNTMuMTY2LTEyNy45MiAxMTguNzUiIGZpbGw9IiM1NTUiIHN0cm9rZT0iIzAwMCIgc3Ryb2tlLW1pdGVybGltaXQ9IjEwIiBzdHJva2Utd2lkdGg9IjQuMTI4NHB4Ii8+PHBvbHlnb24gY2xhc3M9ImNscy0yIiBwb2ludHM9IjQ2LjM2IDE1NS42OSAzNDUuMDUgMTU1LjY5IDI5OC4xNSAzMDYuMTEgOTQuMDEgMzA2LjExIiBmaWxsPSIjMzMzIi8+PC9nPjxnIGlkPSJMaWdodCIgZmlsbD0iI2ZmMyIgc3Ryb2tlLXdpZHRoPSIwIj48Y2lyY2xlIGNsYXNzPSJjbHMtMTAiIGN4PSIxOTQuNSIgY3k9IjIwNi4zOSIgcj0iMTcuMzgiLz48cGF0aCBkPSJtMjA5LjU5IDE5MS4yYy0wLjc0NDY0LTAuNzQ0NjQtMS4yNjgzLTIuMTEzOC0xLjI2ODMtMy4zMTYyIDAtMS44MzQgMS43NzMyLTMuODIxIDE2Ljk3Ni0xOS4wMjQgMTUuODgtMTUuODggMTcuMTIzLTE2Ljk3NiAxOS4yNDMtMTYuOTc2IDIuNzc0OSAwIDQuNTc3MSAxLjc3MDEgNC41NzcxIDQuNDk1NyAwIDEuNjk2NC0yLjE2MzUgNC4xMDczLTE3LjA2NSAxOS4wMTYtMTUuMzQ2IDE1LjM1NC0xNy4yNzMgMTcuMDczLTE5LjEzIDE3LjA3My0xLjIxOTkgMC0yLjU4NDYtMC41MTkyMS0zLjMzMzctMS4yNjgzeiIvPjxwYXRoIGQ9Im0yMTcuMiAyMDkuNTljLTEuNjMwNi0xLjYzMDYtMS42MzA2LTQuNzEwOSAwLTYuMzQxNSAxLjIyNDQtMS4yMjQ0IDIuMTEzOC0xLjI2ODMgMjUuNjgzLTEuMjY4MyAyMy41NjkgMCAyNC40NTkgMC4wNDM5IDI1LjY4MyAxLjI2ODMgMC43MDQ2MSAwLjcwNDYxIDEuMjY4MyAyLjExMzggMS4yNjgzIDMuMTcwN3MtMC41NjM2OCAyLjQ2NjEtMS4yNjgzIDMuMTcwN2MtMS4yMjQ0IDEuMjI0NC0yLjExMzggMS4yNjgzLTI1LjY4MyAxLjI2ODMtMjMuNTY5IDAtMjQuNDU5LTAuMDQzOS0yNS42ODMtMS4yNjgzeiIvPjxwYXRoIGQ9Im0yMjUuMjkgMjQzLjk3Yy0xNS4yMDMtMTUuMjAzLTE2Ljk3Ni0xNy4xOS0xNi45NzYtMTkuMDI0IDAtMi42NjggMS45MjM3LTQuNTg0NSA0LjYwMi00LjU4NDUgMS44NTc0IDAgMy43ODM5IDEuNzE5NCAxOS4xMyAxNy4wNzMgMTQuOTAxIDE0LjkwOSAxNy4wNjUgMTcuMzIgMTcuMDY1IDE5LjAxNiAwIDIuNzI1Ni0xLjgwMjEgNC40OTU3LTQuNTc3MSA0LjQ5NTctMi4xMjAyIDAtMy4zNjMzLTEuMDk2Ni0xOS4yNDMtMTYuOTc3eiIvPjxwYXRoIGQ9Im0xOTEuMzEgMjgwLjQxYy0xLjM2Ni0xLjQ1NC0xLjM3ODgtMS42OTM0LTEuMzc4OC0yNS42ODMgMC0yMy4zNyAwLjA0NDMtMjQuMjYgMS4yNjgzLTI1LjQ4NCAxLjcwODktMS43MDg5IDUuMTQyMi0xLjY3NTIgNi43MTg4IDAuMDY1OCAxLjEzMzQgMS4yNTE3IDEuMjE5NCAyLjc1IDEuMzkyNiAyNC4yNTYgMC4xMDE1MyAxMi42MDcgMC4wMjI5IDIzLjU3MS0wLjE3NDY3IDI0LjM2NS0wLjk0NDIzIDMuNzkyNC01LjI5NzIgNS4xNzE2LTcuODI2MiAyLjQ3OTZ6Ii8+PHBhdGggZD0ibTE0MS4xIDI1OS42OGMtMC43NDQ2NC0wLjc0NDY0LTEuMjY4My0yLjExMzgtMS4yNjgzLTMuMzE2MiAwLTEuODM0IDEuNzczMi0zLjgyMSAxNi45NzYtMTkuMDI0IDE1Ljg4LTE1Ljg4IDE3LjEyMy0xNi45NzYgMTkuMjQzLTE2Ljk3NiAyLjc3NDkgMCA0LjU3NzEgMS43NzAxIDQuNTc3MSA0LjQ5NTcgMCAxLjY5NjQtMi4xNjM1IDQuMTA3My0xNy4wNjUgMTkuMDE2LTE1LjM0NiAxNS4zNTQtMTcuMjczIDE3LjA3My0xOS4xMyAxNy4wNzMtMS4yMTk4IDAtMi41ODQ2LTAuNTE5MjItMy4zMzM3LTEuMjY4M3oiLz48cGF0aCBkPSJtMTIwLjIyIDIwOS4xOGMtMC43MjI4OC0wLjkxODk5LTEuMzE0My0yLjE2NDYtMS4zMTQzLTIuNzY4MXMwLjU5MTQ0LTEuODQ5MiAxLjMxNDMtMi43NjgxbDEuMzE0My0xLjY3MDloMjQuNTg3YzIzLjgzNSAwIDI0LjYyMyAwLjAzOTEgMjUuNzQzIDEuMjc2NSAxLjQ4MTEgMS42MzY2IDEuNDgxMSA0LjY4ODUgMCA2LjMyNTEtMS4xMTk4IDEuMjM3NC0xLjkwOCAxLjI3NjUtMjUuNzQzIDEuMjc2NWgtMjQuNTg3eiIvPjxwYXRoIGQ9Im0xNTYuODEgMTc1LjQ5Yy0xNS4yMDMtMTUuMjAzLTE2Ljk3Ni0xNy4xOS0xNi45NzYtMTkuMDI0IDAtMi42NjgxIDEuOTIzNy00LjU4NDUgNC42MDItNC41ODQ1IDEuODU3NCAwIDMuNzgzOSAxLjcxOTQgMTkuMTMgMTcuMDczIDE0LjkwMSAxNC45MDkgMTcuMDY1IDE3LjMyIDE3LjA2NSAxOS4wMTYgMCAyLjcyNTYtMS44MDIxIDQuNDk1Ny00LjU3NzEgNC40OTU3LTIuMTIwMyAwLTMuMzYzMy0xLjA5NjYtMTkuMjQzLTE2Ljk3NnoiLz48cGF0aCBkPSJtMTkxLjIgMTgzLjU5Yy0xLjIyNDItMS4yMjQyLTEuMjY4My0yLjExMzgtMS4yNjgzLTI1LjU3MnYtMjQuMzA0bDEuNDY3Ny0xLjM3ODhjMS44MTE1LTEuNzAxOCA0LjI1MzctMS43NjcxIDYuMjMwMy0wLjE2NjU3bDEuNDk3MSAxLjIxMjN2MjQuNDA0YzAgMjMuMTA4LTAuMDY0MSAyNC40NzUtMS4yMDggMjUuNzM5LTEuNTc2NCAxLjc0MTktNS4wMDk1IDEuNzc1OS02LjcxODggMC4wNjY2eiIvPjwvZz48ZyBpZD0ibGVmdC1leWUiIHRyYW5zZm9ybT0idHJhbnNsYXRlKC05LjQ2MjUpIj48Y2lyY2xlIGNsYXNzPSJjbHMtNSIgY3g9IjI3MC4yIiBjeT0iMTExLjk4IiByPSIzMi4wMiIgc3Ryb2tlPSIjMDAwIi8+PGNpcmNsZSBjbGFzcz0iY2xzLTEiIGN4PSIyNzAuMiIgY3k9IjExMS45OCIgcj0iMjAuOTEiIGZpbGw9IiMwMDAwMGYiLz48L2c+PGcgaWQ9InJpZ2h0LWV5ZSIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoOC41MjEpIj48Y2lyY2xlIGNsYXNzPSJjbHMtNSIgY3g9IjExOS44IiBjeT0iMTExLjk4IiByPSIzMi4wMiIgc3Ryb2tlPSIjMDAwIi8+PGNpcmNsZSBjbGFzcz0iY2xzLTEiIGN4PSIxMTkuOCIgY3k9IjExMS45OCIgcj0iMjAuOTEiIGZpbGw9IiMwMDAwMGYiLz48L2c+PHJlY3QgaWQ9ImxlZnQtYXJtIiBjbGFzcz0iY2xzLTgiIHRyYW5zZm9ybT0idHJhbnNsYXRlKC02NS44NSAxNjguNzYpIHJvdGF0ZSgtMjUpIiB4PSIzMzMuMTIiIHk9IjE1OS45NyIgd2lkdGg9IjI5LjE0IiBoZWlnaHQ9IjE0NS44NyIgcng9IjE0LjU3IiByeT0iMTQuNTciIGZpbGw9IiNiM2IzYjMiIHN0cm9rZT0iIzAwMDAwZiIvPjxyZWN0IGlkPSJyaWdodC1hcm0iIGNsYXNzPSJjbHMtOCIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTE3Ljc3IDQ2MS44Nikgcm90YXRlKDIwNSkiIHg9IjI3Ljc0IiB5PSIxNTkuOTciIHdpZHRoPSIyOS4xNCIgaGVpZ2h0PSIxNDUuODciIHJ4PSIxNC41NyIgcnk9IjE0LjU3IiBmaWxsPSIjY2NjIiBzdHJva2U9IiMwMDAiLz48L3N2Zz4K';

/**
 * Class for the new blocks in Scratch 3.0
 * 新しいブロックを生成するためのクラス
 */
class Scratch3RoboratchDevelop {

    /**
     * コンストラクタ：拡張機能一覧で選択されるとクラス生成され、最初に呼ばれる処理
     * @param {Runtime} runtime - the runtime instantiating this block package.
     * @constructor
     */
    constructor (runtime) {
        /**
         * The runtime instantiating this block package.
         * @type {Runtime}
         */
        this.runtime = runtime;
        this._manager = RoboRatchManager.getInstance(runtime);
        // ロボラッチとの通信処理を生成
        // this._robodevice = new RoboRatch(this.runtime, Constants.EXTENSION_ID_DEVELOP);
        // ロボラッチとの通信処理を生成
        this._robodevice = this._manager.getOrCreateSingleDevice(CommonConstants.EXTENSION_ID_DEVELOP);

    }

    /**
     * 拡張ブロックの設定
     * @returns {object} metadata for this extension and its blocks.
     * @memberof Scratch3Roboratch
     */
    getInfo () {
        return {
            id: CommonConstants.EXTENSION_ID_DEVELOP,
            name: formatMessage({
                id: 'roboratch.block.title.developer',
                default: 'Roboratch',
                description: 'show block list name'
            }),
            menuIconURI: menuIconURI,
            blockIconURI: blockIconURI,
            showStatusButton: true,
            color1: '#333333', // dimgray ブロックの色
            color2: '#4169e1', // royal blue どこの色か不明
            color3: '#000000', // black 枠線

            blocks: [
                // {
                //     opcode: 'setLogEnabled',
                //     blockType: BlockType.COMMAND,
                //     text: '[TYPE]:[ENABLE]',
                //     arguments: {
                //         TYPE: {
                //             type: ArgumentType.STRING,
                //             menu: 'logTypeMenu'
                //         },
                //         ENABLE: {
                //             type: ArgumentType.STRING,
                //             menu: 'onOffMenu'
                //         }
                //     }
                // },
                // '---',
                // {
                //     opcode: 'startLogging',
                //     blockType: BlockType.COMMAND,
                //     text: 'Start Logging'
                // },
                // {
                //     opcode: 'stopLogging',
                //     blockType: BlockType.COMMAND,
                //     text: 'Stop Logging'
                // },
                // '---',
                // {
                //     opcode: 'startRecording',
                //     blockType: BlockType.COMMAND,
                //     text: 'Start recording to memory in eeprom'
                // },
                // {
                //     opcode: 'stopRecording',
                //     blockType: BlockType.COMMAND,
                //     text: 'Stop recording'
                // },
                // {
                //     opcode: 'playbackRecord',
                //     blockType: BlockType.COMMAND,
                //     text: 'playback'
                // },
                // {
                //     opcode: 'loggingStartForBattery',
                //     blockType: BlockType.COMMAND,
                //     // text: 'バッテリ残量 ログの取得 開始 ',
                //     text: formatMessage({
                //         id: 'roboratch.block.logging.start.battery',
                //         default: 'Logging Start',
                //         description: 'when started Logging '
                //     })
                // },
                // {
                //     opcode: 'loggingStopForBattery',
                //     blockType: BlockType.COMMAND,
                //     // text: 'バッテリ残量 ログの取得 停止',
                //     text: formatMessage({
                //         id: 'roboratch.block.logging.stop.battery',
                //         default: 'Logging Stop',
                //         description: 'when stop Logging '
                //     })
                // },
                {
                    // 頭、手、足、足首のパーツ用、数値入力で角度、速度指定
                    opcode: 'makeCmdForMotor',
                    blockType: BlockType.COMMAND,
                    // text: '[MNO] [ANGLE]度 速さ[SPEED]ms',
                    text: formatMessage({
                        id: 'roboratch.block.motor',
                        default: '[MNO] [ANGLE]degrees interval[SPEED]ms',
                        description: 'when config to Roboratch for motors'
                    }),
                    arguments: {
                        MNO: {
                            type: ArgumentType.STRING,
                            defaultValue: MotorConstants.PARTS.HEAD
                        },
                        ANGLE: {
                            type: ArgumentType.ANGLE,
                            defaultValue: 90
                        },
                        SPEED: {
                            type: ArgumentType.STRING,
                            defaultValue: MotorConstants.PARTS_SPEED.NORMAL
                        }
                    }
                },
                '---',
                {
                    // 色指定 色名(赤、緑、青、全部)と数値で入力
                    opcode: 'ledColorRGB',
                    blockType: BlockType.COMMAND,
                    text: 'LED R[RED] G[GREEN] B[BLUE]',
                    // text: formatMessage({
                    //     id: 'roboratch.block.color.brightness',
                    //     default: 'Color [COLOR_NO] Brightness [NUM]',
                    //     description: 'when control light color of Roboratch '
                    // }),
                    arguments: {
                        RED: {
                            type: ArgumentType.NUMBER,
                            defaultValue: 0
                        },
                        GREEN: {
                            type: ArgumentType.NUMBER,
                            defaultValue: 0
                        },
                        BLUE: {
                            type: ArgumentType.NUMBER,
                            defaultValue: 0
                        }
                    }
                },
                '---',
                {
                    // モータのパルス設定用ブロック
                    opcode: 'makeCmdPartsPwm',
                    blockType: BlockType.COMMAND,
                    // text: 'パルス   パーツ番号[MNO] ：出力 [PULSE]',
                    text: formatMessage({
                        id: 'roboratch.block.pulse',
                        default: 'Set Pulse Parts No.[MNO]:OUTPUT[PULSE]',
                        description: 'when config to RoboRatch'
                    }),
                    arguments: {
                        MNO: {
                            type: ArgumentType.NUMBER,
                            defaultValue: 1
                        },
                        PULSE: {
                            type: ArgumentType.NUMBER,
                            defaultValue: 300
                        }
                    }
                },
                {
                    // EEPROM書き込み用ブロック
                    opcode: 'makeCmdPartsEEPROM',
                    blockType: BlockType.COMMAND,
                    // text: 'EEPROM   パーツ番号[MNO] ：[POS]：出力 [PULSE]',
                    text: formatMessage({
                        id: 'roboratch.block.eeprom',
                        default: 'Set EEPROM Parts No.[MNO]:[POS]:OUTPUT[PULSE]',
                        description: 'when config to Roboratch'
                    }),
                    arguments: {
                        MNO: {
                            type: ArgumentType.NUMBER,
                            defaultValue: 1
                        },
                        POS: {
                            type: ArgumentType.STRING,
                            defaultValue: MotorConstants.PWM_POSITION.MID,
                            menu: 'pwmposMenu'
                        },
                        PULSE: {
                            type: ArgumentType.NUMBER,
                            defaultValue: 300
                        }
                    }
                },
                '---',
                {
                    // 赤のカラーコード
                    opcode: 'getColorCodeRed',
                    blockType: BlockType.REPORTER,
                    text: 'Red'
                //       formatMessage({
                //         id: 'roboratch.block.colorcode.red.value',
                //         default: 'Red',
                //         description: 'when get distance value from Roboratch'
                //     })
                },
                {
                    // 緑のカラーコード
                    opcode: 'getColorCodeGreen',
                    blockType: BlockType.REPORTER,
                    text: 'Green'
                    // formatMessage({
                    //     id: 'roboratch.block.colorcode.green.value',
                    //     default: 'Green',
                    //     description: 'when get distance value from Roboratch'
                    // })
                },
                {
                    // 青のカラーコード
                    opcode: 'getColorCodeBlue',
                    blockType: BlockType.REPORTER,
                    text: 'Blue'
                    // formatMessage({
                    //     id: 'roboratch.block.colorcode.blue.value',
                    //     default: 'Blue',
                    //     description: 'when get distance value from Roboratch'
                    // })
                },
                {
                    // LEDの状態
                    opcode: 'getLedStatus',
                    blockType: BlockType.REPORTER,
                    text: 'LEDStatus'
                }

            ],
            menus: {
                logTypeMenu: {
                    items: [
                        'BATTERY',
                        'BLE',
                        'ACTION',
                        'ERROR'
                    ]
                },
                onOffMenu: {
                    items: [
                        'ON',
                        'OFF'
                    ]
                },
                pwmposMenu: {
                    items: MotorMenu.getPWMPositionMenu()
                }
            }
        };
    }

    /**
     * サーボの部品番号、角度、速度指示用 #Aコマンド生成
     * @param {*} args MNO:パーツ番号、ANGLE:角度、SPEED:速度
     * @param {*} util - the utility object provided by the Scratch runtime.
     * @memberof Scratch3Roboratch
     */
    async makeCmdForMotor (args, util) {
        // 選択されているロボラッチの情報を取得
        const roboDevice = this._manager.resolveRobot(util);

        const cmdStr = RoboMakeCommand.makeCmdBodyPartsAngleSpeed(args.MNO, args.ANGLE, args.SPEED);

        await roboDevice.send(cmdStr);
        console.log(`サーボを動作させるコマンドの指示しました。: ${cmdStr}\n`);
    }

    // setLogEnabled (args) {
    //     if (args.ENABLE === 'ON') {
    //         this._manager.logger.enable(
    //             args.TYPE
    //         );
    //     } else {
    //         this._manager.logger.disable(
    //             args.TYPE
    //         );
    //     }
    // }

    // async startLogging() {

    //     await this._manager
    //         .logger
    //         .start();
    // }

    // async stopLogging() {

    //     await this._manager
    //         .logger
    //         .stop();
    // }

    // async startRecording (_, util){
    //     const roboDevice = this._manager.resolveRobot(util);
    //     const cmdStr = `${CommonConstants.COMMAND.MEMORY}${CommonConstants.RECORDING_MODE.START}`;
    //     await roboDevice.send(cmdStr);
    //     console.log(`${roboDevice.deviceName}: 動作のレコーディング開始コマンドの指示しました。: ${cmdStr}\n`);
    //     return;
    // }
    // async stopRecording (_, util){
    //     const roboDevice = this._manager.resolveRobot(util);
    //     const cmdStr = `${CommonConstants.COMMAND.MEMORY}${CommonConstants.RECORDING_MODE.STOP}`;
    //     await roboDevice.send(cmdStr);
    //     console.log(`${roboDevice.deviceName}: 動作のレコーディング停止コマンドの指示しました。: ${cmdStr}\n`);
    //     return;
    // }

    // async playbackRecord (_, util){
    //     const roboDevice = this._manager.resolveRobot(util);
    //     const cmdStr = `${CommonConstants.COMMAND.MEMORY}${CommonConstants.RECORDING_MODE.PLAY}`;
    //     await roboDevice.send(cmdStr);
    //     console.log(`${roboDevice.deviceName}: レコーディング内容の再生コマンドの指示しました。: ${cmdStr}\n`);
    //     return;
    // }

    /**
     * サーボのPWM設定用 #Pコマンド生成
     * @param {*} args MNO:パーツ番号、PULSE:パルス値
     * @param {*} util Scratchのユーティリティ
     * @memberof Scratch3Roboratch
     */
    async makeCmdPartsPwm (args, util) {
        const roboDevice = this._manager.resolveRobot(util);
        // #Pコマンドを生成する。
        // const cmdStr = `#P${(`00${args.MNO}`).slice(-2)}${(`000${args.PULSE}`).slice(-3)}`;
        const cmdStr = `${CommonConstants.COMMAND.PWM}${(`00${args.MNO}`).slice(-2)}${(`000${args.PULSE}`).slice(-3)}`;
        // this.writeCommandByBle(cmdStr);
        await roboDevice.send(cmdStr);
        console.log(`${roboDevice.deviceName}: サーボを動作させるコマンドの指示しました。: ${cmdStr}\n`);
        return;
    }

    /**
     * サーボのEEPROM設定用 #Wコマンド生成
     * @param {*} args MNO:パーツ番号、POS:位置、PULSE:パルス値
     * @param {*} util Scratchのユーティリティ
     * @memberof Scratch3Roboratch
     */
    async makeCmdPartsEEPROM (args, util) {
        const roboDevice = this._manager.resolveRobot(util);
        // #Wコマンドを生成する。
        // const cmdStr = `#W${(`00${args.MNO}`).slice(-2)}${args.POS.charAt(0)}${(`000${args.PULSE}`).slice(-3)}`;
        const cmdStr = `${CommonConstants.COMMAND.EEPROM}` +
            `${(`00${args.MNO}`).slice(-2)}${args.POS.charAt(0)}${(`000${args.PULSE}`).slice(-3)}`;
        // this.writeCommandByBle(cmdStr);
        await roboDevice.send(cmdStr);
        console.log(`${roboDevice.deviceName}: EEPROMに書き込むコマンドの指示しました。: ${cmdStr}\n`);
        return;
    }


    /**
     * LEDの色、RGB指示用 #Cコマンド生成
     * @param {{RED: number, GREEN: number, BLUE: number}} args RED:入力値,GREEN:入力値,BLUE:入力値
     * @param {object} util Scratchのユーティリティ
     * @memberof Scratch3RoboratchDevelop
     */
    async ledColorRGB (args, util) {
        const roboDevice = this._manager.resolveRobot(util);
        const tempR = RoboValid.validBrightness(Number(args.RED));
        const tempG = RoboValid.validBrightness(Number(args.GREEN));
        const tempB = RoboValid.validBrightness(Number(args.BLUE));
        const tempRgb = {r: tempR, g: tempG, b: tempB};
        // const tempRgb = {r: Number(args.RED), g: Number(args.GREEN), b: (Number(args.BLUE))};
        // roboDevice.setColorCodeRed(Number(args.RED));
        // roboDevice.setColorCodeGreen(Number(args.GREEN));
        // roboDevice.setColorCodeBlue(Number(args.BLUE));
        if (roboDevice.led.isOn()){
            // LEDが点灯状態のときのみ、コマンドを生成
            const cmdStr = RoboMakeCommand.makeCmdLed(tempRgb);
            await roboDevice.send(cmdStr);
            console.log(`${roboDevice.deviceName}:LEDの色コマンドの指示をしました。: ${cmdStr}\n`);
        }
        roboDevice.led.update(roboDevice.led.status, tempRgb);
        if (roboDevice.led.isBlack()){
            // 黒色だったら、LEDの状態をOFFにする
            roboDevice.led.turnOff();
        }
        return;
    }
    /**
     * 変数：LEDの赤要素 10進数
     * @param {*} _ 未使用
     * @param {*} util Scratchのユーティリティオブジェクト
     * @returns 赤要素の値
     */
    getColorCodeRed (_, util) {
        const roboDevice = this._manager.resolveRobot(util);
        // return roboDevice.getColorCodeRed();
        return roboDevice.led.rgb.r;
    }
    /**
     * 変数：LEDの緑要素 10進数
     * @param {*} _ 未使用
     * @param {*} util Scratchのユーティリティオブジェクト
     * @returns 緑要素の値
     */
    getColorCodeGreen (_, util) {
        const roboDevice = this._manager.resolveRobot(util);
        // return roboDevice.getColorCodeGreen();
        return roboDevice.led.rgb.g;
    }
    /**
     * 変数：LEDの青要素 10進数
     * @param {*} _ 未使用
     * @param {*} util Scratchのユーティリティオブジェクト
     * @returns 青要素の値
     */
    getColorCodeBlue (_, util) {
        const roboDevice = this._manager.resolveRobot(util);
        // return roboDevice.getColorCodeBlue();
        return roboDevice.led.rgb.b;
    }
    /**
     * 変数：LEDの状態
     * @param {*} _ 未使用
     * @param {*} util Scratchのユーティリティオブジェクト
     * @returns LEDの状態
     */
    getLedStatus (_, util) {
        const roboDevice = this._manager.resolveRobot(util);
        return roboDevice.led.status;
    }

    // loggingStartForBattery (){
    //     this._robodevice.startLogging();
    // }
    // loggingStopForBattery (){
    //     this._robodevice.stopLogging();
    // }


    // /**
    //  * LEDの色指示用 #Cコマンド生成
    //  * @param {*} roboDevice ロボラッチデバイス
    //  * @memberof Scratch3RoboRBeginner
    //  */
    // async _makeCmdLedColorCode (roboDevice) {
    //     const code = roboDevice.colorCode;
    //     console.log(`code: ${code}\n`);

    //     const colorRgb = ColorUtil.hexToRgb(code);
    //     const redDec = String(colorRgb.r).padStart(3, '0');
    //     const greenDec = String(colorRgb.g).padStart(3, '0');
    //     const blueDec = String(colorRgb.b).padStart(3, '0');
    //     // #C[r3][g3][b3]でコマンドを生成、REDの場合#C255000000
    //     const cmdStr = `#C${redDec}${greenDec}${blueDec}`;
    //     await roboDevice.send(cmdStr);
    //     console.log(`${roboDevice.deviceName}: LEDの色コマンドの指示をしました。: ${cmdStr}\n`);
    //     return;
    // }

}
module.exports = Scratch3RoboratchDevelop;
