import Page from '../page'
import hg from 'hyperglue2'
import { parse as umd } from 'micromarkdown'
import text from './index.md'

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
      <h1 class=title>About</h1>
      <div class=text></div>
    </div>
</div>
<x-loader></x-loader>`
    app.on('change', this.render)
    this.render()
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
        _html: umd(text)
      }
    })
  }
})
