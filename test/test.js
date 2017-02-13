var tape = require('tape')
var Tab = require('chrome-tab')
var fixtures = require('./fixtures')

var server = require('../src/server')
var sms = require('../src/sms')
var tab = new Tab({ timeout: 5 * 60 * 1000 })
var artworkId = null
var forkId = null
var ownersImageId = null

// tab.defaultMethod = function () {
//   console.log('DEFAULT HANDLER', arguments)
// }

var resolveOnChange = `app.on('change', onchange)
function onchange () {
  if (app.loading) return
  app.off('change', onchange)
  r()
}`

tape('load the frontend in a browser', t => {
  t.plan(4)

  tab.open(err => {
    t.error(err)

    tab.methods['Page.frameStoppedLoading'] = () => {
      delete tab.methods['Page.frameStoppedLoading']
      t.pass()
    }

    tab.call('Page.enable', err => {
      t.error(err)
      tab.call('Page.navigate', {
        url: `http://localhost:${process.env.PORT}`
      }, err => {
        t.error(err)
      })
    })
  })
})

tape('ensure logged out', t => {
  t.plan(1)

  tab.call('Runtime.evaluate', {
    expression: `new Promise((r, rr) => {
  app.on('change', onchange)
  function onchange () {
    if (app.loading) return
    app.off('change', onchange)
    if (!app.auth) {
      r()
    } else {
      app.once('change', () => r())
      app.firebase.auth().signOut()
    }
  }
})`,
    awaitPromise: true
  }, (err, res) => {
    t.error(err || res.exceptionDetails)
  })
})

tape('navigate to sign in', t => {
  t.plan(1)

  tab.call('Runtime.evaluate', {
    expression: `new Promise((r, rr) => {
  app.once('change', () => r())
  app.navigate('/signin?redirect=/artwork/create')
})`,
    awaitPromise: true
  }, (err, res) => {
    t.error(err || res.exceptionDetails)
  })
})

tape('sign in', t => {
  t.plan(3)

  var code = null
  sms.once('send', evt => {
    t.equal(evt.number, 'testuser')
    var parts = evt.message.split(' ')
    code = parts[4]
  })

  tab.call('Runtime.evaluate', {
    expression: `new Promise((r, rr) => {
  app.once('change', () => r())
  app.qs('x-auth-signin input').value = 'testuser'
  app.qs('x-auth-signin').submit()
})`,
    awaitPromise: true
  }, (err, res) => {
    t.error(err || res.exceptionDetails)

    tab.call('Runtime.evaluate', {
      expression: `new Promise((r, rr) => {
  ${resolveOnChange}
  var code = '${code}'
  var el = app.qs('x-auth-verify')
  el.qsa('input').forEach((el, i) => el.value = code[i])
  el.verify()
})`,
      awaitPromise: true
    }, (err, res) => {
      t.error(err || res.exceptionDetails)
    })
  })
})

tape('setup account', t => {
  t.plan(1)

  tab.call('Runtime.evaluate', {
    expression: `new Promise((r, rr) => {
  app.on('change', onchange)
  function onchange () {
    if (app.loading || app.uri.pathname !== '/artwork/create') return
    app.off('change', onchange)
    r()
  }
  var names = [ 'Test', 'User' ]
  var el = app.qs('x-account-setup')
  el.qsa('input').forEach((input, i) => {
    input.value = names[i]
    el.onchange({ target: input })
  })
  el.submit()
})`,
    awaitPromise: true
  }, (err, res) => {
    t.error(err || res.exceptionDetails)
  })
})

