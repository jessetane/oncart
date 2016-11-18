var crypto = require('crypto')
var Firebase = require('firebase')
var serviceAccount = require('../../google.json')

var firebase = Firebase.initializeApp({
  databaseURL: `https://${process.env.FIREBASE_APP_ID}.firebaseio.com`,
  serviceAccount,
})

var db = Firebase.database().ref()

db.auth = Firebase.auth()

db.TIMESTAMP = Firebase.database.ServerValue.TIMESTAMP

db.genId = function (n = 8) {
  return Array.from(
    crypto.randomBytes(n)
  ).map(c => c.toString(16)).join('')
}

module.exports = db
