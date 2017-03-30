export default function request (url, cb) {
  var request = new XMLHttpRequest()
  request.addEventListener('readystatechange', evt => {
    if (request.readyState !== 4) return
    cb(request.response)
  })
  request.open('GET', url, true)
  request.send()
}
