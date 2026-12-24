const formatMessage = require('format-message'); // 多言語対応用
const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');
const {CommonConstants} = require('../roboratch_lib/constants'); // RoboRatch用定数クラス
const RoboRatchManager = require('../roboratch_lib/roboratch_manager.js');
const log = require('../../util/log.js');

/**
 * Icon svg to be displayed at the left edge of each extension block, encoded as a data URI.
 * 拡張機能を使用するプログラム画面の各ブロックの先頭に表示するアイコン
 * @type {string}
 */

const blockIconURI =
    // eslint-disable-next-line @stylistic/max-len
    'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzODguODUiIGhlaWdodD0iMzgyLjE3IiB2aWV3Qm94PSIwIDAgMzg4Ljg1IDM4Mi4xNyI+PGRlZnM+PHN0eWxlPi5jbHMtMywuY2xzLTR7ZmlsbDpub25lfS5jbHMtM3tzdHJva2U6IzMzMH0uY2xzLTMsLmNscy00LC5jbHMtNiwuY2xzLTcsLmNscy04e3N0cm9rZS1taXRlcmxpbWl0OjEwfS5jbHMtMywuY2xzLTYsLmNscy03LC5jbHMtOHtzdHJva2Utd2lkdGg6NXB4fS5jbHMtNHtzdHJva2U6I2ZmMztzdHJva2UtbGluZWNhcDpyb3VuZDtzdHJva2Utd2lkdGg6MTBweH0uY2xzLTZ7ZmlsbDojMjMxODE1fS5jbHMtNiwuY2xzLTcsLmNscy04e3N0cm9rZTojNDAyMTBmfS5jbHMtOXtmaWxsOiMwMGZ9LmNscy0xMHtmaWxsOiNmZjN9LmNscy03e2ZpbGw6I2NjOX0uY2xzLTh7ZmlsbDojZjhjMjg0fTwvc3R5bGU+PC9kZWZzPjxnIHN0eWxlPSJzdHJva2Utd2lkdGg6MS43ODUiPjxwYXRoIGQ9Ik0yMzIuMzEgMjg1LjJoMzJ2ODcuNTJoLTMyeiIgY2xhc3M9ImNscy03IiB0cmFuc2Zvcm09Im1hdHJpeCguNTYwMjUgMCAwIC41NjAxOCAuOTMgMTY0Ljc3KSIvPjxwYXRoIGQ9Ik0yMTYuMjIgMzYxLjg2aDg1Ljk5djIxLjcyaC04NS45OXoiIGNsYXNzPSJjbHMtNiIgdHJhbnNmb3JtPSJtYXRyaXgoLjU2MDI1IDAgMCAuNTYwMTggLjkzIDE2NC43NykiLz48cGF0aCBkPSJNMTI1Ljc3IDI4NS4yaDMydjg3LjUyaC0zMnoiIGNsYXNzPSJjbHMtNyIgdHJhbnNmb3JtPSJtYXRyaXgoLS41NjAyNSAwIDAgLS41NjAxOCAxNTkuNzg0IDUzMy4zMjQpIi8+PHBhdGggZD0iTS0xNzMuODYtMzgzLjU5aDg1Ljk5djIxLjc0aC04NS45OXoiIGNsYXNzPSJjbHMtNiIgdHJhbnNmb3JtPSJtYXRyaXgoLS41NjAyNSAwIDAgLS41NjAxOCAuOTMgMTY0Ljc3KSIvPjwvZz48ZyBzdHlsZT0iZmlsbDojMDBmO3N0cm9rZS13aWR0aDoxLjc4NTtzdHJva2U6IzQwMjEwZiI+PHBhdGggZD0ibTM0NC4yMyAxNTcuNC0uMDItMS43NDVMNDUuNjkgMTU3LjRDNDUuNjggNzQuOTYgMTEyLjUxIDguMTMgMTk0Ljk1IDguMTNTMzQ0LjIyIDc0Ljk2IDM0NC4yMiAxNTcuNHoiIGNsYXNzPSJjbHMtOSIgc3R5bGU9ImZpbGw6cmVkO3N0cm9rZS13aWR0aDozLjE4NjMiIHRyYW5zZm9ybT0ibWF0cml4KC41NjAyIDAgMCAuNTkzOTIgLjk0MSAxNjQuNTEpIi8+PC9nPjxnIHN0eWxlPSJzdHJva2Utd2lkdGg6MS43ODUiPjxwYXRoIGQ9Ik0tMzQzLjI3LTMyMi43aDI5Ni4yMXYxNjcuNzloLTI5Ni4yMXoiIGNsYXNzPSJjbHMtNiIgc3R5bGU9ImZpbGw6cmVkO3N0cm9rZS1taXRlcmxpbWl0OjEwO3N0cm9rZS13aWR0aDoxMC4zODY7c3Ryb2tlOiM0MDIxMGYiIHRyYW5zZm9ybT0ibWF0cml4KC0uNTU5OTIgMCAwIC0uNTk5NCAuNjIgMTY0LjE2KSIvPjxwYXRoIGQ9Ik0zNDQuOSAxNTcuMDNjMC04Mi40NC02Ni44MzItMTUwLjYxLTE0OS4yNy0xNTAuNjFTNDYuMzYgNzMuMjUgNDYuMzYgMTU1LjY5IiBjbGFzcz0iY2xzLTMiIHRyYW5zZm9ybT0ibWF0cml4KC41NTk5MiAwIDAgLjU5OTQgLjYyIDE2NC4xNikiLz48cGF0aCBkPSJNMzA4LjQ2IDE1NC45MWMwLTU4LjUyMy01MC41MTYtMTA1Ljk2LTExMi44My0xMDUuOTZTODIuOCA5Ni4zOTIgODIuOCAxNTQuOTEiIGNsYXNzPSJjbHMtMyIgc3R5bGU9ImZpbGw6bm9uZTtzdHJva2UtbWl0ZXJsaW1pdDoxMDtzdHJva2Utd2lkdGg6OC45MjUycHg7c3Ryb2tlOiMzMzAiIHRyYW5zZm9ybT0ibWF0cml4KC41NTk5MiAwIDAgLjU5OTQgLjYyIDE2NC4xNikiLz48L2c+PGcgc3R5bGU9InN0cm9rZS13aWR0aDoxLjc4NSIgdHJhbnNmb3JtPSJtYXRyaXgoLjU2MDI1IDAgMCAuNTYwMTggLjkzIDE2NC43NykiPjxjaXJjbGUgY3g9IjE5NC41IiBjeT0iMjA2LjM5IiByPSIxNy4zOCIgY2xhc3M9ImNscy0xMCIvPjxwYXRoIGQ9Ik0xOTQuNSAxODAuNDRWMTM1LjVNMTc2LjE1IDE4OC4wNGwtMzEuNzgtMzEuNzhNMTY4LjU1IDIwNi4zOWgtNDQuOTRNMTc2LjE1IDIyNC43NGwtMzEuNzggMzEuNzhNMTk0LjUgMjMyLjM0djQ0Ljk1TTIxMi44NSAyMjQuNzRsMzEuNzggMzEuNzhNMjIwLjQ1IDIwNi4zOWg0NC45NE0yMTIuODUgMTg4LjA0bDMxLjc4LTMxLjc4IiBjbGFzcz0iY2xzLTQiIHN0eWxlPSJzdHJva2Utd2lkdGg6OS40NjA3Ii8+PC9nPjxnIHN0eWxlPSJzdHJva2Utd2lkdGg6MS43ODUiIHRyYW5zZm9ybT0ibWF0cml4KC41NjAyNSAwIDAgLjU2MDE4IDEuMjU1IDE2Ni45NykiPjxwYXRoIGQ9Ik0tNDUuNzQ3IDE2MS42NGgyMS43MTl2MzEuMzk3aC0yMS43MTl6IiBjbGFzcz0iY2xzLTciIHN0eWxlPSJmaWxsOiNjYzk7c3Ryb2tlLW1pdGVybGltaXQ6MTA7c3Ryb2tlLXdpZHRoOjguOTI1MnB4O3N0cm9rZTojNDAyMTBmIiB0cmFuc2Zvcm09InNjYWxlKC0xIDEpIi8+PHJlY3Qgd2lkdGg9IjI5LjE0IiBoZWlnaHQ9IjE0NS44NyIgeD0iLTMxLjMzMyIgeT0iLTI5NS43NyIgY2xhc3M9ImNscy04IiByeD0iMTQuNTciIHJ5PSIxNC41NyIgc3R5bGU9ImZpbGw6cmVkIiB0cmFuc2Zvcm09InJvdGF0ZSgxNzkuNzkpIi8+PHBhdGggZD0iTS0zNjQuNzQgMTU1LjU4aDIxLjcxOXYzMS4zOTdoLTIxLjcxOXoiIGNsYXNzPSJjbHMtNyIgc3R5bGU9ImZpbGw6I2NjOTtzdHJva2UtbWl0ZXJsaW1pdDoxMDtzdHJva2Utd2lkdGg6OC45MjUycHg7c3Ryb2tlOiM0MDIxMGYiIHRyYW5zZm9ybT0ic2NhbGUoLTEgMSkiLz48cmVjdCB3aWR0aD0iMjkuMTQiIGhlaWdodD0iMTQ1Ljg3IiB4PSItMzg0Ljg5IiB5PSItMjk3Ljc0IiBjbGFzcz0iY2xzLTgiIHJ4PSIxNC41NyIgcnk9IjE0LjU3IiBzdHlsZT0iZmlsbDpyZWQ7c3Ryb2tlLW1pdGVybGltaXQ6MTA7c3Ryb2tlLXdpZHRoOjguOTI1MnB4O3N0cm9rZTojNDAyMTBmIiB0cmFuc2Zvcm09InJvdGF0ZSgxNzkuNzkpIi8+PC9nPjxnIHN0eWxlPSJzdHJva2Utd2lkdGg6MS43ODUiPjxwYXRoIGQ9Ik0yMzIuMzEgMjg1LjJoMzJ2ODcuNTJoLTMyeiIgY2xhc3M9ImNscy03IiBzdHlsZT0iZmlsbDojY2M5O3N0cm9rZS1taXRlcmxpbWl0OjEwO3N0cm9rZS13aWR0aDo4LjkyNTJweDtzdHJva2U6IzQwMjEwZiIgdHJhbnNmb3JtPSJtYXRyaXgoLjU2MDI1IDAgMCAuNTYwMTggMTY3LjgyIDUuODg2KSIvPjxwYXRoIGQ9Ik0yMTYuMjIgMzYxLjg2aDg1Ljk5djIxLjcyaC04NS45OXoiIGNsYXNzPSJjbHMtNiIgc3R5bGU9ImZpbGw6IzIzMTgxNTtzdHJva2UtbWl0ZXJsaW1pdDoxMDtzdHJva2Utd2lkdGg6OC45MjUycHg7c3Ryb2tlOiM0MDIxMGYiIHRyYW5zZm9ybT0ibWF0cml4KC41NjAyNSAwIDAgLjU2MDE4IDE2Ny44MiA1Ljg4NikiLz48cGF0aCBkPSJNMTI1Ljc3IDI4NS4yaDMydjg3LjUyaC0zMnoiIGNsYXNzPSJjbHMtNyIgc3R5bGU9ImZpbGw6I2NjOTtzdHJva2UtbWl0ZXJsaW1pdDoxMDtzdHJva2Utd2lkdGg6OC45MjUycHg7c3Ryb2tlOiM0MDIxMGYiIHRyYW5zZm9ybT0ibWF0cml4KC0uNTYwMjUgMCAwIC0uNTYwMTggMzI2LjY3MyAzNzQuNDQpIi8+PHBhdGggZD0iTS0xNzMuODYtMzgzLjU5aDg1Ljk5djIxLjc0aC04NS45OXoiIGNsYXNzPSJjbHMtNiIgc3R5bGU9ImZpbGw6IzIzMTgxNTtzdHJva2UtbWl0ZXJsaW1pdDoxMDtzdHJva2Utd2lkdGg6OC45MjUycHg7c3Ryb2tlOiM0MDIxMGYiIHRyYW5zZm9ybT0ibWF0cml4KC0uNTYwMjUgMCAwIC0uNTYwMTggMTY3LjgyIDUuODg2KSIvPjwvZz48ZyBzdHlsZT0iZmlsbDojMDBmO3N0cm9rZS13aWR0aDoxLjc4NTtzdHJva2U6IzQwMjEwZiI+PHBhdGggZD0ibTM0NC4yMyAxNTcuNC0uMDItMS43NDVMNDUuNjkgMTU3LjRDNDUuNjggNzQuOTYgMTEyLjUxIDguMTMgMTk0Ljk1IDguMTNTMzQ0LjIyIDc0Ljk2IDM0NC4yMiAxNTcuNHoiIGNsYXNzPSJjbHMtOSIgc3R5bGU9InN0cm9rZS13aWR0aDozLjE4NjMiIHRyYW5zZm9ybT0ibWF0cml4KC41NjAyIDAgMCAuNTkzOTIgMTY3LjgzIDUuNjIpIi8+PC9nPjxnIHN0eWxlPSJzdHJva2Utd2lkdGg6MS43ODUiPjxwYXRoIGQ9Ik0tMzQzLjI3LTMyMi43aDI5Ni4yMXYxNjcuNzloLTI5Ni4yMXoiIGNsYXNzPSJjbHMtNiIgc3R5bGU9ImZpbGw6IzAwZjtzdHJva2UtbWl0ZXJsaW1pdDoxMDtzdHJva2Utd2lkdGg6MTAuMzg2O3N0cm9rZTojNDAyMTBmIiB0cmFuc2Zvcm09Im1hdHJpeCgtLjU1OTkyIDAgMCAtLjU5OTQgMTY3LjUxIDUuMjY4KSIvPjxwYXRoIGQ9Ik0zNDQuOSAxNTcuMDNjMC04Mi40NC02Ni44MzItMTUwLjYxLTE0OS4yNy0xNTAuNjFTNDYuMzYgNzMuMjUgNDYuMzYgMTU1LjY5IiBjbGFzcz0iY2xzLTMiIHN0eWxlPSJmaWxsOm5vbmU7c3Ryb2tlLW1pdGVybGltaXQ6MTA7c3Ryb2tlLXdpZHRoOjguOTI1MnB4O3N0cm9rZTojMzMwIiB0cmFuc2Zvcm09Im1hdHJpeCguNTU5OTIgMCAwIC41OTk0IDE2Ny41MSA1LjI2OCkiLz48cGF0aCBkPSJNMzA4LjQ2IDE1NC45MWMwLTU4LjUyMy01MC41MTYtMTA1Ljk2LTExMi44My0xMDUuOTZTODIuOCA5Ni4zOTIgODIuOCAxNTQuOTEiIGNsYXNzPSJjbHMtMyIgc3R5bGU9ImZpbGw6bm9uZTtzdHJva2UtbWl0ZXJsaW1pdDoxMDtzdHJva2Utd2lkdGg6OC45MjUycHg7c3Ryb2tlOiMzMzAiIHRyYW5zZm9ybT0ibWF0cml4KC41NTk5MiAwIDAgLjU5OTQgMTY3LjUxIDUuMjY4KSIvPjwvZz48ZyBzdHlsZT0ic3Ryb2tlLXdpZHRoOjEuNzg1IiB0cmFuc2Zvcm09Im1hdHJpeCguNTYwMjUgMCAwIC41NjAxOCAxNjcuODIgNS44ODYpIj48Y2lyY2xlIGN4PSIxOTQuNSIgY3k9IjIwNi4zOSIgcj0iMTcuMzgiIGNsYXNzPSJjbHMtMTAiIHN0eWxlPSJmaWxsOiNmZjMiLz48cGF0aCBkPSJNMTk0LjUgMTgwLjQ0VjEzNS41TTE3Ni4xNSAxODguMDRsLTMxLjc4LTMxLjc4TTE2OC41NSAyMDYuMzloLTQ0Ljk0TTE3Ni4xNSAyMjQuNzRsLTMxLjc4IDMxLjc4TTE5NC41IDIzMi4zNHY0NC45NU0yMTIuODUgMjI0Ljc0bDMxLjc4IDMxLjc4TTIyMC40NSAyMDYuMzloNDQuOTRNMjEyLjg1IDE4OC4wNGwzMS43OC0zMS43OCIgY2xhc3M9ImNscy00IiBzdHlsZT0iZmlsbDpub25lO3N0cm9rZS1saW5lY2FwOnJvdW5kO3N0cm9rZS1taXRlcmxpbWl0OjEwO3N0cm9rZS13aWR0aDo5LjQ2MDc7c3Ryb2tlOiNmZjMiLz48L2c+PGcgc3R5bGU9InN0cm9rZS13aWR0aDoxLjc4NSIgdHJhbnNmb3JtPSJtYXRyaXgoLjU2MDI1IDAgMCAuNTYwMTggMTY4LjE1IDguMDgyKSI+PHBhdGggZD0iTS00NS43NDcgMTYxLjY0aDIxLjcxOXYzMS4zOTdoLTIxLjcxOXoiIGNsYXNzPSJjbHMtNyIgc3R5bGU9ImZpbGw6I2NjOTtzdHJva2UtbWl0ZXJsaW1pdDoxMDtzdHJva2Utd2lkdGg6OC45MjUycHg7c3Ryb2tlOiM0MDIxMGYiIHRyYW5zZm9ybT0ic2NhbGUoLTEgMSkiLz48cmVjdCB3aWR0aD0iMjkuMTQiIGhlaWdodD0iMTQ1Ljg3IiB4PSItMzEuMzMzIiB5PSItMjk1Ljc3IiBjbGFzcz0iY2xzLTgiIHJ4PSIxNC41NyIgcnk9IjE0LjU3IiBzdHlsZT0iZmlsbDojMDBmO3N0cm9rZS1taXRlcmxpbWl0OjEwO3N0cm9rZS13aWR0aDo4LjkyNTJweDtzdHJva2U6IzQwMjEwZiIgdHJhbnNmb3JtPSJyb3RhdGUoMTc5Ljc5KSIvPjxwYXRoIGQ9Ik0tMzY0Ljc0IDE1NS41OGgyMS43MTl2MzEuMzk3aC0yMS43MTl6IiBjbGFzcz0iY2xzLTciIHN0eWxlPSJmaWxsOiNjYzk7c3Ryb2tlLW1pdGVybGltaXQ6MTA7c3Ryb2tlLXdpZHRoOjguOTI1MnB4O3N0cm9rZTojNDAyMTBmIiB0cmFuc2Zvcm09InNjYWxlKC0xIDEpIi8+PHJlY3Qgd2lkdGg9IjI5LjE0IiBoZWlnaHQ9IjE0NS44NyIgeD0iLTM4NC44OSIgeT0iLTI5Ny43NCIgY2xhc3M9ImNscy04IiByeD0iMTQuNTciIHJ5PSIxNC41NyIgc3R5bGU9ImZpbGw6IzAwZjtzdHJva2UtbWl0ZXJsaW1pdDoxMDtzdHJva2Utd2lkdGg6OC45MjUycHg7c3Ryb2tlOiM0MDIxMGYiIHRyYW5zZm9ybT0icm90YXRlKDE3OS43OSkiLz48L2c+PC9zdmc+';