tape('create artwork', t => {
  t.plan(2)

  tab.call('Runtime.evaluate', {
    expression: `new Promise((r, rr) => {
  app.on('change', onchange)
  function onchange () {
    if (app.loading || app.uri.pathname === '/artwork/create') return
    app.off('change', onchange)
    r(el.key)
  }
  var el = app.qs('x-artwork-edit')
  var input = el.qs('[name=title]')
  input.value = 'A test post'
  el.onchange({ target: input })
  el.qs('x-tagger').tags = ['wow','ok','cool']
  var frame = el.qs('x-artwork-edit-frames-single')
  var input = frame.qs('[name=caption]')
  input.value = 'A test caption'
  el.onchange({ target: input, frameKey: frame.state.key })
  var png = '${fixtures.png}'
  var byteString = window.atob(png)
  var buffer = new Uint8Array(byteString.length)
  for (var i in byteString) buffer[i] = byteString.charCodeAt(i)
  var file = new File([ buffer ], 'test.png', { type: 'image/png' })
  frame.onimage({
    stopPropagation: () => {},
    target: {
      files: [ file ]
    }
  })
  frame.once('imagechange', () => el.submit())
})`,
    awaitPromise: true
  }, (err, res) => {
    t.error(err || res.exceptionDetails)
    t.ok(res.result.value)
    artworkId = res.result.value
  })
})

tape('examine artwork single', t => {
  t.plan(1)

  tab.call('Runtime.evaluate', {
    expression: `new Promise((r, rr) => {
  var el = app.qs('x-artwork-single')
  if (el.qs('.title').textContent !== 'A test post') {
    rr('bad title')
  } else if (el.qsa('.tag').map(t => t.textContent).join() !== '#cool,#ok,#wow') {
    rr('bad tags')
  } else if (el.qs('#image').classList.contains('empty')) {
    rr('bad image')
  } else if (el.qs('#caption').textContent !== 'A test caption') {
    rr('bad caption')
  } else {
    r()
  }
})`,
    awaitPromise: true
  }, (err, res) => {
    t.error(err || res.exceptionDetails)
  })
})

tape('log out', t => {
  t.plan(1)

  tab.call('Runtime.evaluate', {
    expression: `new Promise((r, rr) => {
  app.on('change', onchange)
  function onchange () {
    if (app.loading) return
    app.off('change', onchange)
    r()
  }
  app.firebase.auth().signOut()
})`,
    awaitPromise: true
  }, (err, res) => {
    t.error(err || res.exceptionDetails)
  })
})

tape('navigate to sign in', t => {
  t.plan(1)

  tab.call('Runtime.evaluate', {
    expression: `new Promise((r, rr) => {
  app.once('change', () => r())
  app.navigate('/signin?redirect=/artwork/${artworkId}')
})`,
    awaitPromise: true
  }, (err, res) => {
    t.error(err || res.exceptionDetails)
  })
})

tape('sign in as contributor', t => {
  t.plan(3)

  var code = null
  sms.once('send', evt => {
    t.equal(evt.number, 'contributor')
    var parts = evt.message.split(' ')
    code = parts[4]
  })

  tab.call('Runtime.evaluate', {
    expression: `new Promise((r, rr) => {
  app.once('change', () => r())
  app.qs('x-auth-signin input').value = 'contributor'
  app.qs('x-auth-signin').submit()
})`,
    awaitPromise: true
  }, (err, res) => {
    t.error(err || res.exceptionDetails)

    tab.call('Runtime.evaluate', {
      expression: `new Promise((r, rr) => {
  ${resolveOnChange}
  var code = '${code}'
  var el = app.qs('x-auth-verify')
  el.qsa('input').forEach((el, i) => el.value = code[i])
  el.verify()
})`,
      awaitPromise: true
    }, (err, res) => {
      t.error(err || res.exceptionDetails)
    })
  })
})

tape('setup account for contributor', t => {
  t.plan(1)

  tab.call('Runtime.evaluate', {
    expression: `new Promise((r, rr) => {
  app.on('change', onchange)
  function onchange () {
    if (app.loading || app.uri.pathname !== '/artwork/${artworkId}') return
    app.off('change', onchange)
    r()
  }
  var names = [ 'Contributor', 'User' ]
  var el = app.qs('x-account-setup')
  el.qsa('input').forEach((input, i) => {
    input.value = names[i]
    el.onchange({ target: input })
  })
  el.submit()
})`,
    awaitPromise: true
  }, (err, res) => {
    t.error(err || res.exceptionDetails)
  })
})

