var crypto = require('crypto')
var Hyperbase = require('hyperbase')
var Firebase = require('firebase-admin')
var serviceAccount = require(process.env.SERVICE_ACCOUNT_FILE || '../../google.json')

var firebase = Firebase.initializeApp({
  credential: Firebase.credential.cert(serviceAccount),
  databaseURL: `https://${serviceAccount.project_id}.firebaseio.com`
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
