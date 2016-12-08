import Page from '../page'
import hg from 'hyperglue2'
import patch from 'list-patch'
import '../artwork-edit-frames-single'

customElements.define('x-artwork-edit', class extends Page {
  constructor () {
    super()
    this.bind('render', 'submit', 'onchange', 'onaddFrame', 'onremoveFrame', 'onreorder', 'ondelete')
  }

  connectedCallback () {
    super.connectedCallback()
    this.classList.add('loading')
    this.innerHTML = `<h1 id=title></h1>
<div id=collaborators></div>
<form>
  <div>Title</div>
  <input name='title' placeholder='Enter Title'>
  <div>Topics/tags/keywords</div>
  <input name='tags' placeholder='Add tags'>
  <div id=tagnote>*should include treatment, drug names, target locales, etc</div>
  <div>Storyboard</div>
  <div id=frames></div>
  <button id=addFrame type='button'>Add Frame</button>
  <button id=delete type=button>Delete</button>
  <button id=submit></button>
</form>
<a id=close class=button href=/>✖</a>`
    //TODO: functionality of "add frame" button
    this.patch = {}
    this.key = app.uri.pathname.split('/')[2]
    app.on('change', this.render)
    this.qs('form').on('change', this.onchange)
    this.qs('form').on('submit', this.submit)
    this.qs('#addFrame').on('click', this.onaddFrame)
    this.on('removeframe', this.onremoveFrame)
    this.on('reorder', this.onreorder)
    this.qs('#delete').on('click', this.ondelete)
    this.render()
  }

  disconnectedCallback () {
    app.off('change', this.render)
    if (this.artwork) {
      app.database.unload(this.artwork)
    }
  }

  onchange (evt) {
    var target = evt.target
    var property = target.name
    var value = target.value
    var frameKey = evt.frameKey
    if (frameKey) {
      var frame = this.data.frames.find(frame => frame.key === frameKey)
      frame[property] = value
      this.patch[`objects/${frameKey}/${property}`] = value
      this.patch[`objects/${this.key}/frames/${frameKey}`] = Date.now()
    } else {
      this.patch[`objects/${this.key}/${property}`] = this.data[property] = value
    }
  }

  onaddFrame () {
    this.data.frames = this.data.frames || []
    this.data.frames.push({
      key: app.database.create()
    })
    this.render()
  }

  onremoveFrame (evt) {
    var deletedFrameKey = evt.target.state.key
    this.data.frames = this.data.frames.filter(frame => frame.key !== deletedFrameKey)
    this.patch[`objects/${deletedFrameKey}`] = null
    this.patch[`objects/${this.key}/frames/${deletedFrameKey}`] = null
    this.render()
  }

  onreorder (evt) {
    var frameKey = evt.target.state.key
    var newIndex = evt.order
    if (this.artwork) {
      var frames = this.artwork.children.frames
      Object.assign(
        this.patch,
        frames.reorder(frameKey, newIndex)
      )
    } else {
      var now = Date.now()
      var frames = Array.from(this.qs('#frames').children)
      this.data.frames = frames.map(frame => {
        var key = `objects/${this.key}/frames/${frame.state.key}`
        if (this.patch[key] !== undefined) {
          this.patch[key] = now++
        }
        return frame.state
      })
    }
  }

  ondelete () {
    this.deletePatch = this.artwork.delete()
    this.deletePatch[`artwork/${this.key}`] = null;
    app.database.write(this.deletePatch, err => {
      if (err) {
        return app.error(err.message)
      }
      app.navigate('/', true)
      app.log('Artwork deleted')
    })
  }

  render (evt) {
    if (!app.auth) {
      app.navigate('/signin', true)
      //TODO: add redirect
      return
    }
    if (this.key === 'create') {
      this.create = this.key === 'create'
      this.key = app.database.create()
    }
    if (!this.create && !this.artwork) {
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
    var data = this.data
    if (!data) {
      data = this.data = this.create ? {} : this.artwork.serialize()
    }
    var title = this.create ? `Create ArtWork` : `Edit ArtWork`
    var action = this.create ? 'Create' : 'Save'
    hg(this, {
      _class: {
        loading: false
      },
      '[name = title]': {
        _value: data.title
      },
      '[name = tags]': {
        _value: data.tags
      },
      '#title': title,
      '#submit': action,
      '#delete': {
        _class: {
          hidden: this.create
        }
      }
    })
    patch(this.qs('#frames'), {
      key: 'key',
      states: this.data.frames || [],
      createElement: () => document.createElement('x-artwork-edit-frames-single')
    })
  }

  submit () {
    if (this.busy) {
      app.log('Please wait...')
      return
    } else {
      this.busy = true
    }
    if (this.create) {
      this.patch[`artwork/${this.key}`] = Date.now()
    }
    var backup = this.data
    delete this.data
    app.database.write(this.patch, err => {
      delete this.busy
      if (err) {
        this.data = data
        return app.error(err.message)
      }
      //TODO: navigate to artwork/ or to artwork/${randomKey}?
      this.patch = {}
      if (this.create) {
        app.navigate('/', true)
        app.log('ok')
      } else {
        app.log('it worked')
      }
    })
  }
})
