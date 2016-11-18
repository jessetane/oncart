import Page from '../page'

customElements.define('x-not-found', class extends Page {
  connectedCallback () {
    super.connectedCallback()
    this.innerHTML = `<div>
  <h1>404</h1>
  <p>Not found</p>
</div>`
  }
})
