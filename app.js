// ============================================
// CONFIGURACIÓN INICIAL - FÁCIL Y SENCILLA
// ============================================
const express = require('express');
const app = express();
const PORT = 3000;

// Este middleware es mágico: convierte el JSON que envías a un objeto JavaScript
app.use(express.json());

// ============================================
// NUESTRA "BASE DE DATOS" (un simple array)
// ============================================
// Imagina que esto es una tabla en una base de datos
let usuarios = [
    { id: 1, nombre: "Juan", email: "juan@mail.com" },
    { id: 2, nombre: "María", email: "maria@mail.com" }
];

// Para ir asignando nuevos IDs automáticamente
let siguienteId = 3;

// ============================================
// ¡COMENCEMOS CON LOS ENDPOINTS!
// ============================================

// ----------------------------------------------------
// ENDPOINT 1: PÁGINA PRINCIPAL (para no sentirse perdido)
// ----------------------------------------------------
// Prueba en Postman: GET http://localhost:3000
app.get('/', (req, res) => {
    res.json({
        mensaje: "🎉 ¡Bienvenido a tu primera API REST!",
        instrucciones: "En Postman, prueba estos endpoints:",
        endpoints: [
            "GET    /usuarios            → Ver todos",
            "GET    /usuarios/1          → Ver uno",
            "POST   /usuarios            → Crear nuevo",
            "PUT    /usuarios/1          → Actualizar TODO",
            "PATCH  /usuarios/1          → Actualizar un campo",
            "DELETE /usuarios/1          → Eliminar"
        ],
        links:[
            { rel: "todos", method: "GET", href: "/usuarios" },
            { rel: "crear", method: "POST", href: "/usuarios" },
            { rel: "actualizar", method: "PUT", href: `/usuarios/1` },
            { rel: "eliminar", method: "DELETE", href: `/usuarios/1` }   
        ]
    });
});

// ----------------------------------------------------
// ENDPOINT 2: GET /usuarios - VER TODOS
// ----------------------------------------------------
// 📌 QUÉ HACE: Devuelve la lista completa de usuarios
// 📌 CUÁNDO USAR: Cuando quieras ver todos los registros
// 📌 CÓDIGO DE ÉXITO: 200 (OK)
//
// Prueba en Postman: 
// GET http://localhost:3000/usuarios
app.get('/api/v1/usuarios', (req, res) => {
    console.log("📋 Alguien quiere ver TODOS los usuarios");
    
    // 200 significa "todo salió bien" success
    if (usuarios.length === 0) {
        return res.status(404).json({ mensaje: "No hay usuarios registrados",
            links:[
            { rel: "todos", method: "GET", href: "/usuarios" },
            { rel: "crear", method: "POST", href: "/usuarios" },
            { rel: "actualizar", method: "PUT", href: `/usuarios/1` },
            { rel: "eliminar", method: "DELETE", href: `/usuarios/1` }   
        ]
         });
    }

    res.status(200).json({usuarios,
        links:[
            { rel: "todos", method: "GET", href: "/usuarios" },
            { rel: "crear", method: "POST", href: "/usuarios" },
            { rel: "actualizar", method: "PUT", href: `/usuarios/1` },
            { rel: "eliminar", method: "DELETE", href: `/usuarios/1` }   
        ]
    });
});

