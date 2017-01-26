import Page from '../page'
import hg from 'hyperglue2'
import patch from 'list-patch'
import plus from '../icons/plus.svg'
import '../artwork-index-row'
import '../tagger'

var sep = '􏿿'
var listOpts = {
  type: 'list',
  reverse: true,
  each: {
    prefix: 'artwork',
    link: {
      thumb: {
        prefix: 'files'
      }
    }
  }
}

customElements.define('x-artwork-index', class extends Page {
  constructor () {
    super()
    this.bind('render')
  }

  connectedCallback () {
    super.connectedCallback()
    this.innerHTML = `<div class=header>
  <a class="create button" href=/artwork/create>${plus}</a>
</div>
<div class="form search"></div>
<div class=scroller>
  <div class=content>
    <div id=index></div>
  </div>
</div>
<div id=mode>
  <button id=published>Published</button>
  <div id=sep></div>
  <button id=drafts>Drafts</button>
</div>
<x-loader></x-loader>`
    this.scroller = this.qs('.scroller')
    this.tagger = document.createElement('x-tagger')
    this.qs('.search').appendChild(this.tagger)
    this.tagger.prefixes = []
    this.tagger.strict = true
    this.tagger.placeholder = 'Search'
    this.tagger.on('change', evt => {
      evt.stopPropagation()
      if (app.database.loading) return
      if (this.tagger.tags.length || app.uri.search) {
        app.search({
          tags: this.tagger.tags.length ? this.tagger.tags.join(',') : null
        })
      }
      var taggerHeight = this.tagger.offsetHeight
      this.scroller.style.top = taggerHeight + 'px'
      this.scroller.style.height = `calc(100% - 3.75rem - ${taggerHeight}px)`
    })
    this.qs('#mode').on('click', evt => {
      if (evt.target.nodeName !== 'BUTTON') return
      if (evt.target.id === 'drafts') {
        app.search({ mode: 'drafts' })
      } else {
        app.search({ mode: null })
      }
    })
    app.on('change', this.render)
    this.render()
  }

  disconnectedCallback () {
    app.off('change', this.render)
    if (this.search) {
      app.database.unwatch(this.search)
    }
    if (this.drafts) {
      app.database.unwatch(this.drafts)
      app.database.unwatch(this.published)
    }
  }

  render () {
    var mode = app.uri.query.mode || 'published'
    var tags = (app.uri.query.tags ? app.uri.query.tags.split(',') : []).sort()
    var currentPrefix = this.tagger.prefixes[0]
    var wantedPrefix = mode[0]
    this.tagger.tags = tags
    if (currentPrefix !== wantedPrefix) {
      this.tagger.prefixes = [ wantedPrefix ]
      this.tagger.clear()
    } else {
      this.tagger.render()
    }
    var searchKey = tags ? wantedPrefix + sep + tags.join(sep) : null
    if (searchKey) {
      if (!this.search || this.search.key !== searchKey) {
        if (this.search) {
          app.database.unwatch(this.search)
        }
        this.search = app.database.watch(searchKey, Object.assign({
          prefix: 'search'
        }, listOpts))
      }
    } else {
      if (this.search) {
        app.database.unwatch(this.search)
      }
    }
    if (!this.drafts) {
      this.drafts = app.database.watch('drafts', listOpts)
      this.published = app.database.watch('published', listOpts)
    }
    if (app.database.loading) return
    var settings = app.settings.denormalize()
    hg(this, {
      'x-loader': {
        _prop: {
          loaded: true
        }
      },
      '.title': settings.title || 'Title',
      '#mode button': {
        _class: {
          hover: false
        }
      },
      [`#mode #${mode}`]: {
        _class: {
          hover: true
        }
      }
    })
    var artwork = tags.length
      ? this.search.denormalize()
      : mode === 'drafts'
        ? this.drafts.denormalize()
        : this.published.denormalize()
    patch(this.qs('#index'), {
      key: 'key',
      states: artwork,
      createElement: () => document.createElement('x-artwork-index-row')
    })
  }
})
