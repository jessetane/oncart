var http = require('http')
var path = require('path')
var ws = require('uws')
var ecstatic = require('ecstatic')
var RPCEngine = require('rpc-engine')
var auth = require('../auth-server')
var artwork = require('../artwork-server')
require('../notifications')
require('../tagger/server').serve()

var port = process.env.PORT || 8080
var connections = {}

var fileServer = ecstatic(path.resolve(__dirname, '../../public'), {
  cache: 'no-cache'
})

var httpServer = module.exports = http.createServer((req, res) => {
  fileServer(req, res, () => {
    req.url = '/'
    res.statusCode = 200
    fileServer(req, res)
  })
})

httpServer.listen(port, '::', err => {
  if (err) throw err
  console.log(`server listening on ${httpServer.address().port}`)
})

new ws.Server({
  server: httpServer
}).on('connection', socket => {
  var connection = new Connection(socket)
  connections[connection.id] = connection
})

class Connection extends RPCEngine {
  constructor (socket) {
    super()
    this.id = socket.remoteAddress + socket.remotePort
    this.serialize = JSON.stringify
    this.deserialize = JSON.parse
    this.send = socket.send.bind(socket)
    for (var method in auth) {
      this.methods['auth.' + method] = auth[method]
    }
    for (var method in artwork) {
      this.methods['artwork.' + method] = artwork[method]
    }
    socket.on('message', this.onmessage.bind(this))
    socket.on('close', this.close.bind(this))
  }

  close () {
    delete connections[this.id]
  }
}
