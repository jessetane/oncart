import logo from '../icons/logo.svg'

customElements.define('x-header', class extends HTMLElement {
  connectedCallback () {
    this.innerHTML = `<a href=/>${logo}</a>`
    this.qs('a').on('click', evt => {
      evt.preventDefault()
      app.wantsBack = true
      app.navigate('/')
    })
  }
})
