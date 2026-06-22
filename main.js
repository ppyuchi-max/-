const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;

// 로컬 데이터베이스 파일 경로 설정 (%APPDATA%/reading-manager/db.json)
const dataDir = path.join(app.getPath('userData'), 'reading-manager');
const dbPath = path.join(dataDir, 'db.json');

// 데이터베이스 초기화
function initDB() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (!fs.existsSync(dbPath)) {
    const initialData = {
      users: [],
      materials: [],
      records: []
    };
    fs.writeFileSync(dbPath, JSON.stringify(initialData, null, 2), 'utf-8');
  }
}

// 데이터 읽기
function readDB() {
  try {
    initDB();
    const data = fs.readFileSync(dbPath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('DB Read Error:', error);
    return { users: [], materials: [], records: [] };
  }
}

// 데이터 쓰기
function writeDB(data) {
  try {
    initDB();
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error('DB Write Error:', error);
    return false;
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1100,
    height: 800,
    minWidth: 900,
    minHeight: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    title: '고려대학교 서어서문학과 독서/학술 자료 관리 시스템',
    icon: path.join(__dirname, 'src', 'assets', 'icon.png'), // 아이콘 지정 가능
    frame: true
  });

  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'));

  // 개발자 도구 (필요시 활성화)
  mainWindow.webContents.openDevTools();
}

app.whenReady().then(() => {
  initDB();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// === IPC 핸들러 정의 ===

// 1. 회원가입
ipcMain.handle('auth-register', (event, { username, email, password }) => {
  const db = readDB();
  const userExists = db.users.some(u => u.username === username);
  if (userExists) {
    return { success: false, message: '이미 존재하는 아이디입니다.' };
  }
  const emailExists = db.users.some(u => u.email === email);
  if (emailExists) {
     return { success: false, message: '이미 등록된 이메일입니다.' };
  }
  
  db.users.push({ username, email, password });
  writeDB(db);
  return { success: true, message: '회원가입이 완료되었습니다.' };
});

// 2. 로그인
ipcMain.handle('auth-login', (event, { username, password }) => {
  const db = readDB();
  const user = db.users.find(u => u.username === username && u.password === password);
  if (user) {
    return { success: true, user: { username: user.username, email: user.email } };
  }
  return { success: false, message: '아이디 또는 비밀번호가 일치하지 않습니다.' };
});

// 3. 자료 등록
ipcMain.handle('db-add-material', (event, { username, type, title, author, pubYear, field, tags }) => {
  const db = readDB();
  const newMaterial = {
    id: 'mat_' + Date.now(),
    username, // 작성자 구분을 위해 추가
    type, // '책', '논문', '기사', '보고서'
    title,
    author,
    pubYear,
    field,
    tags: tags || [],
    regDate: new Date().toISOString().split('T')[0] // YYYY-MM-DD
  };

  db.materials.push(newMaterial);
  writeDB(db);
  return { success: true, material: newMaterial };
});

// 4. 자료 목록 조회
ipcMain.handle('db-get-materials', (event, username) => {
  const db = readDB();
  // 로그인한 유저의 자료만 필터링
  const userMaterials = db.materials.filter(m => m.username === username);
  return { success: true, materials: userMaterials };
});

// 5. 독서 기록 작성/저장
ipcMain.handle('db-save-record', (event, { username, materialId, readDate, summary, memorable, thoughts }) => {
  const db = readDB();
  // 이미 해당 자료의 독서 기록이 있는지 확인
  const existingRecordIndex = db.records.findIndex(r => r.materialId === materialId && r.username === username);
  
  const recordData = {
    id: existingRecordIndex >= 0 ? db.records[existingRecordIndex].id : 'rec_' + Date.now(),
    username,
    materialId,
    readDate,
    summary,
    memorable,
    thoughts,
    saveDate: new Date().toISOString().split('T')[0]
  };

  if (existingRecordIndex >= 0) {
    db.records[existingRecordIndex] = recordData;
  } else {
    db.records.push(recordData);
  }

  writeDB(db);
  return { success: true, record: recordData };
});

// 6. 독서 기록 조회
ipcMain.handle('db-get-record', (event, { username, materialId }) => {
  const db = readDB();
  const record = db.records.find(r => r.materialId === materialId && r.username === username);
  return { success: true, record: record || null };
});
