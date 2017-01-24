export default function localize (object, locale) {
  if (!object || typeof object !== 'object') return object
  if (!locale) locale = app.lang
  if (Array.isArray(object)) {
    return object.map(item => localize(item, locale))
  }
  var localized = Object.assign({}, object)
  if (object.i18n) {
    var localization = object.i18n[locale]
    if (!localization) {
      var lang = locale.split('-')[0]
      localization = object.i18n[lang]
    }
  }
  if (localization) {
    for (var key in localization) {
      localized[key] = localization[key]
    }
  }
  localized.key = object.key
  return localized
}

var languages = [
  [ 'so-SO', 'Af-Soomaali' ],
  [ 'af-ZA', 'Afrikaans' ],
  [ 'ak-GH', 'Akan' ],
  [ 'ig-NG', 'Asụsụ Igbo' ],
  [ 'ay-BO', 'Aymar aru' ],
  [ 'az-AZ', 'Azərbaycan dili' ],
  [ 'id-ID', 'Bahasa Indonesia' ],
  [ 'ms-MY', 'Bahasa Melayu' ],
  [ 'jv-ID', 'Basa Jawa' ],
  [ 'cx-PH', 'Bisaya' ],
  [ 'bs-BA', 'Bosanski' ],
  [ 'br-FR', 'Brezhoneg' ],
  [ 'ca-ES', 'Català' ],
  [ 'cs-CZ', 'Čeština' ],
  [ 'ck-US', 'Cherokee' ],
  [ 'ny-MW', 'Chichewa' ],
  [ 'co-FR', 'Corsu' ],
  [ 'cy-GB', 'Cymraeg' ],
  [ 'da-DK', 'Dansk' ],
  [ 'se-NO', 'Davvisámegiella' ],
  [ 'de-DE', 'Deutsch' ],
  [ 'yo-NG', 'èdè Yorùbá' ],
  [ 'et-EE', 'Eesti' ],
  [ 'en-GB', 'English (UK)' ],
  [ 'en-US', 'English (US)' ],
  [ 'en-UD', 'English (uʍop əpısdՈ)' ],
  [ 'es-LA', 'Español' ],
  [ 'es-ES', 'Español (España)' ],
  [ 'es-MX', 'Español (México)' ],
  [ 'eo-EO', 'Esperanto' ],
  [ 'eu-ES', 'Euskara' ],
  [ 'tl-PH', 'Filipino' ],
  [ 'fo-FO', 'Føroyskt' ],
  [ 'fr-CA', 'Français (Canada)' ],
  [ 'fr-FR', 'Français (France)' ],
  [ 'fy-NL', 'Frysk' ],
  [ 'ga-IE', 'Gaeilge' ],
  [ 'gl-ES', 'Galego' ],
  [ 'gn-PY', 'Guarani' ],
  [ 'ha-NG', 'Hausa' ],
  [ 'hr-HR', 'Hrvatski' ],
  [ 'rw-RW', 'Ikinyarwanda' ],
  [ 'nr-ZA', 'isiNdebele (South Africa)' ],
  [ 'nd-ZW', 'isiNdebele (Zimbabwe)' ],
  [ 'xh-ZA', 'isiXhosa' ],
  [ 'zu-ZA', 'isiZulu' ],
  [ 'is-IS', 'Íslenska' ],
  [ 'it-IT', 'Italiano' ],
  [ 'qc-GT', 'K’iche’' ],
  [ 'sw-KE', 'Kiswahili' ],
  [ 'ht-HT', 'Kreyòl Ayisyen' ],
  [ 'ku-TR', 'Kurdî (Kurmancî)' ],
  [ 'lv-LV', 'Latviešu' ],
  [ 'fb-LT', 'Leet Speak' ],
  [ 'lt-LT', 'Lietuvių' ],
  [ 'li-NL', 'Limburgs' ],
  [ 'ln-CD', 'Lingála' ],
  [ 'la-VA', 'lingua latina' ],
  [ 'lg-UG', 'Luganda' ],
  [ 'hu-HU', 'Magyar' ],
  [ 'mg-MG', 'Malagasy' ],
  [ 'mt-MT', 'Malti' ],
  [ 'nl-NL', 'Nederlands' ],
  [ 'nl-BE', 'Nederlands (België)' ],
  [ 'nb-NO', 'Norsk (bokmål)' ],
  [ 'nn-NO', 'Norsk (nynorsk)' ],
  [ 'uz-UZ', 'O\'zbek' ],
  [ 'pl-PL', 'Polski' ],
  [ 'pt-BR', 'Português (Brasil)' ],
  [ 'pt-PT', 'Português (Portugal)' ],
  [ 'ff-NG', 'Pulaar' ],
  [ 'qu-PE', 'Qhichwa' ],
  [ 'ro-RO', 'Română' ],
  [ 'rm-CH', 'Rumantsch' ],
  [ 'sc-IT', 'Sardu' ],
  [ 'st-ZA', 'Sesotho' ],
  [ 'ns-ZA', 'Sesotho sa Leboa' ],
  [ 'tn-BW', 'Setswana' ],
  [ 'sn-ZW', 'Shona' ],
  [ 'sq-AL', 'Shqip' ],
  [ 'ss-SZ', 'SiSwati' ],
  [ 'sz-PL', 'ślōnskŏ gŏdka' ],
  [ 'sk-SK', 'Slovenčina' ],
  [ 'sl-SI', 'Slovenščina' ],
  [ 'fi-FI', 'Suomi' ],
  [ 'sv-SE', 'Svenska' ],
  [ 'mi-NZ', 'Te Reo Māori' ],
  [ 'vi-VN', 'Tiếng Việt' ],
  [ 'tl-ST', 'tlhIngan-Hol' ],
  [ 've-ZA', 'Tshivenḓa' ],
  [ 'tr-TR', 'Türkçe' ],
  [ 'tk-TM', 'Türkmen' ],
  [ 'wo-SN', 'Wolof' ],
  [ 'ts-ZA', 'Xitsonga' ],
  [ 'zz-TR', 'Zaza' ],
  [ 'el-GR', 'Ελληνικά' ],
  [ 'gx-GR', 'Ἑλληνική ἀρχαία' ],
  [ 'be-BY', 'Беларуская' ],
  [ 'bg-BG', 'Български' ],
  [ 'ky-KG', 'кыргызча' ],
  [ 'kk-KZ', 'Қазақша' ],
  [ 'mk-MK', 'Македонски' ],
  [ 'mn-MN', 'Монгол' ],
  [ 'ru-RU', 'Русский' ],
  [ 'sr-RS', 'Српски' ],
  [ 'tt-RU', 'Татарча' ],
  [ 'tg-TJ', 'Тоҷикӣ' ],
  [ 'uk-UA', 'Українська' ],
  [ 'ka-GE', 'ქართული' ],
  [ 'hy-AM', 'Հայերեն' ],
  [ 'yi-DE', 'ייִדיש' ],
  [ 'he-IL', 'עברית' ],
  [ 'ur-PK', 'اردو' ],
  [ 'ar-AR', 'العربية' ],
  [ 'ps-AF', 'پښتو' ],
  [ 'fa-IR', 'فارسی' ],
  [ 'ks-IN', 'کٲشُر' ],
  [ 'cb-IQ', 'کوردیی ناوەندی' ],
  [ 'sy-SY', 'ܣܘܪܝܝܐ' ],
  [ 'tz-MA', 'ⵜⴰⵎⴰⵣⵉⵖⵜ' ],
  [ 'am-ET', 'አማርኛ' ],
  [ 'ne-NP', 'नेपाली' ],
  [ 'bp-IN', 'भोजपुरी' ],
  [ 'mr-IN', 'मराठी' ],
  [ 'sa-IN', 'संस्कृतम्' ],
  [ 'hi-IN', 'हिन्दी' ],
  [ 'as-IN', 'অসমীয়া' ],
  [ 'bn-IN', 'বাংলা' ],
  [ 'pa-IN', 'ਪੰਜਾਬੀ' ],
  [ 'gu-IN', 'ગુજરાતી' ],
  [ 'or-IN', 'ଓଡ଼ିଆ' ],
  [ 'ta-IN', 'தமிழ்' ],
  [ 'te-IN', 'తెలుగు' ],
  [ 'kn-IN', 'ಕನ್ನಡ' ],
  [ 'ml-IN', 'മലയാളം' ],
  [ 'si-LK', 'සිංහල' ],
  [ 'th-TH', 'ภาษาไทย' ],
  [ 'lo-LA', 'ພາສາລາວ' ],
  [ 'my-MM', 'မြန်မာဘာသာ' ],
  [ 'km-KH', 'ភាសាខ្មែរ' ],
  [ 'ko-KR', '한국어' ],
  [ 'zh-TW', '中文(台灣)' ],
  [ 'zh-CN', '中文(简体)' ],
  [ 'zh-HK', '中文(香港)' ],
  [ 'ja-JP', '日本語' ],
  [ 'ja-KS', '日本語(関西)' ]
]

var template = languages.map(l => {
  return `<option value="${l[0]}">${l[1]}</option>`
}).join('')

customElements.define('x-locales', class extends HTMLElement {
  connectedCallback () {
    this.innerHTML = `<select name=locale>${template}</select>`
  }
})
