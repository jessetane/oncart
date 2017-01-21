export default class Page extends HTMLElement {
  connectedCallback () {
    this.classList.add('page')
    if (app.uri.init) {
      this.classList.add('show', 'ready')
    } else {
      if (app.uri.reverse) {
        this.classList.add('hide')
      }
      window.getComputedStyle(this).display
      delete this._showPending
      this.classList.remove('hide')
      this.classList.add('show')
      this.once('transitionend', () => {
        if (this.classList.contains('show')) {
          this.classList.add('ready')
        }
      })
    }
    app.uri.init = false
  }

  hide (cb) {
    if (this.disconnectedCallback) {
      this.disconnectedCallback()
    }
    var scroller = this.qs('.scroller')
    var scrollTop = scroller.scrollTop
    this.classList.remove('show', 'ready')
    scroller.scrollTop = scrollTop
    if (!app.uri.reverse) {
      this.classList.add('hide')
    }
    if (this._showPending) {
      clearTimeout(this._showPending)
      cb()
    } else {
      this.once('transitionend', cb)
    }
  }
}
