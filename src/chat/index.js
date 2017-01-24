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
      var artwork = this.artwork.serialize()
      var patch = {
        [`chats/${artwork.key}/${key}`]: firebase.database.ServerValue.TIMESTAMP,
        [`messages/${key}`]: {
          artwork: artwork.key,
          to: app.auth.uid === artwork.owner
            ? artwork.original.owner
            : artwork.owner,
          message
        }
      }
      if (!artwork.chat) {
        patch[`artwork/${artwork.key}/chat`] = artwork.key
      }
      if (!artwork.submitted) {
        patch[`artwork/${artwork.key}/submitted`] = firebase.database.ServerValue.TIMESTAMP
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
    app.off('change', this.render)
  }

  render () {
    var states = this.artwork.serialize().chat || []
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
        } else {
          el.classList.add('me')
        }
      }
    })
  }
})
