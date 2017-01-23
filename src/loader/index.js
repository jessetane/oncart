customElements.define('x-loader', class extends HTMLElement {
  connectedCallback () {
    this.innerHTML = `<svg id=spinner>
  <circle id=path cx=50% cy=50% r=42% />
</svg>`
  }

  set loaded (loaded) {
    if (!loaded || this.classList.contains('loaded')) return
    this.classList.add('loaded')
    this.once('transitionend', () => this.remove())
  }
})
