const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'), // Caso precise no futuro
    },
  });

  // Forçamos o carregamento do localhost (Vite) para o desenvolvimento
  const url = 'http://localhost:5173';

  win.loadURL(url).catch(() => {
    // Se o Vite ainda não subiu, ele tenta recarregar após 2 segundos
    console.log("Aguardando servidor Vite...");
    setTimeout(() => {
      win.loadURL(url);
    }, 2000);
  });

  // Se quiser que o console de erros abra sozinho, desiscomente a linha abaixo:
  // win.webContents.openDevTools();
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});