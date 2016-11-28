import Page from '../page'
import hg from 'hyperglue2'
import template from './index.html'

customElements.define('x-profile', class extends Page {
  constructor () {
    super()
    this.bind('render','submit')
  }

  connectedCallback () {
    super.connectedCallback()
    this.classList.add('loading')
    this.innerHTML = template
    app.on('change', this.render)
    this.qs('form').on('submit', this.submit)
    this.render()
    this.qs('#toggle-auth').on('click', () => {
      app.firebase.auth().signOut()
    })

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
    if (this.userData) {
      this.userData.firstname = this.qs('[name=firstname]').value
      this.userData.lastname = this.qs('[name=lastname]').value
      this.userData.bio = this.qs('[name=bio]').value
    } else {
      this.userData = user
    }
    hg(this, {
      _class: {
        loading: false
      },
      '[name = firstname]': {
        _value: this.userData.firstname
      },
      '[name = lastname]': {
        _value: this.userData.lastname
      },
      '[name = bio]':{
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
    var db = app.firebase.database().ref()
    db.child("users").child(app.auth.uid).update(this.userData, err => {
      delete this.busy
      if (err) return app.error(err.message)
      app.log('Profile updated successfully')
    })
  }

})
