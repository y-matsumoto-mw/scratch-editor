const formatMessage = require('format-message'); // 多言語対応用
const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const {CommonConstants, LedConstants, MotorConstants} = require('../roboratch_lib/constants'); // RoboRatch用定数クラス
const {LedMenu, MotorMenu} = require('../roboratch_lib/menu');
const ColorUtil = require('../../util/color.js'); // 16進->10進変換 hexToRgbメソッドを利用
const RoboRatchManager = require('../roboratch_lib/roboratch_manager.js');
const RoboMakeCommand = require('../roboratch_lib/roboratch_make_command.js');


/**
 * Icon svg to be displayed at the left edge of each extension block, encoded as a data URI.
 * 拡張機能を使用するプログラム画面の各ブロックの先頭に表示するアイコン
 * @type {string}
 */
// const blockIconURI = require('./roboratch-jr-small.svg');
 
const blockIconURI = 'data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9Im5vIj8+CjxzdmcgaWQ9IlJvYm9MaWdodCIgd2lkdGg9IjMyIiBoZWlnaHQ9IjMyIiB2ZXJzaW9uPSIxLjEiIHZpZXdCb3g9IjAgMCAzMiAzMiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+Um9ib1JhdGNoSnI8L3RpdGxlPjxkZWZzPjxzdHlsZT4uY2xzLTF7ZmlsbDojMzMwO30uY2xzLTJ7c3Ryb2tlLWxpbmVqb2luOnJvdW5kO3N0cm9rZS13aWR0aDo0Ljg5cHg7fS5jbHMtMiwuY2xzLTMsLmNscy00e2ZpbGw6bm9uZTt9LmNscy0yLC5jbHMtMywuY2xzLTV7c3Ryb2tlOiMzMzA7fS5jbHMtMywuY2xzLTQsLmNscy02LC5jbHMtNSwuY2xzLTcsLmNscy04e3N0cm9rZS1taXRlcmxpbWl0OjEwO30uY2xzLTMsLmNscy02LC5jbHMtNSwuY2xzLTcsLmNscy04e3N0cm9rZS13aWR0aDo1cHg7fS5jbHMtNHtzdHJva2U6I2ZmMztzdHJva2UtbGluZWNhcDpyb3VuZDtzdHJva2Utd2lkdGg6MTBweDt9LmNscy02e2ZpbGw6IzIzMTgxNTt9LmNscy02LC5jbHMtNywuY2xzLTh7c3Ryb2tlOiM0MDIxMGY7fS5jbHMtOXtmaWxsOiNjMDA7fS5jbHMtNXtmaWxsOiNmZmY7fS5jbHMtMTB7ZmlsbDojZmYzO30uY2xzLTd7ZmlsbDojY2M5O30uY2xzLTh7ZmlsbDojZjhjMjg0O308L3N0eWxlPjwvZGVmcz48cmVjdCBpZD0ibGVmdC1iYXR0ZXJ5IiBjbGFzcz0iY2xzLTYiIHRyYW5zZm9ybT0ic2NhbGUoLTEpIiB4PSItMjUuOTEyIiB5PSItMjkuNzkxIiB3aWR0aD0iNi43NjAyIiBoZWlnaHQ9IjIuMjA3MiIgc3Ryb2tlPSIjNDAyMTBmIiBzdHJva2UtbWl0ZXJsaW1pdD0iMCIgc3Ryb2tlLXdpZHRoPSIuMjEwNjMiIHN0eWxlPSJzdHJva2Utd2lkdGg6LjQ3MjY5Ii8+PGcgaWQ9ImxlZnQtd2hlZWwiIHRyYW5zZm9ybT0ibWF0cml4KC0uMDY0NTI3IC0uMDExOTc2IC0uMDIwMTg0IC4wOTE3MTYgMzQuODc5IC0xLjM5NzMpIiBzdHJva2U9IiMzMzAiPjxnIGlkPSJ3aGVlbC1iYWNrIiB0cmFuc2Zvcm09Im1hdHJpeCguODY2NDIgMCAwIDEuMTI1OSAtMjAuNDU5IC0zNy45MTMpIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIHN0cm9rZS1taXRlcmxpbWl0PSIwIiBzdHJva2Utd2lkdGg9IjEuMDAxOCI+PGVsbGlwc2UgdHJhbnNmb3JtPSJtYXRyaXgoLjk5ODM5IC4wNTY3MSAtLjIzMTI5IC45NzI4OCAwIDApIiBjeD0iOTguNDQ5IiBjeT0iMjg0Ljc2IiByeD0iNTIuMjM5IiByeT0iNzIuMTI1IiBzdHJva2Utd2lkdGg9IjEuMDA5NyIvPjxlbGxpcHNlIHRyYW5zZm9ybT0ibWF0cml4KC45OTg5NyAuMDQ1Mzk1IC0uMjczMjQgLjk2MTk0IDAgMCkiIGN4PSIxMTMuNjciIGN5PSIyODguNjciIHJ4PSIzNC43NjUiIHJ5PSI2MS42MjUiIGZpbGw9IiNmZmYiIHN0cm9rZS13aWR0aD0iMS4wMTU0Ii8+PGVsbGlwc2UgdHJhbnNmb3JtPSJtYXRyaXgoMS41MjYzIC4yMDY2IC0uMzI1OCAuNzY5NjMgNjQ1LjczIDExOC4zNikiIGN4PSItMzM4LjM2IiBjeT0iMzAzLjk3IiByeD0iOS42MzUyIiByeT0iMzUuNzY2IiBmaWxsPSIjMzMwIiBzdHJva2Utd2lkdGg9Ii44OTg4OSIvPjxwYXRoIGQ9Im0zOS4zMTYgMzMwLjkzLTE1Ljc5NC04OC41MTF6IiBmaWxsPSIjZmZmIi8+PHBhdGggZD0ibTYyLjU1NCAyOTIuMi02Mi4yNy0xMS4wMzl6IiBmaWxsPSIjZmZmIi8+PHBhdGggZD0ibTEuODc3MyAzMzMuOTYgNjUuMzUtOTQuNzczeiIgZmlsbD0iI2ZmZiIvPjwvZz48cmVjdCBjbGFzcz0iY2xzLTciIHRyYW5zZm9ybT0ibWF0cml4KC45OTE5NyAuMTI2NDUgLS4yOTIwMyAuOTU2NDEgMCAwKSIgeD0iODguNTU0IiB5PSIyNjMuMzQiIHdpZHRoPSI2MS4zNTkiIGhlaWdodD0iMzUuNTMxIiBzdHJva2UtbWl0ZXJsaW1pdD0iMTAiIHN0cm9rZS13aWR0aD0iNS4wMDA0IiBzdHlsZT0ic3Ryb2tlLXdpZHRoOjUuMDAwNCIvPjwvZz48cmVjdCBpZD0icmlnaHQtYmF0dGVyeSIgY2xhc3M9ImNscy02IiB0cmFuc2Zvcm09InNjYWxlKC0xKSIgeD0iLTE3LjQzOSIgeT0iLTI5LjgzNiIgd2lkdGg9IjcuMjQ5MSIgaGVpZ2h0PSIyLjI2MzYiIHN0cm9rZS1taXRlcmxpbWl0PSIwIiBzdHJva2Utd2lkdGg9Ii4wNTYwNzQiIHN0eWxlPSJzdHJva2UtbWl0ZXJsaW1pdDowO3N0cm9rZS13aWR0aDouNDcyNjkiLz48ZyBpZD0iYm9keS1saW5lIiB0cmFuc2Zvcm09Im1hdHJpeCguMDgxMTg5IDAgLjAwMTIwMDkgLjA4OTY2MyAzLjIyMzMgLS4zNTMyNykiIHN0cm9rZS13aWR0aD0iMS4wMDI1Ij48cGF0aCBjbGFzcz0iY2xzLTMiIGQ9Im0zNDkuNjQgMTU1LjY2Yy0wLjAzOTA3LTgyLjQxMS02OS4wMTgtMTQ5LjIyLTE1NC4wNy0xNDkuMjJzLTE1My45NyA2Ni44MDYtMTUzLjkzIDE0OS4yMiIgZmlsbD0iI2YwMCIgc3R5bGU9ImZpbGw6I2YwMCIvPjxwYXRoIGNsYXNzPSJjbHMtMyIgZD0ibTMyNC4xIDE1NS42OWMwLTU2LjMyMy01My42OS0xMDEuOTgtMTE5LjkyLTEwMS45OHMtMTE5LjkyIDQ1LjY1OC0xMTkuOTIgMTAxLjk4IiBmaWxsPSIjZmZmIiBzdHJva2U9IiMzMzAiIHN0cm9rZS1taXRlcmxpbWl0PSIxMCIgc3R5bGU9ImZpbGw6I2ZmZiIvPjxwYXRoIGNsYXNzPSJjbHMtMiIgZD0ibTM0OS42NCAxNTguMi03My44NjYgMTUzLjI1aC0yMTAuNTdsLTIzLjY2MS0xNTMuMjV6IiBmaWxsPSIjZjAwIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIHN0cm9rZT0iIzMzMCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgc3R5bGU9ImZpbGw6I2YwMCIvPjwvZz48ZyBpZD0iTGlnaHQiIHRyYW5zZm9ybT0ibWF0cml4KC4wODU0MDIgMCAwIC4wODU0MDIgMy4zNzU3IDYuNjEzNCkiIGZpbGw9IiNjY2MiPjxjaXJjbGUgY2xhc3M9ImNscy0xMCIgY3g9IjE5NC41IiBjeT0iMjA2LjM5IiByPSIxNy4zOCIgZmlsbD0iI2RkZCIgc3Ryb2tlPSIjMzMwIi8+PC9nPjxnIGlkPSJsZWZ0LWV5ZSIgdHJhbnNmb3JtPSJtYXRyaXgoLjA4NTQwMiAwIDAgLjA4NTQwMiAzLjEyMjEgLjE1NjQzKSI+PGNpcmNsZSBjbGFzcz0iY2xzLTUiIGN4PSIyNzAuMiIgY3k9IjExMS45OCIgcj0iMzIuMDIiLz48Y2lyY2xlIGNsYXNzPSJjbHMtMSIgY3g9IjI3MC4yIiBjeT0iMTExLjk4IiByPSIyMC45MSIvPjwvZz48ZyBpZD0icmlnaHQtZXllIiB0cmFuc2Zvcm09Im1hdHJpeCguMDg1NDAyIDAgMCAuMDg1NDAyIDMuNzk3NCAtLjE1MDgyKSI+PGNpcmNsZSBjbGFzcz0iY2xzLTUiIGN4PSIxMTkuOCIgY3k9IjExMS45OCIgcj0iMzIuMDIiLz48Y2lyY2xlIGNsYXNzPSJjbHMtMSIgY3g9IjExOS44IiBjeT0iMTExLjk4IiByPSIyMC45MSIvPjwvZz48ZyB0cmFuc2Zvcm09Im1hdHJpeCguMDYyMzEyIDAgMCAuMDk2NDQzIDUuNzg5NiAtMi45MTgxKSIgc3Ryb2tlPSIjMzMwIj48cmVjdCBjbGFzcz0iY2xzLTciIHg9IjYuNzA5NSIgeT0iMjYxLjU2IiB3aWR0aD0iNjIuMDQiIGhlaWdodD0iMzQuNjM3IiBzdHJva2UtbWl0ZXJsaW1pdD0iMTAiIHN0cm9rZS13aWR0aD0iNy43ODI4cHgiLz48ZyBpZD0id2hlZWwiIHRyYW5zZm9ybT0ibWF0cml4KC44NjY0MiAwIDAgMS4xMjU5IC0xMi45NTYgLTM5LjM5MSkiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgc3Ryb2tlLW1pdGVybGltaXQ9IjAiPjxlbGxpcHNlIHRyYW5zZm9ybT0ibWF0cml4KC45OTkxIC4wNDI0MSAtLjE4NzU5IC45ODIyNSAwIDApIiBjeD0iODUuNzg1IiBjeT0iMjg0LjAyIiByeD0iNTIuMzgxIiByeT0iNzEuNTc1IiBzdHJva2Utd2lkdGg9IjcuMzI3OSIvPjxlbGxpcHNlIHRyYW5zZm9ybT0ibWF0cml4KC45OTQ4MyAuMTAxNTYgLS4yNzM5NSAuOTYxNzQgMCAwKSIgY3g9IjEwNi40MSIgY3k9IjI4Mi42MiIgcng9IjM0LjEzOCIgcnk9IjYyLjA0IiBmaWxsPSIjZmZmIiBzdHJva2Utd2lkdGg9IjUuNTA3NyIvPjxlbGxpcHNlIHRyYW5zZm9ybT0ibWF0cml4KC45OTgyIC4wNjAwMzYgLS4xMzM1OCAuOTkxMDQgMCAwKSIgY3g9IjY2LjEwOSIgY3k9IjI4My43NyIgcng9IjE0LjEzIiByeT0iMjcuMDg5IiBmaWxsPSIjMzMwIiBzdHJva2Utd2lkdGg9IjIuMzQxNCIvPjxwYXRoIGQ9Im0zOC43MDQgMzI4LjI4LTE4LjEzNC05NC4yM3oiIGZpbGw9IiNmZmYiIHN0cm9rZS13aWR0aD0iNC45MTg4Ii8+PHBhdGggZD0ibTY0LjU1OCAyODIuOTMtNzUuMTM1LTAuNjIyOTh6IiBmaWxsPSIjZmZmIiBzdHJva2Utd2lkdGg9IjQuNTI5Ii8+PHBhdGggZD0ibS01LjAxMjcgMzI5LjgxIDY1LjM1LTk0Ljc3M3oiIGZpbGw9IiNmZmYiIHN0cm9rZS13aWR0aD0iNS4zNjE1Ii8+PC9nPjwvZz48L3N2Zz4K';

