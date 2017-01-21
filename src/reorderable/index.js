var isTouch = ('ontouchstart' in window) || (navigator.MaxTouchPoints > 0) || (navigator.msMaxTouchPoints > 0)

export default function (el, opts = {}) {
  var start, order, copy, state = 'up' // eslint-disable-line
  var index = opts.index || el.parentNode
  var escaped = false
  var grip = el.querySelector('#grip')
  grip.addEventListener('mousedown', ondragstart)
  grip.addEventListener('touchstart', ondragstart)
  if (isTouch) {
    grip.addEventListener('mousemove', ondrag)
    grip.addEventListener('touchmove', ondrag)
    grip.addEventListener('mouseup', ondragend)
    grip.addEventListener('touchend', ondragend)
    grip.addEventListener('keydown', onkeydown)
  }

  function ondragstart (evt) {
    index = index || el.parentNode
    if (state !== 'up') return
    state = 'down'
    evt.preventDefault()
    processEvent(evt)
    order = Array.from(index.children).indexOf(el)
    start = evt
    start.order = order
    var rect = el.getBoundingClientRect()
    copy = el.cloneNode(true)
    copy.classList.add('reordering')
    copy.original = el
    copy.style.position = 'fixed'
    copy.style.top = copy.style.left = '0'
    copy.style.width = rect.width + 'px'
    copy.style.transform = `translate3d(${rect.left}px,${rect.top}px,0)`
    el.style.opacity = '0.5'
    if (!isTouch) {
      document.addEventListener('mousemove', ondrag)
      document.addEventListener('touchmove', ondrag)
      document.addEventListener('mouseup', ondragend)
      document.addEventListener('touchend', ondragend)
      document.addEventListener('keydown', onkeydown)
    }
    document.body.appendChild(copy)
  }

  function ondrag (evt) {
    if (state !== 'down') return
    processEvent(evt)
    var x = evt._clientX - start._offsetX
    var y = evt._clientY - start._offsetY
    copy.style.transform = `translate3d(${x}px,${y}px,0)`
    var siblings = Array.from(index.children)
    var targetOrder = null
    var rect = copy.getBoundingClientRect()
    var threshold = evt._clientY + rect.height / 2
    var target = siblings.find((sibling, i) => {
      if (sibling === el) return false
      rect = sibling.getBoundingClientRect()
      if (rect.top < threshold && rect.top + rect.height > threshold) {
        targetOrder = i
        return true
      }
    })
    if (target) {
      var newOrder = order < targetOrder ? targetOrder + 1 : targetOrder
      index.insertChildAtIndex(el, newOrder)
      order = targetOrder
    }
  }

  function ondragend (evt) {
    if (state !== 'down') return
    state = 'up'
    copy.remove()
    el.style.opacity = '1'
    if (order === start.order) return
    if (escaped) {
      var newOrder = order < start.order ? start.order + 1 : start.order
      index.insertChildAtIndex(el, newOrder)
      return
    }
    evt = new window.Event('reorder', { bubbles: true })
    evt.order = order
    if (!isTouch) {
      document.removeEventListener('mousemove', ondrag)
      document.removeEventListener('touchmove', ondrag)
      document.removeEventListener('mouseup', ondragend)
      document.removeEventListener('touchend', ondragend)
      document.removeEventListener('keydown', onkeydown)
    }
    el.dispatchEvent(evt)
  }

  function onkeydown (evt) {
    if (evt.keyCode === 27) {
      escaped = true
      ondragend()
    }
  }
}

function processEvent (evt) {
  var point = evt
  if (evt.touches) {
    if (evt.changedTouches.length) {
      point = evt.changedTouches[0]
    } else {
      point = evt.touches[0]
    }
  }
  evt._clientX = point.clientX
  evt._clientY = point.clientY
  var rect = evt.target.getBoundingClientRect()
  evt._offsetX = point.clientX - rect.left
  evt._offsetY = point.clientY - rect.top
}
