var crypto = require('crypto')
var db = require('../database')
var sms = require('../sms')

var admins = {}
db.child('admins').on('value', snap => {
  admins = snap.val() || {}
})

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

exports.verify = function (code, cb) {
  if (!code) {
    return cb(new Error('Invalid code'))
  }
  try {
    var ref = db.child(`auth/${code}`)
  } catch (err) {
    console.error(err)
    return cb(new Error('Invalid code'))
  }
  ref.once('value', snap => {
    var grant = snap.val()
    if (!grant || !grant.created || isNaN(grant.created)) {
      return cb(new Error('Invalid code'))
    }
    if (Date.now() - grant.created > 5 * 60 * 1000) {
      return cb(new Error('Expired code'))
    }
    var wasCreated = false
    db.child(`users/${grant.uid}/created`).transaction(value => {
      wasCreated = !value
      return value || db.TIMESTAMP
    }, err => {
      if (err) return cb(err)
      var admin = !!admins[grant.uid]
      var patch = {
        profile: grant.uid,
        admin
      }
      if (grant.number) {
        patch.number = grant.number
      }
      if (wasCreated) {
        patch.chatNotifications = true
        patch.suggestionNotifications = true
      }
      db.child(`users/${grant.uid}`).update(patch, err => {
        if (err) return cb(err)
        ref.remove(err => {
          if (err) return cb(err)
          db.auth.createCustomToken(grant.uid, { admin }).then(token => {
            this.uid = grant.uid
            cb(null, token)
          }).catch(cb)
        })
      })
    })
  }, cb)
}

exports.resume = function (session, cb) {
  db.auth.verifyIdToken(session).then(token => {
    this.uid = token.uid
    cb()
  }).catch(err => {
    console.error('server authentication failed', err)
    cb(new Error('Server authentication failed'))
  })
}

exports.signout = function () {
  this.uid = null
}
