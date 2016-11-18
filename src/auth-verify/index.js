import Page from '../page'
import request from '../request'

customElements.define('x-auth-verify', class extends Page {
  constructor () {
    super()
    this.bind('next')
  }

  connectedCallback () {
    super.connectedCallback()
    this.innerHTML = `<form>
  <h1 class=title>Enter your code</h1>
  <div id=instructions>Check your SMS messages for your authentication code.</div>
  <div class=row>
    <input maxlength=1 autocapitalize=none>
    <input maxlength=1 autocapitalize=none>
    <input maxlength=1 autocapitalize=none>
    <input maxlength=1 autocapitalize=none>
    <input maxlength=1 autocapitalize=none>
  </div>
</form>`
    this.on('change', evt => evt.stopPropagation())
    this.on('keydown', this.next)
    setTimeout(() => {
      if (this.parentNode) {
        this.qs('input').focus()
      }
    }, 375)
  }

  next (evt) {
    switch (evt.keyCode) {
      case 9:
      case 16:
      case 18:
      case 91:
        return
    }
    var target = evt.target
    if (target.nodeName !== 'INPUT') return
    if (evt.keyCode === 8) {
      if (target.value.length === 0) {
        target.value = ''
        target = target.previousElementSibling || target
        target.value = ''
        target.focus()
      }
      return
    }
    var newValue = String.fromCodePoint(evt.keyCode).toLowerCase()
    if (target.nextElementSibling) {
      target.value = newValue
      target = target.nextElementSibling
      setTimeout(() => target.focus())
      return
    }
    if (this.busy) {
      app.log('Please wait...')
      return
    } else {
      this.busy = true
    }
    var code = this.qsa('input').map(i => i.value).join('') + newValue
    app.server.call('authenticate', code, (err, token) => {
      if (err) {
        delete this.busy
        app.error(err.message)
        return
      }
      app.firebase.auth().signInWithCustomToken(token).then(() => {
        app.once('change', () => {
          app.navigate(app.uri.query.redirect || '/', true)
          app.log('Welcome')
        })
      }).catch(err => {
        delete this.busy
        this.clear()
        app.error(err.message)
      })
    })
    app.log('Validating code...')
  }

  clear () {
    this.qsa('input').forEach(input => input.val = '')
  }
})
