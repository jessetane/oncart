import Page from '../page'
import hg from 'hyperglue2'
import template from './index.html'

customElements.define('x-profile-public', class extends Page {
  constructor () {
    super()
    this.bind('render')
  }

  connectedCallback () {
    super.connectedCallback()
    this.classList.add('loading')
    this.innerHTML = `<h1 id=title></h1>
    <h2>Bio:</h2>
    <p id=bio></p>
    <h2>My Comics</h2>
    <div id=artworks-list>
      <a id=artwork></a>
    </div>
    <a id=close class=button href=/>✖</a>`
    this.key = app.uri.pathname.split('/')[2]
    app.on('change', this.render)
    this.render()

  }

  disconnectedCallback () {
    app.off('change', this.render)
  }

  render () {

    if (!this.profile) {
      this.profile = app.database.load(`profiles/${this.key}`, {
        type: 'map',
        link: {
          artworks: {
            type:'list',
              each: {
                type: 'map',
                prefix: 'objects'
              }
            }
          }
      })
    }
    if (app.database.loading) return
    var profile = this.profile.serialize()
    var artworkPublished = profile.artworks || []
    hg(this, {
      _class: {
        loading: false
      },
      '#artworks-list #artwork': artworkPublished.map(artwork => {
        var status = '(Published)'
        var hrefLink = `/artwork/${artwork.key}`
        return {
          _text: `${artwork.title} ${status}`|| `${artwork.key} ${status}`,
          _attr: {
            href: hrefLink
          }
        }
      }),
      '#title': profile.lastname!='undefined' ? `Profile of ${profile.firstname}`: `Profile of ${profile.firstname} ${profile.lastname}`,
      '#bio': profile.bio
    })
  }

})
