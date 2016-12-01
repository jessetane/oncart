import Page from '../page'
import hg from 'hyperglue2'

customElements.define('x-artwork-index', class extends Page {
  constructor () {
    super()
    this.bind('render')
  }

  connectedCallback () {
    super.connectedCallback()
    this.classList.add('loading')
    this.innerHTML = `<h1 id=title>Artwork</h1>
    <button onclick="window.location.href='/artwork/create'">+</button>
<div id=index>
  <div id=artwork></div>
</div>`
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
    console.log(data)
    hg(this, {
      _class: {
        loading: false
      },
      '#artwork': data.map(item => {
        return item.title
      })
    })
  }
})
