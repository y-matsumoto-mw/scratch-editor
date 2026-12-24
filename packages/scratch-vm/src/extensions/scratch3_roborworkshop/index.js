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
// eslint-disable-next-line max-len
const blockIconURI = 'data:image/svg+xml;base64,PHN2ZyBpZD0iUm9ib0xpZ2h0IiB3aWR0aD0iMzMuNzI0IiBoZWlnaHQ9IjMzLjE0NSIgZW5hYmxlLWJhY2tncm91bmQ9Im5ldyAwIDAgNDAgNDAiIHZlcnNpb249IjEuMSIgdmlld0JveD0iMCAwIDMzLjcyNCAzMy4xNDUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPlJvYm9SYXRjaDwvdGl0bGU+PGcgaWQ9ImxlZnQtbGVnXzFfIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtMy4xMzc4IC0zLjMxOTIpIiBzdHJva2U9IiM0MDIxMGYiIHN0cm9rZS1taXRlcmxpbWl0PSIxMCIgc3Ryb2tlLXdpZHRoPSIuNDMzNiI+PHJlY3QgeD0iMjMuMjM2IiB5PSIyNy43MTUiIHdpZHRoPSIyLjc3NSIgaGVpZ2h0PSI3LjU5MSIgZmlsbD0iI2NjOSIvPjxyZWN0IHg9IjIxLjg0MSIgeT0iMzIuNTI0IiB3aWR0aD0iNy40NTgiIGhlaWdodD0iMy43MjMiIGZpbGw9IiMyMzE4MTUiLz48L2c+PGcgaWQ9InJpZ2h0LWxlZ18xXyIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTMuMTM3OCAtMy4zMTkyKSIgc3Ryb2tlPSIjNDAyMTBmIiBzdHJva2UtbWl0ZXJsaW1pdD0iMTAiIHN0cm9rZS13aWR0aD0iLjQzMzYiPjxyZWN0IHg9IjEzLjk5NiIgeT0iMjcuNzE1IiB3aWR0aD0iMi43NzUiIGhlaWdodD0iNy41OTEiIGZpbGw9IiNjYzkiLz48cmVjdCB4PSIxMC43MDgiIHk9IjMyLjUyNCIgd2lkdGg9IjcuNDU4IiBoZWlnaHQ9IjMuNzIzIiBmaWxsPSIjMjMxODE1Ii8+PC9nPjxnIGlkPSJib2R5LWNvbG9yXzFfIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtMy4xMzc4IC0zLjMxOTIpIiBmaWxsPSIjMDBkNDAwIiBzdHlsZT0iZmlsbDojMDBlYmVhIj48cGF0aCBkPSJtMzIuOTQyIDE2LjYzLTQuMDU1IDEzLjA0NmgtMTcuNzA0bC00LjEzMy0xMy4wNDZjMC03LjE0OSA1Ljc5Ni0xMi45NDYgMTIuOTQ2LTEyLjk0NiA3LjE1IDFlLTMgMTIuOTQ2IDUuNzk3IDEyLjk0NiAxMi45NDZ6IiBmaWxsPSIjMDBkNDAwIiBzdHlsZT0iZmlsbDojMDBkNGQ0Ii8+PC9nPjxnIGlkPSJib2R5LWxpbmVfMV8iIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0zLjEzNzggLTMuMzE5MikiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzMzMCIgc3Ryb2tlLW1pdGVybGltaXQ9IjEwIj48cGF0aCBkPSJtMzMuMDAxIDE2LjQ4MmMwLTcuMTQ5LTUuNzk3LTEyLjk0Ni0xMi45NDYtMTIuOTQ2LTcuMTUgMC0xMi45NDYgNS43OTYtMTIuOTQ2IDEyLjk0NiIgc3Ryb2tlLXdpZHRoPSIuNDMzNiIvPjxwYXRoIGQ9Im0zMC4wODMgMTYuMjQ1YzAtNC40NTI1LTQuNDkwMy04LjA2My0xMC4wMjgtOC4wNjMtNS41MzgzIDAtMTAuMDI4IDMuNjA5OC0xMC4wMjggOC4wNjMiIHN0cm9rZS13aWR0aD0iLjQzMzYiLz48cG9seWdvbiBwb2ludHM9IjI4Ljk0NyAyOS41MjggMTEuMjQxIDI5LjUyOCA3LjEwOCAxNi40ODIgMzMuMDE0IDE2LjQ4MiIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgc3Ryb2tlLXdpZHRoPSIuNDIzOCIvPjwvZz48ZyBpZD0iTGlnaHRfMV8iIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0zLjEzNzggLTMuMzE5MikiPjxjaXJjbGUgY3g9IjE5Ljk1NyIgY3k9IjIwLjg4IiByPSIxLjUwNyIgZmlsbD0iI2FmZSIgc3R5bGU9ImZpbGw6I2YwZSIvPjxsaW5lIHgxPSIxOS45NTciIHgyPSIxOS45NTciIHkxPSIxOC42MjkiIHkyPSIxNC43MzEiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2FmZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbWl0ZXJsaW1pdD0iMTAiIHN0cm9rZS13aWR0aD0iLjg2NzMiIHN0eWxlPSJzdHJva2U6I2YwZSIvPjxsaW5lIHgxPSIxOC4zNjUiIHgyPSIxNS42MDkiIHkxPSIxOS4yODkiIHkyPSIxNi41MzMiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2FmZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbWl0ZXJsaW1pdD0iMTAiIHN0cm9rZS13aWR0aD0iLjg2NzMiIHN0eWxlPSJzdHJva2U6I2YwZSIvPjxsaW5lIHgxPSIxNy43MDYiIHgyPSIxMy44MDgiIHkxPSIyMC44OCIgeTI9IjIwLjg4IiBmaWxsPSJub25lIiBzdHJva2U9IiNhZmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLW1pdGVybGltaXQ9IjEwIiBzdHJva2Utd2lkdGg9Ii44NjczIiBzdHlsZT0ic3Ryb2tlOiNmMGUiLz48bGluZSB4MT0iMTguMzY1IiB4Mj0iMTUuNjA5IiB5MT0iMjIuNDcyIiB5Mj0iMjUuMjI5IiBmaWxsPSJub25lIiBzdHJva2U9IiNhZmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLW1pdGVybGltaXQ9IjEwIiBzdHJva2Utd2lkdGg9Ii44NjczIiBzdHlsZT0ic3Ryb2tlOiNmMGUiLz48bGluZSB4MT0iMTkuOTU3IiB4Mj0iMTkuOTU3IiB5MT0iMjMuMTMxIiB5Mj0iMjcuMDI5IiBmaWxsPSJub25lIiBzdHJva2U9IiNhZmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLW1pdGVybGltaXQ9IjEwIiBzdHJva2Utd2lkdGg9Ii44NjczIiBzdHlsZT0ic3Ryb2tlOiNmMGUiLz48bGluZSB4MT0iMjEuNTQ4IiB4Mj0iMjQuMzA1IiB5MT0iMjIuNDcyIiB5Mj0iMjUuMjI5IiBmaWxsPSJub25lIiBzdHJva2U9IiNhZmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLW1pdGVybGltaXQ9IjEwIiBzdHJva2Utd2lkdGg9Ii44NjczIiBzdHlsZT0ic3Ryb2tlOiNmMGUiLz48bGluZSB4MT0iMjIuMjA4IiB4Mj0iMjYuMTA1IiB5MT0iMjAuODgiIHkyPSIyMC44OCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjYWZlIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1taXRlcmxpbWl0PSIxMCIgc3Ryb2tlLXdpZHRoPSIuODY3MyIgc3R5bGU9InN0cm9rZTojZjBlIi8+PGxpbmUgeDE9IjIxLjU0OCIgeDI9IjI0LjMwNSIgeTE9IjE5LjI4OSIgeTI9IjE2LjUzMyIgZmlsbD0iI2FlZiIgc3Ryb2tlPSIjYWZlIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1taXRlcmxpbWl0PSIxMCIgc3Ryb2tlLXdpZHRoPSIuODY3MyIgc3R5bGU9InN0cm9rZTojZjBlIi8+PC9nPjxnIGlkPSJsZWZ0LWV5ZV8xXyIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTMuMTM3OCAtMy4zMTkyKSI+PGNpcmNsZSBjeD0iMjYuNTIyIiBjeT0iMTIuNjkyIiByPSIyLjc3NiIgZmlsbD0iI2ZmZiIgc3Ryb2tlPSIjMzMwIiBzdHJva2UtbWl0ZXJsaW1pdD0iMTAiIHN0cm9rZS13aWR0aD0iLjQzMzYiLz48Y2lyY2xlIGN4PSIyNi41MjIiIGN5PSIxMi42OTIiIHI9IjEuODEzIiBmaWxsPSIjMzMwIi8+PC9nPjxnIGlkPSJyaWdodC1leWVfMV8iIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0zLjEzNzggLTMuMzE5MikiPjxjaXJjbGUgY3g9IjEzLjQ3OCIgY3k9IjEyLjY5MiIgcj0iMi43NzciIGZpbGw9IiNmZmYiIHN0cm9rZT0iIzMzMCIgc3Ryb2tlLW1pdGVybGltaXQ9IjEwIiBzdHJva2Utd2lkdGg9Ii40MzM2Ii8+PGNpcmNsZSBjeD0iMTMuNDc4IiBjeT0iMTIuNjkyIiByPSIxLjgxMyIgZmlsbD0iIzMzMCIvPjwvZz48cGF0aCBpZD0ibGVmdC1hcm1fMV8iIGQ9Im0zMi43NzkgMjUuNTkzYy0wLjYzNCAwLjI5NS0xLjM4NSAwLjAyMS0xLjY4LTAuNjExbC00LjI3OS05LjE3NmMtMC4yOTQtMC42MzItMC4wMjEtMS4zODMgMC42MTEtMS42NzkgMC42MzMtMC4yOTQgMS4zODUtMC4wMjEgMS42NzkgMC42MTJsNC4yNzkgOS4xNzZjMC4yOTUgMC42MzEgMC4wMjIgMS4zODMtMC42MSAxLjY3OHoiIGZpbGw9IiNmOGMyODQiIHN0cm9rZT0iIzQwMjEwZiIgc3Ryb2tlLW1pdGVybGltaXQ9IjEwIiBzdHJva2Utd2lkdGg9Ii40MzM2Ii8+PHBhdGggaWQ9InJpZ2h0LWFybV8xXyIgZD0ibTAuOTQ2MTUgMjUuNTkzYzAuNjMyIDAuMjk1IDEuMzg0IDAuMDIxIDEuNjc5LTAuNjExbDQuMjc4LTkuMTc2YzAuMjk1LTAuNjMyIDAuMDIxLTEuMzgzLTAuNjExLTEuNjc5LTAuNjMyLTAuMjk0LTEuMzg0LTAuMDIxLTEuNjc5IDAuNjEybC00LjI3OSA5LjE3NmMtMC4yOTQgMC42MzEtMC4wMiAxLjM4MyAwLjYxMiAxLjY3OHoiIGZpbGw9IiNmOGMyODQiIHN0cm9rZT0iIzQwMjEwZiIgc3Ryb2tlLW1pdGVybGltaXQ9IjEwIiBzdHJva2Utd2lkdGg9Ii40MzM2Ii8+PC9zdmc+Cg==';

