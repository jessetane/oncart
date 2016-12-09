import Page from '../page'
import hg from 'hyperglue2'

customElements.define('x-artwork-single', class extends Page {
  constructor () {
    super()
    this.bind('render')
  }

  connectedCallback () {
    super.connectedCallback()
    this.classList.add('loading')
    this.innerHTML = `<a class=button href=/artwork>x</a>
<h1 id=title></h1>
<a class=button href=${app.uri.pathname}/edit>Edit</a>
<div id=frames>
  <div id=frame>
    <div id=caption></div>
    <img id=image>
  </div>
</div>`
    this.key = app.uri.pathname.split('/')[2]
    app.on('change', this.render)
    this.render()
  }

  disconnectedCallback () {
    app.off('change', this.render)
  }

  render () {

    if(!this.artwork){
      this.artwork = app.database.load(`objects/${this.key}`, {
        type: 'map',
        link: {
          frames: {
            type: 'list',
            each: {
              type: 'map',
              prefix: 'objects'
            }
          }
        }
      })
    }
    if (app.database.loading) return
    var artwork = this.artwork.serialize()
    hg(this, {
      _class: {
        loading: false
      },
      '#title': `Title: ${artwork.title}`,
      '#frame': artwork.frames.map(frame => {
        return {
          '#caption': frame.caption,
          '#image': {
              _attr: {
                src: frame.image ? frame.image.url : null
              }
            }
          }
      })
    })
  }
})
