var db = require('../database')
var sms = require('../sms')

var appName = process.env.APP_NAME
var appUrl = process.env.APP_URL
var debounce = {
  suggestion: parseInt(process.env.SUGGESTION_DEBOUNCE || 5 * 1000),
  chat: parseInt(process.env.CHAT_DEBOUNCE || 10 * 1000)
}
var queue = []

db.child('artwork').on('child_changed', snap => {
  var data = snap.val()
  if (data.original && !data.submission ||
      data.submission && data.submission.seen) {
    unscheduleNotification(snap.key, 'suggestion')
  }
  if (!data.submission || data.submission.notified) return
  readArtwork(snap.key, (err, fork) => {
    if (err) {
      console.error(err)
      return
    }
    var original = fork.original
    if (!fork.owner ||
        !fork.owner.number ||
        !original ||
        !original.owner ||
        !original.owner.number) {
      console.error('loaded data for suggestion notification but required data was missing', fork)
      return
    }
    if (!original.owner.suggestionNotifications) {
      unscheduleNotification(fork.key, 'suggestion')
      return
    }
    var title = null
    for (var language in original.i18n) {
      var localization = original.i18n[language]
      title = localization && localization.title
      if (title) break
    }
    title = title || original.key
    if (title.length > 32) {
      title = title.slice(0, 32) + '...'
    }
    var chatKey = fork.key + original.owner.key
    var number = original.owner.number
    var message = `Hi ${getName(original.owner)}, ${getName(fork.owner, true)} has just suggested changes for your ${appName} post "${title}": ${appUrl}/artwork/${fork.key}`
    scheduleNotification(fork.key, 'suggestion', debounce.suggestion, () => {
      unscheduleNotification(chatKey, 'chat')
      sms.send(number, message, err => {
        if (err) console.error(err)
      })
    })
    db.child(`artwork/${fork.key}/submission/notified`).set(true, err => {
      if (err) console.error(err)
    })
  })
})

db.child('artwork').on('child_removed', snap => {
  var data = snap.val()
  if (data.original) {
    unscheduleNotification(snap.key, 'suggestion')
  }
})

var first = true
setTimeout(() => {
  first = false
}, 2500)

db.child('messages').orderByChild('created').limitToLast(1).on('child_added', snap => {
  if (first) {
    first = false
    return
  }
  var data = snap.val()
  if (!data.artwork || !data.to || !data.created) {
    console.error('chat added with missing data', data)
    return
  }
  if (data.read) return
  readArtwork(data.artwork, (err, fork) => {
    if (err) {
      console.error(err)
      return
    }
    var original = fork.original
    if (!fork.owner ||
        !fork.owner.number ||
        !original ||
        !original.owner ||
        !original.owner.number) {
      console.error('loaded data for chat notification but required data was missing', fork)
      return
    }
    var to = null
    var from = null
    if (data.to === fork.owner.key) {
      to = fork.owner
      from = original.owner
    } else {
      to = original.owner
      from = fork.owner
    }
    if (!to.chatNotifications) {
      unscheduleNotification(data.artwork + data.to, 'chat')
      return
    }
    var chatKey = data.artwork + data.to
    if (queue.find(n => n.key === chatKey && n.type === 'chat')) {
      return
    }
    var number = to.number
    var message = `Hi ${getName(to)}, ${getName(from, true)} just sent you a message on ${appName}: ${appUrl}/artwork/${fork.key}`
    scheduleNotification(chatKey, 'chat', debounce.chat, () => {
      sms.send(number, message, err => {
        if (err) console.error(err)
      })
    })
  })
})

db.child('messages').on('child_changed', snap => {
  var data = snap.val()
  if (!data.artwork || !data.to) {
    console.error('chat changed with missing data', data)
    return
  }
  if (data.read) {
    unscheduleNotification(data.artwork + data.to, 'chat')
  }
})

function readArtwork (key, cb) {
  db.hyperbase.read(key, {
    prefix: 'artwork',
    link: {
      owner: {
        prefix: 'users',
        link: {
          profile: {
            prefix: 'profiles'
          }
        }
      },
      original: {
        link: {
          'i18n/*': {
            prefix: 'i18n',
            wild: [
              ['en-us', /.*/]
            ]
          },
          owner: {
            prefix: 'users',
            link: {
              profile: {
                prefix: 'profiles'
              }
            }
          }
        }
      }
    }
  }, cb)
}

function scheduleNotification (key, type, delay, fn) {
  console.log(`scheduling ${type} notification about ${key} +${delay}`)
  queue.push({
    key,
    type,
    timeout: setTimeout(() => {
      queue = queue.filter(n => n.key !== key || n.type !== type)
      console.log(`dispatching ${type} notification about ${key}`)
      fn()
    }, delay)
  })
}

function unscheduleNotification (key, type) {
  queue = queue.filter(n => {
    if (n.key !== key || n.type !== type) return true
    clearTimeout(n.timeout)
    console.log(`unscheduled ${type} notification about ${key}`)
    return false
  })
}

function getName (user, fullname) {
  var profile = user.profile || {}
  return fullname && profile.firstname && profile.lastname
    ? `${profile.firstname} ${profile.lastname}`
    : profile.firstname || profile.lastname || user.key
}
