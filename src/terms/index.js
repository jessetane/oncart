import Page from '../page'
import hg from 'hyperglue2'
import fetchGoogleDoc from '../fetch-google-doc'

customElements.define('x-terms', class extends Page {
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
    fetchGoogleDoc(process.env.TERMS_GOOGLE_DOC_URL, terms => {
      this.terms = terms
      this.render()
    })
    app.on('change', this.render)
  }

  disconnectedCallback () {
    app.off('change', this.render)
  }

  render () {
    if (app.database.loading || !this.terms) return
    hg(this, {
      'x-loader': {
        _prop: {
          loaded: true
        }
      },
      '.text': {
        _html: this.terms
      }
    })
  }
})
