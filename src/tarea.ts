interface Producto {
  nombre: string;
  precio: number;
}

const productos: Producto[] = [
  { nombre: "Teclado", precio: 120 },
  { nombre: "Mouse", precio: 45 },
  { nombre: "Monitor", precio: 300 },
];

const total = productos.reduce((acumulador, prod) => {
  return acumulador + prod.precio;
}, 0);

console.log("Total: " + total);


// HACER TAREA , INVESTIGAR : SOLID
