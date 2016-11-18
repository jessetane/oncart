import Page from '../page'
import request from '../request'

customElements.define('x-auth-signin', class extends Page {
  constructor () {
    super()
    this.bind('submit')
  }

  connectedCallback () {
    super.connectedCallback()
    this.innerHTML = `<div>
  <form>
    <h1 id=title>Please sign in</h1>
    <input placeholder="Enter your phone number">
    <button>Sign in</button>
    <div id=disclaimer>* Your phone number will only be used for authentication purposes.</div>
  </form>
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
    app.server.call('signin', number, err => {
      this.busy = false
      if (err) {
        app.error(err.message)
        return
      }
      app.navigate('/authenticate', true)
      app.log('Authentication code sent')
    })
    app.log('Sending authentication code...')
  }
})
