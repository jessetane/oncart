import queue from 'queue'
import combinations from 'combinations'

var sep = '􏿿'

export function deleteArtwork (key, cb, q = null) {
  var artwork = app.database.watch(key, {
    prefix: 'artwork',
    link: {
      'i18n/*': {
        prefix: 'i18n'
      },
      frames: {
        type: 'list',
        each: {
          prefix: 'frames',
          link: {
            'i18n/*': {
              prefix: 'i18n'
            },
            image: {
              prefix: 'files'
            }
          }
        }
      },
      chat: {
        type: 'list',
        prefix: 'chats',
        each: {
          prefix: 'messages'
        }
      }
    }
  })
  artwork.on('change', onchange)
  function onchange () {
    if (artwork.loading) return
    artwork.removeListener('change', onchange)
    if (artwork.notFound) {
      cb(new Error('not found'))
      return
    }
    if (!q) {
      q = queue()
    }
    q.push(cb => {
      _deleteArtwork(artwork, cb, q)
    })
    if (!q.running) {
      q.start(cb)
    }
  }
}

export function deleteImage (image, refKey, patch, q) {
  if (Object.keys(image.references).length > 1) {
    patch[`files/${image.key}/references/${refKey}`] = null
    return
  }
  var sizes = Object.keys(image.sizes || {})
  if (sizes.length === 0) {
    patch[`files/${image.key}`] = null
    return
  }
  sizes.forEach((size, i) => {
    q.push(cb => {
      app.firebase.storage()
        .ref(`${image.key}-${i}`)
        .delete()
        .then(() => done())
        .catch(done)
      function done (err) {
        if (err) {
          app.error(err.message)
        } else {
          app.database.write({
            [`files/${image.key}`]: null
          }, cb)
        }
      }
    })
  })
}

function _deleteArtwork (artwork, cb, q) {
  var data = artwork.denormalize()
  for (var key in data.forks) {
    deleteArtwork(key, err => {
      if (err) {
        console.error('failed to delete fork', err)
      }
    }, q)
  }
  delete artwork.link.frames.each.link.image
  var patch = artwork.delete()
  patch[`drafts/${data.key}`] = null
  patch[`published/${data.key}`] = null
  for (key in data.collaborators) {
    patch[`users/${key}/artwork/${data.key}`] = null
    patch[`profiles/${key}/artwork/${data.key}`] = null
  }
  var prefix = data.published ? 'p' : 'd'
  var tags = (data.tags ? data.tags.split(',') : []).sort()
  var combos = combinations(tags)
  combos.forEach(combo => {
    patch[`search/${prefix}${sep}${combo.join(sep)}/${data.key}`] = null
  })
  if (data.original) {
    patch[`artwork/${data.original}/forks/${data.key}`] = null
  }
  var frames = data.frames || []
  frames.forEach(frame => {
    if (!frame.image) return
    deleteImage(frame.image, frame.key, patch, q)
  })
  app.database.unwatch(artwork)
  app.database.write(patch, cb)
}
