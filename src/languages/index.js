var languages = {
  'af': 'Afrikaans',
  'axk': 'Aka - Yaka',
  'sq': 'Albanian - shqip',
  'rwm': 'Amba - Kwamba',
  'am': 'Amharic - አማርኛ',
  'ar': 'Arabic - ‎‫العربية‬‎',
  'an': 'Aragonese - aragonés',
  'hy': 'Armenian - հայերեն',
  'ast': 'Asturian - asturianu',
  'az': 'Azerbaijani - azərbaycan',
  'bn': 'Bangla - বাংলা',
  'eu': 'Basque - euskara',
  'be': 'Belarusian - беларуская',
  'bs': 'Bosnian - bosanski',
  'br': 'Breton - brezhoneg',
  'bg': 'Bulgarian - български',
  'ca': 'Catalan - català',
  'ckb': 'Central Kurdish - ‎‫کوردیی ناوەندی‬‎',
  'zh': 'Chinese - 中文',
  'zh-hk': 'Chinese (Hong Kong) - 中文（香港）',
  'zh-cn': 'Chinese (Simplified) - 中文（简体）',
  'zh-tw': 'Chinese (Traditional) - 中文（繁體）',
  'ny': 'Chew-Chichewa - Nyanja',
  'co': 'Corsican',
  'hr': 'Croatian - hrvatski',
  'cs': 'Czech - čeština',
  'da': 'Danish - dansk',
  'nl': 'Dutch - Nederlands',
  'en-us': 'English (United States)',
  'en-gb': 'English (United Kingdom)',
  'en-au': 'English (Australia)',
  'en-ca': 'English (Canada)',
  'en-in': 'English (India)',
  'en-nz': 'English (New Zealand)',
  'en-za': 'English (South Africa)',
  'eo': 'Esperanto - esperanto',
  'et': 'Estonian - eesti',
  'fo': 'Faroese - føroyskt',
  'fil': 'Filipino',
  'fi': 'Finnish - suomi',
  'fr': 'French - français',
  'fr-ca': 'French (Canada) - français (Canada)',
  'fr-fr': 'French (France) - français (France)',
  'fr-ch': 'French (Switzerland) - français (Suisse)',
  'gl': 'Galician - galego',
  'ka': 'Georgian - ქართული',
  'de': 'German - Deutsch',
  'de-at': 'German (Austria) - Deutsch (Österreich)',
  'de-de': 'German (Germany) - Deutsch (Deutschland)',
  'de-li': 'German (Liechtenstein) - Deutsch (Liechtenstein)',
  'de-ch': 'German (Switzerland) - Deutsch (Schweiz)',
  'el': 'Greek - Ελληνικά',
  'gn': 'Guarani',
  'gu': 'Gujarati - ગુજરાતી',
  'ha': 'Hausa',
  'haw': 'Hawaiian - ʻŌlelo Hawaiʻi',
  'ht': 'Haitian Creole - kreyòl ayisyen',
  'he': 'Hebrew - ‎‫עברית‬‎',
  'heh': 'Hehe - Kihehe',
  'hi': 'Hindi - हिन्दी',
  'hu': 'Hungarian - magyar',
  'is': 'Icelandic - íslenska',
  'id': 'Indonesian - Indonesia',
  'ia': 'Interlingua',
  'ga': 'Irish - Gaeilge',
  'it': 'Italian - italiano',
  'it-it': 'Italian (Italy) - italiano (Italia)',
  'it-ch': 'Italian (Switzerland) - italiano (Svizzera)',
  'ja': 'Japanese - 日本語',
  'kn': 'Kannada - ಕನ್ನಡ',
  'kk': 'Kazakh - қазақ тілі',
  'km': 'Khmer - ខ្មែរ',
  'cgg': 'Kiga - Chiga',
  'koo': 'Konzo - Olukonjo',
  'ko': 'Korean - 한국어',
  'ku': 'Kurdish - Kurdî',
  'ky': 'Kyrgyz - кыргызча',
  'lo': 'Lao - ລາວ',
  'la': 'Latin',
  'lv': 'Latvian - latviešu',
  'les': 'Lese - Efe',
  'ln': 'Lingala - lingála',
  'lt': 'Lithuanian - lietuvių',
  'lug': 'Luganda - Ganda',
  'mk': 'Macedonian - македонски',
  'ms': 'Malay - Bahasa Melayu',
  'ml': 'Malayalam - മലയാളം',
  'mt': 'Maltese - Malti',
  'mr': 'Marathi - मराठी',
  'mn': 'Mongolian - монгол',
  'nv': 'Navajo - Diné bizaad',
  'ne': 'Nepali - नेपाली',
  'nyn': 'Nkore - Runyankore',
  'no': 'Norwegian - norsk',
  'nb': 'Norwegian Bokmål - norsk bokmål',
  'nn': 'Norwegian Nynorsk - nynorsk',
  'nyo': 'Nyoro - Runyoro',
  'oc': 'Occitan',
  'or': 'Odia - ଓଡ଼ିଆ',
  'om': 'Oromo - Oromoo',
  'ps': 'Pashto - ‎‫پښتو‬‎',
  'fa': 'Persian - ‎‫فارسی‬‎',
  'pl': 'Polish - polski',
  'pt': 'Portuguese - português',
  'pt-br': 'Portuguese (Brazil) - português (Brasil)',
  'pt-pt': 'Portuguese (Portugal) - português (Portugal)',
  'pa': 'Punjabi - ਪੰਜਾਬੀ',
  'qu': 'Quechua',
  'ro': 'Romanian - română',
  'mo': 'Romanian (Moldova) - română (Moldova)',
  'rm': 'Romansh - rumantsch',
  'ru': 'Russian - русский',
  'rw': 'Rwanda - Kinyarwanda',
  'run': 'Rwanda - Rundi',
  'gd': 'Scottish Gaelic',
  'sr': 'Serbian - српски',
  'sh': 'Serbo-Croatian - srpskohrvatski',
  'sn': 'Shona - chiShona',
  'sd': 'Sindhi',
  'si': 'Sinhala - සිංහල',
  'sk': 'Slovak - slovenčina',
  'sl': 'Slovenian - slovenščina',
  'so': 'Somali - Soomaali',
  'st': 'Southern Sotho',
  'es': 'Spanish - español',
  'es-ar': 'Spanish (Argentina) - español (Argentina)',
  'es-419': 'Spanish (Latin America) - español (Latinoamérica)',
  'es-mx': 'Spanish (Mexico) - español (México)',
  'es-es': 'Spanish (Spain) - español (España)',
  'es-us': 'Spanish (United States) - español (Estados Unidos)',
  'su': 'Sundanese',
  'sw': 'Swahili - Kiswahili',
  'sv': 'Swedish - svenska',
  'tg': 'Tajik - тоҷикӣ',
  'tlj': 'Talinga - Bwisi',
  'ta': 'Tamil - தமிழ்',
  'tt': 'Tatar',
  'te': 'Telugu - తెలుగు',
  'th': 'Thai - ไทย',
  'ti': 'Tigrinya - ትግርኛ',
  'to': 'Tongan - lea fakatonga',
  'ttj': 'Tooro - Rutooro',
  'tn': 'Tswana - Setswana',
  'tr': 'Turkish - Türkçe',
  'tk': 'Turkmen',
  'tw': 'Twi',
  'uk': 'Ukrainian - українська',
  'ur': 'Urdu - ‎‫اردو‬‎',
  'ug': 'Uyghur',
  'uz': 'Uzbek - o‘zbek',
  'vi': 'Vietnamese - Tiếng Việt',
  'wa': 'Walloon - wa',
  'cy': 'Welsh - Cymraeg',
  'fy': 'Western Frisian',
  'xh': 'Xhosa',
  'yi': 'Yiddish',
  'yo': 'Yoruba - Èdè Yorùbá',
  'zu': 'Zulu - isiZulu'
}

