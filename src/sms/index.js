var Emitter = require('events')
var Twilio = require('twilio')
var twilio = new Twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
)
var lookups = new Twilio.LookupsClient(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
)

var isTesting = process.env.NODE_ENV === 'testing'
var isProduction = process.env.NODE_ENV === 'production'

var emitter = module.exports = new Emitter()

emitter.lookup = function (number, cb) {
  if (!isProduction) {
    cb(null, number)
    return
  }
  lookups.phoneNumbers(number).get({
    type: 'carrier'
  }, (err, number) => {
    if (err) return cb(err)
    if (!number) return cb(new Error('Unknown number'))
    cb(null, number.phone_number)
  })
}

emitter.send = function (number, message, cb) {
  if (isTesting) {
    emitter.emit('send', { number, message })
    cb()
    return
  } else if (!isProduction) {
    console.log(`to ${number}: ${message}`)
    cb()
    return
  }
  twilio.sendMessage({
    to: number,
    from: process.env.TWILIO_NUMBER,
    body: message
  }, cb || function () {})
}
