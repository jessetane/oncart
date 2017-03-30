import Page from '../page'
import hg from 'hyperglue2'

customElements.define('x-about', class extends Page {
  constructor () {
    super()
    this.bind('render')
  }

  connectedCallback () {
    super.connectedCallback()
    this.innerHTML = `<div class=header>
  <x-back></x-back>
</div>
<div class=scroller>
  <div class=content>
    <div class=text></div>
  </div>
</div>
<x-loader></x-loader>`
    request(`https://docs.google.com/document/d/${process.env.ABOUT_GOOGLE_DOC_URL}/pub?embedded=true`, data => {
      if (!data) return
      data = data.split('</style>')[1]
      var div = document.createElement('div')
      div.innerHTML = data
      this.text = div.textContent
      this.render()
    })
    app.on('change', this.render)
  }

  disconnectedCallback () {
    app.off('change', this.render)
  }

  render () {
    if (app.database.loading) return
    hg(this, {
      'x-loader': {
        _prop: {
          loaded: true
        }
      },
      '.text': {
        _html: this.text || 'About OncArt'
      }
    })
    this.qsa('a').forEach(a => a.setAttribute('target', '_blank'))
  }
})

function request (url, cb) {
  var request = new XMLHttpRequest()
  request.addEventListener('readystatechange', evt => {
    if (request.readyState !== 4) return
    cb(request.response)
  })
  request.open('GET', url, true)
  request.send()
}
