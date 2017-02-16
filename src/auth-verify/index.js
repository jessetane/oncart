import Page from '../page'

customElements.define('x-auth-verify', class extends Page {
  constructor () {
    super()
    this.bind('next')
  }

  connectedCallback () {
    super.connectedCallback()
    this.innerHTML = `<div class=header>
  <x-back></x-back>
</div>
<div class=scroller>
  <div class=content>
    <h1 class=title>Enter your code</h1>
    <form class=form>
      <div id=instructions>Check your SMS messages for your authentication code.</div>
      <div class=row>
        <input maxlength=1 autocapitalize=none>
        <input maxlength=1 autocapitalize=none>
        <input maxlength=1 autocapitalize=none>
        <input maxlength=1 autocapitalize=none>
        <input maxlength=1 autocapitalize=none>
      </div>
    </form>
  </div>
</div>`
    this.on('change', evt => evt.stopPropagation())
    this.on('keydown', this.next)
    setTimeout(() => {
      if (this.parentNode) {
        this.qs('input').focus()
      }
    }, 375)
  }

  next (evt) {
    var target = evt.target
    var previousValue = target.value
    setTimeout(() => {
      var newValue = target.value
      if (previousValue === '' && newValue === '') {
        // delete + go back
        if (target.previousElementSibling) {
          target.previousElementSibling.value = ''
          target.previousElementSibling.focus()
        }
        return
      }
      if (previousValue === '' && newValue !== '') {
        // new input
        if (target.nextElementSibling) {
          target.nextElementSibling.focus()
          return
        }
      }
      if (previousValue !== '' && newValue === '') {
        // delete without going back
        return
      } else if (previousValue === newValue) {
        // ignore keys that don't change the value
        return
      }
      this.verify()
      setTimeout(() => target.blur(), 100)
    }, 25)
  }

  verify () {
    if (this.busy) {
      return
    } else {
      this.busy = true
    }
    var code = this.qsa('input').map(i => i.value).join('')
    app.server.call('authenticate', code, (err, token) => {
      if (err) {
        delete this.busy
        app.error(err.message)
        return
      }
      app.authenticating = true
      app.firebase.auth().signInWithCustomToken(token).then(() => {
        app.on('change', onchange)
        function onchange () {
          if (!app.auth || app.loading) return
          delete app.authenticating
          app.off('change', onchange)
          app.log('Welcome')
          app.navigate(app.uri.query.redirect || '/', true)
        }
      }).catch(err => {
        delete this.busy
        this.clear()
        app.error(err.message)
        if (err.message === 'Expired code') {
          app.error('Sign in to get a fresh code')
          app.navigate('/signin' + window.location.search)
        }
      })
    })
    app.log('Verifying...')
  }

  clear () {
    this.qsa('input').forEach(input => {
      input.val = ''
    })
  }
})