/**
 * Icon svg to be displayed in the category menu, encoded as a data URI.
 * 拡張機能を使用するプログラム画面の「ブロック」欄に表示するメニューアイコン
 * @type {string}
 */
// const menuIconURI = require('./roboratch-jr-small.svg');
 
const menuIconURI = 'data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9Im5vIj8+CjxzdmcgaWQ9IlJvYm9MaWdodCIgd2lkdGg9IjMyIiBoZWlnaHQ9IjMyIiB2ZXJzaW9uPSIxLjEiIHZpZXdCb3g9IjAgMCAzMiAzMiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+Um9ib1JhdGNoSnI8L3RpdGxlPjxkZWZzPjxzdHlsZT4uY2xzLTF7ZmlsbDojMzMwO30uY2xzLTJ7c3Ryb2tlLWxpbmVqb2luOnJvdW5kO3N0cm9rZS13aWR0aDo0Ljg5cHg7fS5jbHMtMiwuY2xzLTMsLmNscy00e2ZpbGw6bm9uZTt9LmNscy0yLC5jbHMtMywuY2xzLTV7c3Ryb2tlOiMzMzA7fS5jbHMtMywuY2xzLTQsLmNscy02LC5jbHMtNSwuY2xzLTcsLmNscy04e3N0cm9rZS1taXRlcmxpbWl0OjEwO30uY2xzLTMsLmNscy02LC5jbHMtNSwuY2xzLTcsLmNscy04e3N0cm9rZS13aWR0aDo1cHg7fS5jbHMtNHtzdHJva2U6I2ZmMztzdHJva2UtbGluZWNhcDpyb3VuZDtzdHJva2Utd2lkdGg6MTBweDt9LmNscy02e2ZpbGw6IzIzMTgxNTt9LmNscy02LC5jbHMtNywuY2xzLTh7c3Ryb2tlOiM0MDIxMGY7fS5jbHMtOXtmaWxsOiNjMDA7fS5jbHMtNXtmaWxsOiNmZmY7fS5jbHMtMTB7ZmlsbDojZmYzO30uY2xzLTd7ZmlsbDojY2M5O30uY2xzLTh7ZmlsbDojZjhjMjg0O308L3N0eWxlPjwvZGVmcz48cmVjdCBpZD0ibGVmdC1iYXR0ZXJ5IiBjbGFzcz0iY2xzLTYiIHRyYW5zZm9ybT0ic2NhbGUoLTEpIiB4PSItMjUuOTEyIiB5PSItMjkuNzkxIiB3aWR0aD0iNi43NjAyIiBoZWlnaHQ9IjIuMjA3MiIgc3Ryb2tlPSIjNDAyMTBmIiBzdHJva2UtbWl0ZXJsaW1pdD0iMCIgc3Ryb2tlLXdpZHRoPSIuMjEwNjMiIHN0eWxlPSJzdHJva2Utd2lkdGg6LjQ3MjY5Ii8+PGcgaWQ9ImxlZnQtd2hlZWwiIHRyYW5zZm9ybT0ibWF0cml4KC0uMDY0NTI3IC0uMDExOTc2IC0uMDIwMTg0IC4wOTE3MTYgMzQuODc5IC0xLjM5NzMpIiBzdHJva2U9IiMzMzAiPjxnIGlkPSJ3aGVlbC1iYWNrIiB0cmFuc2Zvcm09Im1hdHJpeCguODY2NDIgMCAwIDEuMTI1OSAtMjAuNDU5IC0zNy45MTMpIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIHN0cm9rZS1taXRlcmxpbWl0PSIwIiBzdHJva2Utd2lkdGg9IjEuMDAxOCI+PGVsbGlwc2UgdHJhbnNmb3JtPSJtYXRyaXgoLjk5ODM5IC4wNTY3MSAtLjIzMTI5IC45NzI4OCAwIDApIiBjeD0iOTguNDQ5IiBjeT0iMjg0Ljc2IiByeD0iNTIuMjM5IiByeT0iNzIuMTI1IiBzdHJva2Utd2lkdGg9IjEuMDA5NyIvPjxlbGxpcHNlIHRyYW5zZm9ybT0ibWF0cml4KC45OTg5NyAuMDQ1Mzk1IC0uMjczMjQgLjk2MTk0IDAgMCkiIGN4PSIxMTMuNjciIGN5PSIyODguNjciIHJ4PSIzNC43NjUiIHJ5PSI2MS42MjUiIGZpbGw9IiNmZmYiIHN0cm9rZS13aWR0aD0iMS4wMTU0Ii8+PGVsbGlwc2UgdHJhbnNmb3JtPSJtYXRyaXgoMS41MjYzIC4yMDY2IC0uMzI1OCAuNzY5NjMgNjQ1LjczIDExOC4zNikiIGN4PSItMzM4LjM2IiBjeT0iMzAzLjk3IiByeD0iOS42MzUyIiByeT0iMzUuNzY2IiBmaWxsPSIjMzMwIiBzdHJva2Utd2lkdGg9Ii44OTg4OSIvPjxwYXRoIGQ9Im0zOS4zMTYgMzMwLjkzLTE1Ljc5NC04OC41MTF6IiBmaWxsPSIjZmZmIi8+PHBhdGggZD0ibTYyLjU1NCAyOTIuMi02Mi4yNy0xMS4wMzl6IiBmaWxsPSIjZmZmIi8+PHBhdGggZD0ibTEuODc3MyAzMzMuOTYgNjUuMzUtOTQuNzczeiIgZmlsbD0iI2ZmZiIvPjwvZz48cmVjdCBjbGFzcz0iY2xzLTciIHRyYW5zZm9ybT0ibWF0cml4KC45OTE5NyAuMTI2NDUgLS4yOTIwMyAuOTU2NDEgMCAwKSIgeD0iODguNTU0IiB5PSIyNjMuMzQiIHdpZHRoPSI2MS4zNTkiIGhlaWdodD0iMzUuNTMxIiBzdHJva2UtbWl0ZXJsaW1pdD0iMTAiIHN0cm9rZS13aWR0aD0iNS4wMDA0IiBzdHlsZT0ic3Ryb2tlLXdpZHRoOjUuMDAwNCIvPjwvZz48cmVjdCBpZD0icmlnaHQtYmF0dGVyeSIgY2xhc3M9ImNscy02IiB0cmFuc2Zvcm09InNjYWxlKC0xKSIgeD0iLTE3LjQzOSIgeT0iLTI5LjgzNiIgd2lkdGg9IjcuMjQ5MSIgaGVpZ2h0PSIyLjI2MzYiIHN0cm9rZS1taXRlcmxpbWl0PSIwIiBzdHJva2Utd2lkdGg9Ii4wNTYwNzQiIHN0eWxlPSJzdHJva2UtbWl0ZXJsaW1pdDowO3N0cm9rZS13aWR0aDouNDcyNjkiLz48ZyBpZD0iYm9keS1saW5lIiB0cmFuc2Zvcm09Im1hdHJpeCguMDgxMTg5IDAgLjAwMTIwMDkgLjA4OTY2MyAzLjIyMzMgLS4zNTMyNykiIHN0cm9rZS13aWR0aD0iMS4wMDI1Ij48cGF0aCBjbGFzcz0iY2xzLTMiIGQ9Im0zNDkuNjQgMTU1LjY2Yy0wLjAzOTA3LTgyLjQxMS02OS4wMTgtMTQ5LjIyLTE1NC4wNy0xNDkuMjJzLTE1My45NyA2Ni44MDYtMTUzLjkzIDE0OS4yMiIgZmlsbD0iI2YwMCIgc3R5bGU9ImZpbGw6I2YwMCIvPjxwYXRoIGNsYXNzPSJjbHMtMyIgZD0ibTMyNC4xIDE1NS42OWMwLTU2LjMyMy01My42OS0xMDEuOTgtMTE5LjkyLTEwMS45OHMtMTE5LjkyIDQ1LjY1OC0xMTkuOTIgMTAxLjk4IiBmaWxsPSIjZmZmIiBzdHJva2U9IiMzMzAiIHN0cm9rZS1taXRlcmxpbWl0PSIxMCIgc3R5bGU9ImZpbGw6I2ZmZiIvPjxwYXRoIGNsYXNzPSJjbHMtMiIgZD0ibTM0OS42NCAxNTguMi03My44NjYgMTUzLjI1aC0yMTAuNTdsLTIzLjY2MS0xNTMuMjV6IiBmaWxsPSIjZjAwIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIHN0cm9rZT0iIzMzMCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgc3R5bGU9ImZpbGw6I2YwMCIvPjwvZz48ZyBpZD0iTGlnaHQiIHRyYW5zZm9ybT0ibWF0cml4KC4wODU0MDIgMCAwIC4wODU0MDIgMy4zNzU3IDYuNjEzNCkiIGZpbGw9IiNjY2MiPjxjaXJjbGUgY2xhc3M9ImNscy0xMCIgY3g9IjE5NC41IiBjeT0iMjA2LjM5IiByPSIxNy4zOCIgZmlsbD0iI2RkZCIgc3Ryb2tlPSIjMzMwIi8+PC9nPjxnIGlkPSJsZWZ0LWV5ZSIgdHJhbnNmb3JtPSJtYXRyaXgoLjA4NTQwMiAwIDAgLjA4NTQwMiAzLjEyMjEgLjE1NjQzKSI+PGNpcmNsZSBjbGFzcz0iY2xzLTUiIGN4PSIyNzAuMiIgY3k9IjExMS45OCIgcj0iMzIuMDIiLz48Y2lyY2xlIGNsYXNzPSJjbHMtMSIgY3g9IjI3MC4yIiBjeT0iMTExLjk4IiByPSIyMC45MSIvPjwvZz48ZyBpZD0icmlnaHQtZXllIiB0cmFuc2Zvcm09Im1hdHJpeCguMDg1NDAyIDAgMCAuMDg1NDAyIDMuNzk3NCAtLjE1MDgyKSI+PGNpcmNsZSBjbGFzcz0iY2xzLTUiIGN4PSIxMTkuOCIgY3k9IjExMS45OCIgcj0iMzIuMDIiLz48Y2lyY2xlIGNsYXNzPSJjbHMtMSIgY3g9IjExOS44IiBjeT0iMTExLjk4IiByPSIyMC45MSIvPjwvZz48ZyB0cmFuc2Zvcm09Im1hdHJpeCguMDYyMzEyIDAgMCAuMDk2NDQzIDUuNzg5NiAtMi45MTgxKSIgc3Ryb2tlPSIjMzMwIj48cmVjdCBjbGFzcz0iY2xzLTciIHg9IjYuNzA5NSIgeT0iMjYxLjU2IiB3aWR0aD0iNjIuMDQiIGhlaWdodD0iMzQuNjM3IiBzdHJva2UtbWl0ZXJsaW1pdD0iMTAiIHN0cm9rZS13aWR0aD0iNy43ODI4cHgiLz48ZyBpZD0id2hlZWwiIHRyYW5zZm9ybT0ibWF0cml4KC44NjY0MiAwIDAgMS4xMjU5IC0xMi45NTYgLTM5LjM5MSkiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgc3Ryb2tlLW1pdGVybGltaXQ9IjAiPjxlbGxpcHNlIHRyYW5zZm9ybT0ibWF0cml4KC45OTkxIC4wNDI0MSAtLjE4NzU5IC45ODIyNSAwIDApIiBjeD0iODUuNzg1IiBjeT0iMjg0LjAyIiByeD0iNTIuMzgxIiByeT0iNzEuNTc1IiBzdHJva2Utd2lkdGg9IjcuMzI3OSIvPjxlbGxpcHNlIHRyYW5zZm9ybT0ibWF0cml4KC45OTQ4MyAuMTAxNTYgLS4yNzM5NSAuOTYxNzQgMCAwKSIgY3g9IjEwNi40MSIgY3k9IjI4Mi42MiIgcng9IjM0LjEzOCIgcnk9IjYyLjA0IiBmaWxsPSIjZmZmIiBzdHJva2Utd2lkdGg9IjUuNTA3NyIvPjxlbGxpcHNlIHRyYW5zZm9ybT0ibWF0cml4KC45OTgyIC4wNjAwMzYgLS4xMzM1OCAuOTkxMDQgMCAwKSIgY3g9IjY2LjEwOSIgY3k9IjI4My43NyIgcng9IjE0LjEzIiByeT0iMjcuMDg5IiBmaWxsPSIjMzMwIiBzdHJva2Utd2lkdGg9IjIuMzQxNCIvPjxwYXRoIGQ9Im0zOC43MDQgMzI4LjI4LTE4LjEzNC05NC4yM3oiIGZpbGw9IiNmZmYiIHN0cm9rZS13aWR0aD0iNC45MTg4Ii8+PHBhdGggZD0ibTY0LjU1OCAyODIuOTMtNzUuMTM1LTAuNjIyOTh6IiBmaWxsPSIjZmZmIiBzdHJva2Utd2lkdGg9IjQuNTI5Ii8+PHBhdGggZD0ibS01LjAxMjcgMzI5LjgxIDY1LjM1LTk0Ljc3M3oiIGZpbGw9IiNmZmYiIHN0cm9rZS13aWR0aD0iNS4zNjE1Ii8+PC9nPjwvZz48L3N2Zz4K';

