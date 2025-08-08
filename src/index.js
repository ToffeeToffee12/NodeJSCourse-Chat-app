const  express = require("express")
const path = require('path')
const app = express()
const http = require('http')
const socketio = require('socket.io')
const Filter = require('bad-words')

const { generateMessage, generateLocation } = require('./utils/messages')
const {getUsersInRoom, getUser, removeUser,addUser } = require('../src/utils/users')


const port = process.env.PORT || 3000
const publicDirectory = path.join(__dirname, '../public')
const server = http.createServer(app)
const io = socketio(server)

app.use(express.static(publicDirectory))

// let count = 0

let message = null 
// Works when socketIO gains a new Connection
io.on('connection', (socket) => { 


   
   


    socket.on('deliver', (text, callback) => {
        const user = getUser(socket.id)
        message = text
        const filter = new Filter()
        if (filter.isProfane(message)){
            return callback('Profanity is not allowed!')
        }
        io.to(user.room).emit('message', generateMessage(user.username, message))
        callback()
    })


    


    socket.on('disconnect', () => {
        const user = removeUser(socket.id)

        if (user){
            io.to(user.room).emit('message', generateMessage(`${user.username} has left! `))
            io.to(user.room).emit('roomData', {
                room: user.room,
                users: getUsersInRoom(user.room)
            })
        }

         
    })

    socket.on('sendPosition', (longlat, callback) => {
        const user = getUser(socket.id)
        io.to(user.room).emit('send-location', generateLocation(user.username, longlat))
        callback()
    })

    socket.on('join', ({username, room}, callback) => {
         
         const {error, user} = addUser({ id: socket.id, username, room})

         if(error){
            return callback(error)
         }

         socket.join(user.room)

         socket.emit('message', generateMessage(user.username,'Welcome!'))
         socket.broadcast.to(user.room).emit('message', generateMessage(`${user.username} has joined!`))
         io.to(user.room).emit('roomData', {
            room: user.room,
            users: getUsersInRoom(user.room)
         })
         callback()

    })

    
})



server.listen(port, () => {
    console.log(`Port is up on ${port}`)
})

//Documentation Notes:
// mistake: HTML not showing up on localhost:3000 | Fix: <title> didnt have proper closing tag in the html ! :o