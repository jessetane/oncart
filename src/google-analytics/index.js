import router from 'uri-router'

var id = process.env.GOOGLE_ANALYTICS

window.GoogleAnalyticsObject = 'GoogleAnalytics'
window.GoogleAnalytics = function () {
  window.GoogleAnalytics.q.push(arguments)
}
GoogleAnalytics.q = []
GoogleAnalytics.l = 1 * new Date()
GoogleAnalytics('create', id, 'auto')

if (id) {
  router({
    routes: [
      ['.*', uri => {
        GoogleAnalytics('send', 'pageview')
      }]
    ]
  })
  var script = document.createElement('script')
  script.async = 1
  script.src = '//www.google-analytics.com/analytics.js'
  document.body.appendChild(script)
}