/**
 * Icon svg to be displayed in the category menu, encoded as a data URI.
 * 拡張機能を使用するプログラム画面の「ブロック」欄に表示するメニューアイコン
 * @type {string}
 */

const menuIconURI =
    // eslint-disable-next-line @stylistic/max-len
    'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzODguODUiIGhlaWdodD0iMzgyLjE3IiB2aWV3Qm94PSIwIDAgMzg4Ljg1IDM4Mi4xNyI+PGRlZnM+PHN0eWxlPi5jbHMtMywuY2xzLTR7ZmlsbDpub25lfS5jbHMtM3tzdHJva2U6IzMzMH0uY2xzLTMsLmNscy00LC5jbHMtNiwuY2xzLTcsLmNscy04e3N0cm9rZS1taXRlcmxpbWl0OjEwfS5jbHMtMywuY2xzLTYsLmNscy03LC5jbHMtOHtzdHJva2Utd2lkdGg6NXB4fS5jbHMtNHtzdHJva2U6I2ZmMztzdHJva2UtbGluZWNhcDpyb3VuZDtzdHJva2Utd2lkdGg6MTBweH0uY2xzLTZ7ZmlsbDojMjMxODE1fS5jbHMtNiwuY2xzLTcsLmNscy04e3N0cm9rZTojNDAyMTBmfS5jbHMtOXtmaWxsOiMwMGZ9LmNscy0xMHtmaWxsOiNmZjN9LmNscy03e2ZpbGw6I2NjOX0uY2xzLTh7ZmlsbDojZjhjMjg0fTwvc3R5bGU+PC9kZWZzPjxnIHN0eWxlPSJzdHJva2Utd2lkdGg6MS43ODUiPjxwYXRoIGQ9Ik0yMzIuMzEgMjg1LjJoMzJ2ODcuNTJoLTMyeiIgY2xhc3M9ImNscy03IiB0cmFuc2Zvcm09Im1hdHJpeCguNTYwMjUgMCAwIC41NjAxOCAuOTMgMTY0Ljc3KSIvPjxwYXRoIGQ9Ik0yMTYuMjIgMzYxLjg2aDg1Ljk5djIxLjcyaC04NS45OXoiIGNsYXNzPSJjbHMtNiIgdHJhbnNmb3JtPSJtYXRyaXgoLjU2MDI1IDAgMCAuNTYwMTggLjkzIDE2NC43NykiLz48cGF0aCBkPSJNMTI1Ljc3IDI4NS4yaDMydjg3LjUyaC0zMnoiIGNsYXNzPSJjbHMtNyIgdHJhbnNmb3JtPSJtYXRyaXgoLS41NjAyNSAwIDAgLS41NjAxOCAxNTkuNzg0IDUzMy4zMjQpIi8+PHBhdGggZD0iTS0xNzMuODYtMzgzLjU5aDg1Ljk5djIxLjc0aC04NS45OXoiIGNsYXNzPSJjbHMtNiIgdHJhbnNmb3JtPSJtYXRyaXgoLS41NjAyNSAwIDAgLS41NjAxOCAuOTMgMTY0Ljc3KSIvPjwvZz48ZyBzdHlsZT0iZmlsbDojMDBmO3N0cm9rZS13aWR0aDoxLjc4NTtzdHJva2U6IzQwMjEwZiI+PHBhdGggZD0ibTM0NC4yMyAxNTcuNC0uMDItMS43NDVMNDUuNjkgMTU3LjRDNDUuNjggNzQuOTYgMTEyLjUxIDguMTMgMTk0Ljk1IDguMTNTMzQ0LjIyIDc0Ljk2IDM0NC4yMiAxNTcuNHoiIGNsYXNzPSJjbHMtOSIgc3R5bGU9ImZpbGw6cmVkO3N0cm9rZS13aWR0aDozLjE4NjMiIHRyYW5zZm9ybT0ibWF0cml4KC41NjAyIDAgMCAuNTkzOTIgLjk0MSAxNjQuNTEpIi8+PC9nPjxnIHN0eWxlPSJzdHJva2Utd2lkdGg6MS43ODUiPjxwYXRoIGQ9Ik0tMzQzLjI3LTMyMi43aDI5Ni4yMXYxNjcuNzloLTI5Ni4yMXoiIGNsYXNzPSJjbHMtNiIgc3R5bGU9ImZpbGw6cmVkO3N0cm9rZS1taXRlcmxpbWl0OjEwO3N0cm9rZS13aWR0aDoxMC4zODY7c3Ryb2tlOiM0MDIxMGYiIHRyYW5zZm9ybT0ibWF0cml4KC0uNTU5OTIgMCAwIC0uNTk5NCAuNjIgMTY0LjE2KSIvPjxwYXRoIGQ9Ik0zNDQuOSAxNTcuMDNjMC04Mi40NC02Ni44MzItMTUwLjYxLTE0OS4yNy0xNTAuNjFTNDYuMzYgNzMuMjUgNDYuMzYgMTU1LjY5IiBjbGFzcz0iY2xzLTMiIHRyYW5zZm9ybT0ibWF0cml4KC41NTk5MiAwIDAgLjU5OTQgLjYyIDE2NC4xNikiLz48cGF0aCBkPSJNMzA4LjQ2IDE1NC45MWMwLTU4LjUyMy01MC41MTYtMTA1Ljk2LTExMi44My0xMDUuOTZTODIuOCA5Ni4zOTIgODIuOCAxNTQuOTEiIGNsYXNzPSJjbHMtMyIgc3R5bGU9ImZpbGw6bm9uZTtzdHJva2UtbWl0ZXJsaW1pdDoxMDtzdHJva2Utd2lkdGg6OC45MjUycHg7c3Ryb2tlOiMzMzAiIHRyYW5zZm9ybT0ibWF0cml4KC41NTk5MiAwIDAgLjU5OTQgLjYyIDE2NC4xNikiLz48L2c+PGcgc3R5bGU9InN0cm9rZS13aWR0aDoxLjc4NSIgdHJhbnNmb3JtPSJtYXRyaXgoLjU2MDI1IDAgMCAuNTYwMTggLjkzIDE2NC43NykiPjxjaXJjbGUgY3g9IjE5NC41IiBjeT0iMjA2LjM5IiByPSIxNy4zOCIgY2xhc3M9ImNscy0xMCIvPjxwYXRoIGQ9Ik0xOTQuNSAxODAuNDRWMTM1LjVNMTc2LjE1IDE4OC4wNGwtMzEuNzgtMzEuNzhNMTY4LjU1IDIwNi4zOWgtNDQuOTRNMTc2LjE1IDIyNC43NGwtMzEuNzggMzEuNzhNMTk0LjUgMjMyLjM0djQ0Ljk1TTIxMi44NSAyMjQuNzRsMzEuNzggMzEuNzhNMjIwLjQ1IDIwNi4zOWg0NC45NE0yMTIuODUgMTg4LjA0bDMxLjc4LTMxLjc4IiBjbGFzcz0iY2xzLTQiIHN0eWxlPSJzdHJva2Utd2lkdGg6OS40NjA3Ii8+PC9nPjxnIHN0eWxlPSJzdHJva2Utd2lkdGg6MS43ODUiIHRyYW5zZm9ybT0ibWF0cml4KC41NjAyNSAwIDAgLjU2MDE4IDEuMjU1IDE2Ni45NykiPjxwYXRoIGQ9Ik0tNDUuNzQ3IDE2MS42NGgyMS43MTl2MzEuMzk3aC0yMS43MTl6IiBjbGFzcz0iY2xzLTciIHN0eWxlPSJmaWxsOiNjYzk7c3Ryb2tlLW1pdGVybGltaXQ6MTA7c3Ryb2tlLXdpZHRoOjguOTI1MnB4O3N0cm9rZTojNDAyMTBmIiB0cmFuc2Zvcm09InNjYWxlKC0xIDEpIi8+PHJlY3Qgd2lkdGg9IjI5LjE0IiBoZWlnaHQ9IjE0NS44NyIgeD0iLTMxLjMzMyIgeT0iLTI5NS43NyIgY2xhc3M9ImNscy04IiByeD0iMTQuNTciIHJ5PSIxNC41NyIgc3R5bGU9ImZpbGw6cmVkIiB0cmFuc2Zvcm09InJvdGF0ZSgxNzkuNzkpIi8+PHBhdGggZD0iTS0zNjQuNzQgMTU1LjU4aDIxLjcxOXYzMS4zOTdoLTIxLjcxOXoiIGNsYXNzPSJjbHMtNyIgc3R5bGU9ImZpbGw6I2NjOTtzdHJva2UtbWl0ZXJsaW1pdDoxMDtzdHJva2Utd2lkdGg6OC45MjUycHg7c3Ryb2tlOiM0MDIxMGYiIHRyYW5zZm9ybT0ic2NhbGUoLTEgMSkiLz48cmVjdCB3aWR0aD0iMjkuMTQiIGhlaWdodD0iMTQ1Ljg3IiB4PSItMzg0Ljg5IiB5PSItMjk3Ljc0IiBjbGFzcz0iY2xzLTgiIHJ4PSIxNC41NyIgcnk9IjE0LjU3IiBzdHlsZT0iZmlsbDpyZWQ7c3Ryb2tlLW1pdGVybGltaXQ6MTA7c3Ryb2tlLXdpZHRoOjguOTI1MnB4O3N0cm9rZTojNDAyMTBmIiB0cmFuc2Zvcm09InJvdGF0ZSgxNzkuNzkpIi8+PC9nPjxnIHN0eWxlPSJzdHJva2Utd2lkdGg6MS43ODUiPjxwYXRoIGQ9Ik0yMzIuMzEgMjg1LjJoMzJ2ODcuNTJoLTMyeiIgY2xhc3M9ImNscy03IiBzdHlsZT0iZmlsbDojY2M5O3N0cm9rZS1taXRlcmxpbWl0OjEwO3N0cm9rZS13aWR0aDo4LjkyNTJweDtzdHJva2U6IzQwMjEwZiIgdHJhbnNmb3JtPSJtYXRyaXgoLjU2MDI1IDAgMCAuNTYwMTggMTY3LjgyIDUuODg2KSIvPjxwYXRoIGQ9Ik0yMTYuMjIgMzYxLjg2aDg1Ljk5djIxLjcyaC04NS45OXoiIGNsYXNzPSJjbHMtNiIgc3R5bGU9ImZpbGw6IzIzMTgxNTtzdHJva2UtbWl0ZXJsaW1pdDoxMDtzdHJva2Utd2lkdGg6OC45MjUycHg7c3Ryb2tlOiM0MDIxMGYiIHRyYW5zZm9ybT0ibWF0cml4KC41NjAyNSAwIDAgLjU2MDE4IDE2Ny44MiA1Ljg4NikiLz48cGF0aCBkPSJNMTI1Ljc3IDI4NS4yaDMydjg3LjUyaC0zMnoiIGNsYXNzPSJjbHMtNyIgc3R5bGU9ImZpbGw6I2NjOTtzdHJva2UtbWl0ZXJsaW1pdDoxMDtzdHJva2Utd2lkdGg6OC45MjUycHg7c3Ryb2tlOiM0MDIxMGYiIHRyYW5zZm9ybT0ibWF0cml4KC0uNTYwMjUgMCAwIC0uNTYwMTggMzI2LjY3MyAzNzQuNDQpIi8+PHBhdGggZD0iTS0xNzMuODYtMzgzLjU5aDg1Ljk5djIxLjc0aC04NS45OXoiIGNsYXNzPSJjbHMtNiIgc3R5bGU9ImZpbGw6IzIzMTgxNTtzdHJva2UtbWl0ZXJsaW1pdDoxMDtzdHJva2Utd2lkdGg6OC45MjUycHg7c3Ryb2tlOiM0MDIxMGYiIHRyYW5zZm9ybT0ibWF0cml4KC0uNTYwMjUgMCAwIC0uNTYwMTggMTY3LjgyIDUuODg2KSIvPjwvZz48ZyBzdHlsZT0iZmlsbDojMDBmO3N0cm9rZS13aWR0aDoxLjc4NTtzdHJva2U6IzQwMjEwZiI+PHBhdGggZD0ibTM0NC4yMyAxNTcuNC0uMDItMS43NDVMNDUuNjkgMTU3LjRDNDUuNjggNzQuOTYgMTEyLjUxIDguMTMgMTk0Ljk1IDguMTNTMzQ0LjIyIDc0Ljk2IDM0NC4yMiAxNTcuNHoiIGNsYXNzPSJjbHMtOSIgc3R5bGU9InN0cm9rZS13aWR0aDozLjE4NjMiIHRyYW5zZm9ybT0ibWF0cml4KC41NjAyIDAgMCAuNTkzOTIgMTY3LjgzIDUuNjIpIi8+PC9nPjxnIHN0eWxlPSJzdHJva2Utd2lkdGg6MS43ODUiPjxwYXRoIGQ9Ik0tMzQzLjI3LTMyMi43aDI5Ni4yMXYxNjcuNzloLTI5Ni4yMXoiIGNsYXNzPSJjbHMtNiIgc3R5bGU9ImZpbGw6IzAwZjtzdHJva2UtbWl0ZXJsaW1pdDoxMDtzdHJva2Utd2lkdGg6MTAuMzg2O3N0cm9rZTojNDAyMTBmIiB0cmFuc2Zvcm09Im1hdHJpeCgtLjU1OTkyIDAgMCAtLjU5OTQgMTY3LjUxIDUuMjY4KSIvPjxwYXRoIGQ9Ik0zNDQuOSAxNTcuMDNjMC04Mi40NC02Ni44MzItMTUwLjYxLTE0OS4yNy0xNTAuNjFTNDYuMzYgNzMuMjUgNDYuMzYgMTU1LjY5IiBjbGFzcz0iY2xzLTMiIHN0eWxlPSJmaWxsOm5vbmU7c3Ryb2tlLW1pdGVybGltaXQ6MTA7c3Ryb2tlLXdpZHRoOjguOTI1MnB4O3N0cm9rZTojMzMwIiB0cmFuc2Zvcm09Im1hdHJpeCguNTU5OTIgMCAwIC41OTk0IDE2Ny41MSA1LjI2OCkiLz48cGF0aCBkPSJNMzA4LjQ2IDE1NC45MWMwLTU4LjUyMy01MC41MTYtMTA1Ljk2LTExMi44My0xMDUuOTZTODIuOCA5Ni4zOTIgODIuOCAxNTQuOTEiIGNsYXNzPSJjbHMtMyIgc3R5bGU9ImZpbGw6bm9uZTtzdHJva2UtbWl0ZXJsaW1pdDoxMDtzdHJva2Utd2lkdGg6OC45MjUycHg7c3Ryb2tlOiMzMzAiIHRyYW5zZm9ybT0ibWF0cml4KC41NTk5MiAwIDAgLjU5OTQgMTY3LjUxIDUuMjY4KSIvPjwvZz48ZyBzdHlsZT0ic3Ryb2tlLXdpZHRoOjEuNzg1IiB0cmFuc2Zvcm09Im1hdHJpeCguNTYwMjUgMCAwIC41NjAxOCAxNjcuODIgNS44ODYpIj48Y2lyY2xlIGN4PSIxOTQuNSIgY3k9IjIwNi4zOSIgcj0iMTcuMzgiIGNsYXNzPSJjbHMtMTAiIHN0eWxlPSJmaWxsOiNmZjMiLz48cGF0aCBkPSJNMTk0LjUgMTgwLjQ0VjEzNS41TTE3Ni4xNSAxODguMDRsLTMxLjc4LTMxLjc4TTE2OC41NSAyMDYuMzloLTQ0Ljk0TTE3Ni4xNSAyMjQuNzRsLTMxLjc4IDMxLjc4TTE5NC41IDIzMi4zNHY0NC45NU0yMTIuODUgMjI0Ljc0bDMxLjc4IDMxLjc4TTIyMC40NSAyMDYuMzloNDQuOTRNMjEyLjg1IDE4OC4wNGwzMS43OC0zMS43OCIgY2xhc3M9ImNscy00IiBzdHlsZT0iZmlsbDpub25lO3N0cm9rZS1saW5lY2FwOnJvdW5kO3N0cm9rZS1taXRlcmxpbWl0OjEwO3N0cm9rZS13aWR0aDo5LjQ2MDc7c3Ryb2tlOiNmZjMiLz48L2c+PGcgc3R5bGU9InN0cm9rZS13aWR0aDoxLjc4NSIgdHJhbnNmb3JtPSJtYXRyaXgoLjU2MDI1IDAgMCAuNTYwMTggMTY4LjE1IDguMDgyKSI+PHBhdGggZD0iTS00NS43NDcgMTYxLjY0aDIxLjcxOXYzMS4zOTdoLTIxLjcxOXoiIGNsYXNzPSJjbHMtNyIgc3R5bGU9ImZpbGw6I2NjOTtzdHJva2UtbWl0ZXJsaW1pdDoxMDtzdHJva2Utd2lkdGg6OC45MjUycHg7c3Ryb2tlOiM0MDIxMGYiIHRyYW5zZm9ybT0ic2NhbGUoLTEgMSkiLz48cmVjdCB3aWR0aD0iMjkuMTQiIGhlaWdodD0iMTQ1Ljg3IiB4PSItMzEuMzMzIiB5PSItMjk1Ljc3IiBjbGFzcz0iY2xzLTgiIHJ4PSIxNC41NyIgcnk9IjE0LjU3IiBzdHlsZT0iZmlsbDojMDBmO3N0cm9rZS1taXRlcmxpbWl0OjEwO3N0cm9rZS13aWR0aDo4LjkyNTJweDtzdHJva2U6IzQwMjEwZiIgdHJhbnNmb3JtPSJyb3RhdGUoMTc5Ljc5KSIvPjxwYXRoIGQ9Ik0tMzY0Ljc0IDE1NS41OGgyMS43MTl2MzEuMzk3aC0yMS43MTl6IiBjbGFzcz0iY2xzLTciIHN0eWxlPSJmaWxsOiNjYzk7c3Ryb2tlLW1pdGVybGltaXQ6MTA7c3Ryb2tlLXdpZHRoOjguOTI1MnB4O3N0cm9rZTojNDAyMTBmIiB0cmFuc2Zvcm09InNjYWxlKC0xIDEpIi8+PHJlY3Qgd2lkdGg9IjI5LjE0IiBoZWlnaHQ9IjE0NS44NyIgeD0iLTM4NC44OSIgeT0iLTI5Ny43NCIgY2xhc3M9ImNscy04IiByeD0iMTQuNTciIHJ5PSIxNC41NyIgc3R5bGU9ImZpbGw6IzAwZjtzdHJva2UtbWl0ZXJsaW1pdDoxMDtzdHJva2Utd2lkdGg6OC45MjUycHg7c3Ryb2tlOiM0MDIxMGYiIHRyYW5zZm9ybT0icm90YXRlKDE3OS43OSkiLz48L2c+PC9zdmc+';

