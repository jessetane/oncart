import Page from '../page'
import hg from 'hyperglue2'
import patch from 'list-patch'
import '../artwork-index-row'

customElements.define('x-artwork-index', class extends Page {
  constructor () {
    super()
    this.bind('render')
  }

  connectedCallback () {
    super.connectedCallback()
    this.classList.add('loading')
    this.innerHTML = `<h1 id=title>Artwork</h1>
    <a class=button href=/artwork/create>+</a>
<div id=index></div>`
    app.on('change', this.render)
    this.render()
  }

  disconnectedCallback () {
    app.off('change', this.render)
  }

  render () {
    if (!app.auth) {
      app.navigate('/signin', true)
      return
    }
    if (!this.artwork) {
      this.artwork = app.database.load(`artwork`, {
        type: 'list',
        each: {
          type: 'map',
          prefix: 'objects'
        }
      })
    }
    if (app.database.loading) return
    var data = this.artwork.serialize()
    hg(this, {
      _class: {
        loading: false
      }
    })
    patch(this.qs('#index'),{
      key: 'key',
      states: data,
      createElement: () => document.createElement('x-artwork-index-row')
    })
  }
})
