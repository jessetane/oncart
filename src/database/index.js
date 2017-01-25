var crypto = require('crypto')
var Firebase = require('firebase-admin')
var serviceAccount = require('../../google.json')
var Hyperbase = require('hyperbase')

var firebase = Firebase.initializeApp({
  credential: Firebase.credential.cert(serviceAccount),
  databaseURL: `https://${process.env.FIREBASE_APP_ID}.firebaseio.com`
})

var db = firebase.database().ref()

db.auth = firebase.auth()

db.TIMESTAMP = Firebase.database.ServerValue.TIMESTAMP

db.genId = function (n = 8) {
  return Array.from(
    crypto.randomBytes(n)
  ).map(c => c.toString(16)).join('')
}

db.hyperbase = new Hyperbase({
  storage: db
})

module.exports = db
