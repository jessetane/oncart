import Page from '../page'
import hg from 'hyperglue2'
import patch from 'list-patch'
import uploadFile from '../upload'
import {
  deleteArtwork,
  deleteImage,
  deleteImages
} from '../artwork-delete'
import queue from 'queue'
import combinations from 'combinations'
import {
  languages,
  getAvailableLanguages,
  getClosestLanguage
} from '../languages'
import '../tagger'
import '../artwork-edit-frames-single'
import '../chat'

var sep = '􏿿'

customElements.define('x-artwork-edit', class extends Page {
  constructor () {
    super()
    this.bind(
      'render',
      'submit',
      'onchange',
      'onaddFrame',
      'onremoveFrame',
      'onreorder',
      'ondelete',
      'onsubmitFork'
    )
  }

  get language () {
    return this.languages.language
  }

  get availableLanguages () {
    return getAvailableLanguages(this.create
      ? this.data
      : this.artwork.denormalize())
  }

  connectedCallback () {
    super.connectedCallback()
    this.innerHTML = `<div class=header>
  <x-back></x-back>
</div>
<div class=scroller>
  <div class=content>
    <h1 class=title></h1>
    <form class=form>
      <label>Editors</label>
      <div id=collaborators-index>
        <a id=person class=light></a>
      </div>
      <label>Other contributors</label>
      <input name=contributors placeholder="Artists, physicians, etc" autocomplete=off>
      <div class=note>Comma separated list of names</div>
      <label id=languages-label>Language</label>
      <div id=available-languages class=note></div>
      <label>Title</label>
      <input name=title placeholder=Title autocomplete=off>
      <label>Tags</label>
      <div id=tagger></div>
      <div class=note>Diseases, treatments, drugs, languages, etc</div>
      <label>Storyboard</label>
      <div id=frames></div>
      <div class=link-group>
        <button id=add-frame type=button>Add a new frame</button>
        <span class=edit-only> | </span>
        <a id=show-preview class="button edit-only">Show preview</a>
      </div>
      <div class=button-group>
        <button id=submit></button>
        <button id=submit-fork type=button></button>
        <button id=delete type=button class="special edit-only">Delete</button>
      </div>
    </form>
    <div id=chat class=form>
      <label>Chat with owner</label>
      <x-chat></x-chat>
    </div>
  </div>
</div>
<x-loader></x-loader>`
    this.languages = document.createElement('x-languages')
    this.qs('form').insertBefore(
      this.languages,
      this.qs('#languages-label').nextSibling
    )
    this.tagger = document.createElement('x-tagger')
    this.qs('#tagger').appendChild(this.tagger)
    this.tagger.on('change', () => {
      if (this.patch || !this.tagger.tags) return
      if (this.tagger.tags.join(',') !== this.artwork.data.tags) {
        this.patch = {}
      }
    })
    this.tagger.notFoundText = 'Not found, add this tag?'
    this.chat = this.qs('x-chat')
    this.filesToDelete = []
    this.key = app.uri.pathname.split('/')[2]
    this.qs('form').on('change', this.onchange)
    this.qs('form').on('submit', this.submit)
    this.qs('#add-frame').on('click', this.onaddFrame)
    this.on('removeframe', this.onremoveFrame)
    this.on('reorder', this.onreorder)
    this.qs('#delete').on('click', this.ondelete)
    this.qs('#submit-fork').on('click', this.onsubmitFork)
    app.on('change', this.render)
  }

  disconnectedCallback () {
    app.off('change', this.render)
    this.chat.disconnectedCallback()
    if (this.artwork) {
      app.database.unwatch(this.artwork)
    }
  }

  render (evt) {
    if (this.busy) return
    if (!app.auth) {
      app.navigate(`/signin?redirect=${app.uri.pathname}`, true)
      return
    }
    if (this.key === 'create') {
      this.create = true
      this.key = app.database.create()
    }
    if (!this.create && !this.artwork) {
      this.artwork = app.database.watch(this.key, {
        prefix: 'artwork',
        link: {
          'i18n/*': {
            prefix: 'i18n'
          },
          collaborators: {
            type: 'list',
            each: {
              prefix: 'profiles'
            }
          },
          frames: {
            type: 'list',
            each: {
              prefix: 'frames',
              link: {
                'i18n/*': {
                  prefix: 'i18n'
                },
                image: {
                  prefix: 'files'
                }
              }
            }
          },
          chat: {
            type: 'list',
            prefix: 'chats',
            each: {
              prefix: 'messages'
            }
          }
        }
      })
    }
    if (app.database.loading) return
    var user = app.user.denormalize()
    if (!this.create && (this.artwork.notFound || this.artwork.data.owner !== app.auth.uid && !user.admin)) {
      app.wantsBack = true
      app.navigate(`/artwork/${this.key}`, true)
      return
    }
    var data = this.data
    var latest = data
    if (!data) {
      if (this.create) {
        this.languages.language = app.languages[0]
        this.data = data = latest = {}
        this.onaddFrame()
      } else {
        if (!this.languages._language) {
          this.languages.language = getClosestLanguage(app.languages, this.artwork.data) || 'en-us'
        }
        this.artwork.languages = [this.languages.language]
        this.artwork.languages.exact = true
        this.data = data = latest = this.artwork.denormalize()
        this.chat.artwork = this.artwork
        this.chat.activate()
      }
      this.tagger.tags = data.tags ? data.tags.split(',') : []
      this.tagger.render()
    } else {
      latest = this.create ? this.data : this.artwork.denormalize()
    }
    var title = this.create ? `Create artwork` : `Edit artwork`
    var action = this.create ? 'Create' : 'Save changes'
    var collaborators = data.collaborators || []
    if (collaborators.length === 0) collaborators.push(user.profile)
    var availableLanguages = Object.keys(this.availableLanguages).map(code => languages[code]).join(', ')
    hg(this, {
      'x-loader': {
        _prop: {
          loaded: true
        }
      },
      '.edit-only': {
        _class: {
          hidden: this.create
        }
      },
      '#collaborators-index #person': collaborators.map(person => {
        return {
          _text: person.lastname ? `${person.firstname} ${person.lastname}` : person.firstname,
          _attr: {
            href: `/profile/${person.key}`
          }
        }
      }),
      '[name=contributors]': {
        _value: data.contributors
      },
      '#available-languages': availableLanguages.length
        ? `Currently available in: ${availableLanguages}`
        : '',
      '[name=title]': {
        _value: data.title
      },
      '.title': title,
      '#submit': action,
      '#submit-fork': {
        _text: latest.submission ? 'Withdraw submission' : 'Submit to originator',
        _class: {
          hidden: !data.original || latest.updated === latest.created
        }
      },
      '#show-preview': {
        _attr: {
          href: `/artwork/${this.key}`
        }
      },
      '#chat': {
        _class: {
          hidden: !data.original
        },
        label: `Chat with ${collaborators[0].firstname || collaborators[0].lastname || collaborators[0].owner.key}`
      }
    })
    var frames = (this.data.frames || [])
    frames.forEach((frame, i) => {
      frame.index = i
    })
    patch(this.qs('#frames'), {
      key: 'key',
      states: frames,
      createElement: () => document.createElement('x-artwork-edit-frames-single')
    })
  }

  onchange (evt) {
    var target = evt.target
    var property = target.name
    var value = target.value
    if (property === 'language') {
      this.languages.language = value
      if (this.create) {
        var localized = this.data.i18n && this.data.i18n[value]
        this.data.title = localized ? localized.title : ''
      } else {
        delete this.data.title
        this.artwork.languages = [value]
        this.artwork.languages.exact = true
        this.artwork.denormalize(2)
      }
      this.data.frames.forEach(frame => {
        localized = frame.i18n && frame.i18n[value]
        frame.caption = localized ? localized.caption : ''
      })
      this.render()
      return
    }
    this.patch = this.patch || {}
    var frameKey = evt.frameKey
    if (frameKey) {
      var frame = this.data.frames.find(frame => frame.key === frameKey)
      if (property === 'image') {
        if (frame.image && frame.image.key) {
          this.filesToDelete.push(frame.image.key)
        }
      } else if (property === 'caption') {
        var localizedKey = this.seti18nProperty(frame, property, value)
        this.patch[`frames/${frameKey}/i18n/${this.language}`] = localizedKey || null
        if (Object.keys(frame).length === 1) {
          delete this.patch[`frames/${frameKey}/artwork`]
        } else {
          this.patch[`frames/${frameKey}/artwork`] = this.key
        }
      } else {
        this.patch[`frames/${frameKey}/${property}`] = frame[property] = value
      }
    } else if (property === 'title') {
      localizedKey = this.seti18nProperty(this.data, property, value)
      this.patch[`artwork/${this.key}/i18n/${this.language}`] = localizedKey || null
    } else {
      this.patch[`artwork/${this.key}/${property}`] = this.data[property] = value
    }
  }

  seti18nProperty (object, property, value) {
    var language = this.language
    var localized = object.i18n && object.i18n[language]
    var localizedKey = localized ? localized.key : app.database.create()
    object.i18n = object.i18n || {}
    object.i18n[language] = object.i18n[language] || { key: localizedKey }
    if (value) {
      this.patch[`i18n/${localizedKey}/artwork`] = this.key
      this.patch[`i18n/${localizedKey}/${property}`] = value
      object.i18n[language][property] = object[property] = value
      return localizedKey
    } else {
      delete object[property]
      delete object.i18n[language][property]
      if (Object.keys(object.i18n[language]).length < 2) {
        delete object.i18n[language]
        delete this.patch[`i18n/${localizedKey}/artwork`]
        delete this.patch[`i18n/${localizedKey}/${property}`]
        this.patch[`i18n/${localizedKey}`] = null
      } else {
        this.patch[`i18n/${localizedKey}/${property}`] = null
      }
    }
  }

  onaddFrame () {
    this.data.frames = this.data.frames || []
    var frame = {
      key: app.database.create()
    }
    this.data.frames.push(frame)
    this.patch = this.patch || {}
    this.patch[`artwork/${this.key}/frames/${frame.key}`] = Date.now()
    this.render()
  }

  onremoveFrame (evt) {
    var deletedFrameKey = evt.target.state.key
    this.patch = this.patch || {}
    this.data.frames = this.data.frames.filter(frame => {
      if (frame.key === deletedFrameKey) {
        if (frame.image && frame.image.key) {
          this.filesToDelete.push(frame.image.key)
        }
        for (var language in frame.i18n) {
          var localizedKey = frame.i18n[language].key
          delete this.patch[`frames/${deletedFrameKey}/i18n/${language}`]
          delete this.patch[`i18n/${localizedKey}/artwork`]
          delete this.patch[`i18n/${localizedKey}/caption`]
          this.patch[`i18n/${localizedKey}`] = null
        }
        return false
      } else {
        return true
      }
    })
    delete this.patch[`frames/${deletedFrameKey}/artwork`]
    delete this.patch[`frames/${deletedFrameKey}/image`]
    this.patch[`frames/${deletedFrameKey}`] = null
    this.patch[`artwork/${this.key}/frames/${deletedFrameKey}`] = null
    this.render()
  }

  onreorder (evt) {
    this.patch = this.patch || {}
    var frameKey = evt.target.state.key
    var newIndex = evt.order
    var frames = frames = Array.from(this.qs('#frames').children)
    if (this.artwork) {
      Object.assign(
        this.patch,
        this.artwork.children.frames.reorder(frameKey, newIndex)
      )
      this.data.frames = frames.map(frame => frame.state)
    } else {
      var now = Date.now()
      this.data.frames = frames.map(frame => {
        var key = `artwork/${this.key}/frames/${frame.state.key}`
        if (this.patch[key] !== undefined) {
          this.patch[key] = now++
        }
        return frame.state
      })
    }
    app.emit('change')
  }

  submit () {
    if (!this.patch) {
      app.error('No changes')
      return
    }
    var availableLanguages = Object.keys(this.availableLanguages)
    if (availableLanguages.length < 2) {
      if (availableLanguages.length === 0 ||
          !this.data.i18n[availableLanguages[0]].title) {
        app.error('Missing title')
        return
      }
    }
    if (this.busy) {
      app.log('Please wait...')
      return
    } else {
      this.busy = true
    }
    var data = this.data
    var patch = this.patch
    var now = firebase.database.ServerValue.TIMESTAMP
    var q = queue()
    // base data
    if (this.create) {
      patch[`artwork/${this.key}/created`] = now
      patch[`artwork/${this.key}/updated`] = now
      patch[`artwork/${this.key}/owner`] = app.auth.uid
      patch[`artwork/${this.key}/collaborators`] = { [app.auth.uid]: now }
      patch[`drafts/${this.key}`] = now
      patch[`users/${app.auth.uid}/artwork/${this.key}`] = now
    } else {
      patch[`artwork/${this.key}/updated`] = now
    }
    // tags
    var prefix = data.published ? 'p' : 'd'
    var previousTags = (data.tags ? data.tags.split(',') : []).sort()
    var currentTags = this.tagger.tags.slice().sort()
    var previousCombos = combinations(previousTags)
    previousTags.forEach(tag => {
      if (!currentTags.find(t => t === tag)) {
        previousCombos.forEach(combo => {
          if (combo.find(tt => tt === tag)) {
            patch[`search/${prefix}${sep}${combo.join(sep)}/${this.key}`] = null
          }
        })
      }
    })
    var currentCombos = combinations(currentTags)
    currentTags.forEach(tag => {
      if (!previousTags.find(t => t === tag)) {
        currentCombos = currentCombos.filter(combo => {
          combo = combo.join(sep)
          if (!previousCombos.find(c => c.join(sep) === combo)) {
            patch[`search/${prefix}${sep}${combo}/${this.key}`] = now
            return false
          }
        })
      }
    })
    patch[`artwork/${this.key}/tags`] = currentTags.join(',')
    // file uploads
    var uploads = []
    var thumbnail = null
    this.qsa('x-artwork-edit-frames-single').forEach((frame, i) => {
      if (!frame.state.workingImage) {
        if (i === 0 && frame.state.image) {
          thumbnail = frame.state.image.key
        }
        return
      }
      var frameKey = frame.state.key
      q.push(cb => {
        var key = app.database.create()
        thumbnail = thumbnail || key
        var type = null
        var sizes = {}
        var q2 = queue()
        frame.files.forEach((file, i) => {
          type = file.type
          q2.push(cb2 => {
            var customMetadata = {
              owner: data.original
                ? data.collaborators[0].key
                : app.auth.uid
            }
            if (data.original) {
              customMetadata.contributor = app.auth.uid
            }
            uploads.push(
              uploadFile(`${key}-${i}`, file, customMetadata, (err, url) => {
                if (err) return cb2(err)
                sizes[i] = url
                cb2()
              })
            )
          })
        })
        q2.start(err => {
          if (err) {
            app.error(err.message)
          } else {
            patch[`frames/${frameKey}/artwork`] = this.key
            patch[`frames/${frameKey}/image`] = key
            patch[`files/${key}`] = {
              type,
              sizes,
              references: 1
            }
          }
          cb()
        })
      })
    })
    // progress
    if (q.length) {
      var statusInterval = setInterval(() => {
        var total = uploads.reduce((acc, upload) => acc + upload.meta.size, 0)
        var sent = uploads.reduce((acc, upload) => acc + upload.sent, 0)
        app.log(`${Math.floor(sent / total * 100)}% uploaded...`, {
          update: `.log-${this.key}`,
          classList: [ `log-${this.key}` ]
        })
      }, 1000)
    }
    // file removals
    var filesToDelete = []
    if (!this.create) {
      delete this.artwork.cache
      var artwork = this.artwork.denormalize()
      var frames = artwork.frames || []
      this.filesToDelete.forEach(fileKey => {
        var frame = frames.find(frame => frame.image && frame.image.key === fileKey)
        deleteImage(frame.image, patch, filesToDelete)
      })
    }
    app.log(this.create
      ? 'Creating artwork...'
      : 'Updating artwork...')
    q.start(err => {
      delete this.busy
      clearInterval(statusInterval)
      if (err) {
        return app.error(err.message)
      }
      var backup = this.data
      delete this.data
      // set thumbnail
      if (thumbnail) {
        patch[`artwork/${this.key}/thumb`] = thumbnail
      }
      // do write
      app.database.write(patch, err => {
        if (err) {
          delete this.busy
          this.data = backup
          app.error(err.message)
          return
        }
        deleteImages(filesToDelete, () => {
          delete this.busy
          this.patch = {}
          this.filesToDelete = []
          if (this.create) {
            app.navigate(`/artwork/${this.key}`)
            app.log('Artwork created successfully')
          } else {
            if (!backup.original) {
              app.navigate(`/artwork/${this.key}`)
            } else {
              this.render()
            }
            app.log('Artwork updated successfully')
          }
        })
      })
    })
  }

  ondelete () {
    if (this.busy) {
      app.log('Please wait...')
      return
    } else {
      this.busy = true
    }
    if (process.env.NODE_ENV !== 'testing' && !window.confirm('Are you sure? This cannot be undone.')) {
      delete this.busy
      return
    }
    deleteArtwork(this.key, err => {
      delete this.busy
      if (err) {
        return app.error(err.message)
      }
      app.navigate('/')
      app.log('Artwork deleted')
    })
  }

  onsubmitFork () {
    if (this.busy) {
      app.log('Please wait...')
      return
    } else {
      this.busy = true
    }
    var submitting = !this.artwork.data.submission
    app.database.write({
      [`artwork/${this.key}/submission`]: submitting
        ? { date: firebase.database.ServerValue.TIMESTAMP }
        : null
    }, err => {
      delete this.busy
      if (err) {
        return app.error(err.message)
      }
      this.render()
      app.log(submitting
        ? 'Changes submitted successfully'
        : 'Submission withdrawn successfully')
    })
  }
})
