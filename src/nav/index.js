import hg from 'hyperglue2'
import '../toggle'

customElements.define('x-nav', class extends HTMLElement {
  constructor () {
    super()
    this.bind('render')
  }

  connectedCallback () {
    this.innerHTML = `<div id=menu>
  <a id=home href=/>Home</a>
  <a id=about href=/about>About</a>
  <a id=terms href=/terms>Terms</a>
  <a id=privacy href=/privacy>Privacy</a>
  <a id=profile href=/profile>Profile</a>
  <button id=toggle-auth class=hidden></button>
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
        app.navigate(`/signin?redirect=${app.uri.pathname}`, true)
      }
    })
    setTimeout(() => {
      app.on('change', this.render)
    })
  }

  render () {
    if (app.auth) {
      if (app.database.loading) return
      // var user = app.user ? app.user.denormalize() : {}
      // var profile = user.profile || {}
      // var userName = profile.firstname ? (profile.firstname + (profile.lastname ? (' ' + profile.lastname) : '')) : user.number
    }
    hg(this, {
      '#toggle-auth': {
        _text: app.auth ? 'Sign out' : 'Sign in',
        _class: {
          hidden: false
        }
      },
      '#profile': {
        // _text: app.auth ? userName : '',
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
