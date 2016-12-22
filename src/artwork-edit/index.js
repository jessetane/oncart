import Page from '../page'
import hg from 'hyperglue2'
import patch from 'list-patch'
import '../artwork-edit-frames-single'
import upload from '../upload'

customElements.define('x-artwork-edit', class extends Page {
  constructor () {
    super()
    this.bind('render', 'submit', 'onchange', 'onaddFrame', 'onremoveFrame', 'onreorder', 'ondelete', 'onsubmitToOwner')
  }

  connectedCallback () {
    super.connectedCallback()
    this.classList.add('loading')
    this.innerHTML = `<h1 id=title></h1>
<div id=contributors>
  <a id=person></a>
</div>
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
<button id=submit-to-owner>SUBMIT TO OWNER</button>
<a id=close class=button href=/>✖</a>
<p>Submissions (merge one to publish)</p>
<div id=submitted-forks>
  <a id=submitted-fork></a>
</div>`

    this.patch = {}
    this.filesToRemove = []
    this.key = app.uri.pathname.split('/')[2]
    app.on('change', this.render)
    this.qs('form').on('change', this.onchange)
    this.qs('form').on('submit', this.submit)
    this.qs('#addFrame').on('click', this.onaddFrame)
    this.on('removeframe', this.onremoveFrame)
    this.on('reorder', this.onreorder)
    this.qs('#delete').on('click', this.ondelete)
    this.qs('#submit-to-owner').on('click', this.onsubmitToOwner)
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

    } else {
      this.patch[`objects/${this.key}/${property}`] = this.data[property] = value
    }
  }

  onaddFrame () {
    this.data.frames = this.data.frames || []
    var frame = {
      key: app.database.create()
    }
    this.data.frames.push(frame)
    this.patch[`objects/${this.key}/frames/${frame.key}`] = Date.now()
    this.render()
  }

  onremoveFrame (evt) {
    var deletedFrameKey = evt.target.state.key
    this.data.frames = this.data.frames.filter(frame => {
      if (frame.key === deletedFrameKey) {
        if (frame.image && !frame.image.reference) {
          this.filesToRemove.push(frame.image.key)
        }
        return false
      } else {
        return true
      }
    })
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
          },
          forks: {
            type: 'list',
            each: {
              type: 'map',
              prefix: 'objects',
              link: {
                owner: {
                  type: 'map',
                  prefix: 'profiles'
                }
              }
            }
          },
          contributors: {
            type: 'list',
            each: {
              type: 'map',
              prefix: 'profiles'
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
    var contributors = data.contributors || []
    var submittedForks = data.forks || []
    var isFork = data.parent ? true : false
    hg(this, {
      _class: {
        loading: false
      },
      '#contributors #person': contributors.map(person => {
        return {
          _text: person.lastname ? `${person.firstname} ${person.lastname}` : person.firstname,
          _attr: {
            href: `/profile/${person.key}`
          }
        }
      }),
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
      },
      '#submit-to-owner': {
        _class: {
          hidden: !isFork
        }
      },
      '#submitted-forks #submitted-fork': submittedForks.map(fork => {
        var title = fork.title ? fork.title : fork.key
        var owner = (fork.owner.lastname ? `${fork.owner.firstname} ${fork.owner.lastname}` : fork.owner.firstname)
                    || ""
        return {
          _text: `${title} by ${owner}`,
          _attr: {
            href: `/artwork/${fork.key}`
          }
        }
      }),
    })
    patch(this.qs('#frames'), {
      key: 'key',
      states: this.data.frames || [],
      createElement: () => document.createElement('x-artwork-edit-frames-single')
    })
  }

  onsubmitToOwner () {
    if (this.busy) {
      app.log('Please wait...')
      return
    } else {
      this.busy = true
    }
    app.database.write({
          [`objects/${this.key}/submitted`]: true,
    }, err => {
      delete this.busy
      if (err) {
        return app.error(err.message)
      }
      app.log('Submitted to the owner')
    })
  }

  submit (evt) {
    if (this.busy) {
      app.log('Please wait...')
      return
    } else {
      this.busy = true
    }
    if (this.create) {
      this.patch[`artwork/${this.key}`] = Date.now()
      this.patch[`objects/${this.key}/created`] = Date.now()
      this.patch[`objects/${this.key}/owner`] = app.auth.uid
      this.patch[`objects/${this.key}/contributors/${app.auth.uid}`] = Date.now()
      this.patch[`profiles/${app.auth.uid}/artworks/${this.key}`] = Date.now()
    }
    var n = 0
    var sawError = false
    var filesToRemove = this.filesToRemove
    var filesToUpload = []
    var frameKeys = []
    var done = err => {
      if (sawError) return
      if (err) {
        delete this.busy
        sawError = true
        app.error(err.message)
        return
      }
      if (--n > 0) return
      this.dosave()
    }
    this.qsa('x-artwork-edit-frames-single').forEach(frame => {
      if (!frame.state.image || frame.state.image.key) return
      var input = frame.qs('[name="pic"]')
      filesToUpload.push(input.files[0])
      frameKeys.push(frame.state.key)
    })
    if (filesToUpload.length === 0 && filesToRemove.length === 0) {
      this.dosave()
      return
    } else {
      n = (filesToUpload.length ? 1 : 0) + filesToRemove.length
      app.log('Update in progress...')
    }
    this.filesToRemove.forEach(key => {
      app.firebase.storage()
        .ref(key)
        .delete()
        .then(() => done())
        .catch(done)
    })
    if (filesToUpload.length) {
      var uploads = upload(filesToUpload, (err) => {
        if (err) {
          done(err)
          return
        }
        uploads.forEach((upload, i) => {
          var frameKey = frameKeys[i]
          this.patch[`objects/${frameKey}/image`] = upload.meta
        })
        done()
      })
    }
  }

  dosave () {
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
        app.log('Created succesfully')
      } else {
        app.log('Updated succesfully')
        this.render()
      }
    })
  }

  ondelete () {
    if (this.busy) {
      app.log('Please wait...')
      return
    } else {
      this.busy = true
    }
    var data = this.data
    var n = 1
    var done = err => {
      if (err) {
        console.error(err)
      }
      if (--n > 0) return
      delete this.busy
      app.navigate('/', true)
      app.log('Artwork deleted')
    }
    this.artwork.link = {
      frames: {
        type: 'list',
        each: {
          type: 'map',
          prefix: 'objects'
        }
      }
    }
    this.deletePatch = this.artwork.delete()
    this.deletePatch[`artwork/${this.key}`] = null
    this.deletePatch[`users/${app.auth.uid}/artworks/${this.key}`] = null
    app.database.write(this.deletePatch, err => {
      if (err) {
        return app.error(err.message)
      }
      var frames = data.frames || []
      frames.forEach(frame => {
        n++
        if (frame.image.reference) {
          return done()
        }
        app.firebase.storage()
          .ref(frame.image.key)
          .delete()
          .then(() => done())
          .catch(done)
      })
      done()
    })
  }
})