const batteryStatus = [
    '90',
    '60',
    '20',
    '10',
    '0'];

class Scratch3RoboRatches {
    constructor (runtime) {
        this.runtime = runtime;
        log.debug('Scratch3Roboratches loaded');

        // ロボラッチマネージャのインスタンスを取得
        this._manager = RoboRatchManager.getInstance(runtime);
        this._currentRoboRatch = null;

    }

    getInfo () {
        return {
            id: CommonConstants.EXTENSION_ID_MULTI,
            name: formatMessage({
                id: 'roboratch.block.title.multi',
                default: 'Roboratches',
                description: 'show block list name'
            }),
            menuIconURI: menuIconURI,
            blockIconURI: blockIconURI,
            showStatusButton: false,
            color1: '#063a4b',
            color2: '#4169e1',
            color3: '#000000',
            blocks: [
                // デバイス検索
                {
                    opcode: 'addRoboRatch',
                    blockType: BlockType.COMMAND,
                    text: formatMessage({
                        id: 'roboratch.block.multi.add',
                        default: '[SLOTNO] Add Roboratch',
                        description: 'when started scanning and connect roboratch '
                    }),
                    arguments: {
                        SLOTNO: {
                            type: ArgumentType.STRING,
                            menu: 'slotMenu'
                        }
                    }
                },
                '---',
                // 接続用
                {
                    opcode: 'connect',
                    blockType: BlockType.COMMAND,
                    text: formatMessage({
                        id: 'roboratch.block.multi.connect',
                        default: 'Connect [SLOTNO]',
                        description: 'when connect roboratch '
                    }),
                    arguments: {
                        SLOTNO: {
                            type: ArgumentType.STRING,
                            menu: 'allDevices'
                            // menu: 'availableDevices'
                        }
                    }
                },
                // 切断用
                {
                    opcode: 'disconnect',
                    blockType: BlockType.COMMAND,
                    text: formatMessage({
                        id: 'roboratch.block.multi.disconnect',
                        default: 'Disconnect [SLOTNO]',
                        description: 'when disconnect roboratch '
                    }),
                    arguments: {
                        SLOTNO: {
                            type: ArgumentType.STRING,
                            menu: 'allDevices'
                            // menu: 'connectedDevices'
                        }
                    }
                },
                // すべて切断用
                {
                    opcode: 'disconnectAll',
                    blockType: BlockType.COMMAND,
                    // text: 'すべて切断する'
                    text: formatMessage({
                        id: 'roboratch.block.multi.disconnect.all',
                        default: 'Disconnect all device',
                        description: 'when disconnect all roboratches '
                    })
                },
                // デバイス選択 スプライト紐づけ
                {
                    opcode: 'selectRoboRatch',
                    blockType: BlockType.COMMAND,
                    text: formatMessage({
                        id: 'roboratch.block.multi.select',
                        default: 'Select [SLOTNO]',
                        description: 'Select RoboRatch'
                    }),
                    arguments: {
                        SLOTNO: {
                            type: ArgumentType.STRING,
                            menu: 'allDevices'
                        }
                    }
                },
                // デバイス選択 スレッド紐づけ
                {
                    opcode: 'changeRoboRatch',
                    blockType: BlockType.COMMAND,
                    text: formatMessage({
                        id: 'roboratch.block.multi.change',
                        default: 'Change [SLOTNO]',
                        description: 'Change RoboRatch'
                    }),
                    arguments: {
                        SLOTNO: {
                            type: ArgumentType.STRING,
                            menu: 'allDevices'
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
                        id: 'roboratch.block.multi.distance',
                        default: '[SLOTNO] Distance Measurement',
                        description: 'when measure distance from Roboratch'
                    }),
                    arguments: {
                        SLOTNO: {
                            type: ArgumentType.STRING,
                            menu: 'allDevices'
                        }
                    }

                },
                {
                    // 距離格納用変数
                    opcode: 'readDistance',
                    blockType: BlockType.REPORTER,
                    // text: '距離の値'
                    text: formatMessage({
                        id: 'roboratch.block.multi.distance.value',
                        default: '[SLOTNO] Distance Value',
                        description: 'when get distance value from Roboratch'
                    }),
                    arguments: {
                        SLOTNO: {
                            type: ArgumentType.STRING,
                            menu: 'allDevices'
                        }
                    }
                },
                // {
                //     opcode: 'setLogEnabled',
                //     blockType: BlockType.COMMAND,
                //     text: 'set Log [SLOTNO]:[TYPE]:[ENABLE]',
                //     arguments: {
                //         SLOTNO: {
                //             type: ArgumentType.STRING,
                //             menu: 'allDevices'
                //         },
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
                //     text: '[SLOTNO] Start Logging',
                //     arguments: {
                //         SLOTNO: {
                //             type: ArgumentType.STRING,
                //             menu: 'allDevices'
                //         }
                //     }
                // },
                // {
                //     opcode: 'stopLogging',
                //     blockType: BlockType.COMMAND,
                //     text: '[SLOTNO] Stop Logging',
                //     arguments: {
                //         SLOTNO: {
                //             type: ArgumentType.STRING,
                //             menu: 'allDevices'
                //         }
                //     }
                // },
                '---',
                {
                    opcode: 'resetRecording',
                    blockType: BlockType.COMMAND,
                    text: '[SLOTNO] Reset recording',
                    arguments: {
                        SLOTNO: {
                            type: ArgumentType.STRING,
                            menu: 'allDevices'
                        }
                    }
                },
                {
                    opcode: 'startRecording',
                    blockType: BlockType.COMMAND,
                    text: '[SLOTNO] Start recording',
                    arguments: {
                        SLOTNO: {
                            type: ArgumentType.STRING,
                            menu: 'allDevices'
                        }
                    }
                },
                {
                    opcode: 'stopRecording',
                    blockType: BlockType.COMMAND,
                    text: '[SLOTNO] Stop recording',
                    arguments: {
                        SLOTNO: {
                            type: ArgumentType.STRING,
                            menu: 'allDevices'
                        }
                    }
                },
                {
                    opcode: 'playbackRecord',
                    blockType: BlockType.COMMAND,
                    text: '[SLOTNO] Playback',
                    arguments: {
                        SLOTNO: {
                            type: ArgumentType.STRING,
                            menu: 'allDevices'
                        }
                    }
                },
                '---',
                // 変数：ロボラッチの名前取得
                {
                    opcode: 'getRobotName',
                    blockType: BlockType.REPORTER,
                    text: formatMessage({
                        id: 'roboratch.block.multi.roboratch.name',
                        default: 'Name of [SLOTNO]',
                        description: 'name of roboratch'
                    }),
                    arguments: {
                        SLOTNO: {
                            type: ArgumentType.STRING,
                            menu: 'slotMenu'
                        }
                    },
                    acceptReporters: false
                },
                // 変数：専用ロボラッチの名前取得
                {
                    opcode: 'getSelectedRobotName',
                    blockType: BlockType.REPORTER,
                    text: formatMessage({
                        id: 'roboratch.block.multi.selected.name',
                        default: 'Selected RoboRatch Name',
                        description: 'name of selected roboratch'
                    }),
                    acceptReporters: false
                },
                // 変数：接続可能(ペアリング済み)台数
                {
                    opcode: 'availableCount',
                    blockType: BlockType.REPORTER,
                    text: formatMessage({
                        id: 'roboratch.block.multi.available.count',
                        default: 'Available Count',
                        description: 'number of pairring roboratches '
                    }),
                    acceptReporters: false
                },
                // 変数：接続済み台数
                {
                    opcode: 'connectedCount',
                    blockType: BlockType.REPORTER,
                    text: formatMessage({
                        id: 'roboratch.block.multi.connected.count',
                        default: 'Connected Count',
                        description: 'number of connected roboratches '
                    }),
                    acceptReporters: false
                },
                // 論理値：接続状態確認
                {
                    opcode: 'isConnected',
                    blockType: BlockType.BOOLEAN,
                    // text: '[DEVICE] は接続中？',
                    text: formatMessage({
                        id: 'roboratch.block.multi.isconnected',
                        default: 'Is [SLOTNO] Connected ?',
                        description: 'Status of Connected RoboRatch'
                    }),
                    arguments: {
                        SLOTNO: {
                            type: ArgumentType.STRING,
                            menu: 'allDevices'
                        }
                    }
                },
                '---',
                {
                    opcode: 'getBatteryStatus',
                    blockType: BlockType.REPORTER,
                    text: `[SLOTNO] Battery Level`,
                    // formatMessage({
                    //     id: 'roboratch.block.battery.status',
                    //     default: 'battery [BATTERY_IMAGE]',
                    //     description: 'when stop Logging '
                    // }),
                    arguments: {
                        SLOTNO: {
                            type: ArgumentType.STRING,
                            menu: 'allDevices'
                        }
                        // BATTERY_IMAGE: {
                        //     type: ArgumentType.NUMBER,
                        //     // dataURI: batteryImgURI[0],
                        //     defaultValue: batteryStatus[0]
                        //     // alt: 'This is an image',
                        //     // flipRTL: true
                        // }
                    }
                }
            ],
            menus: {
                slotMenu: {
                    acceptReporters: true,
                    items: '_getSlotNoMenu'
                },
                allDevices: {
                    acceptReporters: true,
                    items: '_getAllRobotMenu'
                    // items: '_getAllDeviceMenu'
                }
            }
        };
    }

