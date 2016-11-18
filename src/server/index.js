var ecstatic = require('ecstatic')
var http = require('http')
var ws = require('uws')
var RPCEngine = require('rpc-engine')
var auth = require('../auth-server')

var port = process.env.PORT || 8080
var connections = {}

var fileServer = ecstatic(__dirname + '/../../public', {
  cache: 'no-cache'
})

var httpServer = http.createServer((req, res) => {
  fileServer(req, res, function () {
    req.url = '/'
    res.statusCode = 200
    fileServer(req, res)
  })
})

httpServer.listen(port, '::', err => {
  console.log(`server listening on ${port}`)
})

var wsServer = new ws.Server({
  server: httpServer
}).on('connection', socket => {
  new Connection(socket)
})

class Connection extends RPCEngine {
  constructor (socket) {
    super()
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
    if (this.name) {
      delete connections[this.name]
      console.log(`${this.name} left`)
    }
  }
}
