import Page from '../page'
import hg from 'hyperglue2'

customElements.define('x-home', class extends Page {
  constructor () {
    super()
    this.bind('render')
  }

  connectedCallback () {
    super.connectedCallback()
    this.classList.add('loading')
    this.innerHTML = `<h1 id=title></h1>`
    app.on('change', this.render)
    this.render()
  }

  disconnectedCallback () {
    app.off('change', this.render)
  }

  render () {
    if (!app.auth) {
      app.navigate('/signin', true)
      return
    }
    if (app.database.loading) return
    var user = app.user.serialize()
    this.classList.remove('loading')
    this.querySelector('#title').textContent = `Welcome ${user.number}`
    
    // hg(this, {
    //   _class: {
    //     loading: false
    //   },
    //   '#title': `Welcome ${user.number}`
    // })
  }
})
