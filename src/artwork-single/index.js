import Page from '../page'
import hg from 'hyperglue2'
import md from '../md'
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
      'render'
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
      <button id=fork></button>
      <button id=edit>Edit or translate</button>
      <button id=sync>Sync</button>
      <button id=merge class=green>Accept changes</button>
      <button id=publish></button>
      <div id=social>
        <a id=facebook target=_blank><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 75 75"><path d="M37.5 0A37.5 37.5 0 1 0 75 37.5 37.5 37.5 0 0 0 37.5 0zm7.91 26.562h-4.764a1.08 1.08 0 0 0-1.19 1.19v3.574h5.954l-1.19 7.146h-4.766v16.675H32.34V38.472h-3.605v-7.146h3.606V26.61c0-.933-.182-7.2 7.586-7.2h5.485z"/></svg></a>
        <a id=twitter target=_blank><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 75 75"><path d="M37.5 0A37.5 37.5 0 1 0 75 37.5 37.5 37.5 0 0 0 37.5 0zm16.1 31.613c.013.33.02.664.02 1 0 10.194-7.566 21.946-21.4 21.946a20.943 20.943 0 0 1-11.533-3.46 15.054 15.054 0 0 0 1.795.105 14.853 14.853 0 0 0 9.342-3.3 7.55 7.55 0 0 1-7.024-5.362 7.314 7.314 0 0 0 1.416.137 7.173 7.173 0 0 0 1.984-.27 7.67 7.67 0 0 1-6.037-7.563v-.095a7.385 7.385 0 0 0 3.41.962 7.764 7.764 0 0 1-3.348-6.42 7.854 7.854 0 0 1 1.018-3.882 21.18 21.18 0 0 0 15.506 8.062 7.868 7.868 0 0 1-.196-1.757A7.62 7.62 0 0 1 46.07 24a7.418 7.418 0 0 1 5.49 2.434 14.817 14.817 0 0 0 4.78-1.87 7.7 7.7 0 0 1-3.307 4.267 14.7 14.7 0 0 0 4.32-1.212 15.442 15.442 0 0 1-3.753 3.996z"/></svg></a>
        <a id=pinterest target=_blank><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 75 75"><path d="M37.5 0A37.5 37.5 0 1 0 75 37.5 37.5 37.5 0 0 0 37.5 0zM41 46.47a6.812 6.812 0 0 1-5.52-3.13s-1.31 5.037-1.587 6.01a23.194 23.194 0 0 1-4.083 7.15.3.3 0 0 1-.538-.124 43.79 43.79 0 0 1 .07-8.307c.217-1.816 2.904-11.913 2.904-11.913a9.2 9.2 0 0 1-.628-3.46c0-3.24 1.48-5.26 4.264-5.26 2.237 0 3.347 1.094 3.347 2.883 0 2-1.617 4.99-2.3 7.76a3.71 3.71 0 0 0 3.57 4.583c4.28 0 7.16-5.69 7.16-12 0-4.79-3.33-8.378-9.4-8.378-6.85 0-11.12 4.945-11.12 10.47a6.182 6.182 0 0 0 1.49 4.286 1.037 1.037 0 0 1 .325 1.22c-.11.4-.358 1.37-.462 1.755a.783.783 0 0 1-1.13.55c-3.156-1.25-4.5-4.594-4.5-8.355 0-6.21 5.29-13.656 16.02-13.656 8.626 0 14.187 6.038 14.187 12.522 0 8.58-4.813 15.393-12.07 15.393z"/></svg></a>
        <a id=email target=_blank><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 75 75"><path d="M37.5 0A37.5 37.5 0 1 0 75 37.5 37.5 37.5 0 0 0 37.5 0zM26.374 23.485h22.21a7.144 7.144 0 0 1 3.665 1.078c-.045.043-.088.043-.13.086L38.1 36.29l-.043.043a.807.807 0 0 1-1.12 0l-.044-.043L22.88 24.65a.327.327 0 0 0-.17-.087 6.758 6.758 0 0 1 3.664-1.078zm29.152 21.13a6.92 6.92 0 0 1-6.9 6.9H26.374a6.92 6.92 0 0 1-6.9-6.9v-14.23a6.92 6.92 0 0 1 .906-3.408 1.99 1.99 0 0 0 .3.3l13.974 11.646A4.194 4.194 0 0 0 37.5 40a4.414 4.414 0 0 0 2.846-1.078L54.318 27.28a1.007 1.007 0 0 0 .3-.3 6.92 6.92 0 0 1 .906 3.407z"/></svg></a>
        <a id=whatsapp class=mobile target=_blank><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 75 75"><path d="M37.5 0A37.5 37.5 0 1 0 75 37.5 37.5 37.5 0 0 0 37.5 0zm.727 54.163a17.592 17.592 0 0 1-8.648-2.27l-9.08 2.27 2.27-9.083a17.713 17.713 0 1 1 15.455 9.083z"/><path d="M46.783 39.77c-.436-.217-2.583-1.263-2.98-1.406s-.692-.217-.983.217-1.126 1.4-1.38 1.694-.51.325-.946.108a11.92 11.92 0 0 1-3.506-2.143 12.962 12.962 0 0 1-2.426-2.99c-.254-.434-.028-.667.192-.88.2-.196.436-.507.653-.76a2.886 2.886 0 0 0 .436-.72.785.785 0 0 0-.037-.757c-.11-.215-.98-2.34-1.343-3.206s-1.528-.757-1.82-.757a2.036 2.036 0 0 0-1.162.54 4.62 4.62 0 0 0-1.524 3.6 8.333 8.333 0 0 0 1.782 4.465c.217.29 3.26 4.743 7.672 6.523 4.138 1.666 5.068 1.516 5.908 1.23a4.006 4.006 0 0 0 2.047-2.2 3.592 3.592 0 0 0 .254-2.054c-.113-.18-.404-.29-.838-.504z"/></svg></a>
        <a id=sms class=mobile target=_blank><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 75 75"><path d="M37.5 0A37.5 37.5 0 1 0 75 37.5 37.5 37.5 0 0 0 37.5 0zm16.885 48.092H37.893l-12.12 7.72v-7.72h-5.158V24.64h33.77z"/><path d="M27.395 39.01a2.513 2.513 0 0 1-1.02-.228 4.113 4.113 0 0 1-1.045-.7l-1.008 1.9A5.448 5.448 0 0 0 27.5 41a4.6 4.6 0 0 0 1.482-.222 3.147 3.147 0 0 0 1.1-.624 2.62 2.62 0 0 0 .685-.966 3.253 3.253 0 0 0 .233-1.26 2.535 2.535 0 0 0-.533-1.674 3.635 3.635 0 0 0-1.687-1.026c-.192-.064-.386-.124-.582-.18a3.192 3.192 0 0 1-.528-.2 1.276 1.276 0 0 1-.378-.27.562.562 0 0 1-.144-.4.672.672 0 0 1 .288-.564 1.2 1.2 0 0 1 .744-.216 2.045 2.045 0 0 1 .744.15 2.9 2.9 0 0 1 .768.462l.936-1.836a6.176 6.176 0 0 0-1.4-.546 5.7 5.7 0 0 0-1.4-.186 3.718 3.718 0 0 0-1.3.216 2.786 2.786 0 0 0-.984.606 2.724 2.724 0 0 0-.624.936 3.218 3.218 0 0 0-.222 1.218 2.574 2.574 0 0 0 .21 1.11 2.152 2.152 0 0 0 .552.726 2.83 2.83 0 0 0 .78.462q.438.174.894.318c.256.088.475.168.654.24a1.933 1.933 0 0 1 .438.234.768.768 0 0 1 .24.276.814.814 0 0 1 .07.354.8.8 0 0 1-.28.6 1.216 1.216 0 0 1-.86.272zm7.8-3.468l2.03 5.208h.933l2.136-5.208.78 5.208h2.34l-1.536-9.048H39.55l-1.8 4.824-1.81-4.824h-2.33l-1.536 9.048h2.34l.78-5.208m12.372 3.468a2.513 2.513 0 0 1-1.02-.228 4.113 4.113 0 0 1-1.045-.7l-1.006 1.9A5.448 5.448 0 0 0 47.674 41a4.6 4.6 0 0 0 1.482-.222 3.147 3.147 0 0 0 1.1-.624 2.62 2.62 0 0 0 .685-.966 3.253 3.253 0 0 0 .235-1.26 2.535 2.535 0 0 0-.533-1.674 3.635 3.635 0 0 0-1.686-1.026c-.192-.064-.386-.124-.582-.18a3.192 3.192 0 0 1-.528-.2 1.276 1.276 0 0 1-.378-.27.562.562 0 0 1-.144-.4.672.672 0 0 1 .288-.564 1.2 1.2 0 0 1 .744-.216 2.045 2.045 0 0 1 .744.15 2.9 2.9 0 0 1 .768.462l.936-1.836a6.176 6.176 0 0 0-1.4-.546A5.7 5.7 0 0 0 48 31.45a3.718 3.718 0 0 0-1.3.216 2.786 2.786 0 0 0-.984.606 2.724 2.724 0 0 0-.624.936 3.218 3.218 0 0 0-.222 1.218 2.574 2.574 0 0 0 .21 1.11 2.152 2.152 0 0 0 .552.726 2.83 2.83 0 0 0 .78.462q.438.174.894.318c.256.088.475.168.654.24a1.933 1.933 0 0 1 .438.234.768.768 0 0 1 .24.276.814.814 0 0 1 .07.354.8.8 0 0 1-.28.6 1.216 1.216 0 0 1-.862.264z"/></svg></a>
      </div>
    </div>
    <div id=chat class=form>
      <label>Chat with collaborator</label>
      <x-chat></x-chat>
    </div>
  </div>
