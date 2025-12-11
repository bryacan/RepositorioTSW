import { model, ROL } from './model.mjs';

export function crearLibro(isbn) {
  return {
    isbn: `${isbn}`,
    titulo: `TITULO_${isbn}`,
    autores: `AUTOR_A${isbn}; AUTOR_B${isbn}`,
    resumen: `Lorem ipsum ... [${isbn}]`,
    portada: `http://google.com/${isbn}`,
    stock: 5,
    precio: (Math.random() * 100).toFixed(2),
  };
}

function crearPersona(dni) {
  return {
    dni: `${dni}`,
    nombre: `Nombre ${dni}`,
    apellidos: `Apellido_1${dni} Apellido_2${dni}`,
    direccion: `Direccion ${dni}`,
    email: `${dni}@tsw.uclm.es`,
    password: `${dni}`,
  };
}

export function crearCliente(dni) {
  let cliente = crearPersona(dni);
  cliente.rol = ROL.CLIENTE;
  return cliente;
}

export function crearAdmin(dni) {
  let admin = crearPersona(dni);
  admin.rol = ROL.ADMIN;
  return admin;
}

export async function seed() {
  console.log("🌱 Ejecutando seed inicial...");

  try {
    const ISBNS = ['978-3-16-148410-0', '978-3-16-148410-1', '978-3-16-148410-2', '978-3-16-148410-3', '978-3-16-148410-4'];
    for (const isbn of ISBNS) {
      try {
        await model.addLibro(crearLibro(isbn));
      } catch (e) {
        if (!e.message.includes('ya existe')) console.error(e.message);
      }
    }

    const A_DNIS = ['00000000A', '00000001A', '00000002A', '00000003A', '00000004A'];
    for (const dni of A_DNIS) {
      try {
        await model.addUsuario(crearAdmin(dni));
      } catch (e) { 
         if (!e.message.includes('registrado')) console.error(e.message);
      }
    }

    const C_DNIS = ['00000000C', '00000001C', '00000002C', '00000003C', '00000004C'];
    for (const dni of C_DNIS) {
      try {
        await model.addUsuario(crearCliente(dni));
      } catch (e) {
         if (!e.message.includes('registrado')) console.error(e.message);
      }
    }
    console.log("✅ Seed finalizado correctamente.");
  } catch (error) {
    console.error("❌ Error fatal en el seed:", error);
  }
}