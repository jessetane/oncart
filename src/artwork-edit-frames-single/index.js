import hg from 'hyperglue2'

customElements.define('x-artwork-edit-frames-single', class extends HTMLElement {
  constructor () {
    super()
    this.bind('render')
  }
  connectedCallback(){
    this.innerHTML = `<div>Frame</div>
    <input name='description' placeholder='Enter frame description'>`
    this.on('change', evt => evt.frameKey = this.state.key)
    app.on('change', this.render)
    this.render()
  }

  disconnectedCallback(){
    app.off('change', this.render)
  }

  render(){
    if (app.database.loading) return
    hg(this, {
      '[name = description]': {
        _value: this.state.description
      }
    })
  }
})
