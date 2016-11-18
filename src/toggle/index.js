customElements.define('x-toggle', class extends HTMLElement {
  connectedCallback () {
    this.innerHTML = `<div id=bars>
  <div class=bar></div>
  <div class=bar></div>
  <div class=bar></div>
</div>`
  }
})