// ----------------------------------------------------
// ENDPOINT 3: GET /usuarios/:id - VER UNO SOLO
// ----------------------------------------------------
// 📌 QUÉ HACE: Busca y devuelve un usuario específico por su ID
// 📌 CUÁNDO USAR: Para ver los detalles de una persona
// 📌 CÓDIGOS DE ESTADO:
//    - 200: Usuario encontrado
//    - 404: Usuario no existe
//
// Prueba en Postman: 
// GET http://localhost:3000/usuarios/1
app.get('/api/v1/usuarios/:id', (req, res) => {
    // req.params.id captura lo que pongas después de /usuarios/
    // Si pones /usuarios/3, req.params.id será "3"
    const idBuscado = parseInt(req.params.id);
    
    console.log(`🔍 Buscando usuario con ID: ${idBuscado}`);
    
    // Buscar el usuario en el array
    const usuarioEncontrado = usuarios.find(u => u.id === idBuscado);
    
    // ¿Lo encontró? find devuelve undefined si no existe
    if (!usuarioEncontrado) {
        // 404 = Not Found (no encontrado)
        return res.status(404).json({
            error: "Usuario no encontrado",
            mensaje: `No existe un usuario con ID ${idBuscado}`,
            links:[
            { rel: "todos", method: "GET", href: "/usuarios" },
            { rel: "crear", method: "POST", href: "/usuarios" },
            { rel: "actualizar", method: "PUT", href: `/usuarios/${idBuscado}` },
            { rel: "eliminar", method: "DELETE", href: `/usuarios/${idBuscado}` }   
        ]
        });
    }
    
    // 200 = OK (todo bien, aquí está lo que pediste)
    res.status(200).json({data: usuarioEncontrado,
        mensaje: "✅ Usuario encontrado exitosamente",
        //HATEOAS: Agregar enlaces para facilitar la navegación entre endpoints relacionados
        links:[
            { rel: "todos", method: "GET", href: "/usuarios" },
            { rel: "crear", method: "POST", href: "/usuarios" },
            { rel: "actualizar", method: "PUT", href: `/usuarios/${idBuscado}` },
            { rel: "eliminar", method: "DELETE", href: `/usuarios/${idBuscado}` }   
        ]
    });
});

// ----------------------------------------------------
// ENDPOINT 4: POST /usuarios - CREAR NUEVO
// ----------------------------------------------------
// 📌 QUÉ HACE: Agrega un nuevo usuario a la lista
// 📌 CUÁNDO USAR: Cuando te registras en una app
// 📌 CÓDIGOS DE ESTADO:
//    - 201: Usuario creado exitosamente
//    - 400: Faltan datos (error del cliente)
//
// Prueba en Postman:
// POST http://localhost:3000/usuarios
// Body → raw → JSON:
// {
//     "nombre": "Carlos",
//     "email": "carlos@mail.com"
// }
app.post('/api/v1/usuarios', (req, res) => {
    // req.body contiene los datos que enviaste en Postman
    const { nombre, email } = req.body;
    
    console.log("📦 Datos recibidos para crear:", req.body);
    
    // VALIDACIÓN: ¿Enviaron nombre y email?
    if (!nombre || !email) {
        // 400 = Bad Request (el cliente hizo mal la petición)
        return res.status(400).json({
            error: "Faltan datos",
            mensaje: "Debes enviar nombre y email",
            links:[
            { rel: "todos", method: "GET", href: "/usuarios" },
            { rel: "crear", method: "POST", href: "/usuarios" },
            { rel: "actualizar", method: "PUT", href: `/usuarios/1` },
            { rel: "eliminar", method: "DELETE", href: `/usuarios/1` }   
        ]
        });
    }
    
    // Crear el nuevo usuario con un ID automático
    const nuevoUsuario = {
        id: siguienteId,
        nombre: nombre,
        email: email
    };
    
    // Agregar a nuestra "base de datos"
    usuarios.push(nuevoUsuario);
    
    // Incrementar para el próximo ID
    siguienteId++;
    
    // 201 = Created (recurso creado exitosamente)
    res.status(201).json({
        mensaje: "✅ Usuario creado correctamente",
        usuario: nuevoUsuario,
        links:[
            { rel: "todos", method: "GET", href: "/usuarios" },
            { rel: "crear", method: "POST", href: "/usuarios" },
            { rel: "actualizar", method: "PUT", href: `/usuarios/1` },
            { rel: "eliminar", method: "DELETE", href: `/usuarios/1` }   
        ]
    });
});

