export default document.querySelector('x-log')

customElements.define('x-log', class extends HTMLElement {
  alert (html, className) {
    var message = document.createElement('DIV')
    message.classList.add('message', 'before', className)
    message.innerHTML = html
    this.appendChild(message)
    setTimeout(function () {
      message.classList.remove('before')
    }, 20)
    setTimeout(function () {
      message.classList.add('after')
      message.addEventListener('transitionend', onend)
      function onend () {
        message.removeEventListener('transitionend', onend)
        message.parentNode.removeChild(message)
      }
    }, 5020)
  }

  error (message) {
    this.alert(message, 'error')
  }
})
