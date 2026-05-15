const mongoose = require('mongoose');

const ComentarioSchema = new mongoose.Schema({
    titulo: { type: String, required: true },
    texto:  { type: String, required: true },
    autor:  { type: String, required: true },
    receitaId: { type: Number, required: true } // ID da receita do PostgreSQL
}, { timestamps: true });

module.exports = mongoose.model('comentario', ComentarioSchema);