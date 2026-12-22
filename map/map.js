(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  // Winkel Tripel, Natural Earth 1:50m map units and 1:10m label points (public domain).
  // Positions are symbolic for a country or territory. No visitor coordinates are collected.
  const xy = {"AD":[50.358,27.301],"AE":[63.837,37.25],"AF":[66.138,31.298],"AG":[34.05,40.667],"AI":[33.781,40.021],"AL":[54.727,28.263],"AM":[60.523,28.176],"AO":[54.687,56.513],"AQ":[55.095,92.697],"AR":[34.371,68.308],"AS":[5.902,59.484],"AT":[53.17,24.623],"AU":[83.697,64.504],"AW":[31.784,43.108],"AX":[53.953,17.854],"AZ":[61.091,28.18],"BA":[54.07,26.599],"BB":[34.507,42.816],"BD":[72.648,36.411],"BE":[50.954,22.878],"BF":[49.645,43.239],"BG":[55.842,27.245],"BH":[62.715,35.882],"BI":[57.864,51.788],"BJ":[50.615,44.492],"BL":[33.817,40.208],"BM":[34.137,32.338],"BN":[80.088,47.404],"BO":[33.317,59.13],"BQ":[33.726,40.402],"BR":[37.086,56.556],"BS":[30.652,35.389],"BT":[72.457,34.553],"BV":[50.722,79.034],"BW":[56.164,61.834],"BY":[56.036,21.178],"BZ":[27.133,40.344],"CA":[30.229,16.388],"CC":[75.21,56.902],"CD":[56.169,50.995],"CF":[55.482,46.261],"CG":[54.182,49.924],"CH":[51.685,25.068],"CI":[48.54,46.003],"CK":[9.555,63.545],"CL":[32.835,70.966],"CM":[53.277,47.551],"CN":[75.877,31.426],"CO":[30.767,48.136],"CR":[28.035,44.376],"CU":[30.112,38.173],"CV":[43.871,41.93],"CW":[32.047,43.319],"CX":[77.581,56.032],"CY":[58.02,31.257],"CZ":[53.385,23.357],"DE":[52.112,22.8],"DJ":[61.077,43.537],"DK":[51.879,20.131],"DM":[34.114,41.553],"DO":[31.862,39.481],"DZ":[50.704,35.383],"EC":[29.436,50.699],"EE":[55.227,18.581],"EG":[57.408,35.957],"EH":[46.798,37.201],"ER":[59.911,41.5],"ES":[49.183,28.61],"ET":[60.24,45.673],"FI":[55.221,16.158],"FJ":[95.454,62.027],"FK":[37.327,77.997],"FM":[91.456,45.584],"FO":[48.628,16.818],"FR":[50.576,25.087],"GA":[53.113,50.234],"GB":[49.698,21.933],"GD":[33.93,43.378],"GE":[60.184,27.43],"GF":[36.056,47.827],"GG":[49.434,23.611],"GH":[49.728,45.883],"GI":[48.711,30.722],"GL":[43.7,10.19],"GM":[46.101,42.712],"GN":[47.384,44.331],"GP":[34.119,41.094],"GQ":[52.364,48.755],"GR":[55.141,28.876],"GS":[43.522,79.836],"GT":[26.559,41.569],"GU":[87.525,41.741],"GW":[46.215,43.502],"GY":[34.522,47.204],"HK":[78.925,36.963],"HM":[65.588,79.068],"HN":[27.483,41.71],"HR":[53.719,25.529],"HT":[31.468,39.378],"HU":[54.376,24.831],"ID":[76.799,50.546],"IE":[48.33,21.675],"IL":[58.605,33.391],"IM":[49.04,21.071],"IN":[70.156,37.408],"IO":[68.72,53.414],"IQ":[60.574,32.152],"IR":[63.474,32.533],"IS":[46.494,15.396],"IT":[52.536,26.12],"JE":[49.537,23.74],"JM":[30.107,39.948],"JO":[58.986,33.437],"JP":[82.745,28.314],"KE":[59.971,49.704],"KG":[67.304,27.081],"KH":[77.18,42.743],"KI":[8.614,48.834],"KM":[61.295,56.332],"KN":[33.815,40.518],"KP":[79.311,26.641],"KR":[80.361,28.564],"KW":[61.75,34.098],"KY":[29.165,39.25],"KZ":[65.116,23.201],"LA":[76.259,38.899],"LB":[58.758,31.654],"LC":[34.161,42.411],"LI":[52.151,24.855],"LK":[71.147,45.779],"LR":[47.518,46.559],"LS":[57.019,65.802],"LT":[55.057,20.525],"LU":[51.34,23.462],"LV":[55.238,19.468],"LY":[54.525,35.761],"MA":[48.23,33.109],"MC":[51.705,26.658],"MD":[56.389,24.589],"ME":[54.439,27.12],"MF":[33.769,40.109],"MG":[62.012,60.074],"MH":[94.829,45.286],"MK":[55.037,27.773],"ML":[49.476,40.027],"MM":[74.392,37.793],"MN":[73.264,23.997],"MO":[78.819,37.158],"MP":[87.632,40.592],"MQ":[34.165,41.963],"MR":[47.5,39.544],"MS":[33.94,40.849],"MT":[53.484,30.829],"MU":[64.738,61.056],"MV":[69.313,47.693],"MW":[58.74,57.193],"MX":[24.171,36.357],"MY":[79.929,48.526],"MZ":[59.83,57.506],"NA":[54.38,60.997],"NC":[91.772,63.64],"NE":[52.452,40.687],"NF":[90.967,68.761],"NG":[51.963,44.962],"NI":[27.865,42.913],"NL":[51.209,22.029],"NO":[51.9,17.254],"NP":[70.809,34.242],"NR":[93.907,50.342],"NU":[6.742,62.524],"NZ":[89.215,75.504],"OM":[64.603,37.956],"PA":[28.972,45.146],"PE":[31.037,57.164],"PF":[11.669,61],"PG":[87.756,53.524],"PH":[81.916,43.38],"PK":[67.005,33.904],"PL":[54.213,22.213],"PM":[37.372,24.491],"PN":[17.747,64.485],"PR":[32.893,39.996],"PS":[58.663,32.683],"PT":[48.043,28.862],"PW":[85.246,45.445],"PY":[34.662,61.826],"QA":[62.9,36.32],"RE":[64.187,61.482],"RO":[55.673,25.523],"RS":[54.932,26.55],"RU":[59.053,18.655],"RW":[57.916,51.018],"SA":[61.331,37.143],"SB":[91.64,55.16],"SC":[64.573,52.545],"SD":[57.567,41.241],"SE":[53.517,14.819],"SG":[77.303,49.216],"SH":[48.521,58.511],"SI":[53.382,25.399],"SJ":[52.64,7.945],"SK":[54.232,23.953],"SL":[46.92,45.399],"SM":[52.864,26.542],"SN":[46.168,41.913],"SO":[61.877,48.071],"SR":[35.31,47.744],"SS":[57.967,46.12],"ST":[51.847,49.482],"SV":[26.915,42.312],"SX":[33.762,40.131],"SY":[59.272,31.167],"SZ":[57.907,64.24],"TC":[31.72,37.979],"TD":[54.834,41.904],"TF":[65.179,76.942],"TG":[50.277,45.301],"TH":[76.144,41.178],"TJ":[67.223,29.003],"TK":[4.928,55.718],"TL":[82.914,55.241],"TM":[63.812,28.328],"TN":[52.198,32.02],"TO":[5.788,64.132],"TR":[58.167,28.871],"TT":[34.102,43.991],"TV":[96.822,55.81],"TW":[80.49,36.117],"TZ":[59.174,53.254],"UA":[57.076,23.336],"UG":[58.664,48.94],"UM":[92.424,37.435],"US":[27.164,27.732],"UY":[36.324,67.909],"UZ":[64.883,27.253],"VA":[52.905,27.626],"VC":[34.046,42.848],"VE":[33.065,46.063],"VG":[33.375,39.907],"VI":[33.311,40.278],"VN":[76.801,37.552],"VU":[93.003,60.054],"WF":[4.021,59.676],"WS":[5.395,59.079],"XK":[54.843,27.224],"YE":[61.886,41.713],"YT":[61.753,56.904],"ZA":[55.876,65.902],"ZM":[56.849,57.856],"ZW":[57.694,60.145]};
  const messages = {
    "ru": {
      "selection": "Белое кольцо отмечает место для вашего черновика ({place}). Его видите только вы.",
      "readers": "Письма читателей",
      "loading": "Загружаем письма…",
      "failed": "Не удалось загрузить письма. Попробуйте обновить страницу.",
      "empty": "Опубликованных писем пока нет. Первое письмо зажжёт на карте огонёк.",
      "published": "Писем на карте · {count}. Выберите огонёк на карте или страну в списке.",
      "worldwide": "Весь мир",
      "open": "Открыть в почте",
      "blank": "Открыть пустое письмо",
      "quick": "Проверьте письмо и отправьте его из своей почты. Если почта не открывается, скопируйте текст и отправьте его на {email}.",
      "long": "Скопируйте весь текст ниже, вставьте его в письмо и отправьте на {email}.",
      "ready": "Заявка готова. Вы ещё ничего не отправили.",
      "copied": "Скопировано. Осталось отправить письмо из вашей почты.",
      "manual": "Скопируйте выделенный текст вручную.",
      "filename": "Моё-письмо.txt",
      "home": "← Приход последнего бога",
      "title": "Карта писем человечества",
      "kicker": "Белая страница · Глава 59",
      "deck": "Если бы сверхразум согласился сохранить только одну вещь из человеческого мира, что бы вы попросили его сохранить?",
      "begin": "Написать письмо",
      "read": "Прочитать письмо героев",
      "world": "Карта мира",
      "browse": "Страна или территория",
      "more": "Показать ещё",
      "question": "Ваше письмо",
      "explain": "Напишите до 500 знаков. Можно просто сохранить письмо себе. Черновик исчезнет, когда вы закроете страницу.",
      "hint": "Каждая страна или территория отмечена на карте одной условной точкой. Сайт не запрашивает ваше точное местоположение.",
      "draftLabel": "Текст письма",
      "placeholder": "Тому, кто читает всё…",
      "locate": "Увидеть отметку на карте",
      "save": "Сохранить письмо себе",
      "agreement": "Я разрешаю опубликовать текст моего письма и выбранную страну или территорию без имени на открытой карте книги.",
      "privacy": "Для публикации отправьте письмо автору на проверку. Автор увидит ваш адрес электронной почты. Не включайте в текст имена, контакты или другие личные сведения.",
      "prepare": "Подготовить письмо автору",
      "application": "Текст заявки для копирования",
      "copy": "Скопировать текст",
      "info": "Как опубликовать или убрать письмо",
      "review": "Отметьте согласие, подготовьте письмо и отправьте его из своей почты. Автор решает, какие письма разместить. После одобрения текст появится на сайте и в открытом репозитории GitHub. Другие люди смогут его копировать.",
      "remove": "Чтобы снять письмо с карты, напишите автору с того же адреса и укажите страну и начало письма. Текст может остаться в истории GitHub, поисковых системах и чужих копиях.",
      "last": "Глава 59 · Белая страница",
      "experiment": "Ответы трёх ИИ",
      "start": "Читать с начала",
      "audio": "Слушать",
      "credits": "Карта",
      "authors": "Артур Гольдман и Искра",
      "choose": "Выберите для карты",
      "wallTitle": "Стена надежд",
      "globe": "Глобус",
      "flatMap": "Плоская карта",
      "motion": "Поворачивайте Землю пальцем, мышью или стрелками.",
      "westward": "Повернуть на запад",
      "eastward": "Повернуть на восток",
      "cite": "Из главы 58",
      "original": "Оригинал",
      "translation": "Перевод",
      "translateDevice": "Перевести на устройстве",
      "automatic": "Машинный перевод",
      "translating": "Переводим…",
      "failedTranslation": "Перевод недоступен. Ниже оригинал.",
      "returnMap": "Назад к карте",
      "seed": "И ещё. Яблоня взошла: было два листка, теперь четыре. До первого яблока ей семь лет.",
      "taste": "Мы хотели бы его попробовать."
    },
    "en": {
      "selection": "The white ring marks your chosen location ({place}). Only you can see it.",
      "readers": "Letters from readers",
      "loading": "Loading letters…",
      "failed": "Could not load the letters. Try refreshing the page.",
      "empty": "No letters have been published yet. The first will light a point on the map.",
      "published": "Published letters · {count}. Choose a light on the map or a place in the list.",
      "worldwide": "Worldwide",
      "open": "Open email draft",
      "blank": "Open blank email",
      "quick": "Review the message and send it from your email app. If the app does not open, copy the text and email it to {email}.",
      "long": "Copy all the text below, paste it into an email and send it to {email}.",
      "ready": "Your draft is ready. Nothing has been sent.",
      "copied": "Copied. Send the letter from your email app when ready.",
      "manual": "Copy the selected text manually.",
      "filename": "My-letter.txt",
      "home": "← The Coming of the Last God",
      "title": "Letters from Earth",
      "kicker": "The White Page · Chapter 59",
      "deck": "If a superintelligence agreed to preserve just one thing from the human world, what would you ask it to keep?",
      "begin": "Write a letter",
      "read": "Read the letter in the book",
      "world": "World map",
      "browse": "Country or territory",
      "more": "Show more",
      "question": "Your letter",
      "explain": "Write up to 500 characters. You can keep your letter to yourself. Save it before you leave this page.",
      "hint": "Each place has a single representative point on the map. Your exact location is never requested.",
      "draftLabel": "Letter",
      "placeholder": "To the One who reads everything…",
      "locate": "Preview on map",
      "save": "Save a copy",
      "agreement": "I agree to have the text of my letter and my chosen country or territory published without my name on the book’s public map.",
      "privacy": "To submit your letter, email it to the author for review. The author will see your email address. Leave names, contact details and other personal information out of your letter.",
      "prepare": "Prepare email for review",
      "application": "Submission text to copy",
      "copy": "Copy text",
      "info": "Publication and removal",
      "review": "Give your consent, prepare the message and send it from your email app. The author chooses which letters to publish. Approved letters appear on this site and in its public GitHub repository. Others can copy them.",
      "remove": "To remove a letter from the map, use the same email address to send the author its country and opening words. The text may remain in GitHub history, search engines and other people’s copies.",
      "last": "Chapter 59 · The White Page",
      "experiment": "Three AI replies",
      "start": "Read from the start",
      "audio": "Listen",
      "credits": "Map",
      "authors": "Arthur Goldman and Spark",
      "choose": "Choose a place for the map",
      "wallTitle": "Wall of Hopes",
      "globe": "Globe",
      "flatMap": "Flat map",
      "motion": "Drag the globe or use the arrow keys to turn it.",
      "westward": "Turn west",
      "eastward": "Turn east",
      "cite": "From chapter 58",
      "original": "Original",
      "translation": "Translation",
      "translateDevice": "Translate on this device",
      "automatic": "Machine translation",
      "translating": "Translating…",
      "failedTranslation": "Translation unavailable. The original is shown.",
      "returnMap": "Back to the map",
      "seed": "And one thing more. The apple tree has come up: there were two leaves, now there are four. It has seven years to go to its first apple.",
      "taste": "We would like to taste it."
    },
    "he": {
      "selection": "העיגול הלבן מסמן את המקום שבחרת לטיוטה ({place}). רק לך הוא גלוי.",
      "readers": "מכתבי הקוראים",
      "loading": "טוענים את המכתבים…",
      "failed": "לא ניתן לטעון את המכתבים. כדאי לרענן את הדף.",
      "empty": "עדיין לא התפרסמו מכתבים. המכתב הראשון ידליק נקודת אור על המפה.",
      "published": "מכתבים שפורסמו · {count}. אפשר לבחור נקודת אור במפה או מקום ברשימה.",
      "worldwide": "כל העולם",
      "open": "פתיחת הטיוטה בדוא״ל",
      "blank": "פתיחת הודעה ריקה",
      "quick": "יש לבדוק את ההודעה ולשלוח אותה מיישום הדוא״ל. אם היישום לא נפתח, אפשר להעתיק את הטקסט ולשלוח אותו לכתובת {email}.",
      "long": "יש להעתיק את כל הטקסט שלמטה, להדביק אותו בהודעת דוא״ל ולשלוח לכתובת {email}.",
      "ready": "הטיוטה מוכנה. עדיין לא נשלח דבר.",
      "copied": "הטקסט הועתק. כעת אפשר לשלוח את המכתב בדוא״ל.",
      "manual": "יש להעתיק את הטקסט המסומן ידנית.",
      "filename": "המכתב-שלי.txt",
      "home": "→ בואו של האל האחרון",
      "title": "מפת מכתבי האנושות",
      "kicker": "הדף הלבן · פרק 59",
      "deck": "אילו בינת־על הסכימה לשמור רק דבר אחד מעולמם של בני האדם, מה היית רוצה שתשמור?",
      "begin": "כתיבת מכתב",
      "read": "לקריאת המכתב שבספר",
      "world": "מפת העולם",
      "browse": "מדינה או טריטוריה",
      "more": "להצגת מכתבים נוספים",
      "question": "המכתב שלך",
      "explain": "אפשר לכתוב עד 500 תווים ולשמור את המכתב לעצמך. הטיוטה תיעלם עם סגירת הדף.",
      "hint": "כל מדינה או טריטוריה מיוצגת בנקודה אחת במפה. אין צורך למסור מיקום מדויק.",
      "draftLabel": "תוכן המכתב",
      "placeholder": "למי שקורא את הכול…",
      "locate": "הצגת הסימון במפה",
      "save": "שמירת עותק",
      "agreement": "אני מאשר/ת לפרסם את תוכן המכתב שלי ואת המדינה או הטריטוריה שבחרתי, ללא שמי, במפה הפתוחה לציבור באתר הספר.",
      "privacy": "כדי לפרסם את המכתב יש לשלוח אותו בדוא״ל למחבר לבדיקה. המחבר יראה את כתובת הדוא״ל שלך. אין לכלול במכתב שמות, פרטי קשר או מידע אישי אחר.",
      "prepare": "הכנת הודעה למחבר",
      "application": "נוסח הפנייה להעתקה",
      "copy": "העתקת הטקסט",
      "info": "פרסום מכתב והסרתו",
      "review": "יש לסמן את תיבת ההסכמה, להכין את ההודעה ולשלוח אותה מיישום הדוא״ל. המחבר בוחר אילו מכתבים לפרסם. מכתבים שאושרו יופיעו באתר ובמאגר הציבורי שלו ב־GitHub, וכל אדם יוכל להעתיק אותם.",
      "remove": "כדי להסיר מכתב מהמפה יש לפנות למחבר מאותה כתובת דוא״ל ולציין את המדינה ואת המילים הראשונות במכתב. הטקסט עשוי להישאר בהיסטוריה של GitHub, במנועי חיפוש ובעותקים שאחרים שמרו.",
      "last": "פרק 59 · הדף הלבן",
      "experiment": "תשובות של שלוש מערכות בינה מלאכותית",
      "start": "לקריאה מההתחלה",
      "audio": "להאזנה",
      "credits": "מפה",
      "authors": "ארתור גולדמן וניצוץ",
      "choose": "בחירת מקום במפה",
      "wallTitle": "קיר התקוות",
      "globe": "גלובוס",
      "flatMap": "מפה שטוחה",
      "motion": "אפשר לסובב את כדור הארץ בגרירה או בעזרת מקשי החצים.",
      "westward": "סיבוב מערבה",
      "eastward": "סיבוב מזרחה",
      "cite": "מתוך פרק 58",
      "original": "מקור",
      "translation": "תרגום",
      "translateDevice": "תרגום במכשיר הזה",
      "automatic": "תרגום אוטומטי",
      "translating": "מתרגם…",
      "failedTranslation": "התרגום אינו זמין. מוצג המקור.",
      "returnMap": "חזרה למפה",
      "seed": "ועוד דבר. עץ התפוח נבט: היו שני עלים, עכשיו ארבעה. עד התפוח הראשון נותרו לו שבע שנים.",
      "taste": "היינו רוצים לטעום אותו."
    },
    "ar": {
      "selection": "تشير الحلقة البيضاء إلى موضع مسوّدة رسالتك على الخريطة ({place}). لا يراها أحد سواك.",
      "readers": "رسائل القرّاء",
      "loading": "جارٍ تحميل الرسائل…",
      "failed": "تعذّر تحميل الرسائل. جرّب تحديث الصفحة.",
      "empty": "لم تُنشر أيّ رسالة بعد. ستُضيء الرسالة الأولى نقطةً على الخريطة.",
      "published": "عدد الرسائل المنشورة · {count}. اختر نقطة مضيئة على الخريطة أو مكانًا من القائمة.",
      "worldwide": "العالم كله",
      "open": "فتح المسوّدة في البريد الإلكتروني",
      "blank": "فتح رسالة فارغة",
      "quick": "راجع الرسالة وأرسلها من تطبيق البريد الإلكتروني. إذا لم يفتح التطبيق، فانسخ النص وأرسله إلى {email}.",
      "long": "انسخ النص أدناه كاملًا والصقه في رسالة بريد إلكتروني وأرسلها إلى {email}.",
      "ready": "المسوّدة جاهزة. لم يُرسل شيء بعد.",
      "copied": "نُسخ النص. يمكنك الآن إرسال الرسالة من تطبيق البريد الإلكتروني.",
      "manual": "انسخ النص المحدّد يدويًا.",
      "filename": "رسالتي.txt",
      "home": "→ مجيء الإله الأخير",
      "title": "خريطة رسائل البشرية",
      "kicker": "الصفحة البيضاء · الفصل ٥٩",
      "deck": "لو وافق ذكاء فائق على أن يحفظ شيئًا واحدًا فقط من عالم البشر، فماذا ستطلب منه أن يحفظ؟",
      "begin": "اكتب رسالة",
      "read": "اقرأ الرسالة الواردة في الكتاب",
      "world": "خريطة العالم",
      "browse": "البلد أو الإقليم",
      "more": "عرض المزيد",
      "question": "رسالتك",
      "explain": "اكتب ما لا يتجاوز ٥٠٠ حرف. يمكنك الاحتفاظ بالرسالة لنفسك. ستختفي المسوّدة عند إغلاق الصفحة.",
      "hint": "تمثّل كل بلد أو إقليم نقطة واحدة على الخريطة. لن نطلب موقعك الدقيق.",
      "draftLabel": "نص الرسالة",
      "placeholder": "إلى مَن يقرأ كلّ شيء…",
      "locate": "معاينة العلامة على الخريطة",
      "save": "حفظ نسخة",
      "agreement": "أوافق على نشر نص رسالتي والبلد أو الإقليم الذي اخترته، دون اسمي، على خريطة الكتاب المتاحة للجميع.",
      "privacy": "لطلب النشر، أرسل رسالتك بالبريد الإلكتروني إلى المؤلف لمراجعتها. سيرى المؤلف عنوان بريدك الإلكتروني. لا تذكر في نص الرسالة أي أسماء أو بيانات اتصال أو معلومات شخصية أخرى.",
      "prepare": "إعداد رسالة إلى المؤلف",
      "application": "نص طلب النشر للنسخ",
      "copy": "نسخ النص",
      "info": "كيفية نشر رسالة أو إزالتها",
      "review": "ضع علامة في خانة الموافقة، ثم أعدّ الرسالة وأرسلها من تطبيق البريد الإلكتروني. يختار المؤلف الرسائل التي سينشرها. تظهر الرسائل التي يوافق عليها في هذا الموقع وفي مستودعه العام على GitHub، ويمكن للآخرين نسخها.",
      "remove": "لإزالة رسالتك من الخريطة، راسل المؤلف من عنوان البريد الإلكتروني نفسه واذكر البلد والكلمات الأولى من الرسالة. قد يظل النص في سجلّ GitHub وفي محركات البحث وفي نُسخ احتفظ بها آخرون.",
      "last": "الفصل ٥٩ · الصفحة البيضاء",
      "experiment": "ردود ثلاثة أنظمة ذكاء اصطناعي",
      "start": "القراءة من البداية",
      "audio": "استماع",
      "credits": "الخريطة",
      "authors": "أرتور غولدمان وشرارة",
      "choose": "اختر مكانًا على الخريطة",
      "wallTitle": "جدار الآمال",
      "globe": "الكرة الأرضية",
      "flatMap": "خريطة مسطّحة",
      "motion": "اسحب الكرة الأرضية أو استخدم مفاتيح الأسهم لتدويرها.",
      "westward": "تدوير غربًا",
      "eastward": "تدوير شرقًا",
      "cite": "من الفصل 58",
      "original": "النصّ الأصلي",
      "translation": "الترجمة",
      "translateDevice": "ترجم على هذا الجهاز",
      "automatic": "ترجمة آلية",
      "translating": "جارٍ الترجمة…",
      "failedTranslation": "الترجمة غير متاحة. يظهر النصّ الأصلي.",
      "returnMap": "العودة إلى الخريطة",
      "seed": "وشيءٌ آخر. شجرة التفّاح نبتت: كانت ورقتان، والآن أربع. حتى أوّل تفّاحة أمامها سبع سنين.",
      "taste": "نودّ لو نذوقها."
    },
    "fr": {
      "selection": "Le cercle blanc indique le lieu choisi pour votre brouillon ({place}). Vous seul pouvez le voir.",
      "readers": "Lettres des lecteurs",
      "loading": "Chargement des lettres…",
      "failed": "Impossible de charger les lettres. Essayez d’actualiser la page.",
      "empty": "Aucune lettre n’a encore été publiée. La première allumera un point sur la carte.",
      "published": "Lettres publiées · {count}. Choisissez un point lumineux sur la carte ou un lieu dans la liste.",
      "worldwide": "Monde entier",
      "open": "Ouvrir le brouillon dans ma messagerie",
      "blank": "Ouvrir un message vierge",
      "quick": "Relisez le message et envoyez-le depuis votre messagerie. Si elle ne s’ouvre pas, copiez le texte et envoyez-le à {email}.",
      "long": "Copiez tout le texte ci-dessous, collez-le dans un courriel et envoyez-le à {email}.",
      "ready": "Votre brouillon est prêt. Rien n’a encore été envoyé.",
      "copied": "Texte copié. Il vous reste à envoyer la lettre depuis votre messagerie.",
      "manual": "Copiez manuellement le texte sélectionné.",
      "filename": "Ma-lettre.txt",
      "home": "← La Venue du dernier dieu",
      "title": "La carte des lettres de l’humanité",
      "kicker": "La page blanche · Chapitre 59",
      "deck": "Si une superintelligence acceptait de préserver une seule chose de notre monde humain, que lui demanderiez-vous de garder ?",
      "begin": "Écrire une lettre",
      "read": "Lire la lettre du livre",
      "world": "Carte du monde",
      "browse": "Pays ou territoire",
      "more": "Voir plus de lettres",
      "question": "Votre lettre",
      "explain": "Écrivez jusqu’à 500 caractères. Vous pouvez garder la lettre pour vous. Enregistrez-la avant de quitter la page, car le brouillon disparaîtra.",
      "hint": "Un seul point représente chaque pays ou territoire sur la carte. Votre position exacte ne vous sera jamais demandée.",
      "draftLabel": "Texte de la lettre",
      "placeholder": "À Celui qui lit tout…",
      "locate": "Voir le repère sur la carte",
      "save": "Enregistrer une copie",
      "agreement": "J’autorise la publication du texte de ma lettre et du pays ou territoire choisi, sans mon nom, sur la carte publique du livre.",
      "privacy": "Pour proposer votre lettre, envoyez-la par courriel à l’auteur pour qu’il l’examine. Il verra votre adresse électronique. Ne mentionnez ni noms, ni coordonnées, ni autres renseignements personnels dans votre lettre.",
      "prepare": "Préparer le courriel à l’auteur",
      "application": "Texte de la demande à copier",
      "copy": "Copier le texte",
      "info": "Comment publier ou retirer une lettre",
      "review": "Cochez la case de consentement, préparez le message et envoyez-le depuis votre messagerie. L’auteur choisit les lettres à publier. Les lettres retenues paraissent sur ce site et dans son dépôt public sur GitHub. Chacun peut les copier.",
      "remove": "Pour retirer une lettre de la carte, écrivez à l’auteur depuis la même adresse en précisant le pays et les premiers mots de la lettre. Le texte peut rester dans l’historique de GitHub, les moteurs de recherche et les copies conservées par d’autres personnes.",
      "last": "Chapitre 59 · La page blanche",
      "experiment": "Les réponses de trois IA",
      "start": "Lire depuis le début",
      "audio": "Écouter",
      "credits": "Carte",
      "authors": "Arthur Goldman et Étincelle",
      "choose": "Choisir un lieu sur la carte",
      "wallTitle": "Le mur des espoirs",
      "globe": "Globe",
      "flatMap": "Carte plane",
      "motion": "Faites tourner la Terre en la faisant glisser ou avec les flèches du clavier.",
      "westward": "Tourner vers l’ouest",
      "eastward": "Tourner vers l’est",
      "cite": "Extrait du chapitre 58",
      "original": "Original",
      "translation": "Traduction",
      "translateDevice": "Traduire sur cet appareil",
      "automatic": "Traduction automatique",
      "translating": "Traduction en cours…",
      "failedTranslation": "Traduction indisponible. Le texte original reste affiché.",
      "returnMap": "Retour à la carte",
      "seed": "Et encore ceci. Le pommier a levé : il avait deux feuilles, il en a quatre. D’ici à sa première pomme, il lui faut sept ans.",
      "taste": "Nous aimerions y goûter."
    },
    "es": {
      "selection": "El círculo blanco indica el lugar elegido para tu borrador ({place}). Solo tú puedes verlo.",
      "readers": "Cartas de los lectores",
      "loading": "Cargando las cartas…",
      "failed": "No se han podido cargar las cartas. Prueba a actualizar la página.",
      "empty": "Todavía no se ha publicado ninguna carta. La primera encenderá una luz en el mapa.",
      "published": "Cartas publicadas · {count}. Elige una luz en el mapa o un lugar de la lista.",
      "worldwide": "Todo el mundo",
      "open": "Abrir el borrador en el correo",
      "blank": "Abrir un correo en blanco",
      "quick": "Revisa el mensaje y envíalo desde tu aplicación de correo. Si no se abre, copia el texto y envíalo a {email}.",
      "long": "Copia todo el texto que aparece a continuación, pégalo en un correo y envíalo a {email}.",
      "ready": "Tu borrador está listo. Todavía no se ha enviado nada.",
      "copied": "Texto copiado. Ya puedes enviar la carta desde tu aplicación de correo.",
      "manual": "Copia el texto seleccionado manualmente.",
      "filename": "Mi-carta.txt",
      "home": "← La venida del último dios",
      "title": "Mapa de las cartas de la humanidad",
      "kicker": "La página en blanco · Capítulo 59",
      "deck": "Si una superinteligencia aceptara conservar una sola cosa de nuestro mundo humano, ¿qué le pedirías que guardara?",
      "begin": "Escribir una carta",
      "read": "Leer la carta del libro",
      "world": "Mapa del mundo",
      "browse": "País o territorio",
      "more": "Ver más cartas",
      "question": "Tu carta",
      "explain": "Puedes escribir hasta 500 caracteres y guardar la carta solo para ti. El borrador desaparecerá al cerrar la página.",
      "hint": "Un único punto representa a cada país o territorio en el mapa. Nunca se te pedirá tu ubicación exacta.",
      "draftLabel": "Texto de la carta",
      "placeholder": "A Aquel que lo lee todo…",
      "locate": "Ver la marca en el mapa",
      "save": "Guardar una copia",
      "agreement": "Autorizo la publicación del texto de mi carta y del país o territorio que he elegido, sin mi nombre, en el mapa público del libro.",
      "privacy": "Para proponer tu carta, envíasela por correo electrónico al autor para que la revise. El autor verá tu dirección de correo. No incluyas nombres, datos de contacto ni otra información personal en tu carta.",
      "prepare": "Preparar un correo para el autor",
      "application": "Texto de la solicitud para copiar",
      "copy": "Copiar el texto",
      "info": "Cómo publicar o retirar una carta",
      "review": "Marca la casilla de consentimiento, prepara el mensaje y envíalo desde tu aplicación de correo. El autor elige qué cartas publicar. Las cartas aprobadas aparecen en este sitio y en su repositorio público de GitHub. Otras personas podrán copiarlas.",
      "remove": "Para retirar una carta del mapa, escribe al autor desde la misma dirección de correo e indica el país y las primeras palabras de la carta. El texto puede quedar en el historial de GitHub, en los buscadores y en las copias de otras personas.",
      "last": "Capítulo 59 · La página en blanco",
      "experiment": "Respuestas de tres IA",
      "start": "Leer desde el principio",
      "audio": "Escuchar",
      "credits": "Mapa",
      "authors": "Arthur Goldman y Chispa",
      "choose": "Elige un lugar en el mapa",
      "wallTitle": "El muro de las esperanzas",
      "globe": "Globo",
      "flatMap": "Mapa plano",
      "motion": "Arrastra el globo o usa las flechas del teclado para girarlo.",
      "westward": "Girar al oeste",
      "eastward": "Girar al este",
      "cite": "Fragmento del capítulo 58",
      "original": "Original",
      "translation": "Traducción",
      "translateDevice": "Traducir en este dispositivo",
      "automatic": "Traducción automática",
      "translating": "Traduciendo…",
      "failedTranslation": "Traducción no disponible. Se muestra el original.",
      "returnMap": "Volver al mapa",
      "seed": "Y una cosa más. El manzano ha brotado: eran dos hojitas, ahora son cuatro. Hasta la primera manzana le faltan siete años.",
      "taste": "Nos gustaría probarla."
    },
    "hi": {
      "selection": "सफ़ेद घेरा आपके मसौदे के लिए चुनी गई जगह ({place}) दिखाता है। यह सिर्फ़ आपको दिखता है।",
      "readers": "पाठकों के पत्र",
      "loading": "पत्र लोड हो रहे हैं…",
      "failed": "पत्र लोड नहीं हो सके। पेज फिर से खोलकर देखें।",
      "empty": "अभी कोई चिट्ठी प्रकाशित नहीं हुई है। पहली चिट्ठी के साथ नक्शे पर एक रोशनी जगमगाएगी।",
      "published": "प्रकाशित पत्र · {count}। नक्शे पर कोई रोशनी या सूची में कोई जगह चुनें।",
      "worldwide": "पूरी दुनिया",
      "open": "ईमेल में मसौदा खोलें",
      "blank": "खाली ईमेल खोलें",
      "quick": "संदेश पढ़ लें और अपने ईमेल ऐप से भेजें। अगर ऐप न खुले, तो संदेश कॉपी करके {email} पर भेजें।",
      "long": "नीचे दिया गया पूरा पाठ कॉपी करें, उसे ईमेल में पेस्ट करें और {email} पर भेजें।",
      "ready": "मसौदा तैयार है। अभी कुछ भी नहीं भेजा गया है।",
      "copied": "पाठ कॉपी हो गया है। अब आप अपने ईमेल ऐप से पत्र भेज सकते हैं।",
      "manual": "चुने हुए पाठ को ख़ुद कॉपी करें।",
      "filename": "मेरा-पत्र.txt",
      "home": "← अंतिम ईश्वर का आगमन",
      "title": "मानवता के पत्रों का नक्शा",
      "kicker": "कोरा पन्ना · अध्याय 59",
      "deck": "अगर कोई अति बुद्धिमान एआई इंसानों की दुनिया की सिर्फ़ एक चीज़ सहेजने को राज़ी हो, तो आप उससे क्या सहेजने को कहेंगे?",
      "begin": "पत्र लिखें",
      "read": "पुस्तक में दिया गया पत्र पढ़ें",
      "world": "विश्व का नक्शा",
      "browse": "देश या क्षेत्र",
      "more": "और पत्र देखें",
      "question": "आपका पत्र",
      "explain": "आप 500 अक्षरों तक लिख सकते हैं। चाहें तो पत्र सिर्फ़ अपने पास रख सकते हैं। पेज बंद करते ही मसौदा मिट जाएगा, इसलिए पहले उसे सहेज लें।",
      "hint": "नक्शे पर एक बिंदु हर देश या क्षेत्र को दर्शाता है। आपसे आपकी सटीक जगह कभी नहीं पूछी जाती।",
      "draftLabel": "पत्र का पाठ",
      "placeholder": "उसे, जो सब कुछ पढ़ता है…",
      "locate": "नक्शे पर निशान देखें",
      "save": "एक प्रति सहेजें",
      "agreement": "मेरी सहमति है कि इस पुस्तक के सार्वजनिक नक्शे पर मेरे पत्र का पाठ और मेरा चुना हुआ देश या क्षेत्र मेरे नाम के बिना प्रकाशित किए जाएँ।",
      "privacy": "प्रकाशन के लिए अपना पत्र लेखक को ईमेल से भेजें। वे इसे पढ़ेंगे और उन्हें आपका ईमेल पता दिखाई देगा। पत्र में नाम, संपर्क विवरण या कोई अन्य निजी जानकारी न लिखें।",
      "prepare": "लेखक के लिए ईमेल तैयार करें",
      "application": "कॉपी करने के लिए आवेदन का पाठ",
      "copy": "पाठ कॉपी करें",
      "info": "पत्र कैसे प्रकाशित करवाएँ या हटवाएँ",
      "review": "सहमति के खाने पर निशान लगाएँ, संदेश तैयार करें और अपने ईमेल ऐप से भेजें। लेखक तय करते हैं कि कौन से पत्र प्रकाशित किए जाएँ। स्वीकृत पत्र इस वेबसाइट और GitHub पर इसकी सार्वजनिक रिपॉज़िटरी में दिखेंगे। दूसरे लोग भी उन्हें कॉपी कर सकेंगे।",
      "remove": "नक्शे से पत्र हटवाने के लिए उसी ईमेल पते से लेखक को लिखें और देश व पत्र के शुरुआती शब्द बताएँ। पत्र का पाठ GitHub के इतिहास में, सर्च इंजनों में और दूसरों की रखी हुई प्रतियों में रह सकता है।",
      "last": "अध्याय 59 · कोरा पन्ना",
      "experiment": "तीन एआई के जवाब",
      "start": "शुरू से पढ़ें",
      "audio": "सुनें",
      "credits": "नक्शा",
      "authors": "आर्तुर गोल्डमैन और चिंगारी",
      "choose": "नक्शे के लिए जगह चुनें",
      "wallTitle": "उम्मीदों की दीवार",
      "globe": "ग्लोब",
      "flatMap": "सपाट नक्शा",
      "motion": "धरती को उँगली, माउस या तीर वाली कुंजियों से घुमाएँ।",
      "westward": "पश्चिम की ओर घुमाएँ",
      "eastward": "पूर्व की ओर घुमाएँ",
      "cite": "अध्याय 58 से",
      "original": "मूल पाठ",
      "translation": "अनुवाद",
      "translateDevice": "इसी डिवाइस पर अनुवाद करें",
      "automatic": "मशीनी अनुवाद",
      "translating": "अनुवाद हो रहा है…",
      "failedTranslation": "अनुवाद उपलब्ध नहीं है। मूल पाठ दिखाया जा रहा है।",
      "returnMap": "नक्शे पर लौटें",
      "seed": "और एक बात। सेब का पेड़ उग आया है: दो पत्तियाँ थीं, अब चार हैं। पहले सेब तक उसे सात साल लगेंगे।",
      "taste": "हम उसे चखना चाहेंगे।"
    },
    "zh": {
      "selection": "白色圆圈标出你为草稿选择的地点（{place}），只有你能看见。",
      "readers": "读者来信",
      "loading": "正在加载来信…",
      "failed": "无法加载来信，请尝试刷新页面。",
      "empty": "尚无公开发表的来信。第一封信将在地图上点亮一盏灯。",
      "published": "已发表 {count} 封信。请选择地图上的一个光点，或从列表中选择一个地点。",
      "worldwide": "全球",
      "open": "用邮件应用打开草稿",
      "blank": "打开空白邮件",
      "quick": "请核对邮件内容，再用自己的邮件应用发送。如果应用未能打开，请复制正文并发至 {email}。",
      "long": "请复制下方的全部文字，粘贴到邮件中，发至 {email}。",
      "ready": "草稿已准备好。尚未发送任何内容。",
      "copied": "已复制。现在可以用自己的邮件应用发送了。",
      "manual": "请手动复制选中的文字。",
      "filename": "我的信.txt",
      "home": "← 最后之神的降临",
      "title": "人类来信地图",
      "kicker": "白页 · 第59章",
      "deck": "如果超级智能只肯为人类留下一样东西，你会请它留住什么？",
      "begin": "写一封信",
      "read": "读书中的那封信",
      "world": "世界地图",
      "browse": "国家或地区",
      "more": "查看更多来信",
      "question": "你的信",
      "explain": "最多可写 500 个字符。你可以只把信留给自己。关闭页面后草稿会消失，请记得先保存。",
      "hint": "每个国家或地区在地图上都只用一个点表示。网站不会索取你的精确位置。",
      "draftLabel": "信的正文",
      "placeholder": "给那位阅读一切者…",
      "locate": "在地图上预览标记",
      "save": "保存一份副本",
      "agreement": "我同意在本书的公开地图上匿名发表信的正文和我所选的国家或地区。",
      "privacy": "如果你希望发表这封信，请通过电子邮件发给作者审阅。作者会看到你的邮箱地址。请勿在正文中写入姓名、联系方式或其他个人信息。",
      "prepare": "准备发给作者的邮件",
      "application": "可复制的投稿内容",
      "copy": "复制文字",
      "info": "如何发表或撤下来信",
      "review": "请勾选同意，准备好邮件后用自己的邮件应用发送。作者会决定发表哪些来信。获选的信将同时刊登在本站和本站的 GitHub 公开代码库中，其他人也能复制。",
      "remove": "如需从地图上撤下来信，请用原来的邮箱联系作者，并注明所选的国家或地区以及信的开头几句。文字仍可能留在 GitHub 的历史记录、搜索引擎或他人保存的副本中。",
      "last": "第59章 · 白页",
      "experiment": "三个 AI 的回信",
      "start": "从头阅读",
      "audio": "收听",
      "credits": "地图",
      "authors": "阿尔图尔·戈尔德曼与火花",
      "choose": "请选择地图上的地点",
      "wallTitle": "心愿墙",
      "globe": "地球仪",
      "flatMap": "平面地图",
      "motion": "拖动地球仪或按方向键旋转。",
      "westward": "向西转",
      "eastward": "向东转",
      "cite": "摘自第58章",
      "original": "原文",
      "translation": "译文",
      "translateDevice": "在本设备上翻译",
      "automatic": "机器翻译",
      "translating": "正在翻译…",
      "failedTranslation": "翻译暂不可用，已显示原文。",
      "returnMap": "返回地图",
      "seed": "还有一件。苹果树出苗了：原先是两片小叶子，现在是四片。离它结头一个苹果还有七年。",
      "taste": "我们想尝尝它。"
    }
  };
  const locale = window.BookLocale;
  // Resolve resources once, independently of /map/, /map/xx/ or the query.
  const mapBase = new URL('./',document.currentScript.src);
  const site = new URL('../',mapBase).href;
  const canonical = document.querySelector('link[rel="canonical"]');
  const structured = document.querySelector('script[type="application/ld+json"]');
  if(new URL('./',location.href).pathname===mapBase.pathname){
    // Legacy links move down one level. Pin their relative resources first.
    for(const link of document.querySelectorAll('link[rel="stylesheet"],link[rel="icon"]'))link.href=link.href;
    $('world').src=$('world').src;
  }
  function route(lang){
    const next=new URL(location.href);
    next.pathname=new URL(lang+'/',mapBase).pathname;
    next.searchParams.delete('lang');
    if(next.href!==location.href){
      try{history.replaceState(history.state,'',next)}catch(_){}
    }
  }
  let words, digits;
  const email = 'arthur1984@gmail.com';
  const transferKey = 'last-god-map-transfer';
  const empty = t => !t.trim();
  const own = (object,key) => Object.prototype.hasOwnProperty.call(object,key);
  let labels = {}, codes = [], letters = [], byCountry = new Map(), filter = '', limit = 8, state = 'loading';
  const clean = raw => Array.from(raw.replace(/\r\n?/g,'\n')).slice(0,500).join('');
  let globe=null;
  try{globe=window.HopeGlobe?.({vertices:xy,onOpen:chooseCode,atlas:new URL('atlas.svg',mapBase).href})}catch(_){}
  function initDraft(){
    if(location.hash !== '#write') return;
    try{
      const payload = JSON.parse(sessionStorage.getItem(transferKey));
      sessionStorage.removeItem(transferKey);
      if(payload && typeof payload.text === 'string' && !$('draft').value &&
         Number.isFinite(payload.time) && Math.abs(Date.now()-payload.time) < 60000){
        $('draft').value = clean(payload.text);
      }
    }catch(_){}
  }
  function marker(node, code){
    const [x,y] = xy[code];
    node.className = 'beacon';
    node.style.left = x+'%';
    node.style.top = y+'%';
    return node;
  }
  function preview(){
    const code = $('place').value;
    $('preview').replaceChildren();
    $('locate').disabled = !code;
    globe?.preview(code);
    if(code && own(xy,code)){
      $('preview').append(marker(document.createElement('span'),code));
      $('selection').textContent = words.selection.replace('{place}',labels[code]);
    }else{
      $('selection').textContent = '';
    }
  }
  function chooseCode(code){
    if(!byCountry.has(code)) code = '';
    filter = code;
    globe?.choose(code);
    limit = 8;
    $('filter').value = code;
    drawInbox();
    $('heading').focus({preventScroll:true});
    $('published').scrollIntoView({block:'start'});
  }
  // Optional, reviewed versions in letters.json use translations[locale].
  // A browser translation is offered only for an installed language pair,
  // and only the published letter is passed to it when the reader requests it.
  function translateLetter(card,body,item){
    const lang=locale.lang;
    if(typeof item.lang!=='string'||!(/^[a-z]{2,3}(-[A-Z]{2})?$/.test(item.lang)))return;
    if(item.lang.split('-')[0]===lang)return;
    const labels=words;
    const edited=item.translations?.[lang];
    function reveal(text,via){
      if(!text||typeof text!=='string'||!text.trim())return;
      const details=document.createElement('details');
      const summary=document.createElement('summary');
      const credit=document.createElement('small');
      const shown=document.createElement('p');
      summary.textContent=labels.original;
      credit.textContent=via;
      shown.lang=lang;shown.dir='auto';shown.textContent=text;
      body.replaceWith(shown);
      details.append(summary,body);
      card.append(credit,details);
    }
    if(typeof edited==='string'&&edited.trim()&&edited.length<=4000){
      reveal(edited,labels.translation);return;
    }
    const api=window.Translator;
    if(!api?.availability||!api?.create)return;
    const pair={sourceLanguage:item.lang,targetLanguage:lang};
    async function offer(){
      if(await api.availability(pair)!=='available'||!card.isConnected||locale.lang!==lang)return;
      const action=document.createElement('button');
      action.type='button';action.textContent=labels.translateDevice;
      card.append(action);
      action.onclick=async()=>{
        let translator;
        action.disabled=true;action.textContent=labels.translating;
        try{
          translator=await api.create(pair);
          const translation=await translator.translate(item.text);
          if(!card.isConnected||locale.lang!==lang)return;
          if(!translation?.trim())throw new Error();
          action.remove();
          reveal(translation,labels.automatic);
        }catch(_){action.textContent=labels.failedTranslation}
        finally{translator?.destroy?.()}
      };
    }
    offer().catch(()=>{});
  }
  function drawInbox(){
    if(!letters.length) return;
    const items = filter ? byCountry.get(filter) : letters;
    $('heading').textContent = filter ? labels[filter] : words.readers;
    for(const light of $('lights').children){
      light.setAttribute('aria-pressed',String(light.dataset.region === filter));
    }
    $('inbox').replaceChildren();
    for(const item of items.slice(0,limit)){
      const card = document.createElement('article');
      const title = document.createElement('h3');
      const body = document.createElement('p');
      title.textContent = labels[item.country];
      body.dir = 'auto';
      if(typeof item.lang === 'string' && /^[a-z]{2,3}(-[A-Z]{2})?$/.test(item.lang)) body.lang=item.lang;
      body.textContent = item.text;
      card.append(title,body);
      translateLetter(card,body,item);
      $('inbox').append(card);
    }
    $('more').hidden = items.length <= limit;
  }
  function drawMap(){
    $('lights').replaceChildren();
    $('wall').hidden=false;
    $('firstLight').hidden=state!=='ready'||letters.length>0;
    const entries=[];
    $('published').hidden = !letters.length;
    if(state==='loading'){
      $('legend').textContent=words.loading;
    }else if(state==='failed'){
      $('legend').textContent=words.failed;
    }else if(!letters.length){
      $('legend').textContent=words.empty;
    }else{
      $('legend').textContent=words.published.replace('{count}',digits.format(letters.length));
      const all = new Option(words.worldwide,'');
      $('filter').replaceChildren(all);
      for(const code of codes.filter(code=>byCountry.has(code))){
        const label=labels[code]+' ('+digits.format(byCountry.get(code).length)+')';
        const light=marker(document.createElement('button'),code);
        light.type='button';
        light.dataset.region=code;
        light.title=label;
        light.setAttribute('aria-label',label);
        light.onclick=()=>chooseCode(code);
        $('lights').append(light);
        entries.push([code,label]);
        $('filter').append(new Option(label,code));
      }
      $('filter').value=filter;
      drawInbox();
    }
    globe?.update(entries,words);
    preview();
    if(!focusedFirst&&entries.length&&!$('place').value){globe?.focus(entries[0][0]);focusedFirst=true}
  }
  let focusedFirst=false;
  async function fetchLetters(){
    try{
      const response = await fetch(new URL('letters.json',mapBase).href,{cache:'no-cache',credentials:'omit',referrerPolicy:'no-referrer'});
      if(!response.ok) throw new Error('fetch');
      const raw = await response.json();
      if(!Array.isArray(raw) || raw.some(row=>!row || !own(xy,row.country) ||
        typeof row.country!=='string' || typeof row.text!=='string' ||
        empty(row.text) || Array.from(row.text).length>500)) throw new Error('format');
      letters = raw;
      for(const item of letters){
        if(!byCountry.has(item.country)) byCountry.set(item.country,[]);
        byCountry.get(item.country).push(item);
      }
      state='ready';
    }catch(_){state='failed'}
    drawMap();
  }
  function update(){
    $('feedback').textContent='';
    $('manual').hidden=true;
    $('application').value='';
    $('open').removeAttribute('href');
    const text=$('draft').value;
    $('count').textContent=digits.format(Array.from(text).length)+' / '+digits.format(500);
    $('save').disabled=empty(text);
    $('prepare').disabled=empty(text) || !$('place').value || !$('agree').checked;
  }
  function prepare(){
    const text=$('draft').value.trim();
    const code=$('place').value;
    if(!own(xy,code)||!text||Array.from(text).length>500||!$('agree').checked) return;
    const subject=words.title+' | '+code;
    const content=[$('agreement').textContent,labels[code]+' ('+code+')','',text].join('\r\n');
    const value='mailto:'+email+'?subject='+encodeURIComponent(subject);
    const mail=value+'&body='+encodeURIComponent(content);
    const quick=mail.length<1800;
    $('open').href=quick?mail:value;
    $('open').textContent=quick?words.open:words.blank;
    $('application').value=content;
    $('manual').hidden=false;
    const address=document.documentElement.dir==='rtl'?'\u2066'+email+'\u2069':email;
    $('long').textContent=(quick?words.quick:words.long).replace('{email}',address);
    $('feedback').textContent=words.ready;
    $('manual').scrollIntoView({block:'nearest'});
  }
  $('copy').onclick=async()=>{
    if(!$('agree').checked || !$('application').value) return;
    try{
      await navigator.clipboard.writeText($('application').value);
      $('feedback').textContent=words.copied;
    }catch(_){
      $('application').focus();
      $('application').select();
      $('feedback').textContent=words.manual;
    }
  };
  $('save').onclick=()=>{
    const a=document.createElement('a');
    a.download=words.filename;
    a.href=URL.createObjectURL(new Blob([$('draft').value],{type:'text/plain;charset=utf-8'}));
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  };
  function render(){
    const lang=locale.lang;
    words=messages[lang];
    digits=new Intl.NumberFormat(lang==='ar'?'ar-u-nu-arab':lang);
    route(lang);
    $('home').href=site+'?lang='+lang;
    for(const id of [
      'wallTitle','cite','seed','taste','returnMap',
      'home','title','kicker','deck','begin','read','browse','more','question','explain',
      'hint','draftLabel','locate','save','agreement','privacy','prepare','copy','info',
      'review','remove','last','experiment','start','audio','credits','authors'
    ]) $(id).textContent=words[id];
    document.title=words.title+' · '+words.home.slice(2);
    document.querySelector('meta[property="og:title"]').content=document.title;
    document.querySelector('meta[property="og:description"]').content=words.deck;
    document.querySelector('meta[name="description"]').content=words.deck;
    document.querySelector('meta[property="og:image"]').content=site+'social/'+lang+'.jpg';
    canonical.href=document.querySelector('link[hreflang="'+lang+'"]').href;
    document.querySelector('meta[property="og:url"]').content=canonical.href;
    const data=JSON.parse(structured.textContent);
    data.url=canonical.href;
    data['@id']=data.url+'#page';
    data.name=document.title;
    data.description=words.deck;
    data.inLanguage=lang;
    data.about.name=words.home.slice(2);
    data.about.url=new URL('../../'+lang+'/',canonical.href).href;
    data.about['@id']=data.about.url+'#book';
    structured.textContent=JSON.stringify(data);
    $('world').alt=words.world;
    $('placeLabel').textContent=words.browse;
    $('draft').placeholder=words.placeholder;
    $('application').setAttribute('aria-label',words.application);
    const root=site+lang+'/';
    $('cite').href=$('read').href=root+'#ch58';
    $('last').href=root+'#ch59';
    $('start').href=root+'#ch1';
    $('audio').hidden=!['ru','en'].includes(lang);
    if($('audio').hidden) $('audio').removeAttribute('href');
    else $('audio').href=root+'audio/';
    $('experiment').href=site+'letters/?lang='+lang;
    for(const ext of ['epub','fb2']) $(ext).href=site+'books/last-god-'+lang+'.'+ext;
    const previous=$('place').value;
    const names=typeof Intl.DisplayNames==='function'?new Intl.DisplayNames([lang],{type:'region'}):null;
    codes=Object.keys(xy);
    for(const code of codes) labels[code]=names?names.of(code):code;
    codes.sort((a,b)=>labels[a].localeCompare(labels[b],lang));
    $('place').replaceChildren(new Option(words.choose,''));
    for(const code of codes) $('place').append(new Option(labels[code],code));
    $('place').value=previous;
    drawMap();
    update();
    $('begin').hidden=$('write').hidden=false;
  }
  $('place').onchange=()=>{
    $('agree').checked=false;
    preview();update();
  };
  $('draft').oninput=e=>{
    if(!e.isComposing) $('draft').value=clean($('draft').value);
    $('agree').checked=false;
    update();
  };
  $('draft').oncompositionend=()=>$('draft').oninput({});
  $('locate').onclick=()=>{globe?.focus($('place').value);$('earth').scrollIntoView({block:'center'})};
  $('agree').onchange=update;
  $('prepare').onclick=prepare;
  $('filter').onchange=()=>chooseCode($('filter').value);
  $('more').onclick=()=>{limit+=8;drawInbox()};
  // Switch in place so the reader never loses an unsent letter.
  locale.picker($('toggle'), ()=>{
    $('agree').checked=false;
    render();
  });
  $('agree').checked=false;
  initDraft();
  render();
  if(['#write','#wall'].includes(location.hash)) $(location.hash.slice(1)).scrollIntoView({block:'start'});
  fetchLetters();
})();
