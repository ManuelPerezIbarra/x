const { app, BrowserWindow, Menu, ipcMain } = require('electron'); // ✅ AÑADIDO: ipcMain
const path = require('path');
const fs = require('fs'); // ✅ AÑADIDO: fs para sistema de archivos

// ========== CÓDIGO NUEVO: Gestión de datos en disco duro ==========
const USER_DATA_PATH = app.getPath('userData');
const DATA_FILE = path.join(USER_DATA_PATH, 'qubit_data.json');

// Guardar datos en el disco duro
ipcMain.handle('save-data', async (event, data) => {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
        console.log('✅ Datos guardados correctamente en:', DATA_FILE);
        return { success: true };
    } catch (error) {
        console.error('❌ Error guardando datos:', error);
        return { success: false, error: error.message };
    }
});

// Cargar datos desde el disco duro
ipcMain.handle('load-data', async () => {
    try {
        if (fs.existsSync(DATA_FILE)) {
            const data = fs.readFileSync(DATA_FILE, 'utf8');
            console.log('✅ Datos cargados correctamente desde:', DATA_FILE);
            return { success: true, data: JSON.parse(data) };
        }
        console.log('ℹ️ No hay datos previos, iniciando con estado limpio');
        return { success: true, data: null };
    } catch (error) {
        console.error('❌ Error cargando datos:', error);
        return { success: false, error: error.message };
    }
});
// ========== FIN CÓDIGO NUEVO ==========

function createWindow() {
    // Crear la ventana del navegador
    const mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 800,
        minHeight: 600,
        icon: path.join(__dirname, 'icon.png'), // Opcional: añade tu icono aquí
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'), // ✅ AÑADIDO: preload para acceso seguro
            nodeIntegration: false, // ✅ MODIFICADO: false por seguridad (era true)
            contextIsolation: true, // ✅ MODIFICADO: true por seguridad (era false)
            enableRemoteModule: false, // ✅ MODIFICADO: false (deprecado)
            webSecurity: true,
            // IMPORTANTE: Estas opciones permiten la edición correcta
            disableDialogs: false,
            spellcheck: false,  // Desactiva el corrector ortográfico para mejor rendimiento
            // Permitir clipboard
            enableWebSQL: false,
            allowRunningInsecureContent: false
        },
        // Opciones de apariencia
        backgroundColor: '#e0e5ec',
        show: false, // No mostrar hasta que esté lista
        autoHideMenuBar: true, // Ocultar la barra de menú (sin File, Edit, View, etc.)
        frame: true // Mostrar marco de ventana nativo
    });

    // Eliminar completamente el menú de la aplicación
    Menu.setApplicationMenu(null);

    // Cargar el archivo index.html
    mainWindow.loadFile('index.html');

    // Mostrar la ventana maximizada cuando esté lista
    mainWindow.once('ready-to-show', () => {
        mainWindow.maximize(); // Maximizar la ventana
        mainWindow.show();
    });

    // Opcional: Abrir DevTools automáticamente en desarrollo
    // Comenta esta línea en producción
    // mainWindow.webContents.openDevTools();

    // Manejar enlaces externos (abrirlos en navegador por defecto)
    mainWindow.webContents.setWindowOpenHandler(({ url }) => {
        require('electron').shell.openExternal(url);
        return { action: 'deny' };
    });

    // Log de errores en consola
    mainWindow.webContents.on('console-message', (event, level, message, line, sourceId) => {
        console.log(`Console [${level}]: ${message}`);
    });
}

// Este método se llamará cuando Electron haya terminado la inicialización
app.whenReady().then(() => {
    createWindow();

    app.on('activate', function () {
        // En macOS es común volver a crear una ventana cuando
        // se hace clic en el icono del dock y no hay otras ventanas abiertas
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

// Salir cuando todas las ventanas estén cerradas, excepto en macOS
app.on('window-all-closed', function () {
    if (process.platform !== 'darwin') app.quit();
});

// En este archivo puedes incluir el resto del código específico del proceso principal
// de tu aplicación. También puedes ponerlo en archivos separados y requerirlos aquí.
