const formatMessage = require('format-message'); // 多言語対応用
const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const {
    CommonConstants,
    LedConstants,
    MotorConstants} = require('../roboratch_lib/constants'); // RoboRatch用定数クラス
const {LedMenu, MotorMenu} = require('../roboratch_lib/menu');
const RoboRatchManager = require('../roboratch_lib/roboratch_manager.js');
const RoboMakeCommand = require('../roboratch_lib/roboratch_make_command.js');
const RoboValid = require('../roboratch_lib/roboratch_validation.js');

/**
 * Icon svg to be displayed at the left edge of each extension block, encoded as a data URI.
 * 拡張機能を使用するプログラム画面の各ブロックの先頭に表示するアイコン
 * @type {string}
 */
// eslint-disable-next-line max-len
const blockIconURI = 'data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9Im5vIj8+CjxzdmcKICAgaWQ9IlJvYm9MaWdodCIKICAgd2lkdGg9IjM4OC44NTExNyIKICAgaGVpZ2h0PSIzODIuMTcwMDEiCiAgIHZpZXdCb3g9IjAgMCAzODguODUxMTcgMzgyLjE3MDAxIgogICB2ZXJzaW9uPSIxLjEiCiAgIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIKICAgeG1sbnM6c3ZnPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CiAgPGRlZnMKICAgICBpZD0iZGVmczEiPgogICAgPHN0eWxlCiAgICAgICBpZD0ic3R5bGUxIj4KICAgICAgICAgICAgLmNscy0xe2ZpbGw6IzMzMDt9LmNscy0ye3N0cm9rZS1saW5lam9pbjpyb3VuZDtzdHJva2Utd2lkdGg6NC44OXB4O30uY2xzLTIsLmNscy0zLC5jbHMtNHtmaWxsOm5vbmU7fS5jbHMtMiwuY2xzLTMsLmNscy01e3N0cm9rZTojMzMwO30uY2xzLTMsLmNscy00LC5jbHMtNiwuY2xzLTUsLmNscy03LC5jbHMtOHtzdHJva2UtbWl0ZXJsaW1pdDoxMDt9LmNscy0zLC5jbHMtNiwuY2xzLTUsLmNscy03LC5jbHMtOHtzdHJva2Utd2lkdGg6NXB4O30uY2xzLTR7c3Ryb2tlOiNmZjM7c3Ryb2tlLWxpbmVjYXA6cm91bmQ7c3Ryb2tlLXdpZHRoOjEwcHg7fS5jbHMtNntmaWxsOiMyMzE4MTU7fS5jbHMtNiwuY2xzLTcsLmNscy04e3N0cm9rZTojNDAyMTBmO30uY2xzLTl7ZmlsbDojYzAwO30uY2xzLTV7ZmlsbDojZmZmO30uY2xzLTEwe2ZpbGw6I2ZmMzt9LmNscy03e2ZpbGw6I2NjOTt9LmNscy04e2ZpbGw6I2Y4YzI4NDt9PC9zdHlsZT4KICA8L2RlZnM+CiAgPGcKICAgICBpZD0ibGVmdC1sZWciCiAgICAgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTAuNTc4NDUwNDQsLTMuOTIwMDAwMSkiPgogICAgPHJlY3QKICAgICAgIGNsYXNzPSJjbHMtNyIKICAgICAgIHg9IjIzMi4zMSIKICAgICAgIHk9IjI4NS4yMDAwMSIKICAgICAgIHdpZHRoPSIzMiIKICAgICAgIGhlaWdodD0iODcuNTE5OTk3IgogICAgICAgaWQ9InJlY3QxIiAvPgogICAgPHJlY3QKICAgICAgIGNsYXNzPSJjbHMtNiIKICAgICAgIHg9IjIxNi4yMiIKICAgICAgIHk9IjM0MC42NDk5OSIKICAgICAgIHdpZHRoPSI4NS45ODk5OTgiCiAgICAgICBoZWlnaHQ9IjQyLjkzIgogICAgICAgaWQ9InJlY3QyIiAvPgogIDwvZz4KICA8ZwogICAgIGlkPSJyaWdodC1sZWciCiAgICAgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTAuNTc4NDUwNDQsLTMuOTIwMDAwMSkiPgogICAgPHJlY3QKICAgICAgIGNsYXNzPSJjbHMtNyIKICAgICAgIHg9IjEyNS43NyIKICAgICAgIHk9IjI4NS4yMDAwMSIKICAgICAgIHdpZHRoPSIzMiIKICAgICAgIGhlaWdodD0iODcuNTE5OTk3IgogICAgICAgdHJhbnNmb3JtPSJyb3RhdGUoMTgwLDE0MS43NywzMjguOTYpIgogICAgICAgaWQ9InJlY3QzIiAvPgogICAgPHJlY3QKICAgICAgIGNsYXNzPSJjbHMtNiIKICAgICAgIHg9Ijg3Ljg2MDAwMSIKICAgICAgIHk9IjM0MC42NDk5OSIKICAgICAgIHdpZHRoPSI4NS45ODk5OTgiCiAgICAgICBoZWlnaHQ9IjQyLjkzIgogICAgICAgdHJhbnNmb3JtPSJyb3RhdGUoMTgwLDEzMC44NiwzNjIuMTIpIgogICAgICAgaWQ9InJlY3Q0IiAvPgogIDwvZz4KICA8ZwogICAgIGlkPSJib2R5LWNvbG9yIgogICAgIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0wLjU3ODQ1MDQ0LC0zLjkyMDAwMDEpIj4KICAgIDxwYXRoCiAgICAgICBjbGFzcz0iY2xzLTkiCiAgICAgICBkPSJNIDM0NC4yMywxNTcuNCAyOTcuNDgsMzA3LjgyIEggOTMuMzQgTCA0NS42OSwxNTcuNCBDIDQ1LjY4LDc0Ljk2IDExMi41MSw4LjEzIDE5NC45NSw4LjEzIGMgODIuNDQsMCAxNDkuMjcsNjYuODMgMTQ5LjI3LDE0OS4yNyB6IgogICAgICAgaWQ9InBhdGg0IiAvPgogIDwvZz4KICA8ZwogICAgIGlkPSJib2R5LWxpbmUiCiAgICAgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTAuNTc4NDUwNDQsLTMuOTIwMDAwMSkiPgogICAgPHBhdGgKICAgICAgIGNsYXNzPSJjbHMtMyIKICAgICAgIGQ9Ik0gMzQ0LjksMTU1LjY5IEMgMzQ0LjksNzMuMjUgMjc4LjA3LDYuNDIgMTk1LjYzLDYuNDIgMTEzLjE5LDYuNDIgNDYuMzYsNzMuMjUgNDYuMzYsMTU1LjY5IgogICAgICAgaWQ9InBhdGg1IiAvPgogICAgPHBhdGgKICAgICAgIGNsYXNzPSJjbHMtMyIKICAgICAgIGQ9Im0gMzA4LjQ2MTIsMTU0LjkxMzM0IGMgMCwtNTguNTIyODIyIC01MC41MTU5MSwtMTA1Ljk2NDM0NyAtMTEyLjgzMTIsLTEwNS45NjQzNDcgLTYyLjMxNTMsMCAtMTEyLjgzMTE5Nyw0Ny40NDE1MjUgLTExMi44MzExOTcsMTA1Ljk2NDM0NyIKICAgICAgIGlkPSJwYXRoNS0yIgogICAgICAgc3R5bGU9ImZpbGw6bm9uZTtzdHJva2U6IzMzMzMwMDtzdHJva2Utd2lkdGg6NXB4O3N0cm9rZS1taXRlcmxpbWl0OjEwIiAvPgogICAgPHBvbHlnb24KICAgICAgIGNsYXNzPSJjbHMtMiIKICAgICAgIHBvaW50cz0iNDYuMzYsMTU1LjY5IDM0NS4wNSwxNTUuNjkgMjk4LjE1LDMwNi4xMSA5NC4wMSwzMDYuMTEgIgogICAgICAgaWQ9InBvbHlnb241IiAvPgogIDwvZz4KICA8ZwogICAgIGlkPSJMaWdodCIKICAgICB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtMC41Nzg0NTA0NCwtMy45MjAwMDAxKSI+CiAgICA8Y2lyY2xlCiAgICAgICBjbGFzcz0iY2xzLTEwIgogICAgICAgY3g9IjE5NC41IgogICAgICAgY3k9IjIwNi4zOSIKICAgICAgIHI9IjE3LjM3OTk5OSIKICAgICAgIGlkPSJjaXJjbGU2IiAvPgogICAgPGxpbmUKICAgICAgIGNsYXNzPSJjbHMtNCIKICAgICAgIHgxPSIxOTQuNSIKICAgICAgIHkxPSIxODAuNDQiCiAgICAgICB4Mj0iMTk0LjUiCiAgICAgICB5Mj0iMTM1LjUiCiAgICAgICBpZD0ibGluZTYiIC8+CiAgICA8bGluZQogICAgICAgY2xhc3M9ImNscy00IgogICAgICAgeDE9IjE3Ni4xNDk5OSIKICAgICAgIHkxPSIxODguMDM5OTkiCiAgICAgICB4Mj0iMTQ0LjM3IgogICAgICAgeTI9IjE1Ni4yNTk5OSIKICAgICAgIGlkPSJsaW5lNyIgLz4KICAgIDxsaW5lCiAgICAgICBjbGFzcz0iY2xzLTQiCiAgICAgICB4MT0iMTY4LjU1IgogICAgICAgeTE9IjIwNi4zOSIKICAgICAgIHgyPSIxMjMuNjEiCiAgICAgICB5Mj0iMjA2LjM5IgogICAgICAgaWQ9ImxpbmU4IiAvPgogICAgPGxpbmUKICAgICAgIGNsYXNzPSJjbHMtNCIKICAgICAgIHgxPSIxNzYuMTQ5OTkiCiAgICAgICB5MT0iMjI0Ljc0MDAxIgogICAgICAgeDI9IjE0NC4zNyIKICAgICAgIHkyPSIyNTYuNTE5OTkiCiAgICAgICBpZD0ibGluZTkiIC8+CiAgICA8bGluZQogICAgICAgY2xhc3M9ImNscy00IgogICAgICAgeDE9IjE5NC41IgogICAgICAgeTE9IjIzMi4zNCIKICAgICAgIHgyPSIxOTQuNSIKICAgICAgIHkyPSIyNzcuMjkwMDEiCiAgICAgICBpZD0ibGluZTEwIiAvPgogICAgPGxpbmUKICAgICAgIGNsYXNzPSJjbHMtNCIKICAgICAgIHgxPSIyMTIuODUwMDEiCiAgICAgICB5MT0iMjI0Ljc0MDAxIgogICAgICAgeDI9IjI0NC42MyIKICAgICAgIHkyPSIyNTYuNTE5OTkiCiAgICAgICBpZD0ibGluZTExIiAvPgogICAgPGxpbmUKICAgICAgIGNsYXNzPSJjbHMtNCIKICAgICAgIHgxPSIyMjAuNDUiCiAgICAgICB5MT0iMjA2LjM5IgogICAgICAgeDI9IjI2NS4zOTAwMSIKICAgICAgIHkyPSIyMDYuMzkiCiAgICAgICBpZD0ibGluZTEyIiAvPgogICAgPGxpbmUKICAgICAgIGNsYXNzPSJjbHMtNCIKICAgICAgIHgxPSIyMTIuODUwMDEiCiAgICAgICB5MT0iMTg4LjAzOTk5IgogICAgICAgeDI9IjI0NC42MyIKICAgICAgIHkyPSIxNTYuMjU5OTkiCiAgICAgICBpZD0ibGluZTEzIiAvPgogIDwvZz4KICA8ZwogICAgIGlkPSJsZWZ0LWV5ZSIKICAgICB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtMC41Nzg0NTA0NCwtMy45MjAwMDAxKSI+CiAgICA8Y2lyY2xlCiAgICAgICBjbGFzcz0iY2xzLTUiCiAgICAgICBjeD0iMjcwLjIwMDAxIgogICAgICAgY3k9IjExMS45OCIKICAgICAgIHI9IjMyLjAyIgogICAgICAgaWQ9ImNpcmNsZTEzIiAvPgogICAgPGNpcmNsZQogICAgICAgY2xhc3M9ImNscy0xIgogICAgICAgY3g9IjI3MC4yMDAwMSIKICAgICAgIGN5PSIxMTEuOTgiCiAgICAgICByPSIyMC45MSIKICAgICAgIGlkPSJjaXJjbGUxNCIgLz4KICA8L2c+CiAgPGcKICAgICBpZD0icmlnaHQtZXllIgogICAgIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0wLjU3ODQ1MDQ0LC0zLjkyMDAwMDEpIj4KICAgIDxjaXJjbGUKICAgICAgIGNsYXNzPSJjbHMtNSIKICAgICAgIGN4PSIxMTkuOCIKICAgICAgIGN5PSIxMTEuOTgiCiAgICAgICByPSIzMi4wMiIKICAgICAgIGlkPSJjaXJjbGUxNSIgLz4KICAgIDxjaXJjbGUKICAgICAgIGNsYXNzPSJjbHMtMSIKICAgICAgIGN4PSIxMTkuOCIKICAgICAgIGN5PSIxMTEuOTgiCiAgICAgICByPSIyMC45MSIKICAgICAgIGlkPSJjaXJjbGUxNiIgLz4KICA8L2c+CiAgPHJlY3QKICAgICBpZD0ibGVmdC1hcm0iCiAgICAgY2xhc3M9ImNscy04IgogICAgIHg9IjIwMy4yNTA5OCIKICAgICB5PSIyODEuMjkxOSIKICAgICB3aWR0aD0iMjkuMTM5OTk5IgogICAgIGhlaWdodD0iMTQ1Ljg3IgogICAgIHJ4PSIxNC41NyIKICAgICByeT0iMTQuNTciCiAgICAgdHJhbnNmb3JtPSJyb3RhdGUoLTI1KSIgLz4KICA8cmVjdAogICAgIGlkPSJyaWdodC1hcm0iCiAgICAgY2xhc3M9ImNscy04IgogICAgIHg9Ii0xNDkuMTY0NDYiCiAgICAgeT0iLTI2Mi44MTg5NyIKICAgICB3aWR0aD0iMjkuMTM5OTk5IgogICAgIGhlaWdodD0iMTQ1Ljg3IgogICAgIHJ4PSIxNC41NyIKICAgICByeT0iMTQuNTciCiAgICAgdHJhbnNmb3JtPSJyb3RhdGUoLTE1NSkiIC8+Cjwvc3ZnPgo=';

