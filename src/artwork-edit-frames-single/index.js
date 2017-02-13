import hg from 'hyperglue2'
import reorderable from '../reorderable'
import pointer from '../icons/pointer.svg'
import queue from 'queue'

customElements.define('x-artwork-edit-frames-single', class extends HTMLElement {
  constructor () {
    super()
    this.bind(
      'render',
      'onimage'
    )
  }

  connectedCallback () {
    if (this.didConnect) {
      app.on('change', this.render)
      return
    }
    this.didConnect = true
    this.classList.add('form')
    this.innerHTML = `<div id=header>
  <div id=grip></div>
  <button id=remove-frame type=button>Remove</button>
</div>
<div id=image class=square>
  <div id=icon>${pointer}</div>
  <div id=background></div>
  <input name=image type=file accept="image/*">
</div>
<textarea name=caption rows=4 placeholder="Enter frame description"></textarea>`
    reorderable(this)
    this.qs('#remove-frame').on('mousedown', evt => evt.stopPropagation())
    this.qs('#remove-frame').on('click', () => {
      this.emit('removeframe', { bubbles: true })
    })
    this.on('change', evt => {
      evt.frameKey = this.state.key
    })
    this.qs('[name="image"]').on('change', this.onimage)
    app.on('change', this.render)
    this.render()
  }

  onimage (evt) {
    var file = evt.target.files[0]
    evt.target.value = null
    if (!file) {
      evt.stopPropagation()
      return
    }
    if (file.type === 'image/bmp' ||
        file.type === 'image/tiff' ||
        file.type === 'image/jpeg' ||
        file.type === 'image/png') {
      // console.log('pixels', file)
      this.resize(file)
    } else if (file.type === 'image/svg+xml') {
      // console.log('vectors', file)
      var reader = new window.FileReader()
      reader.onload = () => {
        this.files = [ file ]
        this.state.workingImage = reader.result
        this.render()
      }
      reader.readAsDataURL(file)
    } else {
      console.log('unsupported', file)
      app.error('Unsupported file type')
    }
  }

  resize (file) {
    var img = new window.Image()
    var url = window.URL.createObjectURL(file)
    img.src = url
    img.onload = () => {
      window.URL.revokeObjectURL(url)
      var ratio = img.width / img.height
      var sizes = process.env.NODE_ENV === 'testing' ? [
        [320, 0.125]
      ] : [
        [640, 0.65],
        [960, 0.75],
        [1536, 0.95]
      ]
      var q = queue({ concurrency: 1 })
      this.files = []
      sizes.forEach(size => {
        q.push(cb => {
          var canvas = document.createElement('canvas')
          var w = canvas.width = ratio * size[0]
          var h = canvas.height = size[0]
          var ctx = canvas.getContext('2d')
          ctx.drawImage(img, 0, 0, w, h)
          canvas.toBlob(blob => {
            this.files.push(blob)
            cb()
          }, 'image/jpeg', size[1] || size[0])
        })
      })
      q.start(err => {
        if (err) {
          console.error(err)
          app.error('Failed to process image: ' + err.message)
        }
        this.state.workingImage = window.URL.createObjectURL(this.files[1] || this.files[0])
        this.emit('imagechange')
        this.render()
      })
    }
  }

  disconnectedCallback () {
    app.off('change', this.render)
  }

  render () {
    if (app.database.loading) return
    var state = this.state || this.original.state
    var image = state.workingImage ||
      state.image &&
      state.image.sizes &&
      (state.image.sizes[1] || state.image.sizes[0])
    hg(this, {
      '#grip': `Frame ${state.index + 1}.`,
      '[name="caption"]': {
        _value: state.caption
      },
      '#image': {
        _class: {
          empty: !image
        }
      },
      '#background': {
        _attr: {
          style: image ? `background-image:url('${image}')` : null
        }
      }
    })
  }
})
