export default function upload (key, file, customMetadata, cb) {
  var ref = app.firebase.storage().ref(key)
  var upload = {
    key,
    meta: {
      type: file.type,
      size: file.size
    },
    task: ref.put(file, {
      contentType: file.type,
      cacheControl: 'public,max-age=31556926',
      customMetadata
    }),
    sent: 0
  }
  upload.task.on('state_changed', snap => {
    upload.sent = snap.bytesTransferred
  }, cb, () => {
    ref.getDownloadURL().then(url => {
      upload.meta.url = url
      setTimeout(() => cb(null, url))
    }).catch(err => {
      setTimeout(() => cb(err))
    })
  })
  return upload
}
