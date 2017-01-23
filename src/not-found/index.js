import Page from '../page'

customElements.define('x-not-found', class extends Page {
  connectedCallback () {
    super.connectedCallback()
    this.innerHTML = `<div class=header>
  <x-back></x-back>
</div>
<div class=scroller>
  <div class=content>
    <h1 class=title>404</h1>
    <div>Not found</div>
  </div>
</div>`
  }
})
