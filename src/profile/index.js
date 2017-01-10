import Page from '../page'
import hg from 'hyperglue2'
import template from './index.html'

customElements.define('x-profile', class extends Page {
  constructor () {
    super()
    this.bind('render', 'submit', 'onchange')
  }

  connectedCallback () {
    super.connectedCallback()
    this.classList.add('loading')
    this.innerHTML = template
    this.patch = {}
    app.on('change', this.render)
    this.qs('form').on('change', this.onchange)
    this.qs('form').on('submit', this.submit)
    this.render()
    this.qs('#toggle-auth').on('click', () => {
      app.firebase.auth().signOut()
    })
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
      app.navigate('/signin', true)
      return
    }
    if (app.database.loading) return
    var user = app.user.serialize()
    if (!this.userData) {
      this.userData = user.profile || []
    }
    var artworksForks = user.artworks || []
    var artworkPublished = user.profile.artworks || []
    hg(this, {
      _class: {
        loading: false
      },
      '#artworks-list-fork #artwork-fork': artworksForks.map(artwork => {
        var status = '(Fork)'
        var hrefLink = `/artwork/${artwork.key}/edit`
        return {
          _text: `${artwork.title} ${status}` || `${artwork.key} ${status}`,
          _attr: {
            href: hrefLink
          }
        }
      }),
      '#artworks-list #artwork': artworkPublished.map(artwork => {
        var status = '(Published)'
        var hrefLink = `/artwork/${artwork.key}`
        return {
          _text: `${artwork.title} ${status}` || `${artwork.key} ${status}`,
          _attr: {
            href: hrefLink
          }
        }
      }),
      '[name = firstname]': {
        _value: this.userData.firstname
      },
      '[name = lastname]': {
        _value: this.userData.lastname
      },
      '[name = bio]': {
        _value: this.userData.bio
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
      app.log('Profile updated successfully')
    })
  }
})
