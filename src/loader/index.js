customElements.define('x-loader', class extends HTMLElement {
  connectedCallback () {
    if (this.loaded) {
      this.unload(true)
      return
    }
    this.delay = setTimeout(() => {
      this.classList.add('animate')
      this.innerHTML = `<svg id=spinner>
  <circle id=path cx=50% cy=50% r=42% />
</svg>`
    }, app.init ? 0 : 350)
  }

  set loaded (loaded) {
    this.unload(loaded)
  }

  unload (loaded) {
    if (!loaded || this.classList.contains('loaded')) return
    clearTimeout(this.delay)
    window.getComputedStyle(this).display
    if (this.classList.contains('animate')) {
      this.once('transitionend', () => this.remove())
      this.classList.add('loaded')
    } else {
      this.remove()
    }
  }
})