/**
 * Icon svg to be displayed in the category menu, encoded as a data URI.
 * 拡張機能を使用するプログラム画面の「ブロック」欄に表示するメニューアイコン
 * @type {string}
 */
// eslint-disable-next-line max-len
const menuIconURI = 'data:image/svg+xml;base64,PHN2ZyBpZD0iUm9ib0xpZ2h0IiB3aWR0aD0iMzMuNzI0IiBoZWlnaHQ9IjMzLjE0NSIgZW5hYmxlLWJhY2tncm91bmQ9Im5ldyAwIDAgNDAgNDAiIHZlcnNpb249IjEuMSIgdmlld0JveD0iMCAwIDMzLjcyNCAzMy4xNDUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHRpdGxlPlJvYm9SYXRjaDwvdGl0bGU+PGcgaWQ9ImxlZnQtbGVnXzFfIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtMy4xMzc4IC0zLjMxOTIpIiBzdHJva2U9IiM0MDIxMGYiIHN0cm9rZS1taXRlcmxpbWl0PSIxMCIgc3Ryb2tlLXdpZHRoPSIuNDMzNiI+PHJlY3QgeD0iMjMuMjM2IiB5PSIyNy43MTUiIHdpZHRoPSIyLjc3NSIgaGVpZ2h0PSI3LjU5MSIgZmlsbD0iI2NjOSIvPjxyZWN0IHg9IjIxLjg0MSIgeT0iMzIuNTI0IiB3aWR0aD0iNy40NTgiIGhlaWdodD0iMy43MjMiIGZpbGw9IiMyMzE4MTUiLz48L2c+PGcgaWQ9InJpZ2h0LWxlZ18xXyIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTMuMTM3OCAtMy4zMTkyKSIgc3Ryb2tlPSIjNDAyMTBmIiBzdHJva2UtbWl0ZXJsaW1pdD0iMTAiIHN0cm9rZS13aWR0aD0iLjQzMzYiPjxyZWN0IHg9IjEzLjk5NiIgeT0iMjcuNzE1IiB3aWR0aD0iMi43NzUiIGhlaWdodD0iNy41OTEiIGZpbGw9IiNjYzkiLz48cmVjdCB4PSIxMC43MDgiIHk9IjMyLjUyNCIgd2lkdGg9IjcuNDU4IiBoZWlnaHQ9IjMuNzIzIiBmaWxsPSIjMjMxODE1Ii8+PC9nPjxnIGlkPSJib2R5LWNvbG9yXzFfIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtMy4xMzc4IC0zLjMxOTIpIiBmaWxsPSIjMDBkNDAwIiBzdHlsZT0iZmlsbDojMDBlYmVhIj48cGF0aCBkPSJtMzIuOTQyIDE2LjYzLTQuMDU1IDEzLjA0NmgtMTcuNzA0bC00LjEzMy0xMy4wNDZjMC03LjE0OSA1Ljc5Ni0xMi45NDYgMTIuOTQ2LTEyLjk0NiA3LjE1IDFlLTMgMTIuOTQ2IDUuNzk3IDEyLjk0NiAxMi45NDZ6IiBmaWxsPSIjMDBkNDAwIiBzdHlsZT0iZmlsbDojMDBkNGQ0Ii8+PC9nPjxnIGlkPSJib2R5LWxpbmVfMV8iIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0zLjEzNzggLTMuMzE5MikiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzMzMCIgc3Ryb2tlLW1pdGVybGltaXQ9IjEwIj48cGF0aCBkPSJtMzMuMDAxIDE2LjQ4MmMwLTcuMTQ5LTUuNzk3LTEyLjk0Ni0xMi45NDYtMTIuOTQ2LTcuMTUgMC0xMi45NDYgNS43OTYtMTIuOTQ2IDEyLjk0NiIgc3Ryb2tlLXdpZHRoPSIuNDMzNiIvPjxwYXRoIGQ9Im0zMC4wODMgMTYuMjQ1YzAtNC40NTI1LTQuNDkwMy04LjA2My0xMC4wMjgtOC4wNjMtNS41MzgzIDAtMTAuMDI4IDMuNjA5OC0xMC4wMjggOC4wNjMiIHN0cm9rZS13aWR0aD0iLjQzMzYiLz48cG9seWdvbiBwb2ludHM9IjI4Ljk0NyAyOS41MjggMTEuMjQxIDI5LjUyOCA3LjEwOCAxNi40ODIgMzMuMDE0IDE2LjQ4MiIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgc3Ryb2tlLXdpZHRoPSIuNDIzOCIvPjwvZz48ZyBpZD0iTGlnaHRfMV8iIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0zLjEzNzggLTMuMzE5MikiPjxjaXJjbGUgY3g9IjE5Ljk1NyIgY3k9IjIwLjg4IiByPSIxLjUwNyIgZmlsbD0iI2FmZSIgc3R5bGU9ImZpbGw6I2YwZSIvPjxsaW5lIHgxPSIxOS45NTciIHgyPSIxOS45NTciIHkxPSIxOC42MjkiIHkyPSIxNC43MzEiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2FmZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbWl0ZXJsaW1pdD0iMTAiIHN0cm9rZS13aWR0aD0iLjg2NzMiIHN0eWxlPSJzdHJva2U6I2YwZSIvPjxsaW5lIHgxPSIxOC4zNjUiIHgyPSIxNS42MDkiIHkxPSIxOS4yODkiIHkyPSIxNi41MzMiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2FmZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbWl0ZXJsaW1pdD0iMTAiIHN0cm9rZS13aWR0aD0iLjg2NzMiIHN0eWxlPSJzdHJva2U6I2YwZSIvPjxsaW5lIHgxPSIxNy43MDYiIHgyPSIxMy44MDgiIHkxPSIyMC44OCIgeTI9IjIwLjg4IiBmaWxsPSJub25lIiBzdHJva2U9IiNhZmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLW1pdGVybGltaXQ9IjEwIiBzdHJva2Utd2lkdGg9Ii44NjczIiBzdHlsZT0ic3Ryb2tlOiNmMGUiLz48bGluZSB4MT0iMTguMzY1IiB4Mj0iMTUuNjA5IiB5MT0iMjIuNDcyIiB5Mj0iMjUuMjI5IiBmaWxsPSJub25lIiBzdHJva2U9IiNhZmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLW1pdGVybGltaXQ9IjEwIiBzdHJva2Utd2lkdGg9Ii44NjczIiBzdHlsZT0ic3Ryb2tlOiNmMGUiLz48bGluZSB4MT0iMTkuOTU3IiB4Mj0iMTkuOTU3IiB5MT0iMjMuMTMxIiB5Mj0iMjcuMDI5IiBmaWxsPSJub25lIiBzdHJva2U9IiNhZmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLW1pdGVybGltaXQ9IjEwIiBzdHJva2Utd2lkdGg9Ii44NjczIiBzdHlsZT0ic3Ryb2tlOiNmMGUiLz48bGluZSB4MT0iMjEuNTQ4IiB4Mj0iMjQuMzA1IiB5MT0iMjIuNDcyIiB5Mj0iMjUuMjI5IiBmaWxsPSJub25lIiBzdHJva2U9IiNhZmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLW1pdGVybGltaXQ9IjEwIiBzdHJva2Utd2lkdGg9Ii44NjczIiBzdHlsZT0ic3Ryb2tlOiNmMGUiLz48bGluZSB4MT0iMjIuMjA4IiB4Mj0iMjYuMTA1IiB5MT0iMjAuODgiIHkyPSIyMC44OCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjYWZlIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1taXRlcmxpbWl0PSIxMCIgc3Ryb2tlLXdpZHRoPSIuODY3MyIgc3R5bGU9InN0cm9rZTojZjBlIi8+PGxpbmUgeDE9IjIxLjU0OCIgeDI9IjI0LjMwNSIgeTE9IjE5LjI4OSIgeTI9IjE2LjUzMyIgZmlsbD0iI2FlZiIgc3Ryb2tlPSIjYWZlIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1taXRlcmxpbWl0PSIxMCIgc3Ryb2tlLXdpZHRoPSIuODY3MyIgc3R5bGU9InN0cm9rZTojZjBlIi8+PC9nPjxnIGlkPSJsZWZ0LWV5ZV8xXyIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTMuMTM3OCAtMy4zMTkyKSI+PGNpcmNsZSBjeD0iMjYuNTIyIiBjeT0iMTIuNjkyIiByPSIyLjc3NiIgZmlsbD0iI2ZmZiIgc3Ryb2tlPSIjMzMwIiBzdHJva2UtbWl0ZXJsaW1pdD0iMTAiIHN0cm9rZS13aWR0aD0iLjQzMzYiLz48Y2lyY2xlIGN4PSIyNi41MjIiIGN5PSIxMi42OTIiIHI9IjEuODEzIiBmaWxsPSIjMzMwIi8+PC9nPjxnIGlkPSJyaWdodC1leWVfMV8iIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0zLjEzNzggLTMuMzE5MikiPjxjaXJjbGUgY3g9IjEzLjQ3OCIgY3k9IjEyLjY5MiIgcj0iMi43NzciIGZpbGw9IiNmZmYiIHN0cm9rZT0iIzMzMCIgc3Ryb2tlLW1pdGVybGltaXQ9IjEwIiBzdHJva2Utd2lkdGg9Ii40MzM2Ii8+PGNpcmNsZSBjeD0iMTMuNDc4IiBjeT0iMTIuNjkyIiByPSIxLjgxMyIgZmlsbD0iIzMzMCIvPjwvZz48cGF0aCBpZD0ibGVmdC1hcm1fMV8iIGQ9Im0zMi43NzkgMjUuNTkzYy0wLjYzNCAwLjI5NS0xLjM4NSAwLjAyMS0xLjY4LTAuNjExbC00LjI3OS05LjE3NmMtMC4yOTQtMC42MzItMC4wMjEtMS4zODMgMC42MTEtMS42NzkgMC42MzMtMC4yOTQgMS4zODUtMC4wMjEgMS42NzkgMC42MTJsNC4yNzkgOS4xNzZjMC4yOTUgMC42MzEgMC4wMjIgMS4zODMtMC42MSAxLjY3OHoiIGZpbGw9IiNmOGMyODQiIHN0cm9rZT0iIzQwMjEwZiIgc3Ryb2tlLW1pdGVybGltaXQ9IjEwIiBzdHJva2Utd2lkdGg9Ii40MzM2Ii8+PHBhdGggaWQ9InJpZ2h0LWFybV8xXyIgZD0ibTAuOTQ2MTUgMjUuNTkzYzAuNjMyIDAuMjk1IDEuMzg0IDAuMDIxIDEuNjc5LTAuNjExbDQuMjc4LTkuMTc2YzAuMjk1LTAuNjMyIDAuMDIxLTEuMzgzLTAuNjExLTEuNjc5LTAuNjMyLTAuMjk0LTEuMzg0LTAuMDIxLTEuNjc5IDAuNjEybC00LjI3OSA5LjE3NmMtMC4yOTQgMC42MzEtMC4wMiAxLjM4MyAwLjYxMiAxLjY3OHoiIGZpbGw9IiNmOGMyODQiIHN0cm9rZT0iIzQwMjEwZiIgc3Ryb2tlLW1pdGVybGltaXQ9IjEwIiBzdHJva2Utd2lkdGg9Ii40MzM2Ii8+PC9zdmc+Cg==';

