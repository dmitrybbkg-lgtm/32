/* tt-pdf.js v1.0.2 · S502, S513, S742 · 23.12.2026
   Общий модуль PDF TuTrámite.online: стандарт А (документ для органа, без бренда)
   и стандарт Б (документ для клиента, брендированный). Описание: standart_pdf.md.
   Библиотека: pdf-lib 1.17.1 + @pdf-lib/fontkit 1.1.1 (те же, что на сайте), QR: qrcode-generator 1.4.4.
   Шрифты: А Tinos (метрический аналог Times New Roman), Б Open Sans + Montserrat Bold (шрифты сайта);
   запасной вариант DejaVu (как сейчас на сайте). Все загрузки с проверкой SHA-384.
   Официальные бланки EX (заполнение полей готового PDF) этим модулем не трогаются.
   Строки только в двойных кавычках (парсер Tilda). Внешних ключей нет. */
(function (W) {
"use strict";
if (W.TTPDF && W.TTPDF.v) return;

var V = "1.0.2";
var MM = 72 / 25.4;
var PW = 595.28, PH = 841.89;
/* Общая рамка для обоих стандартов: верх 25, низ 25, лево 30, право 25 мм; ширина текста 155 мм. */
var FR = { t: 25 * MM, b: 25 * MM, l: 30 * MM, r: 25 * MM };
FR.w = PW - FR.l - FR.r;

var CDN = {
  pl: [["https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js", "sha384-weMABwrltA6jWR8DDe9Jp5blk+tZQh7ugpCsF3JwSA53WZM9/14PjS5LAJNHNjAI"],
       ["https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js", "sha384-weMABwrltA6jWR8DDe9Jp5blk+tZQh7ugpCsF3JwSA53WZM9/14PjS5LAJNHNjAI"]],
  fk: [["https://unpkg.com/@pdf-lib/fontkit@1.1.1/dist/fontkit.umd.min.js", "sha384-2p6U+1mmqF10USehFeRiyG2ESG9FwIqN+jxULn5w9jjQIihSn9Pt13dVCn/Hawjn"],
       ["https://cdn.jsdelivr.net/npm/@pdf-lib/fontkit@1.1.1/dist/fontkit.umd.min.js", "sha384-2p6U+1mmqF10USehFeRiyG2ESG9FwIqN+jxULn5w9jjQIihSn9Pt13dVCn/Hawjn"]],
  qr: [["https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js", "sha384-8FWZA6BGMXhsfO+BLtrJK0We6gg5o1JyO8xQm6peWDEUs17ACA5ziE/NIAkl9z2k"]]
};
/* S513: первый источник шрифтов: копии в dmitrybbkg-lgtm/32 на закреплённом коммите; прежние адреса запасные. */
var RP = "https://cdn.jsdelivr.net/gh/dmitrybbkg-lgtm/32@d24e0557c27f1829424f000c9ebb788696334dc0/fonts/";
var GF = "https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/tinos/";
var OS = "https://cdn.jsdelivr.net/gh/googlefonts/opensans@main/fonts/ttf/";
var DV = "https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37.3/ttf/";
/* Каждый шрифт: список источников [url, sha384]; при несовпадении хеша берётся следующий. */
var FONTS = {
  "serif-r": [[RP + "Tinos-Regular.ttf", "sha384-lLqUdq+ynmYKUy2tHKd4y/ZtJ+fIKTBKzcnrXYreU8GxMuLdSTtElPz83HN3G3sC"], [GF + "Tinos-Regular.ttf", "sha384-lLqUdq+ynmYKUy2tHKd4y/ZtJ+fIKTBKzcnrXYreU8GxMuLdSTtElPz83HN3G3sC"], [DV + "DejaVuSerif.ttf", "sha384-52dXuo3vIF35mLZQYbTKClXEzmqlodguIVzTJv1Jz2BnIGHq0P6fNBw256NxUf89"]],
  "serif-b": [[RP + "Tinos-Bold.ttf", "sha384-eBFFlgNkPHgr+C/JHSIWnnL7IKAsNCYdlGPEK/yT4JIxBxSalVn8F13WVczRuhZK"], [GF + "Tinos-Bold.ttf", "sha384-eBFFlgNkPHgr+C/JHSIWnnL7IKAsNCYdlGPEK/yT4JIxBxSalVn8F13WVczRuhZK"], [DV + "DejaVuSerif-Bold.ttf", "sha384-AjS85o+YCTwC7GOiOSeyu+ter5SSZVKv0MKK+WQ6PW8IPBtfZRdLU3Rv6dpC8+gz"]],
  "serif-i": [[RP + "Tinos-Italic.ttf", "sha384-IO8m5wi7qgENqNDMa79QZV6OtBaX7K0gRmMEsACgIFf1EmUeSE5EnFg/YiWtfb1W"], [GF + "Tinos-Italic.ttf", "sha384-IO8m5wi7qgENqNDMa79QZV6OtBaX7K0gRmMEsACgIFf1EmUeSE5EnFg/YiWtfb1W"], [DV + "DejaVuSerif-Italic.ttf", "sha384-5yUjKUgbcBYVK+Q0RjivnaR48la85e4K4w8de8l2poQ6Aeuma+zgMp2OByeF8Ep6"]],
  "sans-r": [[RP + "OpenSans-Regular.ttf", "sha384-GaPwNNDmC6AOCGaVJjn9hbWFlrx0zPs76lRDWm8WtTLCHPWTWdTF6BuftI/Q+tdo"], [OS + "OpenSans-Regular.ttf", "sha384-GaPwNNDmC6AOCGaVJjn9hbWFlrx0zPs76lRDWm8WtTLCHPWTWdTF6BuftI/Q+tdo"], [DV + "DejaVuSans.ttf", "sha384-WWCI8RVJmiZvis8EpwnSyGn7cTtzGfshxkxsg5ZuL9AUFpzKg99zhn/2lkFh2+vG"]],
  "sans-b": [[RP + "OpenSans-SemiBold.ttf", "sha384-VuhhldCVK4macMQ+c12WU7ik0Xpn07yrIUMfrYHXfJhVerB7jAy+cb4uZ9WxQsmS"], [OS + "OpenSans-SemiBold.ttf", "sha384-VuhhldCVK4macMQ+c12WU7ik0Xpn07yrIUMfrYHXfJhVerB7jAy+cb4uZ9WxQsmS"], [DV + "DejaVuSans-Bold.ttf", "sha384-NaVuSXCZeye4QyXzNedGU5Jz3B9xbAydt90g8TJAfHeosmQCXUNytQnYH5ZzJgKv"]],
  "sans-i": [[RP + "OpenSans-Italic.ttf", "sha384-hDK1a2wREjDqUorMb9kKcSGwGZhhQwdyHaucwyH4keqjCf0+piHXdEg3D/rCJRkg"], [OS + "OpenSans-Italic.ttf", "sha384-hDK1a2wREjDqUorMb9kKcSGwGZhhQwdyHaucwyH4keqjCf0+piHXdEg3D/rCJRkg"], [DV + "DejaVuSans-Oblique.ttf", "sha384-QrwdLaYMAPu/g1Eqn1Apmm7ggqHyyqnIfgjCEgdjy5P/npl3cSANTYn5m4UBx9pE"]],
  "head-b": [[RP + "Montserrat-Bold.ttf", "sha384-5Fl8DOD1UfvpYq65UKcTwYSAfDGjU+Ve1SbaRZrCpfPgMPSNcmisdXajs3wE0fjg"], ["https://cdn.jsdelivr.net/gh/JulietaUla/Montserrat@v7.222/fonts/ttf/Montserrat-Bold.ttf", "sha384-5Fl8DOD1UfvpYq65UKcTwYSAfDGjU+Ve1SbaRZrCpfPgMPSNcmisdXajs3wE0fjg"], [DV + "DejaVuSans-Bold.ttf", "sha384-NaVuSXCZeye4QyXzNedGU5Jz3B9xbAydt90g8TJAfHeosmQCXUNytQnYH5ZzJgKv"]]
};

/* Логотип TuTrámite (S237, logo-light-bg.svg, 749 x 120): пути в цветах логотипа, не перекрашиваются. */
var LOGO = { w: 749, h: 120, p: [["#FF9200","M6,18 L73,3 L79,6 L80,16 L12,32 L6,30 Z"],["#FF9200","M4,27 C4,23.13 7.13,20 11,20 L77,20 C80.86,20 84,23.13 84,27 C84,27 84,27 84,27 L84,103 C84,106.86 80.86,110 77,110 L11,110 C7.13,110 4,106.86 4,103 Z"],["#071B38","M11,23 L79,10 L82,16 L12,29 Z"],["#071B38","M17,42 L22,40 L24,42 L30,41 L37,43 L46,44 L54,44 L61,47 L72,47 L70,52 L64,55 L61,60 L59,64 L60,67 L55,69 L53,74 L47,75 L43,78 L38,77 L33,80 L29,77 L25,76 L26,70 L29,66 L28,62 L30,58 L29,54 L32,51 L25,50 L23,47 L18,48 Z"],["#071B38","M46,75 C46,71.68 48.68,69 52,69 L107,69 C110.31,69 113,71.68 113,75 C113,75 113,75 113,75 L113,110 C113,113.31 110.31,116 107,116 L52,116 C48.68,116 46,113.31 46,110 Z"],["#FF9200","M49,77 C49,74.23 51.23,72 54,72 L106,72 C108.76,72 111,74.23 111,77 C111,77 111,77 111,77 L111,108 C111,110.76 108.76,113 106,113 L54,113 C51.23,113 49,110.76 49,108 Z"],["#071B38","M57,85 C57,81.68 59.68,79 63,79 L63,79 C66.31,79 69,81.68 69,85 C69,85 69,85 69,85 L69,85 C69,88.31 66.31,91 63,91 C59.68,91 57,88.31 57,85 Z"],["#071B38","M53,102 C53,97.02 57.47,93 63,93 C68.52,93 73,97.02 73,102 C73,102 73,102 73,102 Z"],["#071B38","M78,92 C78,90.89 78.89,90 80,90 L101,90 C102.10,90 103,90.89 103,92 C103,92 103,92 103,92 L103,92 C103,93.10 102.10,94 101,94 L80,94 C78.89,94 78,93.10 78,92 Z"],["#000000","M164.26,43.60 L152.24,43.60 L152.24,83.12 C152.24,85.40 151.73,87.09 150.72,88.19 C149.70,89.29 148.39,89.84 146.78,89.84 C145.15,89.84 143.82,89.28 142.79,88.17 C141.77,87.06 141.25,85.38 141.25,83.12 L141.25,43.60 L129.23,43.60 C127.35,43.60 125.95,43.19 125.04,42.36 C124.12,41.53 123.66,40.44 123.66,39.08 C123.66,37.67 124.14,36.55 125.09,35.74 C126.04,34.92 127.42,34.51 129.23,34.51 L164.26,34.51 C166.17,34.51 167.58,34.93 168.51,35.77 C169.44,36.61 169.90,37.71 169.90,39.08 C169.90,40.44 169.43,41.53 168.49,42.36 C167.55,43.19 166.14,43.60 164.26,43.60 ZM202.04,84.13 L202.04,82.83 C200.83,84.36 199.55,85.65 198.22,86.69 C196.88,87.73 195.42,88.50 193.84,89.01 C192.25,89.51 190.45,89.77 188.42,89.77 C185.97,89.77 183.77,89.26 181.83,88.25 C179.89,87.23 178.39,85.83 177.32,84.05 C176.06,81.90 175.43,78.81 175.43,74.77 L175.43,54.70 C175.43,52.67 175.89,51.15 176.80,50.15 C177.72,49.15 178.93,48.65 180.44,48.65 C181.97,48.65 183.21,49.16 184.15,50.17 C185.09,51.19 185.56,52.69 185.56,54.70 L185.56,70.92 C185.56,73.27 185.76,75.24 186.16,76.83 C186.55,78.43 187.26,79.68 188.29,80.58 C189.32,81.49 190.71,81.94 192.46,81.94 C194.17,81.94 195.78,81.43 197.29,80.42 C198.80,79.40 199.90,78.08 200.59,76.44 C201.16,75.01 201.44,71.87 201.44,67.02 L201.44,54.70 C201.44,52.69 201.91,51.19 202.85,50.17 C203.8,49.16 205.02,48.65 206.53,48.65 C208.04,48.65 209.25,49.15 210.17,50.15 C211.08,51.15 211.54,52.67 211.54,54.70 L211.54,84.05 C211.54,85.98 211.10,87.43 210.22,88.39 C209.34,89.36 208.21,89.84 206.83,89.84 C205.44,89.84 204.3,89.34 203.39,88.34 C202.49,87.34 202.04,85.93 202.04,84.13 ZM257.67,43.60 L245.64,43.60 L245.64,83.12 C245.64,85.40 245.13,87.09 244.12,88.19 C243.11,89.29 241.8,89.84 240.19,89.84 C238.55,89.84 237.22,89.28 236.20,88.17 C235.17,87.06 234.66,85.38 234.66,83.12 L234.66,43.60 L222.63,43.60 C220.75,43.60 219.36,43.19 218.44,42.36 C217.53,41.53 217.07,40.44 217.07,39.08 C217.07,37.67 217.54,36.55 218.50,35.74 C219.45,34.92 220.83,34.51 222.63,34.51 L257.67,34.51 C259.57,34.51 260.99,34.93 261.91,35.77 C262.84,36.61 263.31,37.71 263.31,39.08 C263.31,40.44 262.84,41.53 261.9,42.36 C260.96,43.19 259.55,43.60 257.67,43.60 ZM279.19,75.22 L279.19,83.68 C279.19,85.73 278.71,87.27 277.74,88.30 C276.78,89.33 275.55,89.84 274.07,89.84 C272.61,89.84 271.41,89.32 270.47,88.28 C269.53,87.24 269.06,85.71 269.06,83.68 L269.06,55.48 C269.06,50.93 270.70,48.65 273.99,48.65 C275.68,48.65 276.89,49.18 277.63,50.25 C278.37,51.31 278.78,52.88 278.85,54.96 C280.07,52.88 281.31,51.31 282.58,50.25 C283.86,49.18 285.56,48.65 287.69,48.65 C289.81,48.65 291.88,49.18 293.88,50.25 C295.89,51.31 296.89,52.72 296.89,54.48 C296.89,55.71 296.46,56.73 295.61,57.54 C294.76,58.34 293.83,58.74 292.85,58.74 C292.47,58.74 291.58,58.51 290.15,58.06 C288.73,57.60 287.48,57.37 286.39,57.37 C284.90,57.37 283.69,57.76 282.75,58.54 C281.81,59.32 281.08,60.48 280.56,62.01 C280.04,63.54 279.68,65.37 279.49,67.48 C279.29,69.60 279.19,72.18 279.19,75.22 ZM328.02,84.13 C325.58,86.03 323.21,87.46 320.92,88.41 C318.63,89.36 316.06,89.84 313.22,89.84 C310.62,89.84 308.34,89.33 306.37,88.30 C304.40,87.27 302.89,85.88 301.83,84.13 C300.76,82.37 300.23,80.46 300.23,78.41 C300.23,75.64 301.11,73.28 302.86,71.32 C304.62,69.37 307.03,68.06 310.10,67.39 C310.74,67.24 312.34,66.91 314.89,66.39 C317.44,65.87 319.62,65.39 321.44,64.96 C323.26,64.53 325.23,64.00 327.36,63.38 C327.23,60.71 326.7,58.75 325.74,57.50 C324.79,56.25 322.82,55.63 319.82,55.63 C317.25,55.63 315.31,55.99 314.02,56.70 C312.72,57.42 311.60,58.50 310.68,59.93 C309.75,61.37 309.09,62.31 308.71,62.77 C308.33,63.23 307.50,63.46 306.24,63.46 C305.10,63.46 304.12,63.09 303.29,62.36 C302.46,61.63 302.05,60.70 302.05,59.56 C302.05,57.78 302.68,56.05 303.94,54.36 C305.20,52.68 307.17,51.30 309.84,50.21 C312.51,49.12 315.84,48.58 319.82,48.58 C324.28,48.58 327.78,49.10 330.33,50.15 C332.87,51.20 334.67,52.87 335.73,55.14 C336.78,57.42 337.30,60.44 337.30,64.20 C337.30,66.57 337.3,68.59 337.28,70.25 C337.27,71.91 337.25,73.75 337.23,75.78 C337.23,77.68 337.54,79.67 338.17,81.73 C338.81,83.80 339.12,85.13 339.12,85.72 C339.12,86.76 338.63,87.71 337.65,88.56 C336.68,89.41 335.57,89.84 334.33,89.84 C333.29,89.84 332.27,89.35 331.25,88.38 C330.24,87.40 329.16,85.98 328.02,84.13 ZM327.36,69.47 C325.87,70.01 323.71,70.59 320.88,71.19 C318.05,71.80 316.09,72.25 315.00,72.53 C313.91,72.81 312.87,73.37 311.88,74.20 C310.89,75.03 310.40,76.18 310.40,77.67 C310.40,79.20 310.98,80.51 312.14,81.58 C313.30,82.66 314.83,83.20 316.71,83.20 C318.71,83.20 320.56,82.76 322.25,81.88 C323.95,81.00 325.19,79.87 325.98,78.49 C326.90,76.95 327.36,74.43 327.36,70.92 ZM381.28,69.99 L381.28,83.46 C381.28,85.59 380.79,87.18 379.83,88.25 C378.86,89.31 377.59,89.84 376.01,89.84 C374.47,89.84 373.23,89.31 372.28,88.25 C371.33,87.18 370.85,85.59 370.85,83.46 L370.85,67.32 C370.85,64.77 370.76,62.79 370.59,61.38 C370.42,59.97 369.95,58.81 369.18,57.91 C368.41,57.01 367.20,56.55 365.54,56.55 C362.23,56.55 360.04,57.69 358.99,59.97 C357.94,62.24 357.42,65.51 357.42,69.77 L357.42,83.46 C357.42,85.56 356.94,87.15 355.99,88.23 C355.03,89.30 353.78,89.84 352.22,89.84 C350.69,89.84 349.43,89.30 348.45,88.23 C347.48,87.15 346.99,85.56 346.99,83.46 L346.99,54.48 C346.99,52.57 347.43,51.12 348.31,50.13 C349.18,49.14 350.34,48.65 351.77,48.65 C353.16,48.65 354.32,49.11 355.24,50.04 C356.17,50.97 356.64,52.25 356.64,53.88 L356.64,54.85 C358.39,52.74 360.27,51.20 362.28,50.21 C364.28,49.22 366.51,48.72 368.96,48.72 C371.50,48.72 373.69,49.23 375.52,50.25 C377.36,51.26 378.86,52.79 380.05,54.85 C381.76,52.77 383.59,51.23 385.54,50.23 C387.50,49.22 389.66,48.72 392.04,48.72 C394.81,48.72 397.20,49.27 399.20,50.36 C401.20,51.45 402.70,53.00 403.69,55.03 C404.56,56.86 404.99,59.75 404.99,63.68 L404.99,83.46 C404.99,85.59 404.51,87.18 403.54,88.25 C402.58,89.31 401.30,89.84 399.72,89.84 C398.19,89.84 396.93,89.30 395.95,88.23 C394.98,87.15 394.49,85.56 394.49,83.46 L394.49,66.43 C394.49,64.25 394.39,62.50 394.21,61.19 C394.02,59.88 393.52,58.78 392.71,57.89 C391.89,57.00 390.65,56.55 389,56.55 C387.66,56.55 386.39,56.95 385.19,57.74 C383.99,58.53 383.06,59.60 382.39,60.93 C381.65,62.64 381.28,65.66 381.28,69.99 ZM424.95,54.40 L424.95,83.68 C424.95,85.71 424.47,87.24 423.51,88.28 C422.54,89.32 421.32,89.84 419.83,89.84 C418.35,89.84 417.14,89.31 416.22,88.25 C415.29,87.18 414.82,85.66 414.82,83.68 L414.82,54.70 C414.82,52.69 415.29,51.19 416.22,50.17 C417.14,49.16 418.35,48.65 419.83,48.65 C421.32,48.65 422.54,49.16 423.51,50.17 C424.47,51.19 424.95,52.6 424.95,54.40 ZM419.94,43.94 C418.53,43.94 417.33,43.50 416.33,42.64 C415.32,41.77 414.82,40.55 414.82,38.96 C414.82,37.53 415.34,36.35 416.36,35.42 C417.39,34.49 418.58,34.03 419.94,34.03 C421.26,34.03 422.42,34.45 423.43,35.29 C424.45,36.13 424.95,37.36 424.95,38.96 C424.95,40.52 424.46,41.74 423.47,42.62 C422.48,43.50 421.31,43.94 419.94,43.94 ZM435.98,49.54 L437.09,49.54 L437.09,43.45 C437.09,41.82 437.13,40.54 437.22,39.61 C437.31,38.69 437.55,37.89 437.94,37.22 C438.34,36.53 438.91,35.96 439.65,35.53 C440.39,35.10 441.22,34.88 442.14,34.88 C443.42,34.88 444.59,35.36 445.62,36.33 C446.32,36.97 446.76,37.76 446.94,38.69 C447.13,39.61 447.22,40.93 447.22,42.64 L447.22,49.54 L450.93,49.54 C452.37,49.54 453.46,49.88 454.22,50.56 C454.97,51.24 455.35,52.11 455.35,53.18 C455.35,54.54 454.81,55.49 453.73,56.03 C452.66,56.58 451.12,56.85 449.11,56.85 L447.22,56.85 L447.22,75.48 C447.22,77.06 447.28,78.28 447.39,79.14 C447.50,79.99 447.8,80.68 448.28,81.21 C448.76,81.75 449.55,82.01 450.63,82.01 C451.23,82.01 452.03,81.91 453.05,81.7 C454.06,81.49 454.85,81.38 455.42,81.38 C456.24,81.38 456.97,81.71 457.63,82.36 C458.28,83.02 458.61,83.83 458.61,84.79 C458.61,86.43 457.72,87.68 455.94,88.54 C454.16,89.41 451.60,89.84 448.26,89.84 C445.09,89.84 442.69,89.31 441.06,88.25 C439.43,87.18 438.36,85.71 437.85,83.83 C437.34,81.95 437.09,79.44 437.09,76.30 L437.09,56.85 L435.75,56.85 C434.29,56.85 433.18,56.50 432.41,55.81 C431.65,55.12 431.26,54.24 431.26,53.18 C431.26,52.11 431.67,51.24 432.47,50.56 C433.27,49.88 434.44,49.54 435.98,49.54 ZM490.60,71.73 L470.78,71.73 C470.81,74.03 471.27,76.06 472.18,77.82 C473.08,79.57 474.28,80.90 475.78,81.79 C477.27,82.68 478.92,83.12 480.73,83.12 C481.94,83.12 483.05,82.98 484.05,82.70 C485.05,82.41 486.02,81.97 486.96,81.36 C487.90,80.76 488.77,80.11 489.56,79.41 C490.35,78.72 491.38,77.78 492.64,76.59 C493.16,76.15 493.90,75.93 494.87,75.93 C495.91,75.93 496.75,76.21 497.39,76.78 C498.04,77.35 498.36,78.15 498.36,79.19 C498.36,80.11 498.00,81.18 497.28,82.40 C496.56,83.63 495.48,84.80 494.03,85.93 C492.59,87.05 490.77,87.99 488.58,88.73 C486.39,89.47 483.87,89.84 481.03,89.84 C474.52,89.84 469.46,87.99 465.85,84.27 C462.24,80.56 460.43,75.53 460.43,69.17 C460.43,66.18 460.88,63.40 461.77,60.84 C462.66,58.28 463.96,56.08 465.66,54.25 C467.37,52.42 469.47,51.02 471.97,50.04 C474.47,49.06 477.24,48.58 480.28,48.58 C484.24,48.58 487.64,49.41 490.47,51.08 C493.30,52.75 495.43,54.91 496.84,57.56 C498.25,60.20 498.95,62.90 498.95,65.65 C498.95,68.19 498.22,69.85 496.76,70.60 C495.30,71.35 493.25,71.73 490.60,71.73 ZM470.78,65.98 L489.15,65.98 C488.91,62.52 487.97,59.92 486.35,58.21 C484.73,56.49 482.60,55.63 479.95,55.63 C477.43,55.63 475.36,56.50 473.73,58.24 C472.11,59.99 471.13,62.57 470.78,65.98 Z"],["#FF9200","M511.90,89.84 C510.37,89.84 509.04,89.35 507.93,88.36 C506.82,87.37 506.26,85.98 506.26,84.20 C506.26,82.69 506.79,81.39 507.85,80.30 C508.92,79.22 510.23,78.67 511.79,78.67 C513.35,78.67 514.68,79.21 515.78,80.29 C516.88,81.36 517.43,82.67 517.43,84.20 C517.43,85.96 516.88,87.34 515.78,88.34 C514.68,89.34 513.38,89.84 511.90,89.84 ZM566.9,69.25 C566.9,72.26 566.43,75.05 565.49,77.6 C564.55,80.14 563.19,82.33 561.40,84.16 C559.62,85.99 557.49,87.40 555.02,88.38 C552.55,89.35 549.76,89.84 546.67,89.84 C543.60,89.84 540.85,89.35 538.4,88.36 C535.95,87.37 533.83,85.95 532.03,84.11 C530.24,82.26 528.88,80.09 527.95,77.58 C527.02,75.07 526.56,72.29 526.56,69.25 C526.56,66.18 527.03,63.37 527.97,60.82 C528.91,58.27 530.26,56.10 532.01,54.29 C533.77,52.48 535.90,51.09 538.4,50.12 C540.89,49.14 543.65,48.65 546.67,48.65 C549.74,48.65 552.52,49.14 555.02,50.13 C557.52,51.12 559.66,52.53 561.44,54.36 C563.22,56.2 564.58,58.37 565.50,60.9 C566.43,63.42 566.9,66.20 566.9,69.25 ZM556.73,69.25 C556.73,65.11 555.82,61.90 554.00,59.60 C552.18,57.30 549.74,56.15 546.67,56.15 C544.69,56.15 542.95,56.66 541.44,57.69 C539.93,58.71 538.77,60.23 537.95,62.23 C537.13,64.24 536.73,66.57 536.73,69.25 C536.73,71.89 537.13,74.21 537.93,76.18 C538.74,78.16 539.89,79.68 541.38,80.73 C542.88,81.78 544.64,82.31 546.67,82.31 C549.74,82.31 552.18,81.15 554.00,78.84 C555.82,76.53 556.73,73.33 556.73,69.25 ZM584.08,54.25 L584.08,55.48 C585.86,53.13 587.81,51.40 589.92,50.30 C592.04,49.20 594.47,48.65 597.21,48.65 C599.89,48.65 602.27,49.23 604.38,50.39 C606.48,51.56 608.05,53.20 609.09,55.33 C609.76,56.57 610.19,57.90 610.39,59.34 C610.59,60.77 610.69,62.60 610.69,64.83 L610.69,83.68 C610.69,85.71 610.22,87.24 609.29,88.28 C608.37,89.32 607.16,89.84 605.68,89.84 C604.17,89.84 602.94,89.31 602.00,88.25 C601.06,87.18 600.59,85.66 600.59,83.68 L600.59,66.80 C600.59,63.46 600.13,60.90 599.20,59.13 C598.27,57.36 596.42,56.48 593.65,56.48 C591.85,56.48 590.20,57.02 588.72,58.09 C587.23,59.17 586.14,60.65 585.45,62.53 C584.96,64.04 584.71,66.86 584.71,70.99 L584.71,83.68 C584.71,85.73 584.23,87.27 583.28,88.30 C582.33,89.33 581.10,89.84 579.59,89.84 C578.13,89.84 576.93,89.31 575.99,88.25 C575.05,87.18 574.58,85.66 574.58,83.68 L574.58,54.40 C574.58,52.47 575.00,51.03 575.84,50.08 C576.68,49.13 577.83,48.65 579.29,48.65 C580.18,48.65 580.99,48.86 581.70,49.28 C582.42,49.70 583,50.33 583.43,51.17 C583.86,52.01 584.08,53.04 584.08,54.25 ZM620.78,83.68 L620.78,39.74 C620.78,37.71 621.23,36.18 622.13,35.14 C623.04,34.10 624.25,33.58 625.79,33.58 C627.32,33.58 628.56,34.10 629.50,35.12 C630.44,36.15 630.91,37.69 630.91,39.74 L630.91,83.68 C630.91,85.73 630.43,87.27 629.48,88.30 C628.53,89.33 627.30,89.84 625.79,89.84 C624.30,89.84 623.10,89.31 622.17,88.25 C621.24,87.18 620.78,85.66 620.78,83.68 ZM651.51,54.40 L651.51,83.68 C651.51,85.71 651.02,87.24 650.06,88.28 C649.09,89.32 647.87,89.84 646.38,89.84 C644.90,89.84 643.69,89.31 642.77,88.25 C641.84,87.18 641.37,85.66 641.37,83.68 L641.37,54.70 C641.37,52.69 641.84,51.19 642.77,50.17 C643.69,49.16 644.90,48.65 646.38,48.65 C647.87,48.65 649.09,49.16 650.06,50.17 C651.02,51.19 651.51,52.6 651.51,54.40 ZM646.5,43.94 C645.09,43.94 643.88,43.50 642.88,42.64 C641.88,41.77 641.37,40.55 641.37,38.96 C641.37,37.53 641.89,36.35 642.91,35.42 C643.94,34.49 645.13,34.03 646.5,34.03 C647.81,34.03 648.97,34.45 649.98,35.29 C651.00,36.13 651.51,37.36 651.51,38.96 C651.51,40.52 651.01,41.74 650.02,42.62 C649.03,43.50 647.86,43.94 646.5,43.94 ZM671.17,54.25 L671.17,55.48 C672.95,53.13 674.90,51.40 677.02,50.30 C679.13,49.20 681.56,48.65 684.31,48.65 C686.98,48.65 689.37,49.23 691.47,50.39 C693.57,51.56 695.15,53.20 696.19,55.33 C696.85,56.57 697.29,57.90 697.48,59.34 C697.68,60.77 697.78,62.60 697.78,64.83 L697.78,83.68 C697.78,85.71 697.32,87.24 696.39,88.28 C695.46,89.32 694.26,89.84 692.77,89.84 C691.26,89.84 690.04,89.31 689.10,88.25 C688.16,87.18 687.69,85.66 687.69,83.68 L687.69,66.80 C687.69,63.46 687.22,60.90 686.3,59.13 C685.37,57.36 683.52,56.48 680.75,56.48 C678.94,56.48 677.30,57.02 675.81,58.09 C674.33,59.17 673.24,60.65 672.55,62.53 C672.05,64.04 671.80,66.86 671.80,70.99 L671.80,83.68 C671.80,85.73 671.33,87.27 670.38,88.30 C669.42,89.33 668.19,89.84 666.68,89.84 C665.22,89.84 664.02,89.31 663.08,88.25 C662.14,87.18 661.67,85.66 661.67,83.68 L661.67,54.40 C661.67,52.47 662.09,51.03 662.94,50.08 C663.78,49.13 664.93,48.65 666.39,48.65 C667.28,48.65 668.08,48.86 668.80,49.28 C669.52,49.70 670.09,50.33 670.52,51.17 C670.96,52.01 671.17,53.04 671.17,54.25 ZM736.15,71.73 L716.34,71.73 C716.36,74.03 716.82,76.06 717.73,77.82 C718.63,79.57 719.83,80.90 721.33,81.79 C722.82,82.68 724.47,83.12 726.28,83.12 C727.49,83.12 728.60,82.98 729.60,82.70 C730.60,82.41 731.57,81.97 732.52,81.36 C733.46,80.76 734.32,80.11 735.11,79.41 C735.90,78.72 736.93,77.78 738.19,76.59 C738.71,76.15 739.45,75.93 740.42,75.93 C741.46,75.93 742.30,76.21 742.94,76.78 C743.59,77.35 743.91,78.15 743.91,79.19 C743.91,80.11 743.55,81.18 742.83,82.40 C742.11,83.63 741.03,84.80 739.58,85.93 C738.14,87.05 736.32,87.99 734.13,88.73 C731.94,89.47 729.42,89.84 726.58,89.84 C720.07,89.84 715.01,87.99 711.40,84.27 C707.79,80.56 705.98,75.53 705.98,69.17 C705.98,66.18 706.43,63.40 707.32,60.84 C708.21,58.28 709.51,56.08 711.21,54.25 C712.92,52.42 715.02,51.02 717.52,50.04 C720.02,49.06 722.79,48.58 725.84,48.58 C729.79,48.58 733.19,49.41 736.02,51.08 C738.85,52.75 740.98,54.91 742.39,57.56 C743.80,60.20 744.50,62.90 744.50,65.65 C744.50,68.19 743.77,69.85 742.31,70.60 C740.85,71.35 738.80,71.73 736.15,71.73 ZM716.34,65.98 L734.70,65.98 C734.46,62.52 733.52,59.92 731.90,58.21 C730.28,56.49 728.15,55.63 725.50,55.63 C722.98,55.63 720.91,56.50 719.29,58.24 C717.67,59.99 716.68,62.57 716.34,65.98 Z"]] };

/* Дисклеймер футера сайта, дословно по языкам (архив 05.12.2026, блок futer 142585273). */
var DISC = {
  es: "TuTrámite.online, asesor informativo. Informamos y orientamos. La decisión final sobre los documentos la toma Extranjería.",
  ru: "TuTrámite.online, asesor informativo. Информируем и ориентируем. Финальное решение по документам принимает Extranjería.",
  uk: "TuTrámite.online, asesor informativo. Інформуємо та орієнтуємо. Остаточне рішення щодо документів приймає Extranjería.",
  en: "TuTrámite.online, asesor informativo. We inform and guide. Final decisions on documents rest with Extranjería.",
  ro: "TuTrámite.online, asesor informativo. Informăm și orientăm. Decizia finală privind documentele aparține Extranjería.",
  fr: "TuTrámite.online, asesor informativo. Nous informons et orientons. La décision finale sur les documents appartient à Extranjería."
};
var I18N = {
  es: { pg: "Página {x} de {y}", qr: "Página de su trámite", date: "Fecha" },
  ru: { pg: "Страница {x} из {y}", qr: "Страница маршрута", date: "Дата" },
  uk: { pg: "Сторінка {x} з {y}", qr: "Сторінка маршруту", date: "Дата" },
  en: { pg: "Page {x} of {y}", qr: "Route page", date: "Date" },
  ro: { pg: "Pagina {x} din {y}", qr: "Pagina traseului", date: "Data" },
  fr: { pg: "Page {x} sur {y}", qr: "Page du parcours", date: "Date" }
};
var MES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
var MUESTRA = "MUESTRA · NO VÁLIDO";

/* ---------- загрузка ---------- */
var cache = {};
function b64(buf) { var a = new Uint8Array(buf), s = "", i; for (i = 0; i < a.length; i += 8192) s += String.fromCharCode.apply(null, a.subarray(i, i + 8192)); return btoa(s); }
function script(list, ok) {
  return new Promise(function (res, rej) {
    var i = 0;
    (function next() {
      if (ok()) return res();
      if (i >= list.length) return rej(new Error("tt-pdf: lib"));
      var it = list[i++], s = document.createElement("script");
      s.src = it[0]; s.integrity = it[1]; s.crossOrigin = "anonymous";
      s.onload = function () { ok() ? res() : next(); }; s.onerror = next;
      document.head.appendChild(s);
    })();
  });
}
function font(key) {
  if (cache[key]) return cache[key];
  var list = FONTS[key], i = 0;
  cache[key] = new Promise(function (res, rej) {
    (function next() {
      if (i >= list.length) return rej(new Error("tt-pdf: font " + key));
      var it = list[i++];
      fetch(it[0]).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (buf) {
        if (!(W.crypto && crypto.subtle)) return buf;
        return crypto.subtle.digest("SHA-384", buf).then(function (h) { if ("sha384-" + b64(h) !== it[1]) throw 0; return buf; });
      }).then(res, next);
    })();
  });
  return cache[key];
}
function libs(needQr) {
  var p = script(CDN.pl, function () { return !!W.PDFLib; }).then(function () { return script(CDN.fk, function () { return !!W.fontkit; }); });
  if (needQr) p = p.then(function () { return script(CDN.qr, function () { return !!W.qrcode; }).catch(function () { return null; }); });
  return p;
}

/* ---------- утилиты ---------- */
function hex(c) { var n = parseInt(c.slice(1), 16); return W.PDFLib.rgb((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); }
function clean(t) {
  return String(t == null ? "" : t)
    .replace(/[☐☑☒⚠ℹ✓✔️]/g, "")
    .replace(/\s+\u2014\s+/g, ", ").replace(/\u2014/g, "-")
    .replace(/ /g, " ").replace(/[ \t]+/g, " ").trim();
}
function toDate(d) { if (d instanceof Date) return d; if (typeof d === "string" && /^\d{4}-\d\d-\d\d/.test(d)) { var p = d.split(/\D/); return new Date(+p[0], +p[1] - 1, +p[2]); } return new Date(d || Date.now()); }
function fmtEs(d) { d = toDate(d); return d.getDate() + " de " + MES[d.getMonth()] + " de " + d.getFullYear(); }
function fmtNum(d) { d = toDate(d); function z(n) { return (n < 10 ? "0" : "") + n; } return z(d.getDate()) + "." + z(d.getMonth() + 1) + "." + d.getFullYear(); }

/* ---------- движок вёрстки ---------- */
function Doc(pdf, F, std, o) {
  this.pdf = pdf; this.F = F; this.std = std; this.o = o || {};
  this.pages = []; this.page = null; this.y = 0;
  this.sets = {};
  for (var k in F) this.sets[k] = F[k].getCharacterSet ? toSet(F[k].getCharacterSet()) : null;
  this.newPage();
}
function toSet(a) { var s = {}; for (var i = 0; i < a.length; i++) s[a[i]] = 1; return s; }
Doc.prototype.top = function () { return PH - FR.t - (this.o.topExtra || 0); };
Doc.prototype.newPage = function () { this.page = this.pdf.addPage([PW, PH]); this.pages.push(this.page); this.y = this.top(); this.o.topExtra = 0; };
Doc.prototype.room = function () { return this.y - FR.b; };
Doc.prototype.need = function (h) { if (this.room() < h) this.newPage(); };
Doc.prototype.safe = function (t, fk) {
  var s = this.sets[fk]; if (!s) return t;
  var out = "", i, c;
  for (i = 0; i < t.length; i++) { c = t.charCodeAt(i); out += (s[c] || c === 10) ? t[i] : (c === 8805 ? ">=" : ""); }
  return out;
};
/* разбор **жирного** на токены-слова */
Doc.prototype.tokens = function (text, fk, bk, size) {
  var parts = String(text).split("**"), toks = [], self = this, sp = false;
  parts.forEach(function (part, i) {
    var f = (i % 2) ? bk : fk;
    var ws = part.split(/(\s+)/);
    ws.forEach(function (w) {
      if (!w) return;
      if (/^\s+$/.test(w)) { sp = true; return; }
      w = self.safe(w, f);
      if (!w) return;
      toks.push({ t: w, f: f, sp: sp && toks.length > 0, w: self.F[f].widthOfTextAtSize(w, size) });
      sp = false;
    });
    if (/\s$/.test(part)) sp = true;
  });
  return toks;
};
Doc.prototype.lines = function (toks, width, size) {
  var lines = [], cur = [], cw = 0, self = this;
  function spw(t) { return self.F[t.f].widthOfTextAtSize(" ", size); }
  function push() { if (cur.length) lines.push({ toks: cur, w: cw }); cur = []; cw = 0; }
  toks.forEach(function (t) {
    if (t.w > width) { /* слово длиннее строки: режем по символам */
      push(); var s = t.t, chunk = "";
      for (var i = 0; i < s.length; i++) {
        var nx = chunk + s[i];
        if (self.F[t.f].widthOfTextAtSize(nx, size) > width && chunk) { lines.push({ toks: [{ t: chunk, f: t.f, sp: false, w: self.F[t.f].widthOfTextAtSize(chunk, size) }], w: 0 }); chunk = s[i]; } else chunk = nx;
      }
      var cwid = self.F[t.f].widthOfTextAtSize(chunk, size); cur = [{ t: chunk, f: t.f, sp: false, w: cwid }]; cw = cwid; return;
    }
    var add = (cur.length && t.sp ? spw(t) : 0) + t.w;
    if (cur.length && cw + add > width) { push(); t = { t: t.t, f: t.f, sp: false, w: t.w }; add = t.w; }
    cur.push(t); cw += add;
  });
  push();
  return lines;
};
/* абзац: o = {f, b, size, lh, indL, indR, align, color, before, after, hang, hangW, hangF, keep, first} */
Doc.prototype.para = function (text, o) {
  var size = o.size, lh = o.lh, indL = o.indL || 0, indR = o.indR || 0, self = this;
  var x0 = FR.l + indL + (o.hangW || 0), width = FR.w - indL - indR - (o.hangW || 0);
  var paras = String(clean(text)).split("\n");
  if (o.before) { if (this.y < this.top() - 0.1) this.y -= o.before; }
  paras.forEach(function (ptext, pi) {
    var ls = self.lines(self.tokens(ptext, o.f, o.b || o.f, size), width, size);
    if (!ls.length) ls = [{ toks: [], w: 0 }];
    var keep = (o.keep || 0) * lh;
    /* заголовок не остаётся внизу страницы; первая строка абзаца не остаётся одна */
    if (self.room() < lh * Math.min(ls.length, 2) + keep) self.newPage();
    ls.forEach(function (ln, li) {
      var left = ls.length - li;
      if (self.room() < lh) self.newPage();
      else if (left === 2 && self.room() < lh * 2 && ls.length > 2) self.newPage(); /* висячая строка */
      var base = self.y - size * 0.93;
      if (li === 0 && pi === 0 && o.hang) {
        var hf = o.hangF || o.b || o.f;
        self.page.drawText(self.safe(o.hang, hf), { x: FR.l + indL, y: base, size: size, font: self.F[hf], color: o.hangColor || o.color });
      }
      if (li === 0 && pi === 0 && o.onFirst) o.onFirst(base, size);
      self.drawLine(ln, x0, base, width, size, o.align, li === ls.length - 1, o.color);
      self.y -= lh;
    });
    if (pi < paras.length - 1) self.y -= (o.gap || 0);
  });
  this.y -= (o.after || 0);
};
Doc.prototype.drawLine = function (ln, x0, base, width, size, align, last, color, pg) {
  var self = this, P = pg || this.page, n = 0, x = x0, extra = 0;
  ln.toks.forEach(function (t, i) { if (i && t.sp) n++; });
  if (align === "center") x = x0 + (width - ln.w) / 2;
  else if (align === "right") x = x0 + width - ln.w;
  else if (align === "justify" && !last && n) extra = (width - ln.w) / n;
  ln.toks.forEach(function (t, i) {
    if (i && t.sp) x += self.F[t.f].widthOfTextAtSize(" ", size) + extra;
    P.drawText(t.t, { x: x, y: base, size: size, font: self.F[t.f], color: color });
    x += t.w;
  });
};
Doc.prototype.textW = function (t, fk, size) { return this.F[fk].widthOfTextAtSize(this.safe(clean(t), fk), size); };
Doc.prototype.text = function (pg, t, x, y, fk, size, color, align) {
  t = this.safe(clean(t), fk); var w = this.F[fk].widthOfTextAtSize(t, size);
  if (align === "right") x -= w; else if (align === "center") x -= w / 2;
  pg.drawText(t, { x: x, y: y, size: size, font: this.F[fk], color: color });
};
Doc.prototype.rule = function (pg, x1, y, x2, th, color) { pg.drawLine({ start: { x: x1, y: y }, end: { x: x2, y: y }, thickness: th, color: color }); };
/* таблица: o = {head, rows, w (доли), f, b, size, lh, line, headLine, pad, color} */
Doc.prototype.table = function (o) {
  var self = this, ws = o.w || o.head.map(function () { return 1 / o.head.length; }), pad = o.pad || 1.6 * MM;
  var cols = ws.map(function (f) { return f * FR.w; });
  function measure(row, fk) {
    return row.map(function (cell, i) { return self.lines(self.tokens(clean(cell), fk, o.b, o.size), cols[i] - 2 * pad, o.size); });
  }
  function drawRow(row, fk, isHead) {
    var L = measure(row, fk), n = Math.max.apply(null, L.map(function (l) { return l.length; })), h = n * o.lh + 2 * pad;
    if (self.room() < h) { self.newPage(); if (!isHead && o.head) drawRow(o.head, o.b, true); }
    var x = FR.l, top = self.y;
    L.forEach(function (ls, i) {
      ls.forEach(function (ln, k) { self.drawLine(ln, x + pad, top - pad - o.size * 0.93 - k * o.lh, cols[i] - 2 * pad, o.size, "left", true, o.color); });
      x += cols[i];
    });
    self.y -= h;
    self.rule(self.page, FR.l, self.y, FR.l + FR.w, isHead ? (o.headTh || 0.75) : 0.5, isHead ? (o.headLine || o.line) : o.line);
    if (o.grid) {
      var xx = FR.l; self.page.drawLine({ start: { x: xx, y: top }, end: { x: xx, y: self.y }, thickness: 0.5, color: o.line });
      cols.forEach(function (c) { xx += c; self.page.drawLine({ start: { x: xx, y: top }, end: { x: xx, y: self.y }, thickness: 0.5, color: o.line }); });
    }
  }
  if (o.before) this.y -= o.before;
  if (o.head) { this.need(o.lh * 3 + 4 * pad); this.rule(this.page, FR.l, this.y, FR.l + FR.w, o.grid ? 0.5 : 0, o.line); drawRow(o.head, o.b, true); }
  o.rows.forEach(function (r) { drawRow(r, o.f, false); });
  this.y -= (o.after || 0);
};
Doc.prototype.watermark = function (fk) {
  var self = this, size = 44, f = this.F[fk], tw = f.widthOfTextAtSize(MUESTRA, size), a = 45 * Math.PI / 180;
  this.pages.forEach(function (pg) {
    pg.drawText(MUESTRA, { x: PW / 2 - Math.cos(a) * tw / 2 + Math.sin(a) * size / 3, y: PH / 2 - Math.sin(a) * tw / 2 - Math.cos(a) * size / 3, size: size, font: f, color: W.PDFLib.rgb(0.55, 0.55, 0.55), opacity: 0.16, rotate: W.PDFLib.degrees(45) });
  });
};

/* ---------- стандарт А: документ для органа ---------- */
var A = { size: 12, lh: 18, after: 6, cita: 11, citaLh: 15.5 };
function blockA(d, b) {
  var K = W.PDFLib.rgb(0, 0, 0);
  var base = { f: "r", b: "b", size: A.size, lh: A.lh, align: "justify", color: K, after: A.after };
  function ext(o) { var r = {}, k; for (k in base) r[k] = base[k]; for (k in o) r[k] = o[k]; return r; }
  switch (b.t) {
    case "h": d.para(String(b.x).toUpperCase(), ext({ f: "b", align: "center", before: 12, after: 6, keep: 2 })); break;
    case "sec": d.para(b.x, ext({ f: "b", align: "left", before: 12, after: 6, keep: 2 })); break;
    case "num": d.para("**" + b.n + ".-** " + b.x, ext({})); break;
    case "cita": d.para(b.x + (b.src ? " " + b.src : ""), ext({ size: A.cita, lh: A.citaLh, indL: 10 * MM, after: 8 })); break;
    case "doc": d.para(b.x, ext({ hang: b.n, hangF: "r", hangW: 12 * MM, after: 2, align: "justify" })); break;
    case "li": d.para(String(b.x).replace(/^\s*[\u2022\u2013\-]\s*/, ""), ext({ hang: "•", hangW: 6 * MM, indL: 4 * MM, after: 2 })); break;
    case "small": d.para(b.x, ext({ f: "i", size: 10.5, lh: 15, after: 6 })); break;
    case "table": d.table({ head: b.head, rows: b.rows, w: b.w, f: "r", b: "b", size: 10.5, lh: 14, line: K, grid: true, before: 4, after: 10, color: K }); break;
    case "sp": d.y -= (b.h || 6) * MM; break;
    default: d.para(b.x, ext(b.o || {}));
  }
}
function organo(spec) {
  spec = spec || {};
  return libs(false).then(function () {
    return Promise.all(["serif-r", "serif-b", "serif-i"].map(font));
  }).then(function (bufs) {
    var PL = W.PDFLib;
    return PL.PDFDocument.create().then(function (pdf) {
      pdf.registerFontkit(W.fontkit);
      return Promise.all(bufs.map(function (b) { return pdf.embedFont(b, { subset: true }); })).then(function (fs) {
        var F = { r: fs[0], b: fs[1], i: fs[2] }, K = PL.rgb(0, 0, 0);
        var d = new Doc(pdf, F, "A");
        if (spec.organo) d.para(spec.organo, { f: "b", size: A.size, lh: A.lh, align: "left", color: K, after: 0 });
        if (spec.ref) d.para(spec.ref, { f: "r", size: A.size, lh: A.lh, align: "left", color: K, after: 0 });
        if (spec.organo || spec.ref) d.y -= A.lh;
        if (spec.title) d.para(String(spec.title).toUpperCase(), { f: "b", size: A.size, lh: A.lh, align: "center", color: K, after: spec.subtitle ? 2 : 12 });
        if (spec.subtitle) d.para(spec.subtitle, { f: "r", size: 11, lh: 15.5, align: "center", color: K, after: 12, indL: 8 * MM, indR: 8 * MM });
        /* S742: последний абзац, дата и подпись держатся на одном листе */
        var bl = spec.blocks || [], iF = -1, iE = -1;
        bl.forEach(function (b, i) { if (b.t === "p" && /^Fdo\.:/.test(b.x)) iF = i; else if (b.t === "p" && /^En .+, a \d/.test(b.x)) iE = i; });
        var iS = (iE >= 0 && iF > iE && iF - iE <= 2) ? ((iE > 0 && bl[iE - 1].t === "p") ? iE - 1 : iE) : -1;
        bl.forEach(function (b, i) {
          if (i === iS) {
            var n0 = i < iE ? d.lines(d.tokens(clean(b.x), "r", "b", A.size), FR.w, A.size).length : 0, H = (n0 + 2) * A.lh + (n0 ? A.after : 0) + 18 * MM + 2;
            if (n0 <= 14 && d.room() < H) d.newPage();
          }
          blockA(d, b);
        });
        if (spec.lugar || spec.fecha) {
          d.y -= 6;
          d.para("En " + (spec.lugar || "____________") + ", a " + (typeof spec.fecha === "string" && !/^\d{4}-/.test(spec.fecha) ? spec.fecha : fmtEs(spec.fecha)) + ".", { f: "r", size: A.size, lh: A.lh, align: "left", color: K, after: 0, keep: spec.firmante ? 6 : 4 });
        }
        if (spec.firmante) {
          d.need(30 * MM); d.y -= 22 * MM;
          d.para("Fdo.: " + spec.firmante, { f: "r", size: A.size, lh: A.lh, align: "left", color: K, after: 0 });
          if (spec.firmaNota) d.para(spec.firmaNota, { f: "i", size: 10.5, lh: 15, align: "left", color: K, after: 0 });
        }
        var n = d.pages.length;
        d.pages.forEach(function (pg, i) { d.text(pg, I18N.es.pg.replace("{x}", i + 1).replace("{y}", n), PW / 2, 14 * MM, "r", 10, K, "center"); });
        if (spec.muestra) d.watermark("b");
        meta(pdf, spec, "es");
        return pdf.save();
      });
    });
  });
}

/* ---------- стандарт Б: документ для клиента ---------- */
var C = { dark: "#0D0F1A", acc: "#F47B20", grey: "#5B6070", line: "#D5D8DF", ok: "#2E7D4F", stop: "#B3261E" };
var B = { size: 10, lh: 15, small: 8.5, smallLh: 12.5, h1: 17, h1Lh: 21, h2: 12, h2Lh: 16 };
function blockB(d, b, col, lang) {
  var base = { f: "r", b: "b", size: B.size, lh: B.lh, align: "left", color: col.dark, after: 4 };
  function ext(o) { var r = {}, k; for (k in base) r[k] = base[k]; for (k in o) r[k] = o[k]; return r; }
  var box = 3.4 * MM, ind = 7 * MM;
  switch (b.t) {
    case "h2":
      var st = b.st ? (b.st === "ok" ? col.ok : b.st === "stop" ? col.stop : col.acc) : null;
      var nw = b.n ? d.textW(b.n, "h", B.h2) + 2.5 * MM : 0;
      d.para(b.x, ext({ f: "h", b: "h", size: B.h2, lh: B.h2Lh, before: 14, after: b.sx ? 0 : 5, keep: 3, hang: b.n || "", hangF: "h", hangW: nw, hangColor: col.acc }));
      if (b.sx) d.para(b.sx, ext({ size: B.small, lh: B.smallLh, color: st || col.grey, after: 5, indL: nw }));
      break;
    case "check":
      var on = !!b.on;
      d.para((b.n ? "**" + b.n + "**  " : "") + "**" + b.x + "**" + (b.tag ? "  " + b.tag : ""), ext({ indL: ind, after: 1, keep: (b.d && b.d.length) || b.es ? 2 : 0, onFirst: function (base, size) {
        var y = base - 0.6; d.page.drawRectangle({ x: FR.l, y: y, width: box, height: box, borderColor: on ? col.acc : col.dark, borderWidth: 0.8, color: on ? col.acc : undefined });
        if (on) d.page.drawSvgPath("M 0.7 1.9 L 1.5 2.7 L 2.8 0.8", { x: FR.l, y: y + box, scale: MM, borderColor: W.PDFLib.rgb(1, 1, 1), borderWidth: 1.1 });
      } }));
      if (b.es) d.para(b.es, ext({ f: "i", b: "i", size: 9, lh: 13, indL: ind, color: col.grey, after: 1 }));
      (b.d || []).forEach(function (x) { d.para(x, ext({ size: 9, lh: 13.5, indL: ind, after: 1 })); });
      if (b.ref) d.para(b.ref, ext({ size: 7.8, lh: 11, indL: ind, color: col.grey, after: 1 }));
      d.y -= 5;
      break;
    case "note":
      var bar = b.kind === "stop" ? col.stop : b.kind === "info" ? col.grey : col.acc, y0 = d.y, p0 = d.pages.length;
      d.para(b.x, ext({ size: 9, lh: 13.5, indL: 4 * MM, after: 0, b: "b" }));
      var y1 = d.y, pg = d.page;
      if (d.pages.length === p0) pg.drawRectangle({ x: FR.l, y: y1 + 2, width: 1.4, height: y0 - y1 - 2, color: bar });
      d.y -= 6;
      break;
    case "ul": (b.items || []).forEach(function (x) { d.para(String(x).replace(/^\s*[\u2022\u2013\-]\s*/, ""), ext({ hang: "•", hangW: 4.5 * MM, hangColor: col.acc, after: 2 })); }); d.y -= 3; break;
    case "ol": (b.items || []).forEach(function (x, i) { d.para(x, ext({ hang: (i + 1) + ".", hangW: 6.5 * MM, hangF: "b", hangColor: col.acc, after: 3 })); }); d.y -= 3; break;
    case "kv": d.table({ rows: b.rows, w: b.w || [0.32, 0.68], f: "r", b: "b", size: 9, lh: 13, line: col.line, color: col.dark, after: 8 }); break;
    case "table": d.table({ head: b.head, rows: b.rows, w: b.w, f: "r", b: "b", size: 9, lh: 13, line: col.line, headLine: col.acc, headTh: 1, color: col.dark, before: 2, after: 8 }); break;
    case "cita": d.para(b.x, ext({ f: "i", b: "i", size: 8.5, lh: 12.5, indL: 4 * MM, color: col.grey, after: 4 })); break;
    case "small": d.para(b.x, ext({ size: B.small, lh: B.smallLh, color: col.grey })); break;
    case "sp": d.y -= (b.h || 4) * MM; break;
    case "page": d.newPage(); break;
    default: d.para(b.x, ext(b.o || {}));
  }
}
function drawLogo(pg, x, yTop, h) {
  var s = h / LOGO.h;
  LOGO.p.forEach(function (p) { pg.drawSvgPath(p[1], { x: x, y: yTop, scale: s, color: hex(p[0]), borderWidth: 0 }); });
  return LOGO.w * s;
}
function drawQr(d, pg, url, x, yTop, size) {
  if (!W.qrcode || !url) return false;
  try {
    var q = W.qrcode(0, "M"); q.addData(url); q.make();
    var n = q.getModuleCount(), m = size / n, K = hex(C.dark);
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) pg.drawRectangle({ x: x + c * m, y: yTop - (r + 1) * m, width: m + 0.05, height: m + 0.05, color: K });
    return true;
  } catch (e) { return false; }
}
function cliente(spec) {
  spec = spec || {};
  var lang = I18N[spec.lang] ? spec.lang : "es", L = I18N[lang];
  return libs(!!spec.url).then(function () {
    return Promise.all(["sans-r", "sans-b", "sans-i", "head-b"].map(font));
  }).then(function (bufs) {
    var PL = W.PDFLib;
    return PL.PDFDocument.create().then(function (pdf) {
      pdf.registerFontkit(W.fontkit);
      return Promise.all(bufs.map(function (b) { return pdf.embedFont(b, { subset: true }); })).then(function (fs) {
        var F = { r: fs[0], b: fs[1], i: fs[2], h: fs[3] }, col = {}, k;
        for (k in C) col[k] = hex(C[k]);
        var d = new Doc(pdf, F, "B");
        /* титульный блок первой страницы */
        var qrW = spec.url && W.qrcode ? 20 * MM : 0, y0 = d.y;
        d.para(spec.title || "", { f: "h", b: "h", size: B.h1, lh: B.h1Lh, color: col.dark, indR: qrW ? qrW + 6 * MM : 0, after: 3 });
        if (spec.subtitle) d.para(spec.subtitle, { f: "r", b: "b", size: 10.5, lh: 14.5, color: col.dark, indR: qrW ? qrW + 6 * MM : 0, after: 3 });
        if (spec.meta) d.para(spec.meta, { f: "r", b: "b", size: B.small, lh: B.smallLh, color: col.grey, indR: qrW ? qrW + 6 * MM : 0, after: 0 });
        if (qrW) {
          drawQr(d, d.pages[0], spec.url, FR.l + FR.w - qrW, y0, qrW);
          d.text(d.pages[0], L.qr, Math.min(FR.l + FR.w - qrW / 2 + d.textW(L.qr, "r", 6.5) / 2, FR.l + FR.w), y0 - qrW - 9, "r", 6.5, col.grey, "right");
          d.y = Math.min(d.y, y0 - qrW - 12);
        }
        d.y -= 4; d.rule(d.page, FR.l, d.y, FR.l + FR.w, 0.5, col.line); d.y -= 8;
        (spec.blocks || []).forEach(function (b) { blockB(d, b, col, lang); });
        /* шапка и подвал на каждой странице */
        var n = d.pages.length, disc = DISC[lang] || DISC.es, today = fmtNum(spec.date);
        d.pages.forEach(function (pg, i) {
          var hy = PH - 11 * MM;
          drawLogo(pg, FR.l, hy, 7 * MM);
          d.text(pg, String(spec.kind || "").toUpperCase(), FR.l + FR.w, hy - 3.2 * MM, "b", 7.5, col.grey, "right");
          d.text(pg, L.date + ": " + today, FR.l + FR.w, hy - 6.6 * MM, "r", 7.5, col.grey, "right");
          d.rule(pg, FR.l, PH - 20.5 * MM, FR.l + FR.w, 0.9, col.acc);
          d.rule(pg, FR.l, 19 * MM, FR.l + FR.w, 0.5, col.line);
          var dl = d.lines(d.tokens(disc, "r", "r", 7), FR.w - 32 * MM, 7);
          dl.forEach(function (ln, j) { d.drawLine(ln, FR.l, 15.5 * MM - j * 9, FR.w, 7, "left", true, col.grey, pg); });
          d.text(pg, (spec.url || "tutramite.online").replace(/^https?:\/\//, ""), FR.l, 15.5 * MM - dl.length * 9 - 1, "r", 7, col.grey, "left");
          d.text(pg, L.pg.replace("{x}", i + 1).replace("{y}", n), FR.l + FR.w, 15.5 * MM, "b", 7.5, col.dark, "right");
        });
        if (spec.muestra) d.watermark("h");
        meta(pdf, spec, lang);
        return pdf.save();
      });
    });
  });
}
function meta(pdf, spec, lang) {
  try {
    pdf.setTitle(clean(spec.title || spec.kind || "Documento"), { showInWindowTitleBar: true });
    pdf.setLanguage(lang === "es" ? "es-ES" : lang);
    pdf.setProducer(""); pdf.setCreator(spec.std === "A" ? "" : "TuTrámite.online");
    if (spec.std !== "A") pdf.setAuthor("TuTrámite.online");
  } catch (e) {}
}
function save(bytes, name) {
  var b = new Blob([bytes], { type: "application/pdf" }), a = document.createElement("a");
  a.href = URL.createObjectURL(b); a.download = name || "documento.pdf"; document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 6000);
}

/* ---------- переходники от текущих генераторов ---------- */
function here(info) {
  info = info || {};
  var loc = W.location || { pathname: "/", search: "" }, seg = loc.pathname.split("/")[1] || "";
  if (!info.lang) info.lang = I18N[seg] ? seg : "es";
  if (info.muestra === undefined) info.muestra = /[?&]demo=1(&|$)/.test(loc.search) || W.DEMO === true || !!W.AP_DEMO || !!W.A1_DEMO || /\/demo\//.test(loc.pathname);
  if (!info.url) {
    var r = (loc.search.match(/[?&]r=([a-z0-9-]+)/) || [])[1], P = { ua: "proteccion-residencia", rg: "regimen-general", nom: "nomadas" }, m = r && r.match(/^(ua|rg|nom)-(.+)$/);
    info.url = "https://tutramite.online" + (m ? "/" + info.lang + "/" + P[m[1]] + "/" + m[2] : loc.pathname.replace(/\/(checklist|cabinet)$/, "").replace(/\/demo\/[^\/]+$/, ""));
  }
  return info;
}
var ORD = /^(PRIMERO|SEGUNDO|TERCERO|CUARTO|QUINTO|SEXTO|S[ÉE]PTIMO|OCTAVO|NOVENO|D[ÉE]CIMO)[\.\-]*\s*/;
/* motor-a2: P = [[тип, текст, ...]] (t, c, h, q, p, sp, li, n, bh), o.foot пусто: документ для органа */
function fromA2(P, o, info) {
  info = here(info);
  if (!o || !o.foot) {
    var spec = { std: "A", lang: "es", blocks: [], muestra: info.muestra, lugar: info.lugar, fecha: info.fecha, firmante: info.firmante, firmaNota: info.firmaNota };
    var started = false, tail = false;
    P.forEach(function (it) {
      var k = it[0], s = clean(it[1]);
      if (k === "t") { spec.title = s; return; }
      if (k === "c") { if (!started) spec.subtitle = spec.subtitle ? spec.subtitle + " " + s : s; else spec.blocks.push({ t: "small", x: s }); return; }
      if (k === "sp") return;
      if (!started && k === "p" && /^A la /i.test(s)) { spec.organo = s.replace(/\.$/, ""); started = true; return; }
      started = true;
      if (!spec.firmante) { var fm = s.match(/^([A-ZÁÉÍÓÚÑÜ][A-ZÁÉÍÓÚÑÜ\u0027 -]{2,}),\s/); if (fm) spec.firmante = fm[1].trim(); }
      if (/^En .+, a \d/.test(s) && info.lugar === undefined) { spec.cierre = s; tail = true; spec.blocks.push({ t: "p", x: s, o: { align: "left", after: 0 } }); return; }
      if (/^(Firma|Fdo)/.test(s)) { spec.blocks.push({ t: "sp", h: 18 }); spec.blocks.push({ t: "p", x: "Fdo.: " + (spec.firmante || "______________________"), o: { align: "left", after: 0 } }); delete spec.firmante; return; }
      if (/^\(firma/.test(s)) { spec.blocks.push({ t: "small", x: s }); return; }
      if (k === "h") { if (/^[A-ZÁÉÍÓÚÑ ]{4,}:?$/.test(s)) spec.blocks.push({ t: "h", x: s.replace(/:$/, "") }); else spec.blocks.push({ t: "sec", x: s }); return; }
      if (k === "q") { spec.blocks.push({ t: "cita", x: s }); return; }
      if (k === "li") { var m = s.match(/^(\d+(\.\d+)*\.?)\s+(.*)$/); if (m) spec.blocks.push({ t: "doc", n: m[1], x: m[3] }); else spec.blocks.push({ t: "li", x: s }); return; }
      if (k === "n") { spec.blocks.push({ t: "small", x: s }); return; }
      if (k === "bh") { spec.blocks.push({ t: "sec", x: s }); return; }
      var mm = s.match(ORD);
      if (mm) { spec.blocks.push({ t: "num", n: mm[1], x: s.slice(mm[0].length) }); return; }
      spec.blocks.push({ t: "p", x: s });
    });
    return spec;
  }
  var sb = { std: "B", lang: info.lang || "es", kind: info.kind || clean(o.foot).replace(/^TuTr[áa]mite\.online\s*·\s*/i, ""), url: info.url, date: info.date, muestra: info.muestra, blocks: [] };
  var meta1 = [];
  P.forEach(function (it) {
    var k = it[0], s = clean(it[1]);
    if (k === "t") { sb.title = s; return; }
    if (k === "c") { meta1.push(s); return; }
    if (k === "sp") return;
    if (k === "bh") { sb.blocks.push({ t: "h2", x: s, st: it[2] ? "ok" : "warn" }); return; }
    if (k === "h") { sb.blocks.push({ t: "h2", x: s }); return; }
    if (k === "li") {
      var raw = String(it[1] || ""), on = /☑/.test(raw), m = s.match(/^(\d+(\.\d+)*\.?)\s+(.*)$/);
      if (/^[☐☑]/.test(raw.trim()) || m) sb.blocks.push({ t: "check", on: on, n: m ? m[1] : "", x: m ? m[3] : s, es: it[3] ? clean(it[3]) : "" });
      else sb.blocks.push({ t: "ul", items: [s] });
      return;
    }
    if (k === "n") { sb.blocks.push({ t: "note", kind: it[2] === "w" ? "warn" : "info", x: s }); return; }
    if (k === "q") { sb.blocks.push({ t: "cita", x: s }); return; }
    if (k === "w") { sb.blocks.push({ t: "note", kind: "warn", x: s.replace(/^!\s*/, "") }); return; }
    if (k === "l") { var on2 = /☑/.test(String(it[1])); sb.blocks.push({ t: "check", on: on2, x: s }); return; }
    if (k === "s") { sb.blocks.push({ t: "small", x: s }); return; }
    sb.blocks.push({ t: "p", x: s });
  });
  sb.meta = meta1.join(" · ");
  return sb;
}
/* motor-a1 и motor-m191: данные plain() / risks() / fold() внутри движка, см. пример вызова */
function fromList(D, info) {
  info = here(info);
  var T = info.T || {}, sb = { std: "B", lang: info.lang || "es", kind: info.kind || T.t1, title: T.t1, subtitle: info.head, meta: info.meta, url: info.url, date: info.date, muestra: info.muestra, blocks: [] };
  if ((info.risks || []).length && T.warns) sb.blocks.push({ t: "h2", x: T.warns });
  (info.risks || []).forEach(function (r) { sb.blocks.push({ t: "note", kind: r[0] === "stop" ? "stop" : "warn", x: (r[0] === "stop" && T.stop ? "**" + T.stop + ".** " : r[0] === "warn" && T.att ? "**" + T.att + ".** " : "") + clean(r[1]) }); });
  if (D.length && T.sum) sb.blocks.push({ t: "h2", x: T.sum });
  if (D.length) sb.blocks.push({ t: "kv", rows: D.map(function (Bk) { return [Bk.n + ". " + clean(Bk.t), Bk.has ? (Bk.ok ? T.ok : T.warn) : ""]; }) });
  D.forEach(function (Bk) {
    sb.blocks.push({ t: "h2", n: Bk.n, x: clean(Bk.t), st: Bk.has ? (Bk.ok ? "ok" : "warn") : null, sx: Bk.has ? (Bk.ok ? T.ok : T.warn) : "" });
    (Bk.its || []).forEach(function (I) {
      var dl = [];
      if (I.f) dl.push((T.fact ? "**" + T.fact + ":** " : "") + clean(I.f));
      if (I.p && I.p.length) dl.push((T.proof ? "**" + T.proof + ":** " : "") + I.p.map(clean).join("; "));
      if (I.a && I.a.length) dl.push((T.acc ? "**" + T.acc + ":** " : "") + I.a.map(clean).join("; "));
      if (I.c) dl.push((T.ctry ? "**" + T.ctry + ":** " : "") + I.c.map(function (L) { return L.n ? L.n + ": " + (L.get || "") + "; " + (L.leg || "") + "; " + (L.tr || "") : L.t; }).map(clean).join(" "));
      if (I.w) dl.push("**" + clean(I.w.t) + "**");
      var tag = I.st !== null && I.st !== undefined ? "[" + (T.stl ? String(T.stl).toLowerCase() + ": " : "") + (info.stTxt ? info.stTxt(I.st) : I.st) + "]" : "";
      sb.blocks.push({ t: "check", on: I.st === "have", n: I.n, x: clean(I.t), tag: tag, es: I.es ? clean(I.es) : "", d: dl, ref: clean((T.req ? T.req + ": " : "") + (I.ref || I.r || "")) + (I.q ? " " + clean(I.q) : "") });
    });
  });
  if (info.fold && info.fold.length) { sb.blocks.push({ t: "page" }); sb.blocks.push({ t: "h2", x: T.fold || T.foldh || "" }); sb.blocks.push({ t: "ol", items: info.fold.map(clean) }); }
  if (T.chk) {
    var miss = [];
    D.forEach(function (Bk) { (Bk.its || []).forEach(function (I) { if (I.st !== null && I.st !== undefined && I.st !== "have") miss.push({ t: "check", on: false, n: I.n, x: clean(I.t), tag: "(" + (info.stTxt ? info.stTxt(I.st) : I.st) + ")" }); }); });
    sb.blocks.push({ t: "h2", x: T.chk });
    if (miss.length) miss.forEach(function (m) { sb.blocks.push(m); }); else if (T.allok) sb.blocks.push({ t: "p", x: T.allok });
  }
  if (T.foot) sb.blocks.push({ t: "small", x: T.foot });
  return sb;
}

/* S513: HTML сводки или чеклиста на странице в блоки стандарта Б (замена печати через браузер). opt.skip: селектор пропуска. */
function fromHtml(root, opt) {
  opt = opt || {};
  var out = [];
  function tx(e) {
    return clean(String(e.innerHTML || "").replace(/<\/?(b|strong)(\s[^>]*)?>/gi, "**").replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "")
      .replace(/&nbsp;/g, " ").replace(/&laquo;/g, "\u00AB").replace(/&raquo;/g, "\u00BB").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"").replace(/&#9745;|&#9744;/g, "").replace(/&amp;/g, "&"))
      .replace(/\*\*\s*\*\*/g, "").replace(/^\*\*\s*$/, "");
  }
  function plainT(x) { return String(x).replace(/\*\*/g, ""); }
  function walk(el) {
    Array.prototype.forEach.call(el.children || [], function (e) {
      var tg = e.tagName, x;
      if (opt.skip && e.matches && e.matches(opt.skip)) return;
      if (/^(BUTTON|SCRIPT|STYLE|INPUT|SELECT|TEXTAREA|SVG|NOSCRIPT|TEMPLATE)$/.test(tg)) return;
      if (e.hidden || (e.style && e.style.display === "none")) return;
      if (/^H[1-6]$/.test(tg) || tg === "SUMMARY") { x = tx(e); if (x) out.push({ t: "h2", x: plainT(x) }); return; }
      if (tg === "BLOCKQUOTE") { x = tx(e); if (x) out.push({ t: "cita", x: x }); return; }
      if (tg === "UL" || tg === "OL") {
        var it = [];
        Array.prototype.forEach.call(e.children, function (li) { var y = tx(li); if (y) it.push(y); });
        if (it.length) out.push({ t: tg === "OL" ? "ol" : "ul", items: it });
        return;
      }
      if (tg === "P" || !e.children.length) { x = tx(e); if (x) out.push({ t: "p", x: x }); return; }
      walk(e);
    });
  }
  walk(root);
  return out;
}

W.TTPDF = {
  v: V, frame: FR, colors: C,
  organo: organo, cliente: cliente, save: save,
  build: function (spec) { return spec.std === "A" ? organo(spec) : cliente(spec); },
  adapt: { a2: fromA2, list: fromList },
  html: fromHtml,
  _fonts: FONTS
};
})(window);