</div>
<x-loader></x-loader>`
    this.chat = this.qs('x-chat')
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
    this.qs('#edit').on('click', () => {
      app.navigate(`/artwork/${this.key}/edit`)
    })
    this.qs('#fork').on('click', () => {
      if (!app.auth) {
        app.log('Please sign in to collaborate')
        app.navigate(`/signin?redirect=${app.uri.pathname}`, true)
        return
      }
      var artwork = app.user.denormalize().artwork || []
      var fork = artwork.find(work => work.original === this.key)
      if (fork) {
        app.navigate(`/artwork/${fork.key}`)
      } else {
        this.fork()
      }
    })
    this.qs('#sync').on('click', () => this.sync())
    this.qs('#merge').on('click', () => this.merge())
    this.qs('#publish').on('click', () => this.publish())
    this.qs('#languages-select').on('change', evt => {
      evt.stopPropagation()
      this.language = evt.target.value
      this.cacheBehavior = false
      app.navigate(`/artwork/${this.key}?lang=${this.language}`)
    })
    this.qs('#social #sms').on('click', () => {
      if (!app.auth) {
        app.error('You must be signed in to share via SMS')
        return
      }
      var number = window.prompt('Enter a phone number')
      if (!number) return
      app.server.call('artwork.shareSms', number, this.key, (err, number) => {
        if (err) {
          app.error(err.message)
        } else {
          app.log('Post shared successfully to ' + number)
        }
      })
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
    var isFork = !!artwork.original
    if (isFork && !artwork.submission && (!app.auth || app.auth.uid !== artwork.owner)) {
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
    if (app.uri.query.lang) {
      this.artwork.languages = [app.uri.query.lang]
    }
    artwork = this.artwork.denormalize(this.cacheBehavior)
    this.cacheBehavior = 1
    var isOwnerOfOriginal = isFork && app.auth && app.auth.uid === artwork.original.owner
    if (isOwner) {
      if (isFork && !this.chat.artwork) {
        this.chat.artwork = this.artwork
        this.chat.activate()
      }
    } else if (isOwnerOfOriginal) {
      if (!this.chat.artwork) {
        this.chat.artwork = this.artwork
        this.chat.activate()
      }
    }
    if (isOwnerOfOriginal && !artwork.submission.seen) {
      app.database.write({
        [`artwork/${this.key}/submission/seen`]: true
      }, err => {
        if (err) console.error(err)
      })
    }
    var isOwnerOfFork = (user.artwork || []).find(work => work.original === this.key)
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
      var preferredLanguage = app.uri.query.lang || app.languages[0]
      if (availableLanguages[preferredLanguage]) {
        this.language = preferredLanguage
      } else {
        this.language = getClosestLanguage(app.languages, artwork)
      }
    }
    var uriEncodedUrl = encodeURIComponent(app.uri.href)
    var firstImage = frames[0]
    firstImage = firstImage &&
      firstImage.image &&
      firstImage.image.sizes &&
      (firstImage.image.sizes[2] || firstImage.image.sizes[1] || firstImage.image.sizes[0])
    firstImage = firstImage || ''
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
      }).concat((artwork.contributors || '').split(',').filter(name => !!name.trim()).map(name => {
        return {
          _text: name
        }
      })).sort((a, b) => {
          return a._text.split(' ').slice(-1)[0].localeCompare(b._text.split(' ').slice(-1)[0])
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
          '#caption': {
            _html: md(frame.caption)
          },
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
          hidden: !isFork
        },
        _attr: {
          href: isFork ? `/artwork/${artwork.original.key}` : null
        }
      },
      '#edit': {
        _class: {
          hidden: !isOwner && (isFork || !user.admin)
        }
      },
      '#fork': {
        _text: isOwnerOfFork ? 'Go to my version' : 'Suggest changes or translate',
        _class: {
          hidden: isFork || isOwner
        }
      },
      '#sync': {
        _class: {
          hidden: !isFork || !isOwner || artwork.created > artwork.original.updated
        }
      },
      '#merge': {
        _class: {
          hidden: !isOwnerOfOriginal || artwork.created === artwork.updated
        }
      },
      '#publish': {
        _text: artwork.published ? 'Unpublish' : 'Publish',
        _class: {
          hidden: !isOwner || isFork
        }
      },
      '#collaborations': {
        _class: {
          hidden: forks.length === 0
        }
      },
      '#chat': {
        _class: {
          hidden: !isFork || !artwork.submission || !isOwnerOfOriginal && !isOwner
        },
        label: isOwnerOfOriginal
          ? `Chat with ${lastCollaborator.firstname || lastCollaborator.lastname || lastCollaborator.key}`
          : `Chat with ${firstCollaborator.firstname || firstCollaborator.lastname || firstCollaborator.owner.key}`
      },
      '#social': {
        _class: {
          hidden: isFork
        }
      },
      '#facebook': {
        _attr: {
          href: `https://www.facebook.com/sharer/sharer.php?u=${uriEncodedUrl}`
        }
      },
      '#twitter': {
        _attr: {
          href: `https://twitter.com/home?status=${uriEncodedUrl}`
        }
      },
      '#pinterest': {
        _attr: {
          href: `https://pinterest.com/pin/create/button?media=${firstImage}&description=${uriEncodedUrl}`
        }
      },
      '#whatsapp': {
        _attr: {
          href: `whatsapp://send?text=${uriEncodedUrl}`
        }
      },
      '#email': {
        _attr: {
          href: `mailto:?&subject=${artwork.title}&body=${uriEncodedUrl}`
        }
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

  fork (sync) {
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
      patch[`artwork/${forkKey}/contributors`] = data.contributors || null
      patch[`artwork/${forkKey}/thumb`] = data.thumb || null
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
    patch[`artwork/${this.key}/published`] = original.published || null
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

  publish () {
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
        ? 'Artwork published successfully'
        : 'Artwork unpublished successfully')
    })
  }
})