tape('fork artwork', t => {
  t.plan(1)

  tab.call('Runtime.evaluate', {
    expression: `new Promise((r, rr) => {
  app.on('change', onchange)
  function onchange () {
    if (app.loading || app.uri.pathname === '/artwork/${artworkId}') return
    app.off('change', onchange)
    r()
  }
  var el = app.qs('x-artwork-single')
  el.fork()
})`,
    awaitPromise: true
  }, (err, res) => {
    t.error(err || res.exceptionDetails)
  })
})

tape('add frame', t => {
  t.plan(2)

  tab.call('Runtime.evaluate', {
    expression: `new Promise((r, rr) => {
  app.on('change', onchange)
  function onchange () {
    if (app.loading || el.busy) return
    app.off('change', onchange)
    r({
      key: el.key,
      ownersImageId
    })
  }
  var el = app.qs('x-artwork-edit')
  el.qs('#add-frame').click()
  var ownersImageId = el.artwork.denormalize().frames[0].image.key + '-0'
  var frames = el.qsa('x-artwork-edit-frames-single')
  var frame = frames.slice(-1)[0]
  var input = frame.qs('[name=caption]')
  input.value = 'Another test caption'
  el.onchange({ target: input, frameKey: frame.state.key })
  var jpg = '${fixtures.jpg}'
  var byteString = window.atob(jpg)
  var buffer = new Uint8Array(byteString.length)
  for (var i in byteString) buffer[i] = byteString.charCodeAt(i)
  var file = new File([ buffer ], 'test.jpg', { type: 'image/jpeg' })
  frame.onimage({
    stopPropagation: () => {},
    target: {
      files: [ file ]
    }
  })
  frame.once('imagechange', () => el.submit())
})`,
    awaitPromise: true,
    returnByValue: true
  }, (err, res) => {
    t.error(err || res.exceptionDetails)
    var result = res.result.value
    t.ok(result)
    forkId = result.key
    ownersImageId = result.ownersImageId
  })
})

tape('ensure contributor cannot delete owner\'s file', t => {
  t.plan(3)

  tab.call('Runtime.evaluate', {
    expression: `new Promise((r, rr) => {
  r(app.firebase.storage()
    .ref('${ownersImageId}')
    .delete())
})`,
    awaitPromise: true,
    returnByValue: true
  }, (err, res) => {
    t.error(err)
    t.ok(res.exceptionDetails)
    res = res.result.value
    t.equal(res.code, 'storage/unauthorized')
  })
})

tape('delete artwork', t => {
  t.plan(1)

  tab.call('Runtime.evaluate', {
    expression: `new Promise((r, rr) => {
  app.on('change', onchange)
  function onchange () {
    if (app.loading || app.uri.pathname !== '/') return
    app.off('change', onchange)
    r()
  }
  app.qs('x-artwork-edit').ondelete()
})`,
    awaitPromise: true
  }, (err, res) => {
    t.error(err || res.exceptionDetails)
  })
})

tape('navigate to artwork', t => {
  t.plan(1)

  tab.call('Runtime.evaluate', {
    expression: `new Promise((r, rr) => {
  app.on('change', onchange)
  function onchange () {
    if (app.loading) return
    app.off('change', onchange)
    r()
  }
  app.navigate('/artwork/${artworkId}')
})`,
    awaitPromise: true
  }, (err, res) => {
    t.error(err || res.exceptionDetails)
  })
})

tape('refork artwork', t => {
  t.plan(1)

  tab.call('Runtime.evaluate', {
    expression: `new Promise((r, rr) => {
  app.on('change', onchange)
  function onchange () {
    if (app.loading || app.uri.pathname === '/artwork/${artworkId}') return
    app.off('change', onchange)
    r()
  }
  var el = app.qs('x-artwork-single')
  el.fork()
})`,
    awaitPromise: true
  }, (err, res) => {
    t.error(err || res.exceptionDetails)
  })
})

