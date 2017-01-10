var queue = require('queue')

export default function deleteArtwork (key, cb, q = null) {
  console.log(key)
  var artwork = app.database.load(key, {
    type: 'map',
    prefix: 'objects',
    link: {
      frames: {
        type: 'list',
        each: {
          type: 'map',
          prefix: 'objects'
        }
      },
      forks: {
        type: 'list',
        each: {
          type: 'map',
          prefix: 'objects'
        }
      }
    }
  })
  artwork.on('change', onchange)
  function onchange () {
    console.log(key, artwork.loading, artwork.notFound)
    if (artwork.loading) return
    if (artwork.notFound) {
      // TODO not found?
      return
    }
    artwork.removeListener('change', onchange)
    if (q) {
      console.log("pushed if q is true")
      q.push(cb => {
        _deleteArtwork(artwork, cb, q)
      })
    } else {
      q = queue()
      console.log("pushed if q is false")
      q.push(cb => {
        _deleteArtwork(artwork, cb, q)
      })
      q.start(err => {
        console.log('queue stopped')
        cb(err)
      })
    }
  }
}

function _deleteArtwork (artwork, cb, q) {
  var data = artwork.serialize()
  var forks = data.forks || []
  console.log(forks)
  forks.forEach(fork => {
    deleteArtwork(fork.key, null, q)
  })
  console.log(data)
  delete artwork.link.forks
  var deletePatch = artwork.delete()
  deletePatch[`artwork/${data.key}`] = null
  deletePatch[`users/${data.owner}/artworks/${data.key}`] = null
  deletePatch[`profiles/${data.owner}/artworks/${data.key}`] = null
  console.log(deletePatch)

  app.database.write(deletePatch, err => {
    if (err) {
      return cb(err)
    }
    var frames = data.frames || []
    frames.forEach(frame => {
      q.push(cb => {
        console.log('frames pushed q')
        if (frame.image.reference) {
          return cb()
        }
        app.firebase.storage()
          .ref(frame.image.key)
          .delete()
          .then(() => cb())
          .catch(cb)
      })
    })
    cb()
  })
}
