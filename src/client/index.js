// shims
import 'custom-elements'
import 'elementary'
import '../shims/canvas-to-blob'
import '../shims/ios-surpress-body-scroll'

import router from 'uri-router'
import Rpc from 'websocket-rpc'
import Hyperbase from 'hyperbase'
import log from '../log'
import '../header'
import '../nav'
import '../auth-signin'
import '../auth-verify'
import '../account-setup'
import '../not-found'
import '../profile'
import '../profile-public'
import '../about'
import '../terms'
import '../privacy'
import '../artwork-edit'
import '../artwork-index'
import '../artwork-single'
import '../buttons'
import '../loader'
import '../google-analytics'

// there is only one global, and this is it
window.app = document.querySelector('x-app')

customElements.define('x-app', class extends HTMLElement {
  constructor () {
    super()
    this.uri = router.uri
    this.uris = []
    this.server = new Rpc({
      serialize: JSON.stringify,
      deserialize: JSON.parse,
      timeout: 10000
    })
    this.server.connect()
    this.server.onopen = () => {
      if (this.database && this.database.connected && this.auth) {
        this.authServer()
      }
    }
    this.firebase = firebase.initializeApp({
      apiKey: process.env.FIREBASE_CLIENT_ID,
      authDomain: `${process.env.FIREBASE_APP_ID}.firebaseapp.com`,
      databaseURL: `https://${process.env.FIREBASE_APP_ID}.firebaseio.com`,
      storageBucket: `${process.env.FIREBASE_APP_ID}.appspot.com`
    })
    this.database = new Hyperbase({
      storage: this.firebase.database().ref()
    })
    this.database.on('change', () => this.onchange())
    this.authDatabase()
  }

  get loading () {
    return !this.database || this.database.loading || !this.database.connected
  }

  authDatabase () {
    this.firebase.auth().onAuthStateChanged(auth => {
      setTimeout(() => this.onauth(auth))
    })
  }

  authServer () {
    this.firebase.auth().currentUser.getIdToken().then(token => {
      this.server.call('auth.resume', token, err => {
        if (err) {
          console.error('Server authentication failed', err)
          this.firebase.auth().signOut()
        }
      })
    }).catch(err => {
      console.error('Server authentication failed', err)
      this.firebase.auth().signOut()
    })
  }

  onauth (auth) {
    this.database.connected = true
    if (auth) {
      this.auth = auth
      if (this.server.connected) {
        this.authServer()
      }
    } else {
      delete this.auth
      if (this.server.connected) {
        this.server.call('auth.signout')
      }
    }
    if (this.router) {
      this.setupUser()
      this.emit('change')
    } else {
      this.initialize()
    }
  }

  initialize () {
    if (this.view) {
      this.view.remove()
      delete this.view
    }
    this.database.mounts.forEach(m => {
      this.database.unwatch(m)
    })
    delete this.user
    this.setupLanguages()
    this.setupUser()
    this.settings = this.database.watch('settings', {
      link: {
        'i18n/*': {
          wild: [ this.i18nOpts ],
          prefix: 'i18n'
        }
      }
    })
    if (this.router) {
      // this.emit('change')
    } else {
      this.setupRouting()
    }
  }

  setupUser () {
    if (this.auth) {
      if (this.user) return
      this.user = this.database.watch(this.auth.uid, {
        prefix: 'users',
        link: {
          artwork: {
            type: 'list',
            reverse: true,
            each: {
              prefix: 'artwork'
            }
          },
          profile: {
            prefix: 'profiles'
          }
        }
      })
    } else {
      if (!this.user) return
      this.database.unwatch(this.user)
      delete this.user
    }
  }

  setupLanguages (languages = window.localStorage.languages) {
    if (languages) {
      this.languages = languages.split(',')
    } else if (window.navigator.languages) {
      this.languages = window.navigator.languages.map(l => l.toLowerCase())
    } else if (window.navigator.language) {
      this.languages = [ window.navigator.language.toLowerCase() ]
    } else {
      this.languages = [ 'en-us' ]
    }
    var lastLanguage = this.languages.slice(-1)[0]
    if (lastLanguage.length > 2) {
      this.languages.push(lastLanguage.slice(0, 2))
    }
    this.i18nOpts = this.languages.map(language => {
      return language.length > 2 ? language : new RegExp(language + '.*')
    })
    this.i18nOpts.push(/.*/)
  }

  setupRouting () {
    this.router = router({
      routes: [
        ['.*', uri => {
          if (this.init === undefined) {
            this.init = true
          } else {
            this.init = false
          }
          if (this.replacing) {
            delete this.replacing
          } else {
            if (uri.back) this.uris.pop()
            this.uris.push(uri)
          }
          this.uri = uri
          document.documentElement.classList.remove('menu')
          this.onchange()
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

    if (!this.loading && !this.authenticating && this.auth) {
      var user = this.user.denormalize()
      if (!user.profile || !user.profile.firstname) {
        if (pathname !== '/setup') {
          this.navigate(`/setup?redirect=${this.uri.pathname}`, true)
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
    } else if (/^\/setup/.test(pathname)) {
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
        this.navigate(`/signin?redirect=${this.uri.pathname}`, true)
      } else {
        this.navigate('/profile/' + this.auth.uid, true)
      }
      return
    } else if (/^\/about/.test(pathname)) {
      this.viewName = 'x-about'
    } else if (/^\/terms/.test(pathname)) {
      this.viewName = 'x-terms'
    } else if (/^\/privacy/.test(pathname)) {
      this.viewName = 'x-privacy'
    } else if (/^\/$/.test(pathname)) {
      this.viewName = 'x-artwork-index'
    } else {
      this.viewName = 'x-not-found'
    }
    this.updateView()
    this.emit('change')
  }

  updateView () {
    var pathname = this.uri.pathname
    var viewName = this.viewName
    var view = this.view
    if (view) {
      if (this.wantsReuse || view.tagName.toLowerCase() === viewName && pathname === this.pathname) {
        delete this.wantsReuse
        this.pathname = pathname
        return
      }
    }
    this.pathname = pathname
    this.view = document.createElement(viewName)
    var lastLevel = view && view.level || 0
    var nextLevel = this.view.level || 0
    this.uri.reverse = this.uri.back || this.wantsBack || lastLevel > nextLevel
    delete this.wantsBack
    if (view) {
      if (view.hide) {
        view.hide(() => view.remove())
      } else {
        view.remove()
      }
    }
    this.appendChild(this.view)
  }

  // public apis

  navigate (location, replace) {
    if (replace) {
      this.replacing = true
    }
    router.push(location, replace)
  }

  search (query, replace) {
    if (replace) {
      this.replacing = true
    }
    router.search(query, replace)
  }

  back () {
    this.wantsBack = true
    if (this.uris.length > 1) {
      this.uris.pop()
      var uri = this.uris.pop()
      router.push(uri.pathname + uri.search + uri.hash)
    } else {
      router.push('/')
    }
  }

  log () {
    log.alert.apply(log, arguments)
  }

  error () {
    log.error.apply(log, arguments)
  }
})