tape('add frame', t => {
  t.plan(2)

  tab.call('Runtime.evaluate', {
    expression: `new Promise((r, rr) => {
  app.on('change', onchange)
  function onchange () {
    if (app.loading || el.busy) return
    app.off('change', onchange)
    r(el.key)
  }
  var el = app.qs('x-artwork-edit')
  el.qs('#add-frame').click()
  var ownersImageId = el.artwork.denormalize().frames[0].image.key + '-0'
  var frames = el.qsa('x-artwork-edit-frames-single')
  var frame = frames.slice(-1)[0]
  var input = frame.qs('[name=caption]')
  input.value = 'Another test caption'
  el.onchange({ target: input, frameKey: frame.state.key })
  var jpg = '${fixtures.jpg}'
  var byteString = window.atob(jpg)
  var buffer = new Uint8Array(byteString.length)
  for (var i in byteString) buffer[i] = byteString.charCodeAt(i)
  var file = new File([ buffer ], 'test.jpg', { type: 'image/jpeg' })
  frame.onimage({
    stopPropagation: () => {},
    target: {
      files: [ file ]
    }
  })
  frame.once('imagechange', () => el.submit())
})`,
    awaitPromise: true
  }, (err, res) => {
    t.error(err || res.exceptionDetails)
    var result = res.result.value
    t.ok(result)
    forkId = result
  })
})

tape('submit fork', t => {
  t.plan(3)

  sms.once('send', evt => {
    t.equal(
      evt.message,
      `Hi Test, Contributor User has just suggested changes for your OncArt! post "A test post": http://localhost:7357/artwork/${forkId}`
    )
  })

  tab.call('Runtime.evaluate', {
    expression: `new Promise((r, rr) => {
  app.on('change', onchange)
  function onchange () {
    if (app.loading) return
    app.off('change', onchange)
    r(el.artwork.data.submission)
  }
  var el = app.qs('x-artwork-edit')
  el.onsubmitFork()
})`,
    awaitPromise: true,
    returnByValue: true
  }, (err, res) => {
    t.error(err || res.exceptionDetails)
    res = res.result.value
    t.ok(!isNaN(res.date) && res.date > 0)
  })
})

tape('send chat to owner', t => {
  t.plan(3)

  sms.once('send', evt => {
    t.equal(
      evt.message,
      `Hi Test, Contributor User just sent you a message on OncArt!: http://localhost:7357/artwork/${forkId}`
    )
  })

  tab.call('Runtime.evaluate', {
    expression: `new Promise((r, rr) => {
  app.on('change', onchange)
  function onchange () {
    if (app.loading) return
    app.off('change', onchange)
    r(el.qs('.message').textContent === message)
  }
  var message = 'Hi I submitted a new frame'
  var el = app.qs('x-artwork-edit x-chat')
  el.qs('[name=message]').value = message
  el.qs('button').click()
})`,
    awaitPromise: true
  }, (err, res) => {
    t.error(err || res.exceptionDetails)
    t.ok(res.result.value)
  })
})

tape('log out', t => {
  t.plan(1)

  tab.call('Runtime.evaluate', {
    expression: `new Promise((r, rr) => {
  app.on('change', onchange)
  function onchange () {
    if (app.loading) return
    app.off('change', onchange)
    r()
  }
  app.firebase.auth().signOut()
})`,
    awaitPromise: true
  }, (err, res) => {
    t.error(err || res.exceptionDetails)
  })
})

tape('navigate to sign in', t => {
  t.plan(1)

  tab.call('Runtime.evaluate', {
    expression: `new Promise((r, rr) => {
  app.once('change', () => r())
  app.navigate('/signin?redirect=/artwork/${forkId}')
})`,
    awaitPromise: true
  }, (err, res) => {
    t.error(err || res.exceptionDetails)
  })
})

tape('sign in', t => {
  t.plan(3)

  var code = null
  sms.once('send', evt => {
    t.equal(evt.number, 'testuser')
    var parts = evt.message.split(' ')
    code = parts[4]
  })

  tab.call('Runtime.evaluate', {
    expression: `new Promise((r, rr) => {
  app.once('change', () => r())
  app.qs('x-auth-signin input').value = 'testuser'
  app.qs('x-auth-signin').submit()
})`,
    awaitPromise: true
  }, (err, res) => {
    t.error(err || res.exceptionDetails)

    tab.call('Runtime.evaluate', {
      expression: `new Promise((r, rr) => {
  ${resolveOnChange}
  var code = '${code}'
  var el = app.qs('x-auth-verify')
  el.qsa('input').forEach((el, i) => el.value = code[i])
  el.verify()
})`,
      awaitPromise: true
    }, (err, res) => {
      t.error(err || res.exceptionDetails)
    })
  })
})

