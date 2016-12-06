import hg from 'hyperglue2'
import reorderable from  '../reorderable'

customElements.define('x-artwork-edit-frames-single', class extends HTMLElement {
  constructor () {
    super()
    this.bind('render')
  }

  connectedCallback(){
    this.innerHTML = `<div id=grip>Frame</div>
    <input name=caption placeholder="Enter frame description">
    <button id=removeFrame type=button>X</button>`
    reorderable(this)
    this.qs('#removeFrame').on('click', () => {
      this.emit('removeframe', { bubbles: true })
    })
    this.on('change', evt => evt.frameKey = this.state.key)
    app.on('change', this.render)
    this.render()
  }

  disconnectedCallback(){
    app.off('change', this.render)
  }

  render(){
    if (app.database.loading) return
    var state = this.state || this.original.state
    hg(this, {
      '[name = caption]': {
        _value: state.caption
      }
    })
  }
})
