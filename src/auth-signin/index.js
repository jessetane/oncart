import Page from '../page'

customElements.define('x-auth-signin', class extends Page {
  constructor () {
    super()
    this.bind('submit')
  }

  connectedCallback () {
    super.connectedCallback()
    this.innerHTML = `<div class=header>
  <x-back></x-back>
</div>
<div class=scroller>
  <div class=content>
    <h1 class=title>Sign In</h1>
    <form class=form>
      <input placeholder="Enter your phone number">
      <button>Sign in</button>
      <div id=disclaimer>* Your phone number will only be used for authentication purposes.</div>
    </form>
  </div>
</div>`
    this.on('submit', this.submit)
    setTimeout(() => {
      this.qs('input').focus()
    }, 375)
  }

  submit () {
    var number = this.qs('input').value
    if (!number) {
      app.error('Missing phone number address')
      return
    }
    if (this.busy) {
      app.log('Please wait...')
      return
    } else {
      this.busy = true
    }
    app.server.call('auth.signin', number, err => {
      this.busy = false
      if (err) {
        app.error(err.message)
        return
      }
      app.navigate(`/authenticate${app.uri.search}`, true)
    })
    app.log('Sending you a code')
  }
})
