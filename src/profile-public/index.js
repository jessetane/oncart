import Page from '../page'
import hg from 'hyperglue2'
import md from '../md'

customElements.define('x-profile-public', class extends Page {
  constructor () {
    super()
    this.bind('render')
  }

  connectedCallback () {
    super.connectedCallback()
    this.innerHTML = `<div class=header>
  <x-back></x-back>
</div>
<div class=scroller>
  <div class="content text">
    <h1 class=title></h1>
    <form class=form>
      <label>Bio</label>
      <div id=bio></div>
      <div id=artwork-index class=form>
        <label>Their Artwork</label>
        <div id=index>
          <a id=artwork-row class=light></a>
        </div>
      </div>
    </div>
  </div>
</div>
<x-loader></x-loader>`
    this.key = app.uri.pathname.split('/')[2]
    app.on('change', this.render)
  }

  disconnectedCallback () {
    app.off('change', this.render)
  }

  render () {
    if (!this.profile) {
      this.profile = app.database.watch(`profiles/${this.key}`, {
        link: {
          artwork: {
            type: 'list',
            reverse: true,
            each: {
              prefix: 'artwork',
              link: {
                'i18n/*': {
                  prefix: 'i18n',
                  wild: [app.i18nOpts]
                }
              }
            }
          }
        }
      })
    }
    if (app.database.loading) return
    var profile = this.profile.denormalize()
    var artwork = profile.artwork || []
    hg(this, {
      'x-loader': {
        _prop: {
          loaded: true
        }
      },
      '.title': profile.lastname === undefined ? `${profile.firstname}` : `${profile.firstname} ${profile.lastname}`,
      '#bio': {
        _html: md(profile.bio || 'None yet')
      },
      '#artwork-index': {
        _class: {
          hidden: artwork.length === 0
        }
      },
      '#artwork-row': artwork.map(work => {
        var hrefLink = `/artwork/${work.key}`
        return {
          _text: `${work.title || work.key}`,
          _attr: {
            href: hrefLink
          }
        }
      })
    })
  }
})