/**
 * Icon svg to be displayed in the category menu, encoded as a data URI.
 * 拡張機能を使用するプログラム画面の「ブロック」欄に表示するメニューアイコン
 * @type {string}
 */
// eslint-disable-next-line max-len
const menuIconURI = 'data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9Im5vIj8+CjxzdmcKICAgaWQ9IlJvYm9MaWdodCIKICAgd2lkdGg9IjM4OC44NTExNyIKICAgaGVpZ2h0PSIzODIuMTcwMDEiCiAgIHZpZXdCb3g9IjAgMCAzODguODUxMTcgMzgyLjE3MDAxIgogICB2ZXJzaW9uPSIxLjEiCiAgIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIKICAgeG1sbnM6c3ZnPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CiAgPGRlZnMKICAgICBpZD0iZGVmczEiPgogICAgPHN0eWxlCiAgICAgICBpZD0ic3R5bGUxIj4KICAgICAgICAgICAgLmNscy0xe2ZpbGw6IzMzMDt9LmNscy0ye3N0cm9rZS1saW5lam9pbjpyb3VuZDtzdHJva2Utd2lkdGg6NC44OXB4O30uY2xzLTIsLmNscy0zLC5jbHMtNHtmaWxsOm5vbmU7fS5jbHMtMiwuY2xzLTMsLmNscy01e3N0cm9rZTojMzMwO30uY2xzLTMsLmNscy00LC5jbHMtNiwuY2xzLTUsLmNscy03LC5jbHMtOHtzdHJva2UtbWl0ZXJsaW1pdDoxMDt9LmNscy0zLC5jbHMtNiwuY2xzLTUsLmNscy03LC5jbHMtOHtzdHJva2Utd2lkdGg6NXB4O30uY2xzLTR7c3Ryb2tlOiNmZjM7c3Ryb2tlLWxpbmVjYXA6cm91bmQ7c3Ryb2tlLXdpZHRoOjEwcHg7fS5jbHMtNntmaWxsOiMyMzE4MTU7fS5jbHMtNiwuY2xzLTcsLmNscy04e3N0cm9rZTojNDAyMTBmO30uY2xzLTl7ZmlsbDojYzAwO30uY2xzLTV7ZmlsbDojZmZmO30uY2xzLTEwe2ZpbGw6I2ZmMzt9LmNscy03e2ZpbGw6I2NjOTt9LmNscy04e2ZpbGw6I2Y4YzI4NDt9PC9zdHlsZT4KICA8L2RlZnM+CiAgPGcKICAgICBpZD0ibGVmdC1sZWciCiAgICAgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTAuNTc4NDUwNDQsLTMuOTIwMDAwMSkiPgogICAgPHJlY3QKICAgICAgIGNsYXNzPSJjbHMtNyIKICAgICAgIHg9IjIzMi4zMSIKICAgICAgIHk9IjI4NS4yMDAwMSIKICAgICAgIHdpZHRoPSIzMiIKICAgICAgIGhlaWdodD0iODcuNTE5OTk3IgogICAgICAgaWQ9InJlY3QxIiAvPgogICAgPHJlY3QKICAgICAgIGNsYXNzPSJjbHMtNiIKICAgICAgIHg9IjIxNi4yMiIKICAgICAgIHk9IjM0MC42NDk5OSIKICAgICAgIHdpZHRoPSI4NS45ODk5OTgiCiAgICAgICBoZWlnaHQ9IjQyLjkzIgogICAgICAgaWQ9InJlY3QyIiAvPgogIDwvZz4KICA8ZwogICAgIGlkPSJyaWdodC1sZWciCiAgICAgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTAuNTc4NDUwNDQsLTMuOTIwMDAwMSkiPgogICAgPHJlY3QKICAgICAgIGNsYXNzPSJjbHMtNyIKICAgICAgIHg9IjEyNS43NyIKICAgICAgIHk9IjI4NS4yMDAwMSIKICAgICAgIHdpZHRoPSIzMiIKICAgICAgIGhlaWdodD0iODcuNTE5OTk3IgogICAgICAgdHJhbnNmb3JtPSJyb3RhdGUoMTgwLDE0MS43NywzMjguOTYpIgogICAgICAgaWQ9InJlY3QzIiAvPgogICAgPHJlY3QKICAgICAgIGNsYXNzPSJjbHMtNiIKICAgICAgIHg9Ijg3Ljg2MDAwMSIKICAgICAgIHk9IjM0MC42NDk5OSIKICAgICAgIHdpZHRoPSI4NS45ODk5OTgiCiAgICAgICBoZWlnaHQ9IjQyLjkzIgogICAgICAgdHJhbnNmb3JtPSJyb3RhdGUoMTgwLDEzMC44NiwzNjIuMTIpIgogICAgICAgaWQ9InJlY3Q0IiAvPgogIDwvZz4KICA8ZwogICAgIGlkPSJib2R5LWNvbG9yIgogICAgIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0wLjU3ODQ1MDQ0LC0zLjkyMDAwMDEpIj4KICAgIDxwYXRoCiAgICAgICBjbGFzcz0iY2xzLTkiCiAgICAgICBkPSJNIDM0NC4yMywxNTcuNCAyOTcuNDgsMzA3LjgyIEggOTMuMzQgTCA0NS42OSwxNTcuNCBDIDQ1LjY4LDc0Ljk2IDExMi41MSw4LjEzIDE5NC45NSw4LjEzIGMgODIuNDQsMCAxNDkuMjcsNjYuODMgMTQ5LjI3LDE0OS4yNyB6IgogICAgICAgaWQ9InBhdGg0IiAvPgogIDwvZz4KICA8ZwogICAgIGlkPSJib2R5LWxpbmUiCiAgICAgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTAuNTc4NDUwNDQsLTMuOTIwMDAwMSkiPgogICAgPHBhdGgKICAgICAgIGNsYXNzPSJjbHMtMyIKICAgICAgIGQ9Ik0gMzQ0LjksMTU1LjY5IEMgMzQ0LjksNzMuMjUgMjc4LjA3LDYuNDIgMTk1LjYzLDYuNDIgMTEzLjE5LDYuNDIgNDYuMzYsNzMuMjUgNDYuMzYsMTU1LjY5IgogICAgICAgaWQ9InBhdGg1IiAvPgogICAgPHBhdGgKICAgICAgIGNsYXNzPSJjbHMtMyIKICAgICAgIGQ9Im0gMzA4LjQ2MTIsMTU0LjkxMzM0IGMgMCwtNTguNTIyODIyIC01MC41MTU5MSwtMTA1Ljk2NDM0NyAtMTEyLjgzMTIsLTEwNS45NjQzNDcgLTYyLjMxNTMsMCAtMTEyLjgzMTE5Nyw0Ny40NDE1MjUgLTExMi44MzExOTcsMTA1Ljk2NDM0NyIKICAgICAgIGlkPSJwYXRoNS0yIgogICAgICAgc3R5bGU9ImZpbGw6bm9uZTtzdHJva2U6IzMzMzMwMDtzdHJva2Utd2lkdGg6NXB4O3N0cm9rZS1taXRlcmxpbWl0OjEwIiAvPgogICAgPHBvbHlnb24KICAgICAgIGNsYXNzPSJjbHMtMiIKICAgICAgIHBvaW50cz0iNDYuMzYsMTU1LjY5IDM0NS4wNSwxNTUuNjkgMjk4LjE1LDMwNi4xMSA5NC4wMSwzMDYuMTEgIgogICAgICAgaWQ9InBvbHlnb241IiAvPgogIDwvZz4KICA8ZwogICAgIGlkPSJMaWdodCIKICAgICB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtMC41Nzg0NTA0NCwtMy45MjAwMDAxKSI+CiAgICA8Y2lyY2xlCiAgICAgICBjbGFzcz0iY2xzLTEwIgogICAgICAgY3g9IjE5NC41IgogICAgICAgY3k9IjIwNi4zOSIKICAgICAgIHI9IjE3LjM3OTk5OSIKICAgICAgIGlkPSJjaXJjbGU2IiAvPgogICAgPGxpbmUKICAgICAgIGNsYXNzPSJjbHMtNCIKICAgICAgIHgxPSIxOTQuNSIKICAgICAgIHkxPSIxODAuNDQiCiAgICAgICB4Mj0iMTk0LjUiCiAgICAgICB5Mj0iMTM1LjUiCiAgICAgICBpZD0ibGluZTYiIC8+CiAgICA8bGluZQogICAgICAgY2xhc3M9ImNscy00IgogICAgICAgeDE9IjE3Ni4xNDk5OSIKICAgICAgIHkxPSIxODguMDM5OTkiCiAgICAgICB4Mj0iMTQ0LjM3IgogICAgICAgeTI9IjE1Ni4yNTk5OSIKICAgICAgIGlkPSJsaW5lNyIgLz4KICAgIDxsaW5lCiAgICAgICBjbGFzcz0iY2xzLTQiCiAgICAgICB4MT0iMTY4LjU1IgogICAgICAgeTE9IjIwNi4zOSIKICAgICAgIHgyPSIxMjMuNjEiCiAgICAgICB5Mj0iMjA2LjM5IgogICAgICAgaWQ9ImxpbmU4IiAvPgogICAgPGxpbmUKICAgICAgIGNsYXNzPSJjbHMtNCIKICAgICAgIHgxPSIxNzYuMTQ5OTkiCiAgICAgICB5MT0iMjI0Ljc0MDAxIgogICAgICAgeDI9IjE0NC4zNyIKICAgICAgIHkyPSIyNTYuNTE5OTkiCiAgICAgICBpZD0ibGluZTkiIC8+CiAgICA8bGluZQogICAgICAgY2xhc3M9ImNscy00IgogICAgICAgeDE9IjE5NC41IgogICAgICAgeTE9IjIzMi4zNCIKICAgICAgIHgyPSIxOTQuNSIKICAgICAgIHkyPSIyNzcuMjkwMDEiCiAgICAgICBpZD0ibGluZTEwIiAvPgogICAgPGxpbmUKICAgICAgIGNsYXNzPSJjbHMtNCIKICAgICAgIHgxPSIyMTIuODUwMDEiCiAgICAgICB5MT0iMjI0Ljc0MDAxIgogICAgICAgeDI9IjI0NC42MyIKICAgICAgIHkyPSIyNTYuNTE5OTkiCiAgICAgICBpZD0ibGluZTExIiAvPgogICAgPGxpbmUKICAgICAgIGNsYXNzPSJjbHMtNCIKICAgICAgIHgxPSIyMjAuNDUiCiAgICAgICB5MT0iMjA2LjM5IgogICAgICAgeDI9IjI2NS4zOTAwMSIKICAgICAgIHkyPSIyMDYuMzkiCiAgICAgICBpZD0ibGluZTEyIiAvPgogICAgPGxpbmUKICAgICAgIGNsYXNzPSJjbHMtNCIKICAgICAgIHgxPSIyMTIuODUwMDEiCiAgICAgICB5MT0iMTg4LjAzOTk5IgogICAgICAgeDI9IjI0NC42MyIKICAgICAgIHkyPSIxNTYuMjU5OTkiCiAgICAgICBpZD0ibGluZTEzIiAvPgogIDwvZz4KICA8ZwogICAgIGlkPSJsZWZ0LWV5ZSIKICAgICB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtMC41Nzg0NTA0NCwtMy45MjAwMDAxKSI+CiAgICA8Y2lyY2xlCiAgICAgICBjbGFzcz0iY2xzLTUiCiAgICAgICBjeD0iMjcwLjIwMDAxIgogICAgICAgY3k9IjExMS45OCIKICAgICAgIHI9IjMyLjAyIgogICAgICAgaWQ9ImNpcmNsZTEzIiAvPgogICAgPGNpcmNsZQogICAgICAgY2xhc3M9ImNscy0xIgogICAgICAgY3g9IjI3MC4yMDAwMSIKICAgICAgIGN5PSIxMTEuOTgiCiAgICAgICByPSIyMC45MSIKICAgICAgIGlkPSJjaXJjbGUxNCIgLz4KICA8L2c+CiAgPGcKICAgICBpZD0icmlnaHQtZXllIgogICAgIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0wLjU3ODQ1MDQ0LC0zLjkyMDAwMDEpIj4KICAgIDxjaXJjbGUKICAgICAgIGNsYXNzPSJjbHMtNSIKICAgICAgIGN4PSIxMTkuOCIKICAgICAgIGN5PSIxMTEuOTgiCiAgICAgICByPSIzMi4wMiIKICAgICAgIGlkPSJjaXJjbGUxNSIgLz4KICAgIDxjaXJjbGUKICAgICAgIGNsYXNzPSJjbHMtMSIKICAgICAgIGN4PSIxMTkuOCIKICAgICAgIGN5PSIxMTEuOTgiCiAgICAgICByPSIyMC45MSIKICAgICAgIGlkPSJjaXJjbGUxNiIgLz4KICA8L2c+CiAgPHJlY3QKICAgICBpZD0ibGVmdC1hcm0iCiAgICAgY2xhc3M9ImNscy04IgogICAgIHg9IjIwMy4yNTA5OCIKICAgICB5PSIyODEuMjkxOSIKICAgICB3aWR0aD0iMjkuMTM5OTk5IgogICAgIGhlaWdodD0iMTQ1Ljg3IgogICAgIHJ4PSIxNC41NyIKICAgICByeT0iMTQuNTciCiAgICAgdHJhbnNmb3JtPSJyb3RhdGUoLTI1KSIgLz4KICA8cmVjdAogICAgIGlkPSJyaWdodC1hcm0iCiAgICAgY2xhc3M9ImNscy04IgogICAgIHg9Ii0xNDkuMTY0NDYiCiAgICAgeT0iLTI2Mi44MTg5NyIKICAgICB3aWR0aD0iMjkuMTM5OTk5IgogICAgIGhlaWdodD0iMTQ1Ljg3IgogICAgIHJ4PSIxNC41NyIKICAgICByeT0iMTQuNTciCiAgICAgdHJhbnNmb3JtPSJyb3RhdGUoLTE1NSkiIC8+Cjwvc3ZnPgo=';

