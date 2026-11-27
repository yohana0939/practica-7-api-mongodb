// Importar Mongoose, la librería que conecta Node.js con MongoDB
const mongoose = require('mongoose')

// Schema: define la estructura y las validaciones de un producto
const productoSchema = new mongoose.Schema({
    // Nombre del producto: texto obligatorio
    nombre: { type: String, required: true },

    // Descripción del producto: texto obligatorio
    descripcion: { type: String, required: true },

    // Precio: número obligatorio y no negativo (mínimo 0)
    precio: { type: Number, required: true, min: 0 }
})

// Exportar el modelo "Producto" para usarlo en app.js
// Mongoose guardará los datos en la colección "productos"
module.exports = mongoose.model('Producto', productoSchema)