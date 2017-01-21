import Page from '../page'
import hg from 'hyperglue2'
import { parse as umd } from 'micromarkdown'
import text from './index.md'

customElements.define('x-terms', class extends Page {
  constructor () {
    super()
    this.level = 2
    this.bind('render')
  }

  connectedCallback () {
    super.connectedCallback()
    this.classList.add('loading')
    this.innerHTML = `<div class=header>
  <x-back></x-back>
</div>
<div class=scroller>
  <div class=content>
    <h1 class=title>Terms</h1>
    <div class=text></div>
    </div>
  </div>
</div>`
    app.on('change', this.render)
    this.render()
  }

  disconnectedCallback () {
    app.off('change', this.render)
  }

  render () {
    hg(this, {
      _class: {
        loading: false
      },
      '.text': {
        _html: umd(text)
      }
    })
  }
})
