import logo from '../icons/logo.svg'

customElements.define('x-header', class extends HTMLElement {
  constructor () {
    super()
    this.bind('render')
  }

  connectedCallback () {
    this.innerHTML = `<a href=/>${logo}</a>`
    // setTimeout(() => {
    //   app.on('change', this.render)
    // })
  }

  render () {
    // if (!app.database.loading) {
    //   this.classList.add('show')
    //   app.off('change', this.render)
    // }
  }
})
