import Page from '../page'
import hg from 'hyperglue2'
import fetchGoogleDoc from '../fetch-google-doc'

customElements.define('x-account-setup', class extends Page {
  constructor () {
    super()
    this.bind('render', 'submit', 'onchange')
  }

  connectedCallback () {
    super.connectedCallback()
    this.innerHTML = `<div class=header></div>
<div class=scroller>
  <div class=content>
    <h1 class=title>Account Setup</h1>
    <h3 id=number></h3>
    <form class=form>
      <label>First name</label>
      <input name=firstname placeholder="First name">
      <label>Last name</label>
      <input name=lastname placeholder="Last name">
      <button>Create account</button>
      <div class=note>* By creating an account, you agree to the Terms of Service below.</div>
    </form>
    <div id=terms></div>
  </div>
</div>
<x-loader></x-loader>`
    this.patch = {}
    this.qs('form').on('change', this.onchange)
    this.qs('form').on('submit', this.submit)
    fetchGoogleDoc(process.env.TERMS_GOOGLE_DOC_URL, terms => {
      this.terms = terms
      this.render()
    })
    app.on('change', this.render)
  }

  disconnectedCallback () {
    app.off('change', this.render)
  }

  onchange (evt) {
    var target = evt.target
    var property = target.name
    var value = target.value
    this.patch[`profiles/${app.auth.uid}/${property}`] = this.userData[property] = value
  }

  render () {
    if (!app.auth) {
      app.navigate('/signin')
      return
    }
    if (app.database.loading || !this.terms) return
    var user = app.user.denormalize()
    if (!this.userData) {
      this.userData = user.profile || {}
    }
    hg(this, {
      'x-loader': {
        _prop: {
          loaded: true
        }
      },
      '#number': user.number,
      '[name = firstname]': {
        _value: this.userData.firstname
      },
      '[name = lastname]': {
        _value: this.userData.lastname
      },
      '#terms': {
        _html: this.terms
      }
    })
  }

  submit () {
    if (this.busy) {
      app.log('Please wait...')
      return
    } else {
      this.busy = true
    }
    app.database.write(this.patch, err => {
      delete this.busy
      if (err) return app.error(err.message)
      app.log(`Welcome  ${this.userData.firstname}`)
      app.navigate(app.uri.query.redirect || '/', true)
    })
  }
})