    /**
     * 接続可能デバイスをスキャンし接続
     * @param {*} args 格納先スロット番号を指定
     */
    async addRoboRatch (args){
        log.debug(`RoboRatches#addRoboRatch`);
        // 接続デバイスの指定がない
        if (!args.SLOTNO) return;

        await this._manager.scanAndConnectDevice(args.SLOTNO);
        // await this._webbles.requestPeripheral();
    }

    /**
     * 指定されたデバイスと接続
     * @param {*} args 接続対象デバイス
     */
    async connect (args) {
        log.debug(`RoboRatches#connect:${args.SLOTNO}\n`);
        // 接続デバイスの指定がない
        if (!args.SLOTNO) return;

        await this._manager.connectDevice(args.SLOTNO);
        log.debug(`RoboRatches#connect:end\n`);
    }

    /**
     * 指定されたデバイスと切断
     * @param {*} args 切断対象デバイス
     */
    disconnect (args) {
        // 接続デバイスの指定がない
        if (!args.SLOTNO) return;
        this._manager.disconnectDevice(args.SLOTNO);
    }
    /**
     * すべてのデバイスを切断
     */
    disconnectAll () {
        this._manager.disconnectAll();
    }

    /**
     * 専用ロボラッチを選択(スプライト・背景に紐づけ)
     * @param {*} args 対象スロット番号
     * @param {*} util block情報
     */
    selectRoboRatch (args, util){
        this._manager.setTargetRoboSlotNo(util.target, args.SLOTNO);
    }
    /**
     * 一時的にロボラッチを変更（スレッド管理）
     * @param {*} args 対象スロット番号
     * @param {*} util block情報
     */
    changeRoboRatch (args, util){
        this._manager.setThreadRoboSlotNo(util.thread, args.SLOTNO);
    }

