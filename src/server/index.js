var http = require('http')
var path = require('path')
var ws = require('uws')
var ecstatic = require('ecstatic')
var RPCEngine = require('rpc-engine')
var auth = require('../auth-server')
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
    this.methods = {
      signin: this.signin,
      authenticate: this.authenticate
    }
    socket.on('message', this.onmessage.bind(this))
    socket.on('close', this.close.bind(this))
  }

  signin (number, cb) {
    auth.signin(number, cb)
  }

  authenticate (code, cb) {
    auth.authenticate(code, cb)
  }

  close () {
    delete connections[this.id]
  }
}
