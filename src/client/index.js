// shims
import 'custom-elements'
import 'elementary'

// there is only one global, and this is it
window.app = document.querySelector('x-app')

import router from 'uri-router'
import Rpc from 'websocket-rpc'
import Hyperbase from 'hyperbase'
import log from '../log'

import '../nav'
import '../auth-signin'
import '../auth-verify'
import '../account-setup'
import '../not-found'
import '../profile'
import '../profile-public'
import '../about'
import '../terms'
import '../artwork-edit'
import '../artwork-index'
import '../artwork-single'

customElements.define('x-app', class extends HTMLElement {
  constructor () {
    super()
    this.bind('onchange')
    this.on('change', this.onchange)
    this.uri = router.uri
    this.server = new Rpc({
      serialize: JSON.stringify,
      deserialize: JSON.parse
    })
    this.server.connect()
    this.firebase = firebase.initializeApp({
      apiKey: process.env.FIREBASE_CLIENT_ID,
      authDomain: `${process.env.FIREBASE_APP_ID}.firebaseapp.com`,
      databaseURL: `https://${process.env.FIREBASE_APP_ID}.firebaseio.com`,
      storageBucket: `${process.env.FIREBASE_APP_ID}.appspot.com`,
    })
    this.database = new Hyperbase({
      storage: this.firebase.database().ref()
    })
    this.database.on('change', () => this.emit('change'))
    this.firebase.auth().onAuthStateChanged(auth => {
      setTimeout(() => this.onauth(auth))
    })
  }

  get loading () {
    return this.database.loading
  }

  onauth (auth) {
    if (auth) {
      this.auth = auth
      var artworkOpts = {
        type: 'list',
        each: {
          type: 'map',
          prefix: 'objects'
        }
      }
      this.user = this.database.load(`users/${auth.uid}`, {
        type: 'map',
        link: {
          profile: {
            type: 'map',
            prefix: 'profiles',
            link: {
              artworks: artworkOpts
            }
          },
          artworks: artworkOpts
        }
      })
    } else {
      if (this.user) {
        this.database.unload(this.user)
      }
      delete this.user
      delete this.auth
    }
    if (this.settings) {
      this.emit('change')
    } else {
      this.loadData()
    }
  }

  loadData () {
    this.database.mounts.forEach(m => {
      if (m !== this.user) {
        this.database.unload(m)
      }
    })
    if (this.view) this.view.remove()
    this.lang = localStorage.language || navigator.language.split('-')[0]
    var mapOpts = {
      type: 'map',
      link: {
        [`i18n/${this.lang}`]: {
          type: 'map'
        }
      }
    }
    var listOpts = {
      type: 'list',
      each: mapOpts
    }
    this.settings = this.database.load('settings', mapOpts)
    if (!this.router) {
      this.setupRouting()
    }
  }

  setupRouting () {
    this.router = router({
      routes: [
        ['.*', uri => {
          this.uri = uri
          document.documentElement.classList.remove('menu')
          this.emit('change')
        }]
      ]
    })
  }

  onchange () {
    var pathname = this.uri.pathname
    if (pathname !== '/' && pathname.slice(-1) === '/') {
      this.navigate(pathname.slice(0, -1), true)
      return
    }

    if(!this.database.loading&&this.auth){
      var user = this.user.serialize()
      if(!user.profile || !user.profile.firstname){
        if(pathname !== '/accountsetup'){
          this.navigate(`/accountsetup?redirect=${app.uri.pathname}`, true)
          return
        }
      }
    }

    // var routes = [
    //   [ /^\/artwork\/.+/, 'x-artwork-single' ],
    //   [ /^\//, 'x-artwork-single' ],
    // ]
    //
    // routes.find(route => {
    //   var regex = route[0]
    //   return regex.test(pathname)
    // })

    if (/^\/signin/.test(pathname)) {
      this.viewName = 'x-auth-signin'
    } else if (/^\/authenticate/.test(pathname)) {
      this.viewName = 'x-auth-verify'
    } else if (/^\/accountsetup/.test(pathname)) {
      this.viewName = 'x-account-setup'
    } else if (/^\/artwork\/create/.test(pathname)) {
      this.viewName = 'x-artwork-edit'
    } else if (/^\/artwork\/.+\/edit/.test(pathname)) {
      this.viewName = 'x-artwork-edit'
    } else if (/^\/artwork\/.+/.test(pathname)) {
      this.viewName = 'x-artwork-single'
    } else if (/^\/artwork/.test(pathname)) {
      this.navigate('/', true)
      return
    } else if (/^\/profile\/.+/.test(pathname)) {
      var uid = this.uri.pathname.split('/')[2]
      if (this.auth && uid === this.auth.uid) {
        this.viewName = 'x-profile'
      } else {
        this.viewName = 'x-profile-public'
      }
    } else if (/^\/profile/.test(pathname)) {
      if (!this.auth) {
        this.navigate(`/signin?redirect=${app.uri.pathname}`, true)
      } else {
        this.navigate('/profile/' + this.auth.uid, true)
      }
      return
    } else if (/^\/about/.test(pathname)) {
      this.viewName = 'x-about'
    } else if (/^\/terms/.test(pathname)) {
      this.viewName = 'x-terms'
    } else if (/^\//.test(pathname)) {
      this.viewName = 'x-artwork-index'
    } else {
      this.viewName = 'x-not-found'
    }
    this.updateView()
  }

  updateView () {
    var pathname = this.uri.pathname
    var viewName = this.viewName
    var view = this.view
    if (view) {
      if (view.tagName.toLowerCase() === viewName && pathname === this.pathname) {
        return
      } else if (view.hide) {
        view.hide(() => view.remove())
      } else {
        view.remove()
      }
    }
    this.pathname = pathname
    this.view = document.createElement(viewName)
    this.appendChild(this.view)
  }

  // public apis

  navigate (location, replace) {
    router.push(location, replace)
  }

  back () {
    router.pop()
  }

  log () {
    log.alert.apply(log, arguments)
  }

  error () {
    log.error.apply(log, arguments)
  }
})
