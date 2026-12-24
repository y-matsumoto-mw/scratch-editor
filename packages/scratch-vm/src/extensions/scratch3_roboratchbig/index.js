const formatMessage = require('format-message'); // 多言語対応用
const ArgumentType = require('../../extension-support/argument-type.js');
const BlockType = require('../../extension-support/block-type.js');
const {CommonConstants, MotorConstants} = require('../roboratch_lib/constants.js'); // RoboRatch用定数クラス
// const RoboRatch = require('../roboratch_lib/roboratch.js');
const MotorMenu = require('../roboratch_lib/menu/motor_menu');
const RoboRatchManager = require('../roboratch_lib/roboratch_manager.js');
const RoboMakeCommand = require('../roboratch_lib/roboratch_make_command.js');
const RoboValid = require('../roboratch_lib/roboratch_validation.js');


/**
 * Icon svg to be displayed at the left edge of each extension block, encoded as a data URI.
 * 拡張機能を使用するプログラム画面の各ブロックの先頭に表示するアイコン
 * @type {string}
 */
// const blockIconURI = require('./icon-big.svg');
// eslint-disable-next-line max-len
const blockIconURI = 'data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9Im5vIj8+CjxzdmcKICAgaWQ9IkRlY2FSYXRjaCIKICAgd2lkdGg9IjM5Ljk5OTk2OSIKICAgaGVpZ2h0PSIzOS40Njk2MzUiCiAgIHZpZXdCb3g9IjAgMCA0MC4wMDAzMzkgMzkuNDciCiAgIHZlcnNpb249IjEuMSIKICAgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIgogICB4bWxuczpzdmc9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIgogICB4bWxuczpyZGY9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkvMDIvMjItcmRmLXN5bnRheC1ucyMiCiAgIHhtbG5zOmNjPSJodHRwOi8vY3JlYXRpdmVjb21tb25zLm9yZy9ucyMiCiAgIHhtbG5zOmRjPSJodHRwOi8vcHVybC5vcmcvZGMvZWxlbWVudHMvMS4xLyI+CiAgPHRpdGxlCiAgICAgaWQ9InRpdGxlMSI+RGVjYVJhdGNoPC90aXRsZT4KICA8ZGVmcwogICAgIGlkPSJkZWZzMSI+CiAgICA8c3R5bGUKICAgICAgIGlkPSJzdHlsZTEiPgogICAgICAgICAgICAuY2xzLTF7ZmlsbDojMzMwO30uY2xzLTJ7c3Ryb2tlLWxpbmVqb2luOnJvdW5kO3N0cm9rZS13aWR0aDo0Ljg5cHg7fS5jbHMtMiwuY2xzLTMsLmNscy00e2ZpbGw6bm9uZTt9LmNscy0yLC5jbHMtMywuY2xzLTV7c3Ryb2tlOiMzMzA7fS5jbHMtMywuY2xzLTQsLmNscy02LC5jbHMtNSwuY2xzLTcsLmNscy04e3N0cm9rZS1taXRlcmxpbWl0OjEwO30uY2xzLTMsLmNscy02LC5jbHMtNSwuY2xzLTcsLmNscy04e3N0cm9rZS13aWR0aDo1cHg7fS5jbHMtNHtzdHJva2U6I2ZmMztzdHJva2UtbGluZWNhcDpyb3VuZDtzdHJva2Utd2lkdGg6MTBweDt9LmNscy02e2ZpbGw6IzIzMTgxNTt9LmNscy02LC5jbHMtNywuY2xzLTh7c3Ryb2tlOiM0MDIxMGY7fS5jbHMtOXtmaWxsOiNjMDA7fS5jbHMtNXtmaWxsOiNmZmY7fS5jbHMtMTB7ZmlsbDojZmYzO30uY2xzLTd7ZmlsbDojY2M5O30uY2xzLTh7ZmlsbDojZjhjMjg0O308L3N0eWxlPgogIDwvZGVmcz4KICA8ZwogICAgIGlkPSJsZWZ0LWxlZyIKICAgICB0cmFuc2Zvcm09Im1hdHJpeCgwLjA5OTU1OTQxLDAsMCwwLjEwMjY5NjA3LDAuNTg5Njk4NywwLjQ4MDk0NTAzKSI+CiAgICA8cmVjdAogICAgICAgY2xhc3M9ImNscy03IgogICAgICAgeD0iMjMyLjMxIgogICAgICAgeT0iMjg1LjIwMDAxIgogICAgICAgd2lkdGg9IjMyIgogICAgICAgaGVpZ2h0PSI4Ny41MTk5OTciCiAgICAgICBpZD0icmVjdDEiIC8+CiAgICA8cmVjdAogICAgICAgY2xhc3M9ImNscy02IgogICAgICAgeD0iMjE2LjIyIgogICAgICAgeT0iMzYxLjg2MDAyIgogICAgICAgd2lkdGg9Ijg1Ljk4OTk5OCIKICAgICAgIGhlaWdodD0iMjEuNzE5OTcxIgogICAgICAgaWQ9InJlY3QyIiAvPgogIDwvZz4KICA8ZwogICAgIGlkPSJyaWdodC1sZWciCiAgICAgdHJhbnNmb3JtPSJtYXRyaXgoMC4wOTk1NTk0MSwwLDAsMC4xMDI2OTYwNywwLjU4OTY5ODcsMC40ODA5NDUwMykiPgogICAgPHJlY3QKICAgICAgIGNsYXNzPSJjbHMtNyIKICAgICAgIHg9IjEyNS43NyIKICAgICAgIHk9IjI4NS4yMDAwMSIKICAgICAgIHdpZHRoPSIzMiIKICAgICAgIGhlaWdodD0iODcuNTE5OTk3IgogICAgICAgdHJhbnNmb3JtPSJyb3RhdGUoMTgwLDE0MS43NywzMjguOTYpIgogICAgICAgaWQ9InJlY3QzIiAvPgogICAgPHJlY3QKICAgICAgIGNsYXNzPSJjbHMtNiIKICAgICAgIHg9Ii0xNzMuODYiCiAgICAgICB5PSItMzgzLjU5IgogICAgICAgd2lkdGg9Ijg1Ljk4OTk5OCIKICAgICAgIGhlaWdodD0iMjEuNzQwMDQiCiAgICAgICB0cmFuc2Zvcm09InNjYWxlKC0xKSIKICAgICAgIGlkPSJyZWN0NCIgLz4KICA8L2c+CiAgPGcKICAgICBpZD0iYm9keS1jb2xvciIKICAgICB0cmFuc2Zvcm09Im1hdHJpeCgwLjA5OTU0OTU5LDAsMCwwLjEwODg4MTc3LDAuNTkxNjEzNTUsMC40MzIxNzIzMSkiCiAgICAgc3R5bGU9ImZpbGw6IzAwMDBmZjtzdHJva2U6IzQwMjEwZjtzdHJva2Utb3BhY2l0eToxIj4KICAgIDxwYXRoCiAgICAgICBjbGFzcz0iY2xzLTkiCiAgICAgICBkPSJNIDM0NC4yMywxNTcuNCAzNDQuMjEsMTU1LjY1NDkgNDUuNjksMTU3LjQgdiAwIEMgNDUuNjgsNzQuOTYgMTEyLjUxLDguMTMgMTk0Ljk1LDguMTMgYyA4Mi40NCwwIDE0OS4yNyw2Ni44MyAxNDkuMjcsMTQ5LjI3IHoiCiAgICAgICBpZD0icGF0aDQiCiAgICAgICBzdHlsZT0iZmlsbDojMDAwMGZmO3N0cm9rZTojNDAyMTBmO3N0cm9rZS1vcGFjaXR5OjEiIC8+CiAgPC9nPgogIDxnCiAgICAgaWQ9ImJvZHktbGluZSIKICAgICB0cmFuc2Zvcm09Im1hdHJpeCgwLjA5OTUwMDIsMCwwLDAuMTA5ODg3MjEsMC41MzQ1OTg4MiwwLjM2NzcxNTgyKSI+CiAgICA8cmVjdAogICAgICAgY2xhc3M9ImNscy02IgogICAgICAgeD0iLTM0My4yNzI3MSIKICAgICAgIHk9Ii0zMjIuNjk3NzUiCiAgICAgICB3aWR0aD0iMjk2LjIwNTg0IgogICAgICAgaGVpZ2h0PSIxNjcuNzkzNzIiCiAgICAgICB0cmFuc2Zvcm09InNjYWxlKC0xKSIKICAgICAgIGlkPSJyZWN0NC04IgogICAgICAgc3R5bGU9ImZpbGw6IzAwMDBmZjtmaWxsLW9wYWNpdHk6MTtzdHJva2U6IzQwMjEwZjtzdHJva2Utd2lkdGg6NS44MTg2OTtzdHJva2UtbWl0ZXJsaW1pdDoxMDtzdHJva2UtZGFzaGFycmF5Om5vbmUiIC8+CiAgICA8cGF0aAogICAgICAgY2xhc3M9ImNscy0zIgogICAgICAgZD0iTSAzNDQuOTAxNzksMTU3LjAyODUxIEMgMzQ0LjkwMTc5LDc0LjU4ODUxNCAyNzguMDcsNi40MiAxOTUuNjMsNi40MiAxMTMuMTksNi40MiA0Ni4zNiw3My4yNSA0Ni4zNiwxNTUuNjkiCiAgICAgICBpZD0icGF0aDUiIC8+CiAgICA8cGF0aAogICAgICAgY2xhc3M9ImNscy0zIgogICAgICAgZD0ibSAzMDguNDYxMiwxNTQuOTEzMzQgYyAwLC01OC41MjI4MjIgLTUwLjUxNTkxLC0xMDUuOTY0MzQ3IC0xMTIuODMxMiwtMTA1Ljk2NDM0NyAtNjIuMzE1MywwIC0xMTIuODMxMTk3LDQ3LjQ0MTUyNSAtMTEyLjgzMTE5NywxMDUuOTY0MzQ3IgogICAgICAgaWQ9InBhdGg1LTIiCiAgICAgICBzdHlsZT0iZmlsbDpub25lO3N0cm9rZTojMzMzMzAwO3N0cm9rZS13aWR0aDo1cHg7c3Ryb2tlLW1pdGVybGltaXQ6MTAiIC8+CiAgPC9nPgogIDxnCiAgICAgaWQ9IkxpZ2h0IgogICAgIHRyYW5zZm9ybT0ibWF0cml4KDAuMDk5NTU5NDEsMCwwLDAuMTAyNjk2MDcsMC41ODk2OTg3LDAuNDgwOTQ1MDMpIj4KICAgIDxjaXJjbGUKICAgICAgIGNsYXNzPSJjbHMtMTAiCiAgICAgICBjeD0iMTk0LjUiCiAgICAgICBjeT0iMjA2LjM5IgogICAgICAgcj0iMTcuMzc5OTk5IgogICAgICAgaWQ9ImNpcmNsZTYiIC8+CiAgICA8bGluZQogICAgICAgY2xhc3M9ImNscy00IgogICAgICAgeDE9IjE5NC41IgogICAgICAgeTE9IjE4MC40NCIKICAgICAgIHgyPSIxOTQuNSIKICAgICAgIHkyPSIxMzUuNSIKICAgICAgIGlkPSJsaW5lNiIgLz4KICAgIDxsaW5lCiAgICAgICBjbGFzcz0iY2xzLTQiCiAgICAgICB4MT0iMTc2LjE0OTk5IgogICAgICAgeTE9IjE4OC4wMzk5OSIKICAgICAgIHgyPSIxNDQuMzciCiAgICAgICB5Mj0iMTU2LjI1OTk5IgogICAgICAgaWQ9ImxpbmU3IiAvPgogICAgPGxpbmUKICAgICAgIGNsYXNzPSJjbHMtNCIKICAgICAgIHgxPSIxNjguNTUiCiAgICAgICB5MT0iMjA2LjM5IgogICAgICAgeDI9IjEyMy42MSIKICAgICAgIHkyPSIyMDYuMzkiCiAgICAgICBpZD0ibGluZTgiIC8+CiAgICA8bGluZQogICAgICAgY2xhc3M9ImNscy00IgogICAgICAgeDE9IjE3Ni4xNDk5OSIKICAgICAgIHkxPSIyMjQuNzQwMDEiCiAgICAgICB4Mj0iMTQ0LjM3IgogICAgICAgeTI9IjI1Ni41MTk5OSIKICAgICAgIGlkPSJsaW5lOSIgLz4KICAgIDxsaW5lCiAgICAgICBjbGFzcz0iY2xzLTQiCiAgICAgICB4MT0iMTk0LjUiCiAgICAgICB5MT0iMjMyLjM0IgogICAgICAgeDI9IjE5NC41IgogICAgICAgeTI9IjI3Ny4yOTAwMSIKICAgICAgIGlkPSJsaW5lMTAiIC8+CiAgICA8bGluZQogICAgICAgY2xhc3M9ImNscy00IgogICAgICAgeDE9IjIxMi44NTAwMSIKICAgICAgIHkxPSIyMjQuNzQwMDEiCiAgICAgICB4Mj0iMjQ0LjYzIgogICAgICAgeTI9IjI1Ni41MTk5OSIKICAgICAgIGlkPSJsaW5lMTEiIC8+CiAgICA8bGluZQogICAgICAgY2xhc3M9ImNscy00IgogICAgICAgeDE9IjIyMC40NSIKICAgICAgIHkxPSIyMDYuMzkiCiAgICAgICB4Mj0iMjY1LjM5MDAxIgogICAgICAgeTI9IjIwNi4zOSIKICAgICAgIGlkPSJsaW5lMTIiIC8+CiAgICA8bGluZQogICAgICAgY2xhc3M9ImNscy00IgogICAgICAgeDE9IjIxMi44NTAwMSIKICAgICAgIHkxPSIxODguMDM5OTkiCiAgICAgICB4Mj0iMjQ0LjYzIgogICAgICAgeTI9IjE1Ni4yNTk5OSIKICAgICAgIGlkPSJsaW5lMTMiIC8+CiAgPC9nPgogIDxnCiAgICAgaWQ9ImcyIgogICAgIHRyYW5zZm9ybT0ibWF0cml4KDAuMDk5NTU5NDEsMCwwLDAuMTAyNjk2MDcsMC42NDcyODgyMywwLjg4MzUxMzk2KSI+CiAgICA8cmVjdAogICAgICAgY2xhc3M9ImNscy03IgogICAgICAgeD0iLTQ1Ljc0NzAxNyIKICAgICAgIHk9IjE2MS42NDM1NCIKICAgICAgIHdpZHRoPSIyMS43MTk0MDIiCiAgICAgICBoZWlnaHQ9IjMxLjM5NjkyNyIKICAgICAgIGlkPSJzaG9sZGVyLTIiCiAgICAgICBzdHlsZT0iZmlsbDojY2NjYzk5O3N0cm9rZTojNDAyMTBmO3N0cm9rZS13aWR0aDo1cHg7c3Ryb2tlLW1pdGVybGltaXQ6MTAiCiAgICAgICB0cmFuc2Zvcm09InNjYWxlKC0xLDEpIiAvPgogICAgPHJlY3QKICAgICAgIGlkPSJyLWFybSIKICAgICAgIGNsYXNzPSJjbHMtOCIKICAgICAgIHg9Ii0zMS4zMzMyMSIKICAgICAgIHk9Ii0yOTUuNzczOTkiCiAgICAgICB3aWR0aD0iMjkuMTM5OTk5IgogICAgICAgaGVpZ2h0PSIxNDUuODciCiAgICAgICByeD0iMTQuNTciCiAgICAgICByeT0iMTQuNTciCiAgICAgICB0cmFuc2Zvcm09InJvdGF0ZSgxNzkuNzg1MikiCiAgICAgICBzdHlsZT0iZmlsbDojMDAwMGZmIiAvPgogIDwvZz4KICA8ZwogICAgIGlkPSJsZWZ0LWFybSIKICAgICB0cmFuc2Zvcm09Im1hdHJpeCgwLjA5OTU1OTQxLDAsMCwwLjEwMjY5NjA3LDAuNjQ3Mjg4MjMsMC44ODM1MTM5NikiPgogICAgPHJlY3QKICAgICAgIGNsYXNzPSJjbHMtNyIKICAgICAgIHg9Ii0zNjQuNzM1OTYiCiAgICAgICB5PSIxNTUuNTc5ODMiCiAgICAgICB3aWR0aD0iMjEuNzE5NDAyIgogICAgICAgaGVpZ2h0PSIzMS4zOTY5MjciCiAgICAgICBpZD0ic2hvbGRlciIKICAgICAgIHN0eWxlPSJmaWxsOiNjY2NjOTk7c3Ryb2tlOiM0MDIxMGY7c3Ryb2tlLXdpZHRoOjVweDtzdHJva2UtbWl0ZXJsaW1pdDoxMCIKICAgICAgIHRyYW5zZm9ybT0ic2NhbGUoLTEsMSkiIC8+CiAgICA8cmVjdAogICAgICAgaWQ9ImwtYXJtIgogICAgICAgY2xhc3M9ImNscy04IgogICAgICAgeD0iLTM4NC44OTQ4NyIKICAgICAgIHk9Ii0yOTcuNzQ0OSIKICAgICAgIHdpZHRoPSIyOS4xMzk5OTkiCiAgICAgICBoZWlnaHQ9IjE0NS44NyIKICAgICAgIHJ4PSIxNC41NyIKICAgICAgIHJ5PSIxNC41NyIKICAgICAgIHRyYW5zZm9ybT0icm90YXRlKDE3OS43ODUyKSIKICAgICAgIHN0eWxlPSJmaWxsOiMwMDAwZmY7c3Ryb2tlOiM0MDIxMGY7c3Ryb2tlLXdpZHRoOjVweDtzdHJva2UtbWl0ZXJsaW1pdDoxMCIgLz4KICA8L2c+CiAgPG1ldGFkYXRhCiAgICAgaWQ9Im1ldGFkYXRhMSI+CiAgICA8cmRmOlJERj4KICAgICAgPGNjOldvcmsKICAgICAgICAgcmRmOmFib3V0PSIiPgogICAgICAgIDxkYzp0aXRsZT5EZWNhUmF0Y2g8L2RjOnRpdGxlPgogICAgICA8L2NjOldvcms+CiAgICA8L3JkZjpSREY+CiAgPC9tZXRhZGF0YT4KPC9zdmc+Cg==';