/**
 * Class for the new blocks in Scratch 3.0
 * 新しいブロックを生成するためのクラス
 */
class Scratch3RoboRWorkshop {
    /**
     * コンストラクタ：拡張機能一覧で選択されるとクラス生成され、最初に呼ばれる処理
     * @param {Runtime} runtime - the runtime instantiating this block package.
     * @param {string} extensionId - the id of the extension
     * @constructor
     */
    constructor(runtime) {
        /**
         * The runtime instantiating this block package.
         * @type {Runtime}
         */
        this.runtime = runtime;
        this._manager = RoboRatchManager.getInstance(runtime);

        this._robodevice = this._manager.getOrCreateSingleDevice(CommonConstants.EXTENSION_ID_WORKSHOP);

    }

    /**
     * 拡張ブロックの設定
     * @returns {object} metadata for this extension and its blocks.
     * @memberof Scratch3RoboRWorkshop
     */
    getInfo() {
        return {
            id: CommonConstants.EXTENSION_ID_WORKSHOP,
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
                speakColorMenu: {
                    items: SpeakMenu.getSpeakColorNameMenu()
                },
                partsAngleMenuHeadArm: {
                    items: MotorMenu.createPartAngleMenu(MotorConstants.PARTS_ANGLE.HEAD)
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
module.exports = Scratch3RoboRWorkshop;
