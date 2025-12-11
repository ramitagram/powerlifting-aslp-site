const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);

app.use(express.static('public'));

let votes = {
  left: null,
  center: null,
  right: null
};

io.on('connection', (socket) => {
  console.log('Cliente conectado');
  
  socket.emit('initialState', votes);
  
  socket.on('voteSubmitted', (data) => {
    const { position, color, reason } = data;
    if (votes.hasOwnProperty(position)) {
      votes[position] = { color, reason };
      io.emit('voteSubmitted', { position, color, reason });
      
      // Verificar si todos votaron
      if (votes.left !== null && votes.center !== null && votes.right !== null) {
        console.log('Todos votaron:', votes);
        io.emit('allVotesDone', votes);
      }
    }
  });

  socket.on('timerStart', () => {
    io.emit('timerStart');
  });

  socket.on('timerReset', () => {
    io.emit('timerReset');
  });
  
  socket.on('resetLights', () => {
    votes = {
      left: null,
      center: null,
      right: null
    };
    io.emit('resetLights', votes);
  });

  socket.on('disconnect', () => {
    console.log('Cliente desconectado');
  });
});

const PORT = process.env.PORT || 3000;
http.listen(PORT, '0.0.0.0', () => {
  const os = require('os');
  const interfaces = os.networkInterfaces();
  let localIP = 'localhost';

  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        localIP = iface.address;
        break;
      }
    }
    if (localIP !== 'localhost') break;
  }

  console.log(`Servidor corriendo en:`);
  console.log(`  Local:   http://localhost:${PORT}`);
  console.log(`  Red:     http://${localIP}:${PORT}`);
  console.log(`\nPara ver resultados: http://${localIP}:${PORT}/`);
  console.log(`Para control de jueces: http://${localIP}:${PORT}/judge.html`);
});
