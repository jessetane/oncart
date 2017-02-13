var db = require('../src/database')

db.set(null, err => {
  if (err) throw err
  require('../src/server')
    .on('listening', () => require('./test'))
})
