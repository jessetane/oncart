import hg from 'hyperglue2'

customElements.define('x-artwork-index-row', class extends HTMLElement {
  constructor () {
    super()
    this.bind('render')
  }

  connectedCallback () {
    this.innerHTML = `<a id='link' href = artwork/${this.state.key}></a>`
    app.on('change', this.render)
    this.render()
  }

  disconnectedCallback () {
    app.off('change', this.render)
  }

  render () {
    if (app.database.loading) return
    hg(this, {
      '#link': this.state.title || this.state.key
    })
  }
})