/**
 * Icon svg to be displayed in the category menu, encoded as a data URI.
 * 拡張機能を使用するプログラム画面の「ブロック」欄に表示するメニューアイコン
 * @type {string}
 */
// const menuIconURI = require('./icon-big.svg');
// eslint-disable-next-line max-len
const menuIconURI = 'data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9Im5vIj8+CjxzdmcKICAgaWQ9IkRlY2FSYXRjaCIKICAgd2lkdGg9IjM5Ljk5OTk2OSIKICAgaGVpZ2h0PSIzOS40Njk2MzUiCiAgIHZpZXdCb3g9IjAgMCA0MC4wMDAzMzkgMzkuNDciCiAgIHZlcnNpb249IjEuMSIKICAgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIgogICB4bWxuczpzdmc9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIgogICB4bWxuczpyZGY9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkvMDIvMjItcmRmLXN5bnRheC1ucyMiCiAgIHhtbG5zOmNjPSJodHRwOi8vY3JlYXRpdmVjb21tb25zLm9yZy9ucyMiCiAgIHhtbG5zOmRjPSJodHRwOi8vcHVybC5vcmcvZGMvZWxlbWVudHMvMS4xLyI+CiAgPHRpdGxlCiAgICAgaWQ9InRpdGxlMSI+RGVjYVJhdGNoPC90aXRsZT4KICA8ZGVmcwogICAgIGlkPSJkZWZzMSI+CiAgICA8c3R5bGUKICAgICAgIGlkPSJzdHlsZTEiPgogICAgICAgICAgICAuY2xzLTF7ZmlsbDojMzMwO30uY2xzLTJ7c3Ryb2tlLWxpbmVqb2luOnJvdW5kO3N0cm9rZS13aWR0aDo0Ljg5cHg7fS5jbHMtMiwuY2xzLTMsLmNscy00e2ZpbGw6bm9uZTt9LmNscy0yLC5jbHMtMywuY2xzLTV7c3Ryb2tlOiMzMzA7fS5jbHMtMywuY2xzLTQsLmNscy02LC5jbHMtNSwuY2xzLTcsLmNscy04e3N0cm9rZS1taXRlcmxpbWl0OjEwO30uY2xzLTMsLmNscy02LC5jbHMtNSwuY2xzLTcsLmNscy04e3N0cm9rZS13aWR0aDo1cHg7fS5jbHMtNHtzdHJva2U6I2ZmMztzdHJva2UtbGluZWNhcDpyb3VuZDtzdHJva2Utd2lkdGg6MTBweDt9LmNscy02e2ZpbGw6IzIzMTgxNTt9LmNscy02LC5jbHMtNywuY2xzLTh7c3Ryb2tlOiM0MDIxMGY7fS5jbHMtOXtmaWxsOiNjMDA7fS5jbHMtNXtmaWxsOiNmZmY7fS5jbHMtMTB7ZmlsbDojZmYzO30uY2xzLTd7ZmlsbDojY2M5O30uY2xzLTh7ZmlsbDojZjhjMjg0O308L3N0eWxlPgogIDwvZGVmcz4KICA8ZwogICAgIGlkPSJsZWZ0LWxlZyIKICAgICB0cmFuc2Zvcm09Im1hdHJpeCgwLjA5OTU1OTQxLDAsMCwwLjEwMjY5NjA3LDAuNTg5Njk4NywwLjQ4MDk0NTAzKSI+CiAgICA8cmVjdAogICAgICAgY2xhc3M9ImNscy03IgogICAgICAgeD0iMjMyLjMxIgogICAgICAgeT0iMjg1LjIwMDAxIgogICAgICAgd2lkdGg9IjMyIgogICAgICAgaGVpZ2h0PSI4Ny41MTk5OTciCiAgICAgICBpZD0icmVjdDEiIC8+CiAgICA8cmVjdAogICAgICAgY2xhc3M9ImNscy02IgogICAgICAgeD0iMjE2LjIyIgogICAgICAgeT0iMzYxLjg2MDAyIgogICAgICAgd2lkdGg9Ijg1Ljk4OTk5OCIKICAgICAgIGhlaWdodD0iMjEuNzE5OTcxIgogICAgICAgaWQ9InJlY3QyIiAvPgogIDwvZz4KICA8ZwogICAgIGlkPSJyaWdodC1sZWciCiAgICAgdHJhbnNmb3JtPSJtYXRyaXgoMC4wOTk1NTk0MSwwLDAsMC4xMDI2OTYwNywwLjU4OTY5ODcsMC40ODA5NDUwMykiPgogICAgPHJlY3QKICAgICAgIGNsYXNzPSJjbHMtNyIKICAgICAgIHg9IjEyNS43NyIKICAgICAgIHk9IjI4NS4yMDAwMSIKICAgICAgIHdpZHRoPSIzMiIKICAgICAgIGhlaWdodD0iODcuNTE5OTk3IgogICAgICAgdHJhbnNmb3JtPSJyb3RhdGUoMTgwLDE0MS43NywzMjguOTYpIgogICAgICAgaWQ9InJlY3QzIiAvPgogICAgPHJlY3QKICAgICAgIGNsYXNzPSJjbHMtNiIKICAgICAgIHg9Ii0xNzMuODYiCiAgICAgICB5PSItMzgzLjU5IgogICAgICAgd2lkdGg9Ijg1Ljk4OTk5OCIKICAgICAgIGhlaWdodD0iMjEuNzQwMDQiCiAgICAgICB0cmFuc2Zvcm09InNjYWxlKC0xKSIKICAgICAgIGlkPSJyZWN0NCIgLz4KICA8L2c+CiAgPGcKICAgICBpZD0iYm9keS1jb2xvciIKICAgICB0cmFuc2Zvcm09Im1hdHJpeCgwLjA5OTU0OTU5LDAsMCwwLjEwODg4MTc3LDAuNTkxNjEzNTUsMC40MzIxNzIzMSkiCiAgICAgc3R5bGU9ImZpbGw6IzAwMDBmZjtzdHJva2U6IzQwMjEwZjtzdHJva2Utb3BhY2l0eToxIj4KICAgIDxwYXRoCiAgICAgICBjbGFzcz0iY2xzLTkiCiAgICAgICBkPSJNIDM0NC4yMywxNTcuNCAzNDQuMjEsMTU1LjY1NDkgNDUuNjksMTU3LjQgdiAwIEMgNDUuNjgsNzQuOTYgMTEyLjUxLDguMTMgMTk0Ljk1LDguMTMgYyA4Mi40NCwwIDE0OS4yNyw2Ni44MyAxNDkuMjcsMTQ5LjI3IHoiCiAgICAgICBpZD0icGF0aDQiCiAgICAgICBzdHlsZT0iZmlsbDojMDAwMGZmO3N0cm9rZTojNDAyMTBmO3N0cm9rZS1vcGFjaXR5OjEiIC8+CiAgPC9nPgogIDxnCiAgICAgaWQ9ImJvZHktbGluZSIKICAgICB0cmFuc2Zvcm09Im1hdHJpeCgwLjA5OTUwMDIsMCwwLDAuMTA5ODg3MjEsMC41MzQ1OTg4MiwwLjM2NzcxNTgyKSI+CiAgICA8cmVjdAogICAgICAgY2xhc3M9ImNscy02IgogICAgICAgeD0iLTM0My4yNzI3MSIKICAgICAgIHk9Ii0zMjIuNjk3NzUiCiAgICAgICB3aWR0aD0iMjk2LjIwNTg0IgogICAgICAgaGVpZ2h0PSIxNjcuNzkzNzIiCiAgICAgICB0cmFuc2Zvcm09InNjYWxlKC0xKSIKICAgICAgIGlkPSJyZWN0NC04IgogICAgICAgc3R5bGU9ImZpbGw6IzAwMDBmZjtmaWxsLW9wYWNpdHk6MTtzdHJva2U6IzQwMjEwZjtzdHJva2Utd2lkdGg6NS44MTg2OTtzdHJva2UtbWl0ZXJsaW1pdDoxMDtzdHJva2UtZGFzaGFycmF5Om5vbmUiIC8+CiAgICA8cGF0aAogICAgICAgY2xhc3M9ImNscy0zIgogICAgICAgZD0iTSAzNDQuOTAxNzksMTU3LjAyODUxIEMgMzQ0LjkwMTc5LDc0LjU4ODUxNCAyNzguMDcsNi40MiAxOTUuNjMsNi40MiAxMTMuMTksNi40MiA0Ni4zNiw3My4yNSA0Ni4zNiwxNTUuNjkiCiAgICAgICBpZD0icGF0aDUiIC8+CiAgICA8cGF0aAogICAgICAgY2xhc3M9ImNscy0zIgogICAgICAgZD0ibSAzMDguNDYxMiwxNTQuOTEzMzQgYyAwLC01OC41MjI4MjIgLTUwLjUxNTkxLC0xMDUuOTY0MzQ3IC0xMTIuODMxMiwtMTA1Ljk2NDM0NyAtNjIuMzE1MywwIC0xMTIuODMxMTk3LDQ3LjQ0MTUyNSAtMTEyLjgzMTE5NywxMDUuOTY0MzQ3IgogICAgICAgaWQ9InBhdGg1LTIiCiAgICAgICBzdHlsZT0iZmlsbDpub25lO3N0cm9rZTojMzMzMzAwO3N0cm9rZS13aWR0aDo1cHg7c3Ryb2tlLW1pdGVybGltaXQ6MTAiIC8+CiAgPC9nPgogIDxnCiAgICAgaWQ9IkxpZ2h0IgogICAgIHRyYW5zZm9ybT0ibWF0cml4KDAuMDk5NTU5NDEsMCwwLDAuMTAyNjk2MDcsMC41ODk2OTg3LDAuNDgwOTQ1MDMpIj4KICAgIDxjaXJjbGUKICAgICAgIGNsYXNzPSJjbHMtMTAiCiAgICAgICBjeD0iMTk0LjUiCiAgICAgICBjeT0iMjA2LjM5IgogICAgICAgcj0iMTcuMzc5OTk5IgogICAgICAgaWQ9ImNpcmNsZTYiIC8+CiAgICA8bGluZQogICAgICAgY2xhc3M9ImNscy00IgogICAgICAgeDE9IjE5NC41IgogICAgICAgeTE9IjE4MC40NCIKICAgICAgIHgyPSIxOTQuNSIKICAgICAgIHkyPSIxMzUuNSIKICAgICAgIGlkPSJsaW5lNiIgLz4KICAgIDxsaW5lCiAgICAgICBjbGFzcz0iY2xzLTQiCiAgICAgICB4MT0iMTc2LjE0OTk5IgogICAgICAgeTE9IjE4OC4wMzk5OSIKICAgICAgIHgyPSIxNDQuMzciCiAgICAgICB5Mj0iMTU2LjI1OTk5IgogICAgICAgaWQ9ImxpbmU3IiAvPgogICAgPGxpbmUKICAgICAgIGNsYXNzPSJjbHMtNCIKICAgICAgIHgxPSIxNjguNTUiCiAgICAgICB5MT0iMjA2LjM5IgogICAgICAgeDI9IjEyMy42MSIKICAgICAgIHkyPSIyMDYuMzkiCiAgICAgICBpZD0ibGluZTgiIC8+CiAgICA8bGluZQogICAgICAgY2xhc3M9ImNscy00IgogICAgICAgeDE9IjE3Ni4xNDk5OSIKICAgICAgIHkxPSIyMjQuNzQwMDEiCiAgICAgICB4Mj0iMTQ0LjM3IgogICAgICAgeTI9IjI1Ni41MTk5OSIKICAgICAgIGlkPSJsaW5lOSIgLz4KICAgIDxsaW5lCiAgICAgICBjbGFzcz0iY2xzLTQiCiAgICAgICB4MT0iMTk0LjUiCiAgICAgICB5MT0iMjMyLjM0IgogICAgICAgeDI9IjE5NC41IgogICAgICAgeTI9IjI3Ny4yOTAwMSIKICAgICAgIGlkPSJsaW5lMTAiIC8+CiAgICA8bGluZQogICAgICAgY2xhc3M9ImNscy00IgogICAgICAgeDE9IjIxMi44NTAwMSIKICAgICAgIHkxPSIyMjQuNzQwMDEiCiAgICAgICB4Mj0iMjQ0LjYzIgogICAgICAgeTI9IjI1Ni41MTk5OSIKICAgICAgIGlkPSJsaW5lMTEiIC8+CiAgICA8bGluZQogICAgICAgY2xhc3M9ImNscy00IgogICAgICAgeDE9IjIyMC40NSIKICAgICAgIHkxPSIyMDYuMzkiCiAgICAgICB4Mj0iMjY1LjM5MDAxIgogICAgICAgeTI9IjIwNi4zOSIKICAgICAgIGlkPSJsaW5lMTIiIC8+CiAgICA8bGluZQogICAgICAgY2xhc3M9ImNscy00IgogICAgICAgeDE9IjIxMi44NTAwMSIKICAgICAgIHkxPSIxODguMDM5OTkiCiAgICAgICB4Mj0iMjQ0LjYzIgogICAgICAgeTI9IjE1Ni4yNTk5OSIKICAgICAgIGlkPSJsaW5lMTMiIC8+CiAgPC9nPgogIDxnCiAgICAgaWQ9ImcyIgogICAgIHRyYW5zZm9ybT0ibWF0cml4KDAuMDk5NTU5NDEsMCwwLDAuMTAyNjk2MDcsMC42NDcyODgyMywwLjg4MzUxMzk2KSI+CiAgICA8cmVjdAogICAgICAgY2xhc3M9ImNscy03IgogICAgICAgeD0iLTQ1Ljc0NzAxNyIKICAgICAgIHk9IjE2MS42NDM1NCIKICAgICAgIHdpZHRoPSIyMS43MTk0MDIiCiAgICAgICBoZWlnaHQ9IjMxLjM5NjkyNyIKICAgICAgIGlkPSJzaG9sZGVyLTIiCiAgICAgICBzdHlsZT0iZmlsbDojY2NjYzk5O3N0cm9rZTojNDAyMTBmO3N0cm9rZS13aWR0aDo1cHg7c3Ryb2tlLW1pdGVybGltaXQ6MTAiCiAgICAgICB0cmFuc2Zvcm09InNjYWxlKC0xLDEpIiAvPgogICAgPHJlY3QKICAgICAgIGlkPSJyLWFybSIKICAgICAgIGNsYXNzPSJjbHMtOCIKICAgICAgIHg9Ii0zMS4zMzMyMSIKICAgICAgIHk9Ii0yOTUuNzczOTkiCiAgICAgICB3aWR0aD0iMjkuMTM5OTk5IgogICAgICAgaGVpZ2h0PSIxNDUuODciCiAgICAgICByeD0iMTQuNTciCiAgICAgICByeT0iMTQuNTciCiAgICAgICB0cmFuc2Zvcm09InJvdGF0ZSgxNzkuNzg1MikiCiAgICAgICBzdHlsZT0iZmlsbDojMDAwMGZmIiAvPgogIDwvZz4KICA8ZwogICAgIGlkPSJsZWZ0LWFybSIKICAgICB0cmFuc2Zvcm09Im1hdHJpeCgwLjA5OTU1OTQxLDAsMCwwLjEwMjY5NjA3LDAuNjQ3Mjg4MjMsMC44ODM1MTM5NikiPgogICAgPHJlY3QKICAgICAgIGNsYXNzPSJjbHMtNyIKICAgICAgIHg9Ii0zNjQuNzM1OTYiCiAgICAgICB5PSIxNTUuNTc5ODMiCiAgICAgICB3aWR0aD0iMjEuNzE5NDAyIgogICAgICAgaGVpZ2h0PSIzMS4zOTY5MjciCiAgICAgICBpZD0ic2hvbGRlciIKICAgICAgIHN0eWxlPSJmaWxsOiNjY2NjOTk7c3Ryb2tlOiM0MDIxMGY7c3Ryb2tlLXdpZHRoOjVweDtzdHJva2UtbWl0ZXJsaW1pdDoxMCIKICAgICAgIHRyYW5zZm9ybT0ic2NhbGUoLTEsMSkiIC8+CiAgICA8cmVjdAogICAgICAgaWQ9ImwtYXJtIgogICAgICAgY2xhc3M9ImNscy04IgogICAgICAgeD0iLTM4NC44OTQ4NyIKICAgICAgIHk9Ii0yOTcuNzQ0OSIKICAgICAgIHdpZHRoPSIyOS4xMzk5OTkiCiAgICAgICBoZWlnaHQ9IjE0NS44NyIKICAgICAgIHJ4PSIxNC41NyIKICAgICAgIHJ5PSIxNC41NyIKICAgICAgIHRyYW5zZm9ybT0icm90YXRlKDE3OS43ODUyKSIKICAgICAgIHN0eWxlPSJmaWxsOiMwMDAwZmY7c3Ryb2tlOiM0MDIxMGY7c3Ryb2tlLXdpZHRoOjVweDtzdHJva2UtbWl0ZXJsaW1pdDoxMCIgLz4KICA8L2c+CiAgPG1ldGFkYXRhCiAgICAgaWQ9Im1ldGFkYXRhMSI+CiAgICA8cmRmOlJERj4KICAgICAgPGNjOldvcmsKICAgICAgICAgcmRmOmFib3V0PSIiPgogICAgICAgIDxkYzp0aXRsZT5EZWNhUmF0Y2g8L2RjOnRpdGxlPgogICAgICA8L2NjOldvcms+CiAgICA8L3JkZjpSREY+CiAgPC9tZXRhZGF0YT4KPC9zdmc+Cg==';

/**
 * Class for the new blocks in Scratch 3.0
 * 新しいブロックを生成するためのクラス
 */
class Scratch3RoboRBig {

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
        // this._robodevice = new RoboRatch(this.runtime, Constants.EXTENSION_ID_BIG);
        this._robodevice = this._manager.getOrCreateSingleDevice(CommonConstants.EXTENSION_ID_BIG);

    }

    /**
     * 拡張ブロックの設定
     * @returns {object} metadata for this extension and its blocks.
     * @memberof Scratch3Roboratch
     */
    getInfo () {
        return {
            id: CommonConstants.EXTENSION_ID_BIG,
            name: formatMessage({
                id: 'roboratch.block.title.big',
                default: 'RoborBig',
                description: 'show block list name'
            }),
            menuIconURI: menuIconURI,
            blockIconURI: blockIconURI,
            showStatusButton: true,
            color1: '#00bfff', // deepskyblue ブロックの色
            color2: '#4169e1', // royal blue どこの色か不明
            color3: '#e6e6fa', // lavender 枠線

            blocks: [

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
            ],
            menus: {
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


}
module.exports = Scratch3RoboRBig;
