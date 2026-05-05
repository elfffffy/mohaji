import { app, BrowserWindow, Tray, Menu, screen, nativeImage, ipcMain } from 'electron';
import * as path from 'path';
import { startHookServer, HOOK_PORT } from './server';

// 단일 인스턴스 락 — 두 번 실행되어도 기존 창 활성화
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
}

const isDev = !app.isPackaged;
const WINDOW_WIDTH = 380;
const WINDOW_HEIGHT = 520;
const MARGIN = 16; // 화면 가장자리에서 떨어진 거리

let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;

function getBottomRightPosition() {
  const display = screen.getPrimaryDisplay();
  const { workArea } = display; // taskbar 제외 영역
  return {
    x: workArea.x + workArea.width - WINDOW_WIDTH - MARGIN,
    y: workArea.y + workArea.height - WINDOW_HEIGHT - MARGIN,
  };
}

function createWindow() {
  const { x, y } = getBottomRightPosition();

  mainWindow = new BrowserWindow({
    width: WINDOW_WIDTH,
    height: WINDOW_HEIGHT,
    x,
    y,
    frame: false,
    transparent: true,
    resizable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    show: false, // 시작 시 숨김 — 훅이 호출되면 보여줌
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.setAlwaysOnTop(true, 'screen-saver'); // 거의 모든 창 위로

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    // 개발 시 자동으로 띄워서 디버깅 편하게
    mainWindow.webContents.once('did-finish-load', () => {
      showWindow();
    });
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // 사용자가 ESC 누르면 숨김
  mainWindow.webContents.on('before-input-event', (_, input) => {
    if (input.key === 'Escape') {
      hideWindow();
    }
  });
}

function showWindow() {
  if (!mainWindow) {
    createWindow();
    return;
  }
  // 매번 위치 다시 계산 (모니터 변경/해상도 변경 대응)
  const { x, y } = getBottomRightPosition();
  mainWindow.setBounds({ x, y, width: WINDOW_WIDTH, height: WINDOW_HEIGHT });
  mainWindow.showInactive(); // 포커스 뺏지 않음 — 사용자가 AI 도구에 그대로 머무를 수 있게
}

function hideWindow() {
  if (mainWindow && mainWindow.isVisible()) {
    mainWindow.hide();
  }
}

function toggleWindow() {
  if (!mainWindow) {
    createWindow();
    return;
  }
  if (mainWindow.isVisible()) {
    hideWindow();
  } else {
    showWindow();
  }
}

function createTray() {
  // 빈 1x1 투명 이미지로 시작 — 사용자가 build/icon.png 넣으면 교체됨
  const iconPath = path.join(
    isDev ? path.join(__dirname, '..') : process.resourcesPath,
    'build',
    'tray.png'
  );
  let image = nativeImage.createFromPath(iconPath);
  if (image.isEmpty()) {
    image = nativeImage.createEmpty();
  }

  tray = new Tray(image);
  tray.setToolTip('MOHAJI — CS 학습 보조');

  const contextMenu = Menu.buildFromTemplate([
    { label: '열기/닫기', click: toggleWindow },
    { label: `훅 서버: http://localhost:${HOOK_PORT}`, enabled: false },
    { type: 'separator' },
    { label: '종료', click: () => app.quit() },
  ]);
  tray.setContextMenu(contextMenu);
  tray.on('click', toggleWindow);
}

app.whenReady().then(() => {
  createWindow();
  createTray();

  // Claude Code 훅이 호출할 로컬 서버 시작
  startHookServer({
    onShow: showWindow,
    onHide: hideWindow,
    onToggle: toggleWindow,
  });

  // IPC: renderer → main 통신
  ipcMain.handle('window:hide', () => hideWindow());
  ipcMain.handle('window:show', () => showWindow());
  ipcMain.handle('app:quit', () => app.quit());
});

app.on('second-instance', () => {
  // 이미 실행 중일 때 다시 실행하면 보여주기만
  showWindow();
});

// 모든 창이 닫혀도 앱을 종료하지 않음 (트레이로 잔류).
// 이 빈 핸들러를 등록하면 기본 종료 동작이 무력화됨.
app.on