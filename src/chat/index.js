import patch from 'list-patch'

customElements.define('x-chat', class extends HTMLElement {
  constructor () {
    super()
    this.bind('render')
  }

  connectedCallback () {
    this.innerHTML = `<form class=form>
  <div id=messages-index></div>
  <input name=message placeholder="Type your message" autocomplete=off>
  <button>Send</button>
</form>`
    this.on('submit', evt => {
      var input = this.qs('[name=message]')
      var message = input.value
      if (!message) {
        app.error('Missing message')
        return
      }
      var key = app.database.create()
      var artwork = this.artwork.denormalize()
      var timestamp = firebase.database.ServerValue.TIMESTAMP
      var patch = {
        [`chats/${artwork.key}/${key}`]: timestamp,
        [`messages/${key}`]: {
          created: timestamp,
          artwork: artwork.key,
          to: app.auth.uid === artwork.owner
            ? artwork.collaborators[0].key
            : artwork.owner,
          message
        }
      }
      if (!artwork.chat) {
        patch[`artwork/${artwork.key}/chat`] = artwork.key
      }
      if (!artwork.submission) {
        patch[`artwork/${artwork.key}/submission`] = {
          date: firebase.database.ServerValue.TIMESTAMP
        }
      }
      app.database.write(patch, err => {
        if (err) {
          console.error(err)
          app.error('Message failed to send')
        } else {
          input.value = ''
        }
      })
    })
  }

  activate () {
    app.on('change', this.render)
    this.render()
  }

  disconnectedCallback () {
    this.artwork = null
    app.off('change', this.render)
  }

  render () {
    var states = this.artwork.denormalize().chat || []
    var lastMessageToMe = null
    patch(this.qs('#messages-index'), {
      key: 'key',
      states,
      createElement: () => {
        var el = document.createElement('div')
        el.classList.add('message')
        return el
      },
      each: el => {
        var state = el.state
        el.textContent = state.message
        if (state.to === app.auth.uid) {
          el.classList.remove('me')
          lastMessageToMe = state
        } else {
          el.classList.add('me')
        }
      }
    })
    if (lastMessageToMe && !lastMessageToMe.read) {
      app.database.write({
        [`messages/${lastMessageToMe.key}/read`]: true
      }, err => {
        if (err) console.error('failed to send read receipt', err)
      })
    }
  }
})
