import hg from 'hyperglue2'
import reorderable from '../reorderable'

customElements.define('x-artwork-edit-frames-single', class extends HTMLElement {
  constructor () {
    super()
    this.bind('render', 'onpic')
  }

  connectedCallback () {
    this.innerHTML = `<div id=grip>Frame</div>
    <input type=file name=pic accept=image/*>
    <img id=output >
    <input name=caption placeholder="Enter frame description">
    <button id=removeFrame type=button>X</button>`
    reorderable(this)
    this.qs('#removeFrame').on('click', () => {
      this.emit('removeframe', { bubbles: true })
    })
    this.on('change', evt => {
      evt.frameKey = this.state.key
    })
    this.qs('[name="pic"]').on('change', this.onpic)
    app.on('change', this.render)
    this.render()
  }

  onpic (evt) {
    evt.stopPropagation()
    var reader = new window.FileReader()
    reader.onload = () => {
      this.state.image = { url: reader.result }
      this.render()
    }
    reader.readAsDataURL(evt.target.files[0])
  }

  disconnectedCallback () {
    app.off('change', this.render)
  }

  render () {
    if (app.database.loading) return
    var state = this.state || this.original.state
    hg(this, {
      '[name="caption"]': {
        _value: state.caption
      },
      '#output': {
        _attr: {
          src: state.image ? state.image.url : null
        }
      }
    })
  }
})