    // TODO ログ取得処理
    // setLogEnabled (args) {
    //     const roboDevice = this._manager.getDeviceFromSlotNo(args.SLOT_NO);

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

    // async startLogging (args) {
    //     const roboDevice = this._manager.getDeviceFromSlotNo(args.SLOT_NO);

    //     await this._manager
    //         .logger
    //         .start();
    // }

    // async stopLogging (args) {
    //     const roboDevice = this._manager.getDeviceFromSlotNo(args.SLOT_NO);

    //     await this._manager
    //         .logger
    //         .stop();
    // }
    async resetRecording (args){
        const roboDevice = this._manager.getDeviceFromSlotNo(args.SLOTNO);
        const cmdStr = `${CommonConstants.COMMAND.MEMORY}${CommonConstants.RECORDING_MODE.RESET}`;
        await roboDevice.send(cmdStr);
        log.debug(`${roboDevice.deviceName}: 動作のレコーディングのリセットコマンドの指示しました。: ${cmdStr}\n`);
        return;
    }

    async startRecording (args){
        const roboDevice = this._manager.getDeviceFromSlotNo(args.SLOTNO);
        const cmdStr = `${CommonConstants.COMMAND.MEMORY}${CommonConstants.RECORDING_MODE.START}`;
        await roboDevice.send(cmdStr);
        log.debug(`${roboDevice.deviceName}: 動作のレコーディング開始コマンドの指示しました。: ${cmdStr}\n`);
        return;
    }
    async stopRecording (args){
        const roboDevice = this._manager.getDeviceFromSlotNo(args.SLOTNO);
        const cmdStr = `${CommonConstants.COMMAND.MEMORY}${CommonConstants.RECORDING_MODE.STOP}`;
        await roboDevice.send(cmdStr);
        log.debug(`${roboDevice.deviceName}: 動作のレコーディング停止コマンドの指示しました。: ${cmdStr}\n`);
        return;
    }

