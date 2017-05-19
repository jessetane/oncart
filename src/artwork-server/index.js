var db = require('../database')
var sms = require('../sms')

exports.shareSms = function (number, artworkId, cb) {
  if (!cb || typeof cb !== 'function') return
  if (!this.uid) {
    cb(new Error('You must be signed in to share via SMS'))
    return
  }
  if (!number) {
    cb(new Error('Missing phone number'))
    return
  }
  if (!artworkId) {
    cb(new Error('Missing artwork'))
    return
  }
  db.child(`artwork/${artworkId}/created`).once('value', snap => {
    var created = snap.val()
    if (!created) {
      cb(new Error('Artwork not found'))
      return
    }
    db.child(`profiles/${this.uid}`).once('value', snap => {
      var sender = snap.val()
      if (!sender) {
        cb(new Error('Sender profile not found'))
        return
      } else {
        sender = sender.firstname && sender.lastname
          ? `${sender.firstname} ${sender.lastname}`
          : sender.firstname || sender.lastname || this.uid
      }
      sms.lookup(number, (err, number) => {
        if (err) {
          cb(new Error('Invalid phone number'))
          return
        }
        var message = `${sender} has shared an ${process.env.APP_NAME} post with you:\n${process.env.APP_URL}/artwork/${artworkId}`
        sms.send(number, message, err => {
          if (err) {
            console.error('failed to share post', err)
            cb(new Error('Failed to share post'))
            return
          }
          cb(null, number)
        })
      })
    })
  })
}
