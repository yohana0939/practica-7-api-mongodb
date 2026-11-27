// Cargar las variables de entorno del archivo .env (la URI de MongoDB y el puerto)
require('dotenv').config()

// Importar Express (servidor) y Mongoose (conexión con MongoDB)
const express = require('express')
const mongoose = require('mongoose')

// Importar el modelo Producto creado en models/Producto.js
const Producto = require('./models/Producto')

// Crear la aplicación de Express
const app = express()

// Middleware que permite leer el cuerpo (body) de las peticiones en formato JSON
app.use(express.json())

// Conectarse a MongoDB usando la URI guardada en el archivo .env
// (la URI no se escribe en el código para no exponer la contraseña)
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Conectado a MongoDB'))
    .catch(error => console.log('Error al conectar a MongoDB:', error.message))

// ------------------------------------------------------------
// GET /productos - Listar todos los productos de la base de datos
// ------------------------------------------------------------
app.get('/productos', async (req, res) => {
    try {
        // find() sin filtros devuelve todos los documentos de la colección
        const productos = await Producto.find()
        res.json(productos)
    } catch (error) {
        // Error inesperado del servidor o de la base de datos
        res.status(500).json({ mensaje: 'Error al obtener los productos' })
    }
})

// ------------------------------------------------------------
// GET /productos/:id - Obtener un producto por su _id
// Responde 404 si no existe y 400 si el id no tiene formato válido
// ------------------------------------------------------------
app.get('/productos/:id', async (req, res) => {
    try {
        // findById busca un documento por su _id
        const producto = await Producto.findById(req.params.id)

        // Si no se encontró, responder 404
        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        res.json(producto)
    } catch (error) {
        // Mongoose lanza un error si el id no tiene un formato válido
        res.status(400).json({ mensaje: 'Id no valido' })
    }
})

// ------------------------------------------------------------
// POST /productos - Crear un nuevo producto en la base de datos
// Responde 201 con el producto creado, o 400 si faltan campos
// ------------------------------------------------------------
app.post('/productos', async (req, res) => {
    try {
        // Extraer los tres campos que llegan en el cuerpo de la petición
        const { nombre, descripcion, precio } = req.body

        // Validación: si falta alguno de los tres campos, responder 400
        if (!nombre || !descripcion || precio === undefined) {
            return res.status(400).json({ mensaje: 'Los campos nombre, descripcion y precio son obligatorios' })
        }

        // create() guarda el nuevo documento en MongoDB (el _id lo genera MongoDB)
        const nuevoProducto = await Producto.create({ nombre, descripcion, precio })

        // Responder con código 201 (creado) y el producto guardado
        res.status(201).json(nuevoProducto)
    } catch (error) {
        // Error de validación del schema (por ejemplo, un precio negativo)
        res.status(400).json({ mensaje: error.message })
    }
})

// ------------------------------------------------------------
// PUT /productos/:id - Actualizar un producto existente
// Responde 200 con el producto actualizado, 400 si faltan campos
// o el id no es válido, y 404 si el producto no existe
// ------------------------------------------------------------
app.put('/productos/:id', async (req, res) => {
    try {
        // Extraer los nuevos datos del cuerpo de la petición
        const { nombre, descripcion, precio } = req.body

        // Validación: los tres campos son obligatorios
        if (!nombre || !descripcion || precio === undefined) {
            return res.status(400).json({ mensaje: 'Los campos nombre, descripcion y precio son obligatorios' })
        }

        // findByIdAndUpdate busca por _id y actualiza el documento
        // new: true devuelve el documento ya actualizado
        // runValidators: true aplica las validaciones del schema al actualizar
        const productoActualizado = await Producto.findByIdAndUpdate(
            req.params.id,
            { nombre, descripcion, precio },
            { new: true, runValidators: true }
        )

        // Si no existe el producto, responder 404
        if (!productoActualizado) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        // Responder con código 200 y el producto actualizado
        res.status(200).json(productoActualizado)
    } catch (error) {
        // Id con formato inválido o error de validación del schema
        res.status(400).json({ mensaje: 'Id o datos no validos' })
    }
})

// ------------------------------------------------------------
// DELETE /productos/:id - Eliminar un producto
// Responde con un mensaje y el producto eliminado, o 404 si no existe
// ------------------------------------------------------------
app.delete('/productos/:id', async (req, res) => {
    try {
        // findByIdAndDelete elimina el documento y devuelve el producto eliminado
        const productoEliminado = await Producto.findByIdAndDelete(req.params.id)

        // Si no existe el producto, responder 404
        if (!productoEliminado) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        // Responder con un mensaje de confirmación y los datos del producto eliminado
        res.json({ mensaje: 'Producto eliminado', producto: productoEliminado })
    } catch (error) {
        // Id con formato inválido
        res.status(400).json({ mensaje: 'Id no valido' })
    }
})

// ------------------------------------------------------------
// Iniciar el servidor (usa el puerto del .env, o el 3000 por defecto)
// ------------------------------------------------------------
const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`)
})