    async playbackRecord (args){
        const roboDevice = this._manager.getDeviceFromSlotNo(args.SLOTNO);
        const cmdStr = `${CommonConstants.COMMAND.MEMORY}${CommonConstants.RECORDING_MODE.PLAY}`;
        await roboDevice.send(cmdStr);
        log.debug(`${roboDevice.deviceName}: レコーディング内容の再生コマンドの指示しました。: ${cmdStr}\n`);
        return;
    }


    /**
     * slot番号からロボラッチの名前を取得する
     * @param {*} args 対象スロット番号
     * @returns ロボラッチの名前
     */
    getRobotName (args){
        const showStr = `${args.SLOTNO}:${this._manager.getDeviceNameFromSlotNo(args.SLOTNO)}`;
        return showStr;
    }
    /**
     * 専用ロボラッチの名前を取得する
     * @param {*} _ 未使用
     * @param {*} util block情報
     * @returns ロボラッチの名前
     */
    getSelectedRobotName (_, util){
        return this._manager.getDeviceNameFromSlotNo(this._manager.getTargetRoboSlotNo(util.target));
    }
    /**
     * 変数、接続可能台数用関数
     * @returns 接続済み台数
     */
    availableCount () {
        return this._manager.getAvailableDevicesCount();
    }

    /**
     * 変数、接続済み台数用関数
     * @returns 接続済み台数
     */
    connectedCount () {
        return this._manager.getConnectedDevicesCount();
    }

