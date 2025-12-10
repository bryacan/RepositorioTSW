import mongoose from 'mongoose';

// Cadena de conexión típica local
const uri = 'mongodb://127.0.0.1/libreria_test';

(async function() {
  try {
    console.log("Intentando conectar...");
    await mongoose.connect(uri);
    console.log("✅ ¡Conexión exitosa a MongoDB con Mongoose!");

    // Opcional: Verificar el estado de la conexión
    console.log("Estado de la conexión:", mongoose.connection.readyState); 
    // 1 significa conectado

    await mongoose.disconnect();
    console.log("Desconectado correctamente.");
  } catch (err) {
    console.error("❌ Error de conexión:", err.message);
  }
})();