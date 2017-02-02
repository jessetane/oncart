var db = require('../database')
var queue = require('queue')

var sep = '􏿿'

var q = q = queue({
  autostart: true,
  concurrency: 1
})

q.on('error', err => {
  console.error(err)
})

q.start()

// reindexes all artwork
exports.reindex = function () {
  db.child('artwork').orderByChild('created').on('child_added', snap => {
    var data = snap.val()
    var tags = data && data.tags ? data.tags.split(',') : []
    var newTags = {
      d: data && !data.original && !data.published ? tags : [],
      p: data && !data.original && data.published ? tags : []
    }
    updateTags(snap.key, newTags)
  })
}

// only reindexes new or changed artwork
exports.serve = function () {
  var first = true
  db.child('artwork').orderByChild('created').limitToLast(1).on('child_added', snap => {
    if (first) {
      first = false
      return
    }
    var data = snap.val()
    var tags = data && data.tags ? data.tags.split(',') : []
    var newTags = {
      d: data && !data.original && !data.published ? tags : [],
      p: data && !data.original && data.published ? tags : []
    }
    updateTags(snap.key, newTags)
  })
}

db.child('artwork').on('child_changed', snap => {
  var data = snap.val()
  var tags = data && data.tags ? data.tags.split(',') : []
  var newTags = {
    d: data && !data.original && !data.published ? tags : [],
    p: data && !data.original && data.published ? tags : []
  }
  updateTags(snap.key, newTags)
})

db.child('artwork').on('child_removed', snap => {
  updateTags(snap.key, {
    d: [],
    p: []
  })
})

function updateTags (key, newTags, prefix) {
  q.push(cb => {
    db.child(`tagsByArtwork/${key}`).once('value', snap => {
      var oldTags = snap.val()
      if (oldTags === null) {
        oldTags = {
          d: [],
          p: []
        }
      } else {
        oldTags = {
          d: oldTags.d ? oldTags.d.split(',') : [],
          p: oldTags.p ? oldTags.p.split(',') : []
        }
      }
      q.push(cb => {
        _updateTags(key, 'd', oldTags.d, newTags.d, cb)
      })
      q.push(cb => {
        _updateTags(key, 'p', oldTags.p, newTags.p, cb)
      })
      cb()
    }, cb)
  })
}

function _updateTags (key, prefix, oldTags, newTags, cb) {
  var q2 = queue()
  var updatedTags = oldTags.slice()
  // remove old tags
  oldTags.forEach(oldTag => {
    if (newTags.find(newTag => newTag === oldTag)) return
    q2.push(cb2 => {
      db.child(`tags/${prefix}${sep}${oldTag}`).transaction(val => {
        if (isNaN(val)) {
          val = 0
        } else if (val > 0) {
          val--
        }
        if (val === 0) {
          val = null
        }
        return val
      }, err => {
        if (err) {
          console.error(`failed to decrement tag ${oldTag}: ${err.message}`)
        } else {
          // console.log(`decremented tag ${oldTag}`)
          updatedTags = updatedTags.filter(tag => tag !== oldTag)
        }
        cb2()
      })
    })
  })
  // add new tags
  newTags.forEach(newTag => {
    if (oldTags.find(oldTag => oldTag === newTag)) return
    q2.push(cb2 => {
      db.child(`tags/${prefix}${sep}${newTag}`).transaction(val => {
        if (isNaN(val)) {
          val = 1
        } else {
          val++
        }
        return val
      }, err => {
        if (err) {
          console.error(`failed to increment tag ${newTag}: ${err.message}`)
        } else {
          // console.log(`incremented tag ${newTag}`)
          updatedTags.push(newTag)
        }
        cb2()
      })
    })
  })
  // await all transactions
  q2.start(err => {
    db.child(`tagsByArtwork/${key}/${prefix}`).set(updatedTags.sort().join(',') || null, cb)
  })
}