    /**
     * 接続状態確認
     * @param args デバイス情報
     * @returns 接続中：true
     */
    isConnected (args) {
        return this._manager.isConnected(args.SLOTNO);
    }

    /**
     * BLEにデータ送信
     * @param {*} device デバイス情報
     * @param {*} message 送信データ
     */
    async send (device, message) {
        await this._manager.sendDevice(device, message);
    }
 
    // スロット番号選択メニューの生成
    _getSlotNoMenu (){
        const menu = [];
        for (let i = CommonConstants.DEFAULT_ROBORATCH_SLOT; i < CommonConstants.ROBORATCH_SLOT_COUNT; i++) {
            menu.push({
                text: String(i),
                value: String(i)
            });
        }
        return menu;
        
    }

    /**
     * すべてのデバイス一覧の取得
     * @returns すべてのデバイス一覧
     */
    _getAllRobotMenu () {
        return this._manager.getAllRobotMenu();
    }


    /**
     * 距離測定指示用 #Sコマンド生成
     * @param args
     * @memberof Scratch3Roboratches
     */
    async makeCmdMeasureDistance (args) {
        // 指定されたデバイス情報を取得
        // const roboDevice = this._manager.resolveRobot(util);
        // 指定されたデバイス情報を取得
        const roboDevice = this._manager.getDeviceFromSlotNo(args.SLOTNO);

        const cmdStr = '#S';
        // this.writeCommandByBle(cmdStr);
        await roboDevice.send(cmdStr);
        log.debug(`距離センサーを始動しました。: ${cmdStr}\n`);
        return;
    }

