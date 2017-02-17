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
      q.imagesToDelete = []
    }
    q.push(cb => {
      _deleteArtwork(artwork, cb, q)
    })
    if (!q.running) {
      q.start(err => {
        if (err) return cb(err)
        deleteImages(q.imagesToDelete, cb)
      })
    }
  }
}

export function deleteImage (image, patch, imagesToDelete) {
  if (!image) return
  if (image.references > 1) {
    patch[`files/${image.key}/references`] = image.references - 1
  } else {
    patch[`files/${image.key}`] = null
    imagesToDelete.push(image)
  }
}

export function deleteImages (imagesToDelete, cb) {
  var q = queue()
  imagesToDelete.forEach(image => {
    Object.keys(image.sizes || {}).forEach((size, i) => {
      q.push(cb => {
        app.firebase.storage()
          .ref(`${image.key}-${i}`)
          .delete()
          .then(() => cb())
          .catch(cb)
      })
    })
  })
  q.start(err => {
    if (err) {
      app.error(err.message)
      app.error('Some images could not be removed')
    }
    cb()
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
  if (data.original) {
    patch[`artwork/${data.original}/forks/${data.key}`] = null
  } else {
    var prefix = data.published ? 'p' : 'd'
    var tags = (data.tags ? data.tags.split(',') : []).sort()
    var combos = combinations(tags)
    combos.forEach(combo => {
      if (combo.length) {
        patch[`search/${prefix}${sep}${combo.join(sep)}/${data.key}`] = null
      }
    })
  }
  var frames = data.frames || []
  frames.forEach(frame => deleteImage(frame.image, patch, q.imagesToDelete))
  app.database.unwatch(artwork)
  app.database.write(patch, cb)
}
