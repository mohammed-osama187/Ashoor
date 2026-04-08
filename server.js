const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: "*" } // عشان تسمح لأي جهاز يدخل على السيرفر
});

// مخزن بسيط لحالة المسابقة
let gameState = {
    currentStage: 'Waiting',
    timeLeft: 120,
    scores: { team1: 0, team2: 0, team3: 0, team4: 0 }
};

io.on('connection', (socket) => {
    console.log('جهاز جديد اتصل: ' + socket.id);

    // أول ما حد يدخل يبعتله الحالة الحالية فوراً
    socket.emit('init-state', gameState);

    // لما الأدمن يغير المرحلة
    socket.on('change-stage', (data) => {
        gameState.currentStage = data.name;
        gameState.timeLeft = data.time;
        io.emit('stage-updated', gameState); // نبعت التحديث لكل الناس
    });

    // لما الأدمن يحدث النقط
    socket.on('update-score', (data) => {
        gameState.scores[`team${data.teamId}`] += data.points;
        io.emit('score-updated', gameState.scores);
    });

    // التحكم في التايمر (Start/Pause)
    socket.on('timer-control', (action) => {
        io.emit('timer-action', action);
    });
});

server.listen(3000, () => {
    console.log('السيرفر شغال على بورت 3000 يا هندسة 🚀');
});