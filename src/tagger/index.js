import hg from 'hyperglue2'

var sep = '􏿿'
var invalidChars = /\.|#|\$|\/|\[|\]/g

customElements.define('x-tagger', class extends HTMLElement {
  constructor () {
    super()
    this.tags = []
    this.suggestions = []
    this.prefixes = [ 'd', 'p' ]
    this.notFoundText = 'No results'
    this.bind(
      'onsuggestion',
      'render'
    )
  }

  connectedCallback () {
    this.innerHTML = `<div id=current class=tags>
  <div class=tag>
    <div id=label></div>
    <div id=remove>╳</div>
  </div>
</div>
<input name=search autocomplete=off autocapitalize=off>
<div id=suggestions class=tags>
  <div class=tag>
    <div id=label></div>
  </div>
</div>`
    this.search = this.qs('[name=search]')
    this.search.on('keydown', () => {
      clearTimeout(this.debounce1)
      clearTimeout(this.debounce2)
      this.debounce1 = setTimeout(() => {
        var search = this.search.value.toLowerCase()
        if (search.match(invalidChars)) {
          app.error('Tags cannot contain:<br>".", "#", "$", "/", "[", or "]"')
          search = this.search.value = search.replace(invalidChars, '')
        }
        if (search === this.lastSearch) {
          return
        } else {
          this.lastSearch = search
        }
        if (this.refs) {
          this.refs.forEach(ref => ref.off('child_added', this.onsuggestion))
        }
        if (!search) {
          this.suggestions = []
          this.render()
          return
        }
        this.refs = []
        this.all = []
        this.suggestions = []
        this.prefixes.forEach(prefix => {
          prefix = prefix + sep
          var ref = app.firebase.database().ref('tags')
            .orderByKey()
            .startAt(prefix + search)
            .endAt(prefix + search + sep)
          ref
            .limitToFirst(1)
            .once('value', snap => {
              if (snap.val() === null) {
                this.update()
              }
            })
          ref = ref.limitToFirst(5)
          this.refs.push(ref)
          ref
            .on('child_added', this.onsuggestion)
        })
      }, 50)
    })
    this.search.on('keypress', evt => {
      var keyWasEnter = evt.keyCode === 13
      var keyWasSpace = evt.keyCode === 32
      var tag = this.search.value
      if (!keyWasEnter && !keyWasSpace) return
      evt.preventDefault()
      evt.stopPropagation()
      if (tag.length < 2) return
      var tagCurrent = this.tags.find(t => t === tag)
      if (tagCurrent) {
        this.clear()
      } else if (!this.strict) {
        this.ontag(tag)
        this.clear()
      } else if (this.suggestions.length) {
        this.ontag(this.suggestions[0])
        this.clear()
      }
    })
    this.qs('#suggestions').on('click', evt => {
      var target = evt.target
      if (target.id === 'label') {
        var tag = target.textContent
        if (this.tags.find(t => t === tag)) return
        this.ontag(tag)
        this.clear()
      }
    })
    this.qs('#current').on('click', evt => {
      var target = evt.target
      if (target.id === 'remove') {
        var tag = target.parentNode.qs('#label').textContent
        this.tags = this.tags.filter(t => t !== tag)
        this.render()
      }
    })
    this.render()
  }

  disconnectedCallback () {
    if (this.refs) {
      this.refs.forEach(ref => ref.off('child_added', this.onsuggestion))
    }
  }

  onsuggestion (snap) {
    var tag = snap.key.split(sep)[1]
    if (this.all.find(t => t === tag)) return
    this.all.push(tag)
    this.all.sort()
    this.suggestions = this.all.slice(0, 5)
    this.update()
  }

  ontag (tag) {
    if (this.tags.length > 7) {
      app.error('Maxium 8 tags allowed')
      return
    }
    this.tags.push(tag.toLowerCase())
  }

  clear () {
    this.lastSearch = null
    this.search.value = ''
    this.suggestions = []
    this.all = []
    this.disconnectedCallback()
    this.render()
  }

  update () {
    clearTimeout(this.debounce2)
    this.debounce2 = setTimeout(() => this.render(), 25)
  }

  render () {
    this.tags.sort()
    var suggestions = this.search.value && this.suggestions.length === 0
      ? [ this.notFoundText ]
      : this.suggestions
    hg(this, {
      'input': {
        _prop: {
          placeholder: this.placeholder || 'Add tags'
        }
      },
      '#current .tag': this.tags.map(tag => {
        return {
          '#label': tag
        }
      }),
      '#suggestions .tag': suggestions.map(tag => {
        return {
          _class: {
            'no-results': this.suggestions.length === 0
          },
          '#label': tag
        }
      })
    })
    this.emit('change')
  }
})
