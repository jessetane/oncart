var crypto = require('crypto')
var db = require('../database')
var sms = require('../sms')

var admins = {}
db.on('value', snap => admins = snap.val())

if (process.env.NODE_ENV !== 'production') {
  sms.lookup = function (number, cb) {
    cb(null, number)
  }
  sms.send = function (number, msg, cb) {
    console.log(msg)
    cb()
  }
}

exports.signin = function (number, cb) {
  if (!number) {
    cb(new Error('Missing phone number'))
    return
  }
  sms.lookup(number, (err, number) => {
    if (err) {
      console.error(err)
      cb(new Error('Invalid phone number'))
      return
    }
    var userIndex = db.child(`usersByPhoneNumber/${number}`)
    userIndex.once('value', snap => {
      var uid = snap.val()
      if (uid) {
        createCode()
      } else {
        uid = db.genId()
        userIndex.set(uid, err => {
          if (err) {
            cb(new Error('Failed to register'))
            return
          }
          createCode()
        })
      }
      function createCode () {
        var code = Array.from(crypto.randomBytes(5)).map(c => Math.floor(c / 255 * 15).toString(16)).join('')
        db.child(`auth/${code}`).set({
          created: db.TIMESTAMP,
          number,
          uid
        }, err => {
          if (err) return cb(err)
          sms.send(number, `Your authentication code is: ${code}`, err => {
            if (err) {
              cb(new Error('Failed to send authentication code'))
              return
            }
            cb()
          })
        })
      }
    })
  })
}

exports.authenticate = function (code, cb) {
  if (!code) {
    return cb(new Error('Invalid code'))
  }
  try {
    var ref = db.child(`auth/${code}`)
  } catch (err) {
    console.error(err)
    return cb(new Error('Invalid code2'))
  }
  ref.once('value', snap => {
    var grant = snap.val()
    if (!grant) {
      return cb(new Error('Invalid code'))
    }
    db.child(`users/${grant.uid}/created`).transaction(value => {
      return value || db.TIMESTAMP
    }, err => {
      if (err) return cb(err)
      var admin = admins[grant.uid] ? true : false
      db.child(`users/${grant.uid}`).update({
        number: grant.number,
        profile: grant.uid,
        admin
      }, err => {
        if (err) return cb(err)
        ref.remove(err => {
          if (err) return cb(err)
          db.auth.createCustomToken(grant.uid).then(token => {
            cb(null, token)
          }).catch(cb)
        })
      })
    })
  }, cb)
}
