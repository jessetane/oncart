import xhr from '../xhr'

export default function fetchGoogleDoc (id, cb) {
  xhr(`https://docs.google.com/document/d/${id}/pub?embedded=true`, data => {
    if (data) {
      data = data.split('</style>')[1].split('<script ')[0]
      var div = document.createElement('div')
      div.innerHTML = data
      data = div.textContent
    } else {
      data = 'Failed to fetch Google Doc ' + id
    }
    cb(data)
  })
}
