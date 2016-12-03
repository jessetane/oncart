import Page from '../page'
import hg from 'hyperglue2'

customElements.define('x-artwork-edit', class extends Page {
  constructor () {
    super()
    this.bind('render', 'submit', 'onchange')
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
  <div id=frames>
    <div>Storyboard</div>
    <div>Frame 1.</div>
    <input name='frame1' placeholder='Enter frame description'>
  </div>
  <button id=addframe type='button'>Add Frame</button>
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
    // this.qs('#addframe').on('click', this.onaddframe)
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
    // if (target.state) {
    //   var frameKey = target.state.key
    //   this.data.frames[frameKey][property] = value
    //   this.patch[`objects/${frameKey}/${property}`] = value
    //   this.patch[`objects/${this.key}/frames/${frameKey}`] =
    // } else {
      this.patch[`objects/${this.key}/${property}`] = this.data[property] = value
    // }
  }

  // onaddframe(){
  //   this.data.frames = this.data.frames || {}
  //   this.data.frames[app.database.create()] = {}
  //   this.render()
  // }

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
        // link: {
        //   frames: {
        //     type: 'list',
        //     each: {
        //       type: 'map',
        //       prefix: 'objects'
        //     }
        //   }
        // }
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
      '[name = frame1]': {
        _value: data.frame1
      },
      '#title': title,
      '#submit': action,
      '#delete': {
        _class: {
          hidden: this.create
        }
      }
    })
    // patchdom(index, {
    //   states: this.data.frames,
    //   createElement: //
    // })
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
    app.database.write(this.patch, err => {
      delete this.busy
      if (err) return app.error(err.message)
      //TODO: navigate to artwork/ or to artwork/${randomKey}?
      if (this.create) {
        app.navigate('/', true)
        app.log('ok')
      } else {
        app.log('it worked')
      }
    })
  }
})