// ----------------------------------------------------
// ENDPOINT 5: PUT /usuarios/:id - ACTUALIZAR TODO
// ----------------------------------------------------
// 📌 QUÉ HACE: Reemplaza TODOS los datos de un usuario
// 📌 CUÁNDO USAR: Cuando editas un perfil completo
// 📌 CÓDIGOS DE ESTADO:
//    - 200: Usuario actualizado
//    - 400: Faltan datos
//    - 404: Usuario no encontrado
//
// Prueba en Postman:
// PUT http://localhost:3000/usuarios/1
// Body → raw → JSON:
// {
//     "nombre": "Juan Carlos",
//     "email": "juancarlos@mail.com"
// }
app.put('/api/v1/usuarios/:id', (req, res) => {
    const idActualizar = parseInt(req.params.id);
    const { nombre, email } = req.body;
    
    console.log(`✏️ Actualizando TODO el usuario ${idActualizar}:`, req.body);
    
    // VALIDACIÓN: PUT requiere TODOS los campos
    if (!nombre || !email) {
        return res.status(400).json({
            error: "Datos incompletos",
            mensaje: "PUT requiere nombre y email",
            links:[
            { rel: "todos", method: "GET", href: "/usuarios" },
            { rel: "crear", method: "POST", href: "/usuarios" },
            { rel: "actualizar", method: "PUT", href: `/usuarios/${idActualizar}` },
            { rel: "eliminar", method: "DELETE", href: `/usuarios/${idActualizar}` }   
        ]
        });
    }
    
    // Buscar el usuario
    const indice = usuarios.findIndex(u => u.id === idActualizar);
    
    if (indice === -1) {
        return res.status(404).json({
            error: "Usuario no encontrado",
            mensaje: `No existe usuario con ID ${idActualizar}`,
            links:[
            { rel: "todos", method: "GET", href: "/usuarios" },
            { rel: "crear", method: "POST", href: "/usuarios" },
            { rel: "actualizar", method: "PUT", href: `/usuarios/${idActualizar}` },
            { rel: "eliminar", method: "DELETE", href: `/usuarios/${idActualizar}` }   
        ]
        });
    }
    
    // Actualizar TODOS los campos
    usuarios[indice] = {
        id: idActualizar,
        nombre: nombre,
        email: email
    };
    
    res.status(200).json({
        mensaje: "✅ Usuario actualizado completamente",
        usuario: usuarios[indice],
        links:[
            { rel: "todos", method: "GET", href: "/usuarios" },
            { rel: "crear", method: "POST", href: "/usuarios" },
            { rel: "actualizar", method: "PUT", href: `/usuarios/${idActualizar}` },
            { rel: "eliminar", method: "DELETE", href: `/usuarios/${idActualizar}` }   
        ]
    });
});

// ----------------------------------------------------
// ENDPOINT 6: PATCH /usuarios/:id - ACTUALIZAR PARCIAL
// ----------------------------------------------------
// 📌 QUÉ HACE: Actualiza SOLO los campos que envías
// 📌 CUÁNDO USAR: Cambiar solo el email o solo el nombre
// 📌 CÓDIGOS DE ESTADO:
//    - 200: Usuario actualizado
//    - 404: Usuario no encontrado
//
// Prueba en Postman:
// PATCH http://localhost:3000/usuarios/1
// Body → raw → JSON:
// {
//     "email": "nuevoemail@mail.com"
// }
app.patch('/api/v1/usuarios/:id', (req, res) => {
    const idActualizar = parseInt(req.params.id);
    const datosNuevos = req.body;
    
    console.log(`🔧 Actualizando PARCIAL usuario ${idActualizar}:`, datosNuevos);
    
    // Buscar el usuario
    const indice = usuarios.findIndex(u => u.id === idActualizar);
    
    if (indice === -1) {
        return res.status(404).json({
            error: "Usuario no encontrado",
            mensaje: `No existe usuario con ID ${idActualizar}`
        });
    }
    
    // Actualizar SOLO los campos que llegaron
    // Esto es como decir: "toma el usuario actual, y sobreescribe con los nuevos datos"
    usuarios[indice] = {
        ...usuarios[indice],  // los datos que ya tenía
        ...datosNuevos        // los nuevos datos (solo los que enviaste)
    };
    
    res.status(200).json({
        mensaje: "✅ Usuario actualizado parcialmente",
        usuario: usuarios[indice]
    });
});

