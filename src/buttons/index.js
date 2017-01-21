import back from '../icons/back.svg'

customElements.define('x-back', class extends HTMLElement {
  connectedCallback () {
    this.innerHTML = back
    this.classList.add('button', 'back')
    this.on('click', () => {
      if (window.history.state > 0) {
        app.back()
      } else {
        app.navigate('/')
      }
    })
  }
})