    /**
     * 距離の値取得用
     * @param {*} args スロット番号
     * @returns {number} 距離の値
     * @memberof Scratch3Roboratches
     */
    readDistance (args) {
        // 指定されたデバイス情報を取得
        const roboDevice = this._manager.getDeviceFromSlotNo(args.SLOTNO);
        return roboDevice.ultrasonic.latest;
    }

    /**
     * バッテリ残量の値取得用
     * @param {*} args 入力値
     * @param {*} util Scratchのユーティリティ
     * @returns {string} 画像データ名
     * @memberof Scratch3Roboratch
     */
    getBatteryStatus (args) {
        const roboDevice = this._manager.getDeviceFromSlotNo(args.SLOTNO);
        if (!roboDevice) {
            return '';
        }

        const indexNo = roboDevice.batteryStatus.getLevelIndex();
        if (indexNo === null) {
            return `${roboDevice.deviceName}: ---`;
        }
        return `${roboDevice.deviceName}: ${batteryStatus[indexNo]}`;
    }
    // getBatteryStatus (_, util) {
    //     const roboDevice = this._manager.resolveRobot(util);
    //     const value = roboDevice.readBatteryValue();
    //     let indexNo = 0;
    //     if (value > 2789) {
    //         // 3130(5.04v)~2790(4.50v) バッテリ残量：高
    //         indexNo = 0;
    //     } else if (value > 2665) {
    //         // 2789(4.49v)~2666(4.30v) バッテリ残量：中
    //         indexNo = 1;
    //     } else if (value > 2603) {
    //         // 2665(4.29v)~2604(4.20v) バッテリ残量：小
    //         indexNo = 2;
    //     } else if (value > 2541) {
    //         // 2603(4.19v)~2542(4.10v) バッテリ残量：極小
    //         indexNo = 3;
    //     } else {
    //         // 2541(4.09v)~ バッテリ残量:極小 IndexNo.3 赤
    //         indexNo = 4;
    //     }
    //     return `${roboDevice.deviceName}: ${batteryStatus[indexNo]}`;
    //     //        return batteryImgURI[imgIndexNo];
    // }

}

module.exports = Scratch3RoboRatches;
