import Page from '../page'
import hg from 'hyperglue2'
import { deleteArtwork } from '../artwork-delete'
import combinations from 'combinations'
import queue from 'queue'
import {
  languages,
  getAvailableLanguages,
  getClosestLanguage
} from '../languages'
import '../chat'

var sep = '􏿿'

customElements.define('x-artwork-single', class extends Page {
  constructor () {
    super()
    this.bind(
      'render',
      'onaction1',
      'onaction2',
      'onpublish'
    )
  }

  get availableLanguages () {
    return getAvailableLanguages(this.artwork.denormalize())
  }

  connectedCallback () {
    super.connectedCallback()
    this.key = app.uri.pathname.split('/')[2]
    this.innerHTML = `<div class=header>
  <x-back></x-back>
</div>
<div class=scroller>
  <div class=content>
    <h1 class=title></h1>
    <div id=collaborators>
      <a id=person class=light></a>
      <div id=copy-date></div>
    </div>
    <div id=languages-select class=form>
      <select name=language>
        <option></option>
      </select>
    </div>
    <div id=collaborations class=form>
      <label>Submissions</label>
      <div class=index>
        <a id=submission class=green></a>
      </div>
    </div>
    <div id=tags>
      <div class=tag></div>
    </div>
    <div id=frames>
      <div id=frame>
        <div id=center>
          <div id=image class=square>
            <img>
          </div>
          <div id=caption class=text></div>
          <div id=page-number></div>
        </div>
      </div>
    </div>
    <div class=link-group>
      <a id=show-original class=button>Show original</a>
    </div>
    <div class=button-group>
      <button id=print>Print</button>
      <button id=action1></button>
      <button id=action2></button>
      <button id=publish></button>
    </div>
    <div id=chat class=form>
      <label>Chat with collaborator</label>
      <x-chat></x-chat>
    </div>
  </div>
</div>
<x-loader></x-loader>`
    this.chat = this.qs('x-chat')
    this.qs('#action1').on('click', this.onaction1)
    this.qs('#action2').on('click', this.onaction2)
    this.qs('#publish').on('click', this.onpublish)
    this.qs('#print').on('click', () => {
      this.print = true
      this.render()
      if (this.imagesLoading > 0) {
        app.log('Downloading high resolution images, please wait')
        this.once('allimagesloaded', () => {
          setTimeout(() => window.print(), 50)
        })
      } else {
        setTimeout(() => window.print(), 50)
      }
    })
    this.qs('#languages-select').on('change', evt => {
      this.language = evt.target.value
      this.artwork.languages = [this.language]
      this.artwork.denormalize(false)
    })
    app.on('change', this.render)
  }

  disconnectedCallback () {
    app.off('change', this.render)
    this.chat.disconnectedCallback()
    if (this.artwork) {
      app.database.unwatch(this.artwork)
    }
  }

  render () {
    if (this.busy) return
    if (!this.artwork) {
      this.artwork = app.database.watch(this.key, {
        prefix: 'artwork',
        link: {
          'i18n/*': {
            prefix: 'i18n'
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
          collaborators: {
            type: 'list',
            each: {
              prefix: 'profiles'
            }
          },
          original: {
            prefix: 'artwork'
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
    if (this.artwork.notFound) {
      this.classList.add('not-found')
      return
    }
    var user = app.user ? app.user.denormalize() : {}
    var artwork = this.artwork.data
    if (artwork.original && !artwork.submission && (!app.auth || app.auth.uid !== artwork.owner)) {
      app.wantsBack = true
      app.navigate(`/artwork/${artwork.original}`, true)
      return
    }
    var isOwner = app.auth && app.auth.uid === artwork.owner
    var link = this.artwork.link
    if (isOwner && !link.forks) {
      link.forks = {
        type: 'list',
        each: {
          prefix: 'artwork',
          link: {
            owner: {
              prefix: 'profiles'
            }
          }
        }
      }
      this.artwork.link = link
    }
    if (app.database.loading) return
    artwork = this.artwork.denormalize()
    var isOwnerOfOriginal = artwork.original && app.auth && app.auth.uid === artwork.original.owner
    if (isOwnerOfOriginal && !artwork.submission.seen) {
      app.database.write({
        [`artwork/${this.key}/submission/seen`]: true
      }, err => {
        if (err) console.error(err)
      })
    }
    var isOwnerOfFork = !artwork.original && (user.artwork || []).find(work => work.original === this.key)
    var action1 = 'Suggest changes or translate'
    var action2 = null
    if (isOwner) {
      action1 = 'Edit or translate'
      if (artwork.original && artwork.original.updated > artwork.created) {
        action2 = 'Sync'
      }
      if (artwork.original && !this.chat.artwork) {
        this.chat.artwork = this.artwork
        this.chat.activate()
      }
    } else if (isOwnerOfOriginal) {
      action1 = 'Accept changes'
      if (!this.chat.artwork) {
        this.chat.artwork = this.artwork
        this.chat.activate()
      }
    } else if (isOwnerOfFork) {
      action1 = 'Go to my version'
    }
    var tags = artwork.tags ? artwork.tags.split(',') : []
    var frames = artwork.frames || []
    var collaborators = artwork.collaborators || []
    var copyDate = this.qs('#copy-date')
    var firstCollaborator = collaborators[0]
    var lastCollaborator = collaborators[collaborators.length - 1]
    var forks = isOwner ? (artwork.forks || []).filter(fork => fork.submission) : []
    var availableLanguages = this.availableLanguages
    var availableLanguagesArray = Object.keys(availableLanguages)
    if (!this.language) {
      var preferredLanguage = app.languages[0]
      if (availableLanguages[preferredLanguage]) {
        this.language = preferredLanguage
      } else {
        this.language = getClosestLanguage(app.languages, artwork)
      }
    }
    hg(this, {
      'x-loader': {
        _prop: {
          loaded: true
        }
      },
      '.title': artwork.title,
      '#collaborators #person': collaborators.map(person => {
        return {
          _text: person.lastname ? `${person.firstname} ${person.lastname}` : person.firstname,
          _attr: {
            href: `/profile/${person.key}`
          }
        }
      }),
      '#languages-select': {
        _class: {
          hidden: availableLanguagesArray.length === 1
        },
        option: availableLanguagesArray.map(code => {
          return {
            _text: languages[code],
            _attr: {
              value: code
            },
            _prop: {
              selected: code === this.language
            }
          }
        })
      },
      '#collaborations #submission': forks.map(fork => {
        var owner = (fork.owner.lastname ? `${fork.owner.firstname} ${fork.owner.lastname}` : fork.owner.firstname) || ''
        return {
          _text: `By ${owner} on ${new Date(fork.submission.date).toLocaleString()}`,
          _attr: {
            href: `/artwork/${fork.key}`
          }
        }
      }),
      '#tags .tag': tags.map(tag => `#${tag}`),
      '#frame': frames.map((frame, i) => {
        var desiredSize = this.print ? 2 : 1
        var image = frame.image && frame.image.sizes && (frame.image.sizes[desiredSize] || frame.image.sizes[0])
        return {
          '#caption': frame.caption,
          '#image': {
            _class: {
              empty: !frame.image
            },
            _attr: {
              style: image ? `background-image:url('${image}');` : null
            },
            img: {
              _attr: {
                src: image || null
              }
            }
          },
          '#page-number': `Page ${i + 1} / ${frames.length}`
        }
      }),
      '#show-original': {
        _class: {
          hidden: !artwork.original
        },
        _attr: {
          href: artwork.original ? `/artwork/${artwork.original.key}` : null
        }
      },
      '#action1': {
        _text: action1 || '',
        _class: {
          hidden: !action1,
          green: action1 === 'Accept changes'
        }
      },
      '#action2': {
        _text: action2 || '',
        _class: {
          hidden: !action2
        }
      },
      '#publish': {
        _text: artwork.published ? 'Unpublish' : 'Publish',
        _class: {
          hidden: !isOwner || artwork.original
        }
      },
      '#collaborations': {
        _class: {
          hidden: forks.length === 0
        }
      },
      '#chat': {
        _class: {
          hidden: !artwork.original || !artwork.submission || !isOwnerOfOriginal && !isOwner
        },
        label: isOwnerOfOriginal
          ? `Chat with ${lastCollaborator.firstname || lastCollaborator.lastname || lastCollaborator.key}`
          : `Chat with ${firstCollaborator.firstname || firstCollaborator.lastname || firstCollaborator.owner.key}`
      }
    })
    var imgs = this.qsa('#frame img')
    this.imagesLoading = imgs.length
    imgs.forEach(img => {
      if (!isNaN(img.naturalWidth) && img.naturalWidth > 0) {
        if (img.naturalWidth < img.naturalHeight) {
          img.classList.add('portrait')
        }
        this.imagesLoading--
      } else {
        img.onload = () => {
          if (img.naturalWidth < img.naturalHeight) {
            img.classList.add('portrait')
          }
          if (--this.imagesLoading === 0) {
            this.emit('allimagesloaded')
          }
        }
      }
    })
    if (this.imagesLoading === 0) {
      this.emit('allimagesloaded')
    }
    copyDate.textContent = new Date().getFullYear()
    this.qs('#collaborators').appendChild(copyDate)
  }

  onaction1 (evt) {
    switch (evt.target.textContent) {
      case 'Edit or translate':
        app.navigate(`/artwork/${this.key}/edit`)
        break
      case 'Go to my version':
        var artwork = app.user.denormalize().artwork || []
        var fork = artwork.find(work => work.original === this.key)
        app.navigate(`/artwork/${fork.key}`)
        break
      case 'Accept changes':
        this.merge()
        break
      case 'Suggest changes or translate':
        this.fork()
        break
    }
  }

  onaction2 () {
    this.sync()
  }

  fork (sync) {
    if (!app.auth) {
      app.log('To collaborate you must sign in first')
      app.navigate(`/signin?redirect=${app.uri.pathname}`, true)
      return
    }
    if (this.busy) {
      app.log('Operation in progress, please wait')
      return
    } else {
      this.busy = true
    }
    var original = app.database.read(sync || this.artwork.key, {
      prefix: 'artwork',
      link: {
        'i18n/*': {
          prefix: 'i18n'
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
        }
      }
    }, (err, data) => {
      if (err) {
        delete this.busy
        return app.error(err.message)
      }
      var forkKey = app.database.create()
      var now = firebase.database.ServerValue.TIMESTAMP
      var inc = 0
      var patch = {}
      patch[`users/${app.auth.uid}/artwork/${forkKey}`] = now
      patch[`artwork/${original.key}/forks/${forkKey}`] = now
      patch[`artwork/${forkKey}/original`] = original.key
      patch[`artwork/${forkKey}/created`] = now
      patch[`artwork/${forkKey}/updated`] = now
      patch[`artwork/${forkKey}/owner`] = app.auth.uid
      patch[`artwork/${forkKey}/originalOwner`] = data.owner
      patch[`artwork/${forkKey}/tags`] = data.tags
      // i18n
      for (var language in data.i18n) {
        var i18nKey = app.database.create()
        patch[`i18n/${i18nKey}`] = Object.assign(data.i18n[language], { artwork: forkKey })
        patch[`artwork/${forkKey}/i18n/${language}`] = i18nKey
      }
      // collaborators
      var collaborators = patch[`artwork/${forkKey}/collaborators`] = {}
      for (var key in data.collaborators) {
        collaborators[key] = inc++
      }
      collaborators[app.auth.uid] = inc
      // frames
      if (data.frames) {
        var frames = patch[`artwork/${forkKey}/frames`] = {}
        data.frames.forEach(frame => {
          var frameKey = app.database.create()
          var copy = patch[`frames/${frameKey}`] = { i18n: {}, artwork: forkKey }
          for (language in frame.i18n) {
            i18nKey = app.database.create()
            copy.i18n[language] = i18nKey
            patch[`i18n/${i18nKey}`] = Object.assign(frame.i18n[language], { artwork: forkKey })
          }
          if (frame.image) {
            copy.image = frame.image.key
            patch[`files/${frame.image.key}/references`] = frame.image.references + 1
          }
          frames[frameKey] = inc++
        })
      }
      app.database.write(patch, err => {
        delete this.busy
        if (err) {
          return app.error(err.message)
        }
        if (sync) {
          app.database.unwatch(this.artwork)
          delete this.artwork
          this.key = forkKey
          app.wantsReuse = true
          app.navigate(`/artwork/${forkKey}`, true)
          app.log('Artwork synced successfully')
        } else {
          app.navigate(`/artwork/${forkKey}/edit`)
          app.log('Artwork copied successfully')
        }
      })
    })
  }

  sync () {
    if (this.busy) {
      app.log('Operation in progress, please wait')
      return
    } else {
      this.busy = true
    }
    var prompt = 'Any changes you\'ve made to your copy will be lost, are you sure?'
    if (process.env.NODE_ENV !== 'testing' && !window.confirm(prompt)) {
      delete this.busy
      return
    }
    var original = this.artwork.denormalize().original.key
    deleteArtwork(this.key, err => {
      if (err) {
        app.error(err.message)
        return
      }
      app.database.unwatch(this.artwork)
      delete this.busy
      this.fork(original)
    })
  }

  merge () {
    if (this.busy) {
      app.log('Operation in progress, please wait')
      return
    } else {
      this.busy = true
    }
    var prompt = `Are you sure? This will overwrite your post with the collaborator's changes.`
    var availableLanguages = Object.keys(this.availableLanguages)
    if (availableLanguages.length > 1) {
      availableLanguages = availableLanguages.map(code => languages[code])
      prompt = `This post is available in ${availableLanguages.length} languages: (${availableLanguages.join(', ')}), have you reviewed them all?`
    }
    if (process.env.NODE_ENV !== 'testing' && !window.confirm(prompt)) {
      delete this.busy
      return
    } else {
      app.log('Merging changes, please wait...')
    }
    var artwork = this.artwork.denormalize()
    var original = artwork.original
    var data = this.artwork.data
    var now = firebase.database.ServerValue.TIMESTAMP
    var patch = {}
    patch[`artwork/${data.original}/forks/${this.key}`] = null
    patch[`artwork/${this.key}/original`] = null
    patch[`artwork/${this.key}/submission`] = null
    patch[`artwork/${this.key}/originalOwner`] = null
    patch[`artwork/${this.key}/owner`] = app.auth.uid
    patch[`users/${app.auth.uid}/artwork/${this.key}`] = now
    for (var key in data.collaborators) {
      if (original.published) {
        patch[`profiles/${key}/artwork/${this.key}`] = now
      }
    }
    var prefix = original.published ? 'p' : 'd'
    var tags = (data.tags ? data.tags.split(',') : []).sort()
    var combos = combinations(tags)
    combos.forEach(combo => {
      patch[`search/${prefix}${sep}${combo.join(sep)}/${this.key}`] = now
    })
    patch[`artwork/${this.key}/chat`] = null
    if (this.artwork.children.chat) {
      Object.assign(
        patch,
        this.artwork.children.chat.delete()
      )
    }
    if (original.published) {
      patch[`published/${this.key}`] = original.published
    } else {
      patch[`drafts/${this.key}`] = now
    }
    var q = queue()
    artwork.frames.forEach(frame => {
      var image = frame.image
      if (image) {
        var sizes = Object.keys(image.sizes || {})
        sizes.forEach((size, i) => {
          q.push(cb => {
            app.firebase.storage().ref(`${image.key}-${i}`).updateMetadata({
              customMetadata: {
                contributor: null
              }
            })
              .then(() => cb())
              .catch(cb)
          })
        })
      }
    })
    q.start(err => {
      if (err) {
        delete this.busy
        app.error(err.message)
        return
      }
      app.database.write(patch, err => {
        if (err) {
          delete this.busy
          app.error(err.message)
          return
        }
        deleteArtwork(data.original, err => {
          delete this.busy
          if (err) {
            app.error(err.message)
            return
          }
          app.log('Changes merged successfully')
          this.render()
        })
      })
    })
  }

  onpublish () {
    if (this.busy) {
      app.log('Please wait...')
      return
    } else {
      this.busy = true
    }
    var data = this.artwork.data
    var now = firebase.database.ServerValue.TIMESTAMP
    var publishing = !data.published
    var patch = {}
    patch[`drafts/${this.key}`] = publishing ? null : now
    patch[`published/${this.key}`] = publishing ? now : null
    patch[`artwork/${this.key}/published`] = publishing ? now : null
    for (var key in data.collaborators) {
      patch[`profiles/${key}/artwork/${this.key}`] = publishing ? now : null
    }
    var oldPrefix = publishing ? 'd' : 'p'
    var newPrefix = publishing ? 'p' : 'd'
    var previousTags = (data.tags ? data.tags.split(',') : []).sort()
    var previousCombos = combinations(previousTags)
    previousCombos.forEach(combo => {
      patch[`search/${oldPrefix}${sep}${combo.join(sep)}/${this.key}`] = null
      patch[`search/${newPrefix}${sep}${combo.join(sep)}/${this.key}`] = now
    })
    app.database.write(patch, err => {
      delete this.busy
      if (err) {
        return app.error(err.message)
      }
      this.render()
      app.log(publishing
        ? 'Artwork published succesfully'
        : 'Artwork unpublished succesfully')
    })
  }
})
