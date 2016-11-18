import EventEmitter from 'events'
import HList from './list'
import HMap from './map'

export default class Heap extends EventEmitter {
  constructor (opts) {
    super()
    this.onchange = HMap.prototype.onchange.bind(this)
    this.storage = opts.storage
    this.debounce = opts.debounce === undefined ? 25 : opts.debounce
    this.mounts = []
  }

  get loading () {
    return !!this.mounts.find(mount => mount.loading)
  }

  get loaded () {
    return !this.loading
  }

  mount (key, opts) {
    var klass = opts.type === 'list' ? HList : HMap
    var mount = new klass(Object.assign({
      key,
      storage: this.storage,
      debounce: 0
    }, opts))
    mount.on('change', this.onchange)
    this.mounts.push(mount)
    return mount
  }

  unmount (mount) {
    mount.removeListener('change', this.onchange)
    mount.unwatch()
    this.mounts = this.mounts.filter(m => m !== mount)
  }

  push () {
    var b = window.crypto.getRandomValues(new Uint8Array(8))
    return Array.from(b).map(c => c.toString(16)).join('')
  }

  write (patch, cb) {
    return this.storage.update(patch, cb)
  }
}