/**
 * Class for the new blocks in Scratch 3.0
 * 新しいブロックを生成するためのクラス
 */
class Scratch3RoboRJr {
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
        this._robodevice = this._manager.getOrCreateSingleDevice(CommonConstants.EXTENSION_ID_JR);
        // this._robodevice = new RoboRatch(
        //     this.runtime,
        //     Constants.EXTENSION_ID_JR
        // );
    }

    /**
     * 拡張ブロックの設定
     * @returns {object} metadata for this extension and its blocks.
     * @memberof Scratch3RoboRJr
     */
    getInfo () {
        return {
            id: CommonConstants.EXTENSION_ID_JR,
            name: formatMessage({
                id: 'roboratch.block.title.jr',
                default: 'Roboratch.Jr',
                description: 'show block list name'
            }),
            menuIconURI: menuIconURI,
            blockIconURI: blockIconURI,
            showStatusButton: true,
            color1: '#483d8b', // darkslateblue ブロックの色
            color2: '#1e90ff', // dodgerblue 選択メニューの色
            color3: '#000080', // navy 枠線

            blocks: [
                // 記述順でブロックリストに表示される
                {
                    // おはなしブロック用
                    opcode: 'makeCmdVoice',
                    blockType: BlockType.COMMAND,
                    // text: 'おはなし [TEXT]',
                    text: formatMessage({
                        id: 'roboratch.block.speak',
                        default: 'Speak [TEXT]',
                        description: 'when speak Roboratch '
                    }),
                    arguments: {
                        TEXT: {
                            type: ArgumentType.STRING,
                            defaultValue: 'roboracchide_su.'
                        }
                    }
                },
                // {
                //     // おはなしブロック用
                //     opcode: 'speakGreeting',
                //     blockType: BlockType.COMMAND,
                //     // text: 'あいさつ [TEXT]',
                //     text: formatMessage({
                //         id: 'roboratch.block.speak.greeting',
                //         default: 'Speak1 [TEXT]',
                //         description: 'when speak Roboratch '
                //     }),
                //     arguments: {
                //         TEXT: {
                //             type: ArgumentType.STRING,
                //             menu: 'greetingMenu'
                //         }
                //     }
                // },
                // {
                //     // おはなしブロック用
                //     opcode: 'speakRockPaperScissors',
                //     blockType: BlockType.COMMAND,
                //     // text: 'じゃんけん [TEXT]',
                //     text: formatMessage({
                //         id: 'roboratch.block.speak.rps',
                //         default: 'Speak2[TEXT]',
                //         description: 'when speak Roboratch '
                //     }),
                //     arguments: {
                //         TEXT: {
                //             type: ArgumentType.STRING,
                //             menu: 'rockPaperScissorsMenu'
                //         }
                //     }
                // },
                // {
                //     // おはなしブロック用
                //     opcode: 'speakColorName',
                //     blockType: BlockType.COMMAND,
                //     // text: '色の名前 [TEXT]',
                //     text: formatMessage({
                //         id: 'roboratch.block.speak.color',
                //         default: 'Speak3[TEXT]',
                //         description: 'when speak Roboratch '
                //     }),
                //     arguments: {
                //         TEXT: {
                //             type: ArgumentType.STRING,
                //             menu: 'speakColorMenu'
                //         }
                //     }
                // },
                // {
                //     // おはなしブロック用
                //     opcode: 'makeCmdVoice',
                //     blockType: BlockType.COMMAND,
                //     // text: 'おはなし [TEXT]',
                //     text: formatMessage({
                //         id: 'roboratch.block.speak',
                //         default: 'Speak [TEXT]',
                //         description: 'when speak Roboratch '
                //     }),
                //     arguments: {
                //         TEXT: {
                //             type: ArgumentType.STRING,
                //             defaultValue: 'roboracchide_su.'
                //         }
                //     }
                // },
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
                    // 右タイヤ
                    opcode: 'rightTire',
                    blockType: BlockType.COMMAND,
                    // text: '右タイヤ 向き[DIRECTION] パワー[POWER]',
                    text: formatMessage({
                        id: 'roboratch.jr.block.tire.right',
                        default: 'Right tire [DIRECTION] POWER[POWER]',
                        description: 'when rotate right Tire for Roboratch Jr.'
                    }),
                    arguments: {
                        DIRECTION: {
                            type: ArgumentType.STRING,
                            defaultValue:
                                MotorConstants.TIRE_PARTS_DIRECTION.FORWARD,
                            menu: 'partsTireDirectionMenu'
                        },
                        POWER: {
                            type: ArgumentType.STRING,
                            defaultValue: MotorConstants.PARTS_SPEED.NORMAL,
                            menu: 'partsTirePowerMenu'
                        }
                    }
                },
                {
                    // 左タイヤ
                    opcode: 'leftTire',
                    blockType: BlockType.COMMAND,
                    // text: '左タイヤ 向き[DIRECTION] パワー[POWER]',
                    text: formatMessage({
                        id: 'roboratch.jr.block.tire.left',
                        default: 'Left tire [DIRECTION] POWER[POWER]',
                        description: 'when rotate Left Tire for Roboratch Jr.'
                    }),
                    arguments: {
                        DIRECTION: {
                            type: ArgumentType.STRING,
                            defaultValue:
                                MotorConstants.TIRE_PARTS_DIRECTION.FORWARD,
                            menu: 'partsTireDirectionMenu'
                        },
                        POWER: {
                            type: ArgumentType.STRING,
                            defaultValue: MotorConstants.PARTS_SPEED.NORMAL,
                            menu: 'partsTirePowerMenu'
                        }
                    }
                },
                '---',
                {
                    // タイヤ
                    opcode: 'tireAdvance',
                    blockType: BlockType.COMMAND,
                    // text: '[MNO] パワー[POWER]',
                    text: formatMessage({
                        id: 'roboratch.jr.block.tire.advance',
                        default: '[MNO] POWER[POWER]',
                        description: 'when rotate Tire for Roboratch Jr.'
                    }),
                    arguments: {
                        MNO: {
                            type: ArgumentType.STRING,
                            defaultValue: MotorConstants.JR_PARTS.RIGHT_TIRE,
                            menu: 'partsNoMenu'
                        },
                        POWER: {
                            type: ArgumentType.STRING,
                            defaultValue: MotorConstants.PARTS_SPEED.NORMAL,
                            menu: 'partsTirePowerMenuAdvance'
                        }
                    }
                },
                '---',
                {
                    // 距離測定用ブロック
                    opcode: 'makeCmdMeasureDistance',
                    blockType: BlockType.COMMAND,
                    // text: '距離測定'
                    text: formatMessage({
                        id: 'roboratch.block.distance',
                        default: 'Distance Measurement',
                        description: 'when measure distance from Roboratch'
                    })
                },
                {
                    // 距離格納用変数
                    opcode: 'readDistance',
                    blockType: BlockType.REPORTER,
                    // text: '距離の値'
                    text: formatMessage({
                        id: 'roboratch.block.distance.value',
                        default: 'Distance Value',
                        description: 'when get distance value from Roboratch'
                    })
                },
                {
                    // 距離格納用変数
                    opcode: 'readTrackLeft',
                    blockType: BlockType.REPORTER,
                    text: 'TrackLeft'
                    // text: '距離の値'
                    // text: formatMessage({
                    //     id: 'roboratch.block.distance.value',
                    //     default: 'Distance Value',
                    //     description: 'when get distance value from Roboratch'
                    // })
                },
                {
                    // 距離格納用変数
                    opcode: 'readTrackRight',
                    blockType: BlockType.REPORTER,
                    text: 'TrackRight'
                    // text: '距離の値'
                    // text: formatMessage({
                    //     id: 'roboratch.block.distance.value',
                    //     default: 'Distance Value',
                    //     description: 'when get distance value from Roboratch'
                    // })
                }

            ],
            menus: {
                colorListMenu: {
                    items: LedMenu.getColorCodeMenu()
                },
                partsTireDirectionMenu: {
                    items: MotorMenu.getTireDirectionMenu()
                },
                partsTirePowerMenu: {
                    items: MotorMenu.getTirePowerMenu()
                },
                partsTirePowerMenuAdvance: {
                    acceptReporters: true,
                    items: MotorMenu.getTireAdvancePowerMenu()
                },
                partsNoMenu: {
                    items: MotorMenu.getTirePartsMenu()
                }
            }
        };
    }

    /**
     * 発声文字列生成、指示用 #Vコマンド生成
     * @param {object} args TEXT:発声文字列
     * @param {object} util - the utility object provided by the Scratch runtime.
     * @memberof Scratch3Roboratch
     */
    async makeCmdVoice (args, util) {
        const roboDevice = this._manager.resolveRobot(util);
        const cmdStr = RoboMakeCommand.makeCmdVoice(args.TEXT);
        if (cmdStr === null){
            return;
        }

        await roboDevice.send(cmdStr);
        console.log(`${roboDevice.deviceName}:音声コマンドの指示をしました。: ${cmdStr}\n`);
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
    // 右タイヤ用
    async rightTire (args, util) {
        const roboDevice = this._manager.resolveRobot(util);

        console.log(`${roboDevice.deviceName}:右タイヤ:${args.DIRECTION} ${args.POWER}\n`);
        const cmdStr = RoboMakeCommand.makeCmdTire(MotorConstants.JR_PARTS.RIGHT_TIRE, args.DIRECTION, args.POWER);
        await roboDevice.send(cmdStr);
        console.log(`サーボを動作させるコマンドの指示しました。: ${cmdStr}\n`);
        return;
    }
    // 左タイヤ用
    async leftTire (args, util) {
        const roboDevice = this._manager.resolveRobot(util);
        console.log(`${roboDevice.deviceName}:左タイヤ:${args.DIRECTION} ${args.POWER}\n`);
        const cmdStr = RoboMakeCommand.makeCmdTire(
            MotorConstants.JR_PARTS.LEFT_TIRE, args.DIRECTION, args.POWER);
        await roboDevice.send(cmdStr);
        console.log(`サーボを動作させるコマンドの指示しました。: ${cmdStr}\n`);
        return;

    }

    async tireAdvance (args, util) {
        const roboDevice = this._manager.resolveRobot(util);
        console.log(`${roboDevice.deviceName}:タイヤ:${args.MNO} : ${args.POWER}\n`);
        let direction = MotorConstants.TIRE_PARTS_DIRECTION.FORWARD;

        // マイナス値も受け付けるので、マイナス値の場合後向きで設定
        if (args.POWER < 0) {
            direction = MotorConstants.TIRE_PARTS_DIRECTION.BACK;
        }
        // await this._makeCmdTire(args.MNO, direction, Math.abs(args.POWER), roboDevice);
        const cmdStr = RoboMakeCommand.makeCmdTire(args.MNO, direction, Math.abs(args.POWER));
        await roboDevice.send(cmdStr);
        console.log(`サーボを動作させるコマンドの指示しました。: ${cmdStr}\n`);
        return;
    }

    /**
     * 距離測定指示用 #Sコマンド生成
     * @param {*} _  - unused
     * @param {*} util - the utility object provided by the Scratch runtime
     * @memberof Scratch3RoboratchJr
     */
    async makeCmdMeasureDistance (_, util) {
        const roboDevice = this._manager.resolveRobot(util);
        const cmdStr = '#S';
        // this.writeCommandByBle(cmdStr);
        await roboDevice.send(cmdStr);
        console.log(`${roboDevice.deviceName}:距離センサーを始動しました。: ${cmdStr}\n`);
        return;
    }

    /**
     * 距離の値取得用
     * @param {*} _  - unused
     * @param {*} util - the utility object provided by the Scratch runtime
     * @returns {number} 距離の値
     * @memberof Scratch3RoboratchJr
     */
    readDistance (_, util) {
        const roboDevice = this._manager.resolveRobot(util);
        return roboDevice.ultrasonic.latest;
        // return roboDevice.readDistance();
    }

    readTrackLeft (_, util) {
        const roboDevice = this._manager.resolveRobot(util);
        return roboDevice.trackerLeft.latest;
        // return roboDevice.readDistance();
    }

    readTrackRight (_, util) {
        const roboDevice = this._manager.resolveRobot(util);
        return roboDevice.trackerRight.latest;
        // return roboDevice.readDistance();
    }
}
module.exports = Scratch3RoboRJr;
