import hg from 'hyperglue2'
import '../toggle'

customElements.define('x-nav', class extends HTMLElement {
  constructor () {
    super()
    this.bind('render')
  }

  connectedCallback () {
    this.classList.add('hidden')
    this.innerHTML = `<div id=menu>
  <div id=name></div>
  <button id=toggle-auth></button>
</div>
<x-toggle></x-toggle>`
    this.qs('x-toggle').on('click', () => {
      if (document.documentElement.classList.contains('menu')) {
        document.documentElement.classList.remove('menu')
      } else {
        this.pathname = app.uri.pathname
        document.documentElement.classList.add('menu')
      }
    })
    this.qs('#toggle-auth').on('click', () => {
      if (app.auth) {
        app.firebase.auth().signOut()
      } else {
        app.navigate('/signin?redirect=' + app.uri.pathname)
      }
    })
    setTimeout(() => {
      app.on('change', this.render)
      this.render()
    })
  }

  render () {
    var user = app.user ? app.user.serialize() : {}
    hg(this, {
      _class: {
        hidden: false
      },
      '#toggle-auth': app.auth ? 'Sign out' : 'Sign in',
      '[href="/profile"]': {
        _class: {
          hidden: !app.auth
        }
      },
      '#name': {
        _text: app.auth ? user.number : '',
        _class: {
          hidden: !app.auth
        }
      }
    })
    if (this.pathname !== app.uri.pathname) {
      document.documentElement.classList.remove('show')
    }
  }
})
