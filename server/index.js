import express from 'express';
import { createServer } from 'node:http';
import { Server } from "socket.io";
import cors from "cors"

const app = express();
const server = createServer(app);
const io = new Server(server, {
    cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

app.use(cors());

app.get('/', (req, res) => {
  res.send('<h1>Hello world</h1>');
});

const ROOM = "group";

io.on('connection', (socket) => {
  console.log('A user connected', socket.id);
  socket.on('joinRoom',async  (userName) => {
    console.log(`${userName} has joined the room.`);
    await socket.join(ROOM);

    //send to all(but only when join the room)
    // io.to(ROOM).emit('roomNotice', userName);

    //broadcast(others only)
    socket.broadcast.to(ROOM).emit('roomNotice', userName);

  })

  socket.on('chatMessage', (msg) => {
    socket.broadcast.emit('chatMessage', msg);
  })

  socket.on('typing', (userName) => {
    socket.broadcast.emit('typing', userName);
  })

  socket.on('stopTyping', (userName) => {
    socket.broadcast.emit('stopTyping', userName);
  })

    
});

server.listen(8000, () => {
  console.log('server running at http://localhost:8000');
});