// ----------------------------------------------------
// ENDPOINT 7: DELETE /usuarios/:id - ELIMINAR
// ----------------------------------------------------
// 📌 QUÉ HACE: Borra un usuario de la lista
// 📌 CUÁNDO USAR: Cuando alguien se da de baja
// 📌 CÓDIGOS DE ESTADO:
//    - 204: Usuario eliminado (sin contenido)
//    - 404: Usuario no encontrado
//
// Prueba en Postman:
// DELETE http://localhost:3000/usuarios/1
app.delete('/api/v1/usuarios/:id', (req, res) => {
    const idEliminar = parseInt(req.params.id);
    
    console.log(`🗑️ Intentando eliminar usuario ${idEliminar}`);
    
    // Verificar que existe
    const indice = usuarios.findIndex(u => u.id === idEliminar);
    
    if (indice === -1) {
        return res.status(404).json({
            error: "Usuario no encontrado",
            mensaje: `No existe usuario con ID ${idEliminar}`
        });
    }
    
    // Eliminar (filter crea un nuevo array sin ese usuario)
    usuarios = usuarios.filter(u => u.id !== idEliminar);
    
    // 204 = No Content (se eliminó correctamente, no hay datos que devolver)
    res.status(204).send();
});

// ----------------------------------------------------
// ENDPOINT EXTRA: Ver estado actual de la base de datos
// ----------------------------------------------------
// Útil para ver cómo van quedando los datos después de tus pruebas
// GET http://localhost:3000/debug
app.get('/api/v1/debug', (req, res) => {
    res.json({
        totalUsuarios: usuarios.length,
        usuarios: usuarios,
        proximoId: siguienteId
    });
});

// ============================================
// MANEJO DE ERROR 404 - RUTA NO ENCONTRADA
// ============================================
// Si el usuario escribe una ruta que no existe, cae aquí
app.use((req, res) => {
    res.status(404).json({
        error: "Ruta no encontrada",
        mensaje: `No hay ningún endpoint en ${req.method} ${req.originalUrl}`,
        sugerencia: "Prueba con GET / para ver todos los endpoints disponibles"
    });
});

// ============================================
// INICIAR EL SERVIDOR
// ============================================
app.listen(PORT, () => {
    console.clear();
    console.log("=".repeat(50));
    console.log("🚀 SERVIDOR CORRIENDO EN http://localhost:" + PORT);
    console.log("=".repeat(50));
    console.log("\n📌 INSTRUCCIONES PARA POSTMAN:");
    console.log("\n1️⃣  Abre Postman");
    console.log("2️⃣  Prueba estos endpoints:\n");
    console.log("   👉 GET    http://localhost:3000/");
    console.log("   👉 GET    http://localhost:3000/api/v1/usuarios");
    console.log("   👉 GET    http://localhost:3000/api/v1/usuarios/1");
    console.log("   👉 POST   http://localhost:3000/api/v1/usuarios");
    console.log("   👉 PUT    http://localhost:3000/api/v1/usuarios/1");
    console.log("   👉 PATCH  http://localhost:3000/api/v1/usuarios/1");
    console.log("   👉 DELETE http://localhost:3000/api/v1/usuarios/1");
    console.log("   👉 GET    http://localhost:3000/api/v1/debug");
    console.log("\n" + "=".repeat(50));
});