/**
 * Class for the new blocks in Scratch 3.0
 * 新しいブロックを生成するためのクラス
 */
class Scratch3Roboratch {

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
        // ロボラッチマネージャのインスタンスを取得
        this._manager = RoboRatchManager.getInstance(runtime);
        // ロボラッチとの通信処理を生成
        this._robodevice = this._manager.getOrCreateSingleDevice(CommonConstants.EXTENSION_ID);
    }

    /**
     * 拡張ブロックの設定
     * @returns {object} metadata for this extension and its blocks.
     * @memberof Scratch3Roboratch
     */
    getInfo () {
        return {
            id: CommonConstants.EXTENSION_ID,
            name: formatMessage({
                id: 'roboratch.block.title',
                default: 'Roboratch',
                description: 'show block list name'
            }),
            menuIconURI: menuIconURI,
            blockIconURI: blockIconURI,
            showStatusButton: true,
            color1: '#191970', // midnightblue ブロックの色
            color2: '#4169e1', // royal blue どこの色か不明
            color3: '#e6e6fa', // lavender 枠線

            blocks: [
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
                '---',
                {
                    // 頭、手、足、足首のパーツ用、数値入力で角度、速度指定
                    opcode: 'makeCmdBodyPartsAngleSpeed',
                    blockType: BlockType.COMMAND,
                    // text: '[MNO] [ANGLE]度 速さ[SPEED]ms',
                    text: formatMessage({
                        id: 'roboratch.block.parts.angle.speed',
                        default: '[MNO] [ANGLE]degrees interval[SPEED]ms',
                        description: 'when config to Roboratch for motors'
                    }),
                    arguments: {
                        MNO: {
                            type: ArgumentType.STRING,
                            defaultValue: MotorConstants.PARTS.HEAD,
                            menu: 'partsNoMenu'
                        },
                        ANGLE: {
                            type: ArgumentType.ANGLE,
                            defaultValue: 90
                        },
                        SPEED: {
                            type: ArgumentType.STRING,
                            defaultValue: MotorConstants.PARTS_SPEED.NORMAL,
                            menu: 'partsSpeedMenu'
                        }
                    }
                },
                '---',
                {
                    // LEDの点灯、消灯ブロック
                    opcode: 'ledStatus',
                    blockType: BlockType.COMMAND,
                    // text: 'ライト [STATUS]',
                    text: formatMessage({
                        id: 'roboratch.block.led',
                        default: 'LED [STATUS]',
                        description: 'when control light of Roboratch '
                    }),
                    arguments: {
                        STATUS: {
                            type: ArgumentType.STRING,
                            defaultValue: LedConstants.STATUS.ON,
                            menu: 'ledStatusMenu'
                        }
                    }
                },
                {
                    // 色指定 色名(赤、緑、青、全部)と数値で入力
                    opcode: 'ledColorBrightness',
                    blockType: BlockType.COMMAND,
                    // text: '色 [COLOR_NO] 明るさ [NUM]',
                    text: formatMessage({
                        id: 'roboratch.block.color.brightness',
                        default: 'Color [COLOR_NO] Brightness [NUM]',
                        description: 'when control light color of Roboratch '
                    }),
                    arguments: {
                        COLOR_NO: {
                            type: ArgumentType.STRING,
                            defaultValue: LedConstants.COLOR_TYPE.RED,
                            menu: 'ledColorMenu'
                        },
                        NUM: {
                            type: ArgumentType.NUMBER,
                            defaultValue: 0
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
                }
            ],
            menus: {
                ledStatusMenu: {
                    items: LedMenu.getLedStatusMenu()
                },
                ledColorMenu: {
                    items: LedMenu.getColorTypeMenu()
                },
                partsNoMenu: {
                    items: MotorMenu.getPartsMenu()
                },
                partsSpeedMenu: {
                    acceptReporters: true,
                    items: MotorMenu.getPartsSpeedMenu()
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
     * サーボの部品番号、角度、速度指示用 #Aコマンド生成
     * @param {*} args MNO:パーツ番号、ANGLE:角度、SPEED:速度
     * @param {*} util - the utility object provided by the Scratch runtime.
     * @memberof Scratch3Roboratch
     */
    async makeCmdBodyPartsAngleSpeed (args, util) {
        // 選択されているロボラッチの情報を取得
        const roboDevice = this._manager.resolveRobot(util);

        const cmdStr = RoboMakeCommand.makeCmdBodyPartsAngleSpeed(args.MNO, args.ANGLE, args.SPEED);

        await roboDevice.send(cmdStr);
        console.log(`サーボを動作させるコマンドの指示しました。: ${cmdStr}\n`);
    }


    /**
     * 距離測定指示用 #Sコマンド生成
     * @param {*} _  未使用
     * @param {*} util - the utility object provided by the Scratch runtime.
     * @memberof Scratch3Roboratch
     */
    async makeCmdMeasureDistance (_, util) {
        const roboDevice = this._manager.resolveRobot(util);
        // const cmdStr = '#S';
        const cmdStr = CommonConstants.COMMAND.DISTANCE;
        // this.writeCommandByBle(cmdStr);
        await roboDevice.send(cmdStr);
        console.log(`${roboDevice.deviceName}:距離センサーを始動しました。: ${cmdStr}\n`);
        return;
    }

    /**
     * 距離の値取得用
     * @param {*} _  未使用
     * @param {*} util - the utility object provided by the Scratch runtime.
     * @returns {number} 距離の値
     * @memberof Scratch3Roboratch
     */
    readDistance (_, util) {
        const roboDevice = this._manager.resolveRobot(util);
        // return this._robodevice.readDistance();
        return roboDevice.ultrasonic.latest;
    }


    /**
     * LEDの状態変更 つける・消すのブロック
     * @param {*} args STATUS:LEDの点灯、消灯
     * @param {*} util - the utility object provided by the Scratch runtime.
     * @memberof Scratch3Roboratch
     */
    async ledStatus (args, util){
        // 対象のロボラッチを取得
        const roboDevice = this._manager.resolveRobot(util);
        // 現状のRGBの値を取得
        let tempRgb = roboDevice.led.rgb;

        if (args.STATUS === LedConstants.STATUS.ON){
            // 点けるが選択された場合、現状の色が黒だったら、白をセット
            if (roboDevice.led.isBlack()){
                tempRgb = LedConstants.RGB_WHITE;
            }
        } else {
            tempRgb = LedConstants.RGB_BLACK;
        }
        // コマンドを生成
        const cmdStr = RoboMakeCommand.makeCmdLed(tempRgb);
        await roboDevice.send(cmdStr);
        console.log(`${roboDevice.deviceName}:LEDの色コマンドの指示をしました。: ${cmdStr}\n`);

        // ステータスは入力値、カラーコードは変更前を維持する
        if (roboDevice.led.isBlack()){
            // 前回黒だったら、ステータスは入力値、カラーコードは白をセット
            roboDevice.led.update(LedConstants.StatusToBoolean(args.STATUS), tempRgb);
        } else {
            // ステータスは入力値、カラーコードは変更前を維持する
            roboDevice.led.update(LedConstants.StatusToBoolean(args.STATUS), roboDevice.led.rgb);
        }
    }

    /**
     * LEDの色、明るさ指示用 #Cコマンド生成
     * @param {object} args COLOR_NO:リストで選択された値、NUM:入力値
     * @param {object} util - the utility object provided by the Scratch runtime.
     * @memberof Scratch3Roboratch
     */
    async ledColorBrightness (args, util) {
        const roboDevice = this._manager.resolveRobot(util);
        // あかるさに指定された数値を0～255の範囲に制限する
        const brightnum = RoboValid.validBrightness(Number(args.NUM));
        const tempRgb = roboDevice.led.getTempRGBFromBrightness(
            args.COLOR_NO,
            brightnum
        );
        // ledのステータス情報をセット
        // roboDevice.status.led.colorCode = code;
        // roboDevice.setStatusLed(code, roboDevice.status.led.status);

        if (roboDevice.led.isOn()){
            // LEDが点灯状態のときのみ、コマンドを生成
            // await this.sendLedCommand(tempRgb, roboDevice);
            const cmdStr = RoboMakeCommand.makeCmdLed(tempRgb);
            await roboDevice.send(cmdStr);
            console.log(`${roboDevice.deviceName}:LEDの色コマンドの指示をしました。: ${cmdStr}\n`);
        }
        roboDevice.led.update(roboDevice.led.status, tempRgb);
        if (roboDevice.led.isBlack()){
            // 黒色だったら、LEDの状態をOFFにする
            roboDevice.led.turnOff();
        }
    }

}
module.exports = Scratch3Roboratch;
