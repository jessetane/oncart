import patch from 'list-patch'

customElements.define('x-chat', class extends HTMLElement {
  constructor () {
    super()
    this.bind('render')
  }

  connectedCallback () {
    this.innerHTML = `<form class=form>
  <div id=messages-index></div>
  <input name=message placeholder="Type your message">
  <button>Send</button>
</form>`
    this.on('submit', evt => {
      var input = this.qs('[name=message]')
      var message = input.value
      if (!message) {
        app.error('Missing message')
        return
      }
      var now = Date.now()
      var key = app.database.create()
      var artwork = this.artwork.serialize()
      app.database.write({
        [`artwork/${this.artwork.key}/submitted`]: artwork.submitted || now,
        [`artwork/${this.artwork.key}/chat/${key}`]: now,
        [`chat/${key}`]: {
          message,
          sender: app.auth.uid
        }
      }, err => {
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
        if (state.sender === app.auth.uid) {
          el.classList.add('me')
        } else {
          el.classList.remove('me')
        }
      }
    })
  }
})
