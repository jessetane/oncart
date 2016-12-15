export default function upload (files, cb) {
  var uploads = []
  var done = false
  var n = files.length
  files.forEach(file => {
    var key = app.database.create()
    var ref = app.firebase.storage().ref(key)
    var upload = {
      meta: {
        key,
        name: file.name,
        type: file.type,
        size: file.size,
      },
      task: ref.put(file, {
        contentType: file.type,
        cacheControl: 'public,max-age=31556926'
      }),
      sent: 0
    }
    uploads.push(upload)
    upload.task.on('state_changed', snap => {
      upload.sent += snap.bytesTransferred
    }, err => {
      if (done) return
      done = true
      uploads.forEach(upload => upload.task.cancel())
      cb(err)
    }, () => {
      if (done) return
      ref.getDownloadURL().then(url => {
        upload.meta.url = url
        if (done || --n > 0) return
        done = true
        setTimeout(cb) // break out of promise
      }).catch(err => {
        if (done) return
        done = true
        uploads.forEach(upload => upload.task.cancel())
        cb(err)
      })
    })
  })
  return uploads
}
