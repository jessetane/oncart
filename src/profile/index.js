import Page from '../page'
import hg from 'hyperglue2'

customElements.define('x-profile', class extends Page {
  constructor () {
    super()
    this.bind('render', 'onchange', 'submit', 'deactivate')
  }

  connectedCallback () {
    super.connectedCallback()
    this.innerHTML = `<div class=header>
  <x-back></x-back>
</div>
<div class=scroller>
  <div class=content>
    <h1 class=title>My Profile</h1>
    <h3 id=number></h3>
    <div id=artwork-index class=form>
      <label>My artwork</label>
      <div id=index>
        <a id=artwork-row class=light></a>
      </div>
    </div>
    <form class=form>
      <label>First name</label>
      <input name="firstname" placeholder="First name" autocomplete=off>
      <label>Last name</label>
      <input name="lastname" placeholder="Last name" autocomplete=off>
      <label>Bio</label>
      <textarea name=bio rows=3 placeholder="Bio" autocomplete=off></textarea>
      <div id=notifications>
        <label class=checkbox>
          <input name=suggestionNotifications type=checkbox class=private>
          <div class=label>Send suggestion notifications</div>
        </label>
        <label class=checkbox>
          <input name=chatNotifications type=checkbox class=private>
          <div class=label>Send chat notifications</div>
        </label>
      </div>
      <button id=submit>Save</button>
    </form>
    <div id=buttons>
      <button id=signout class=special>Sign out</button>
      <!-- <button id=deactivate class=special>Deactivate account</button> -->
    </div>
  </div>
</div>
<x-loader></x-loader>`
    this.patch = {}
    this.qs('form').on('change', this.onchange)
    this.qs('form').on('submit', this.submit)
    this.qs('#signout').on('click', this.signout)
    // this.qs('#deactivate').on('click', this.deactivate)
    app.on('change', this.render)
    this.render()
  }

  disconnectedCallback () {
    app.off('change', this.render)
  }

  render () {
    if (!app.auth) {
      app.navigate(`/signin?redirect=${app.uri.pathname}`, true)
      return
    }
    if (app.database.loading) return
    var user = app.user.denormalize()
    if (!this.user) {
      this.user = user
    }
    if (!this.profile) {
      this.profile = user.profile || {}
    }
    var artwork = user.artwork || []
    hg(this, {
      'x-loader': {
        _prop: {
          loaded: true
        }
      },
      '#number': user.number,
      '#artwork-index': {
        _class: {
          hidden: artwork.length === 0
        }
      },
      '#artwork-row': artwork.map(work => {
        var link = `/artwork/${work.key}`
        var isFork = work.original ? ' (suggesting changes)' : ''
        var isPublished = isFork || work.published ? '' : ' (draft)'
        return {
          _text: `${work.title || work.key}${isFork}${isPublished}`,
          _attr: {
            href: link
          }
        }
      }),
      '[name=firstname]': {
        _value: this.profile.firstname
      },
      '[name=lastname]': {
        _value: this.profile.lastname
      },
      '[name=bio]': {
        _value: this.profile.bio
      },
      '[name=suggestionNotifications]': {
        _prop: {
          checked: this.user.suggestionNotifications
        }
      },
      '[name=chatNotifications]': {
        _prop: {
          checked: this.user.chatNotifications
        }
      }
    })
  }

  onchange (evt) {
    var target = evt.target
    var property = target.name
    var value = target.type === 'checkbox' ? target.checked : target.value
    if (target.classList.contains('private')) {
      this.patch[`users/${app.auth.uid}/${property}`] = this.user[property] = value
    } else {
      this.patch[`profiles/${app.auth.uid}/${property}`] = this.profile[property] = value
    }
  }

  submit () {
    if (this.busy) {
      app.log('Please wait...')
      return
    }
    this.busy = true
    app.database.write(this.patch, err => {
      delete this.busy
      if (err) return app.error(err.message)
      app.log('Profile updated successfully')
    })
  }

  signout () {
    app.firebase.auth().signOut()
  }

  deactivate () {
    app.error('Not implemented')
  }
})
