import Page from '../page'
import hg from 'hyperglue2'

customElements.define('x-artwork-single', class extends Page {
  constructor () {
    super()
    this.bind('render')
  }

  connectedCallback () {
    super.connectedCallback()
    this.classList.add('loading')
    this.innerHTML = `<button onclick="window.location.href='/artwork'">x</button>
<h1 id=title></h1>
<button onclick="window.location.href=window.location.href+'/edit'">Edit</button>
<div id=artwork></div>`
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
    if (app.database.loading) return
    var user = app.user.serialize()

    hg(this, {
      _class: {
        loading: false
      },
'#title': `${window.location.href}`
    })
  }
})
