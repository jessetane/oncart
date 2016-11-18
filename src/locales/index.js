export default function localize (object, locale, exact = false) {
  if (!object || typeof object !== 'object') return {}
  if (exact) {
    if (locale.toLowerCase() === 'default') return object
    return object.i18n && object.i18n[locale] || {}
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
  return localized
}
