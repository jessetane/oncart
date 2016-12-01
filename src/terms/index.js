import Page from '../page'
import hg from 'hyperglue2'

customElements.define('x-terms', class extends Page {
  constructor () {
    super()
    this.bind('render')
  }

  connectedCallback () {
    super.connectedCallback()
    this.classList.add('loading')
    this.innerHTML = `<h1 id=title>Terms</h1>
    <div>Last updated June 16, 2016. Replaces the prior version in its entirety.

    These terms govern your use of our website or services such as the Creative Cloud (collectively, “Services”) and software that we include as part of the Services, including any applications, Content Files (defined below), scripts, instruction sets, and any related documentation (collectively “Software”). By using the Services or Software, you agree to these terms. If you have entered into another agreement with us concerning specific Services or Software, then the terms of that agreement controls where it conflicts with these terms. As discussed more in Section 3 below, you retain all rights and ownership you have in your content that you make available through the Services.

    1. How this Agreement Works.

    1.1 Choice of Law. If you reside in North America, your relationship is with Adobe Systems Incorporated, a United States company, and the Services and Software are governed by the law of California, U.S.A. If you reside outside of North America, your relationship is with Adobe Systems Software Ireland Limited, and the Services and Software are governed by the law of Ireland. For customers in Australia, Adobe Systems Software Ireland Limited is acting as an authorized agent of Adobe Australia Trading Pty Ltd. and is entering into this contract in its capacity as agent for Adobe Australia Trading Pty Ltd. You may have additional rights under the law. We do not seek to limit those rights where it is prohibited by law.

    1.2 Eligibility. You may only use the Services if you are (a) over 13 years old and (b) allowed by law to enter into a binding contract.

    1.3 Privacy. The Privacy Policy at http://www.adobe.com/go/privacy governs any personal information you provide to us. By using the Services or Software you agree to the terms of the Privacy Policy.

    1.4 Desktop Application Usage Data. You have the option to share information with Adobe about how you use our desktop applications. This option is turned on by default. This information is associated with your Adobe account and allows us to provide you with a more personalized experience, and helps us improve product quality and features. You can change your preference any time on your Adobe Account Management page. To learn more about desktop application usage data, go to http://www.adobe.com/go/app_usage_FAQ

    1.5 Availability. Pages describing the Services are accessible worldwide but this does not mean all Services or service features are available in your country, or that user-generated content available via the Services is legal in your country. We may block access to certain Services (or certain service features or content) in certain countries. It is your responsibility to make sure your use of the Services is legal where you use them. Services are not available in all languages.

    1.6 Additional Terms. Some Services or Software are also subject to the additional terms below (the “Additional Terms”). Any content that we provide to you (such as Software, SDK, samples, etc.) are licensed, not sold, to you, and may be subject to Additional Terms. New Additional Terms may be added from time to time.</div>`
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

    hg(this, {
      _class: {
        loading: false
      },
    })
  }
})
