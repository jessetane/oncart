import hg from 'hyperglue2'
import pointer from '../icons/pointer.svg'

customElements.define('x-artwork-index-row', class extends HTMLElement {
  constructor () {
    super()
    this.bind('render')
  }

  connectedCallback () {
    this.innerHTML = `<a id=link href=artwork/${this.state.key}>
  <div id=icon>${pointer}</div>
  <div id=image></div>
  <div id=tags>
    <div id=tag></div>
  </div>
  <div id=languages>
    <div id=text>
      <div id=count></div>
      <div id=label>languages</div>
    </div>
  </div>
</a>`
    app.on('change', this.render)
    this.render()
  }

  disconnectedCallback () {
    app.off('change', this.render)
  }

  render () {
    if (app.database.loading) return
    var state = this.state
    var image = state.thumb && state.thumb.sizes && state.thumb.sizes[0]
    var tags = state.tags
      ? state.tags.split(',').slice(0, 3)
      : ['?']
    while (tags.length < 3) tags.push(null)
    tags = tags.map(tag => tag ? `#${tag.toLowerCase()}` : { _html: '&nbsp;' })
    var languages = Object.keys(state.i18n || {}).length
    hg(this, {
      _class: {
        empty: !image
      },
      '#image': {
        _attr: {
          style: image ? `background-image:url('${image}');` : null
        }
      },
      '#tag': tags,
      '#languages': {
        _class: {
          hidden: languages < 2
        },
        '#count': languages
      }
    })
  }
})
