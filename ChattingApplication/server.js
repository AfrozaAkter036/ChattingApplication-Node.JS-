const express = require("express");
const { createServer } = require("http");
const { Server } = require("socket.io");

const app = express();
const appServer = createServer(app);
const io = new Server(appServer);
const usernames = {};

app.use(express.static(__dirname + "/public"));

app.get("/", (req, res) => {
    res.sendFile(__dirname + "/public/indexchat.html");
});

io.on('connection', (socket) => {
    console.log('User Connected...');
    
    socket.on('message', (msg) => {
        socket.to(socket.university).emit('message', msg);
    });
    
    socket.on('adduser', (UserName, UniversityName) => {
        socket.join(UniversityName);
        socket.university = UniversityName;
        socket.UserName = UserName;
        usernames[UserName + "_" + UniversityName] = UserName;
        io.sockets.in(socket.university).emit('updateusers', usernames);
        socket.emit('greeting', UserName);
    });
    
    socket.on('uploadImage', (data, UserName) => {
        io.in(socket.university).emit('publishImage', data, UserName);
    });
    
    socket.on('uploadFile', (data, UserName, fileName) => {
        io.in(socket.university).emit('publishFile', data, UserName, fileName);
    });
    
    socket.on('disconnect', () => {
        console.log("User Disconnected");
        delete usernames[socket.UserName + '_' + socket.university];
        socket.leave(socket.university);
        socket.to(socket.university).emit('updateusers', usernames);
    });
});

appServer.listen(5500, () => {
    console.log("server is running at http://localhost:5500");
});
