import Page from '../page'
import hg from 'hyperglue2'

customElements.define('x-artwork-single', class extends Page {
  constructor () {
    super()
    this.bind('render', 'onfork', 'syncFork', 'createFork', 'onmerge')
  }

  connectedCallback () {
    super.connectedCallback()
    this.classList.add('loading')
    this.innerHTML = `<a class=button id=back href=/artwork>x</a>
<h1 id=title></h1>
<div id=contributors>
  <a id=person></a>
</div>
<div id=frames>
  <div id=frame>
    <img id=image>
    <div id=caption></div>
  </div>
</div>
<a id=edit-fork class=button>EDIT MY FORK</a>
<button id=action></button>
<button id=merge>MERGE</button>
`
    this.patch = {}
    this.deletePatch = {}
    this.hasFork = false
    this.key = app.uri.pathname.split('/')[2]
    app.on('change', this.render)
    this.qs('#action').on('click', this.onfork)
    this.qs('#merge').on('click', this.onmerge)
    this.render()
  }

  disconnectedCallback () {
    app.off('change', this.render)
  }

  get fork () {
    var artworks = app.user.serialize().artworks || []
    return artworks.find(fork => fork.parent === this.key)
  }

  onfork () {
    if (this.busy) {
      app.log('Please wait...')
      return
    } else {
      this.busy = true
    }
    var originalKey = this.key
    if (this.data.owner !== app.auth.uid) {
      if (this.fork) {
        var prompt = "You will lose all the change you made in your fork. \nDo you want to continue?"
        if (!confirm(prompt)) {
          delete this.busy
          return
        }
        this.key = this.fork.key
        this.syncFork(originalKey)
      } else {
        this.key = app.database.create()
        this.createFork(originalKey)
      }
    } else {
      app.navigate(`/artwork/${this.key}/edit`, true)
    }
  }

  syncFork (originalKey) {
    var n = 1
    var done = err => {
      if (err) {
        console.error(err)
      }
      if (--n > 0) return
      delete this.busy
      this.createFork(originalKey, true)
    }
    this.deletePatch = this.forkObject.delete()
    this.deletePatch[`users/${app.auth.uid}/artworks/${this.key}`] = null
    app.database.write(this.deletePatch, err => {
      if (err) {
        return app.error(err.message)
      }
      var frames = this.forkData.frames || []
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

  createFork (originalKey, isSync) {
    this.patch[`objects/${originalKey}/forks/${this.key}`] = Date.now()
    this.patch[`objects/${this.key}/parent`] = originalKey
    this.patch[`objects/${this.key}/title`] = this.data.title
    this.patch[`objects/${this.key}/created`] = Date.now()
    this.patch[`objects/${this.key}/tags`] = this.data.tags
    this.patch[`users/${app.auth.uid}/artworks/${this.key}`] = Date.now()
    this.patch[`objects/${this.key}/owner`] = app.auth.uid
    if (this.data.frames) {
      var now = Date.now()
      this.data.frames.forEach(frame => {
        var key = app.database.create()
        var copy = Object.assign({}, frame)
        copy.image.reference = true
        this.patch[`objects/${key}`] = copy
        this.patch[`objects/${this.key}/frames/${key}`] = now++
      })
    }
    this.data.contributors.forEach(person => {
      this.patch[`objects/${this.key}/contributors/${person.key}`] = Date.now()
    })
    this.patch[`objects/${this.key}/contributors/${app.auth.uid}`] = Date.now()
    app.database.write(this.patch, err => {
      delete this.busy
      if (err) {
        return app.error(err.message)
      }
      app.navigate(`/artwork/${this.key}/edit`, true)
      app.log(isSync ? 'Sync complete' : 'Fork created')
    })
  }

  onmerge () {
    // // TODO: change image reference to false
    // // TODO: change the owner of the fork to app.auth.uid
    // // TODO: ?remove the fork from the contributer's user data?
    // // TODO: remove parent index from the object
    // // TODO: update the artwork id
    // // TODO: update the id in owner's profile
    // // TODO: delete parent
    // var key = this.data.parent.key
    // var frames = this.data.parent.frames
    // frames.fd
    // delete this.data.parent
    // this.data.owner = app.auth.uid
    // app.database.write({
    //   [`objects/${this.data.parent}`] = this.data
    // })
  }

  render () {
    if (!this.artwork) {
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
          contributors: {
            type: 'list',
            each: {
              type: 'map',
              prefix: 'profiles'
            }
          },
          parent: {
            type: 'map',
            prefix: 'objects'
          }
        }
      })
    }

    if (app.database.loading) return
    var user = app.user.serialize()
    var artwork = this.data = this.artwork.serialize()
    var isOwner = this.data.owner === app.auth.uid
    var action, fork;
    if (isOwner) {
      action = 'EDIT'
    } else {
      fork = this.fork
      if (this.fork) {
        if (!this.forkObject) {
          this.forkObject = app.database.load(`objects/${this.fork.key}`, {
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
        this.forkData = this.forkObject.serialize()
      }
      var parentOwner = artwork.parent ? artwork.parent.owner : ""
      action =  fork ? 'SYNC' : 'FORK'

    }
    var frames = artwork.frames || []
    var contributors = artwork.contributors || []
    hg(this, {
      _class: {
        loading: false
      },
      '#title': artwork.title,
      '#contributors #person': contributors.map(person => {
        return {
          _text: person.lastname ? `${person.firstname} ${person.lastname}` : person.firstname,
          _attr: {
            href: `/profile/${person.key}`
          }
        }
      }),
      '#action': {
        _text: action,
        _class: {
          hidden: parentOwner === app.auth.uid
        }
      },
      '#merge': {
        _class: {
          hidden: parentOwner !== app.auth.uid
        }
      },
      '#frame': frames.map(frame => {
        return {
          '#caption': frame.caption,
          '#image': {
              _attr: {
                src: frame.image ? frame.image.url : null
              }
            }
          }
      }),
      '#delete': {
        _class: {
          hidden: !isOwner
        }
      },
      '#edit-fork': {
        _class: {
          hidden: !fork
        },
        _attr: {
          href: fork ? `/artwork/${fork.key}/edit` : null
        }
      }
    })
  }
})
