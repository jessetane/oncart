export default function getAvailableLanguages (artwork) {
  var data = artwork.denormalize()
  var codes = {}
  for (var code in data.i18n) {
    codes[code] = true
  }
  data.frames.forEach(frame => {
    for (code in frame.i18n) {
      codes[code] = true
    }
  })
  return codes
}
