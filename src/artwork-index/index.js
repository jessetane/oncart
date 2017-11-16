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
var drafts = null
var published = null

customElements.define('x-artwork-index', class extends Page {
  constructor () {
    super()
    this.bind('resize', 'render', 'onscroll')
  }

  get tags () {
    return (app.uri.query.tags ? app.uri.query.tags.split(',') : []).sort()
  }

  get mode () {
    return app.uri.query.mode || 'library'
  }

  get currentList () {
    return this.tags.length
      ? this.search
      : this.mode === 'requests'
        ? drafts
        : published
  }

  connectedCallback () {
    super.connectedCallback()
    this.innerHTML = `<div class=header>
  <a id=create class="button" href=/artwork/create>Make Art</a>
</div>
<div class="form search"></div>
<div class=scroller>
  <div class=content>
    <div id=index></div>
  </div>
</div>
<div id=mode-wrapper>
  <div id=mode>
    <button id=library>Library</button>
    <div id=sep></div>
    <button id=requests>In Progress</button>
  </div>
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
      if (evt.target.id === 'requests') {
        app.search({ mode: 'requests' })
      } else {
        app.search({ mode: null })
      }
    })
    this.scroller = this.qs('.scroller')
    this.scroller.on('scroll', this.onscroll)
    window.addEventListener('resize', this.resize)
    this.resize()
    app.on('change', this.render)
  }

  disconnectedCallback () {
    window.removeEventListener('resize', this.resize)
    app.off('change', this.render)
    if (this.search) {
      app.database.unwatch(this.search)
    }
  }

  resize () {
    var w = this.offsetWidth
    this.cols = w < 768
      ? 2
      : w < 1024
        ? 3
        : w < 1280
          ? 4
          : 5
    w -= 16
    var h = this.offsetHeight - 5.25 * 16
    var size = this.size = w / this.cols
    var rows = 0
    var v = 0
    while (v <= h) {
      v += size
      rows++
    }
    this.rows = Math.ceil(rows * 3)
    var minPageSize = this.rows * this.cols
    listOpts.pageSize = minPageSize
    if (drafts && drafts.pageSize < minPageSize) {
      drafts.pageSize = minPageSize
    }
    if (published && published.pageSize < minPageSize) {
      published.pageSize = minPageSize
    }
    if (this.search && this.search.pageSize < minPageSize) {
      this.search.pageSize = minPageSize
    }
  }

  render () {
    var mode = this.mode
    var tags = this.tags
    var currentPrefix = this.tagger.prefixes[0]
    var wantedPrefix = mode === 'requests' ? 'd' : 'p'
    this.tagger.tags = tags
    if (currentPrefix !== wantedPrefix) {
      this.tagger.prefixes = [ wantedPrefix ]
      this.tagger.clear()
    } else {
      this.tagger.render()
    }
    var searchKey = tags.length ? wantedPrefix + sep + tags.join(sep) : null
    if (searchKey) {
      if (!this.search || this.search.key !== searchKey) {
        if (this.search) {
          app.database.unwatch(this.search)
          delete this.search
        }
        this.search = app.database.watch(searchKey, Object.assign({
          prefix: 'search'
        }, listOpts))
      }
    } else {
      if (this.search) {
        app.database.unwatch(this.search)
        delete this.search
      }
    }
    if (!drafts) {
      drafts = app.database.watch('drafts', listOpts)
      published = app.database.watch('published', listOpts)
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
    var currentList = this.currentList
    var artwork = currentList.denormalize()
    patch(this.qs('#index'), {
      key: 'key',
      states: artwork,
      createElement: () => document.createElement('x-artwork-index-row')
    })
    if (this.prev) {
      if (this.prev !== this.qs('x-artwork-index-row')) {
        this.scroller.scrollTop = this.prev.offsetTop - 0.875 * 16 - 16
        delete this.prev
      }
    } else if (this.next) {
      if (this.next !== this.qsa('x-artwork-index-row').slice(-1)[0]) {
        this.scroller.scrollTop = (this.next.offsetTop - this.scroller.offsetHeight) + this.next.offsetHeight + 4.25 * 16 + 0.375 * 16 + 16
        delete this.next
      }
    } else if (this.lastList !== currentList) {
      if (currentList.lastScroll) {
        this.scroller.scrollTop = currentList.lastScroll
      }
      this.lastList = currentList
    }
  }

  onscroll (evt) {
    var scroller = this.scroller
    var scrollHeight = scroller.scrollHeight - scroller.offsetHeight
    if (scrollHeight === 0) return
    var currentList = this.currentList
    var currentPage = currentList.page
    if (scroller.scrollTop === 0) {
      if (currentPage === 0) {
        currentList.lastScroll = 0
        return
      }
      currentList.page -= 0.5
      if (currentPage === currentList.page) return
      delete this.next
      this.prev = this.qs('x-artwork-index-row')
    } else if (scroller.scrollTop === scrollHeight) {
      currentList.page += 0.5
      if (currentPage === currentList.page) return
      delete this.prev
      this.next = this.qsa('x-artwork-index-row').slice(-1)[0]
    }
    currentList.lastScroll = this.scroller.scrollTop
  }
})
