export default class Page extends HTMLElement {
  connectedCallback () {
    this.classList.add('page')
    if (app.uri.init) {
      this.classList.add('show')
    } else {
      if (app.uri.reverse) {
        this.classList.add('hide')
      }
      // this._showPending = setTimeout(() => {
      //   delete this._showPending
      //   this.classList.remove('hide')
      //   this.classList.add('show')
      // }, 25)
      window.getComputedStyle(this).display
      delete this._showPending
      this.classList.remove('hide')
      this.classList.add('show')
    }
    app.uri.init = false
  }

  hide (cb) {
    if (this.disconnectedCallback) {
      this.disconnectedCallback()
    }
    this.classList.remove('show')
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
