export default document.querySelector('x-log')

customElements.define('x-log', class extends HTMLElement {
  alert (html, opts = {}) {
    var message = null
    if (opts.update) {
      message = this.querySelector(opts.update)
    }
    if (!message || message.classList.contains('after')) {
      message = document.createElement('DIV')
      message.classList.add.apply(
        message.classList,
        [ 'message', 'before' ].concat(opts.classList || [])
      )
      this.appendChild(message)
      setTimeout(() => {
        message.classList.remove('before')
      }, 20)
    } else {
      clearTimeout(message.timeout)
    }
    message.innerHTML = html
    message.timeout = setTimeout(ontimeout, 5020)
    message.on('click', ontimeout)
    function ontimeout () {
      if (message.classList.contains('after')) return
      message.classList.add('after')
      message.addEventListener('transitionend', onend)
      function onend () {
        message.removeEventListener('transitionend', onend)
        message.parentNode.removeChild(message)
      }
      clearTimeout(ontimeout)
    }
  }

  error (message) {
    this.alert(message, { classList: [ 'error' ] })
  }
})