tape('verify contributor\'s new frame and chat', t => {
  t.plan(2)

  tab.call('Runtime.evaluate', {
    expression: `new Promise((r, rr) => {
  var el = app.qs('x-artwork-single')
  var chat = el.qs('.message')
  var chatIsFromContributor = !chat.classList.contains('me')
  var chatIsExpectedMessage = chat.textContent === 'Hi I submitted a new frame'
  var frames = el.qsa('#frame')
  r(chatIsFromContributor && chatIsExpectedMessage && frames.length === 2)
})`,
    awaitPromise: true
  }, (err, res) => {
    t.error(err || res.exceptionDetails)
    t.ok(res.result.value)
  })
})

tape('merge contribution', t => {
  t.plan(1)

  tab.call('Runtime.evaluate', {
    expression: `new Promise((r, rr) => {
  app.on('change', onchange)
  function onchange () {
    if (app.loading) return
    app.off('change', onchange)
    r()
  }
  var el = app.qs('x-artwork-single')
  el.merge()
})`,
    awaitPromise: true
  }, (err, res) => {
    t.error(err || res.exceptionDetails)
  })
})

tape('navigate to index', t => {
  t.plan(1)

  tab.call('Runtime.evaluate', {
    expression: `new Promise((r, rr) => {
  app.on('change', onchange)
  function onchange () {
    if (app.loading || app.uri.pathname !== '/') return
    app.off('change', onchange)
    r()
  }
  app.navigate('/')
})`,
    awaitPromise: true
  }, (err, res) => {
    t.error(err || res.exceptionDetails)
  })
})

tape('verify no posts have been published', t => {
  t.plan(2)

  tab.call('Runtime.evaluate', {
    expression: `new Promise((r, rr) => {
  r(app.qs('x-artwork-index #index').children.length)
})`,
    awaitPromise: true
  }, (err, res) => {
    t.error(err || res.exceptionDetails)
    t.equal(res.result.value, 0)
  })
})

tape('show drafts', t => {
  t.plan(1)

  tab.call('Runtime.evaluate', {
    expression: `new Promise((r, rr) => {
  app.on('change', onchange)
  function onchange () {
    if (app.loading || app.uri.pathname !== '/') return
    app.off('change', onchange)
    r()
  }
  app.navigate('/?mode=drafts')
})`,
    awaitPromise: true
  }, (err, res) => {
    t.error(err || res.exceptionDetails)
  })
})

tape('verify one draft is listed', t => {
  t.plan(2)

  tab.call('Runtime.evaluate', {
    expression: `new Promise((r, rr) => {
  app.on('change', onchange)
  function onchange () {
    if (app.loading) return
    app.off('change', onchange)
    r(app.qs('x-artwork-index-row').state.key)
  }
})`,
    awaitPromise: true
  }, (err, res) => {
    t.error(err || res.exceptionDetails)
    t.equal(res.result.value, forkId)
  })
})

tape('navigate to artwork edit', t => {
  t.plan(1)

  tab.call('Runtime.evaluate', {
    expression: `new Promise((r, rr) => {
  app.on('change', onchange)
  function onchange () {
    if (app.loading) return
    app.off('change', onchange)
    r()
  }
  app.navigate('/artwork/${forkId}/edit')
})`,
    awaitPromise: true
  }, (err, res) => {
    t.error(err || res.exceptionDetails)
  })
})

tape('delete post', t => {
  t.plan(1)

  tab.call('Runtime.evaluate', {
    expression: `new Promise((r, rr) => {
  app.on('change', onchange)
  function onchange () {
    if (app.loading || app.uri.pathname !== '/') return
    app.off('change', onchange)
    r()
  }
  app.qs('x-artwork-edit').ondelete()
})`,
    awaitPromise: true
  }, (err, res) => {
    t.error(err || res.exceptionDetails)
  })
})

tape('teardown', t => {
  server.close()
  t.pass()
  setTimeout(() => {
    process.exit(0)
  }, 100)
})