export { languages }

export function getAvailableLanguages (data) {
  var codes = {}
  for (var code in data.i18n) {
    codes[code] = true
  }
  if (data.frames) {
    data.frames.forEach(frame => {
      for (code in frame.i18n) {
        codes[code] = true
      }
    })
  }
  return codes
}

export function getClosestLanguage (languages, data, exact = false) {
  var generalizations = null
  var closest = null
  var i = -1
  while (!closest && ++i < languages.length) {
    var language = languages[i]
    if (language.length === 2 && !exact) {
      if (!generalizations) {
        generalizations = {}
        for (var knownLanguage in data.i18n) {
          var generalization = knownLanguage
          if (generalization.length > 2) {
            generalization = knownLanguage.slice(0, 2)
          }
          if (!generalizations[generalization]) {
            generalizations[generalization] = knownLanguage
          }
        }
      }
      closest = generalizations[language]
    } else {
      closest = data.i18n && data.i18n[language] ? language : null
    }
  }
  if (!closest && !exact) {
    closest = Object.keys(data.i18n || {})[0]
  }
  return closest
}

var HMap = require('hyperbase/map')

var denormalize = HMap.prototype.denormalize

HMap.prototype.denormalize = function (cacheBehavior = 1) {
  if (cacheBehavior === 1 && this.cache) return this.cache
  if (this.root) this.languages = this.root.languages
  if (!this.languages) this.languages = app.languages
  var languages = this.languages
  var data = denormalize.call(this, cacheBehavior)
  if (!data.i18n) return data
  var closestLanguage = getClosestLanguage(languages, data, languages.exact)
  if (closestLanguage) {
    var localization = data.i18n[closestLanguage]
    if (typeof localization !== 'string') {
      for (var property in localization) {
        if (property !== 'key') {
          data[property] = localization[property]
        }
      }
    }
  }
  return data
}

var options = Object.keys(languages).map(code => {
  var label = languages[code]
  return `<option value="${code}">${label}</option>`
}).join('')

customElements.define('x-languages', class extends HTMLElement {
  connectedCallback () {
    this.innerHTML = `<select name=language class=private>${options}</select>`
    this.select = this.firstElementChild
  }

  get language () {
    return this.select.value
  }

  set language (language) {
    var option = null
    if (language.length === 2) {
      option = this.qs(`[value^="${language}"]`)
    } else {
      option = this.qs(`[value="${language}"]`)
    }
    if (option) {
      this._language = option.value
    } else {
      this._language = 'en-us'
      option = this.qs('[value="en-us"]')
    }
    option.selected = true
  }
})
