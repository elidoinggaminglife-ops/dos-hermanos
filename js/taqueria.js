// The restaurant's details. Change them here and the whole site follows.
export const LUGAR = {
  phone: '(843) 234-8888',
  address: ['2153 SC-544, Unit G', 'Conway, SC 29526'],
  rating: { score: 4.1, count: 293 }, // from Google, December 2026
  // Opening and closing hour for each day, Sunday first (24-hour clock).
  hours: [[9, 16], [9, 21], [9, 21], [9, 16], [9, 21], [9, 21], [9, 21]],
  // One-off days, such as holidays. Use null for closed: '2026-12-25': null
  special: {},
};

// The menu. Add a price between the quotes and it shows up, for example price: '$2.50'.
// Each group has one picture. Swap in a real photo by changing the file name in foto.
export const MENU = [
  { t: ['Little bites', 'Antojitos'], foto: 'images/antojitos.webp', alt: ['Flautas with crema, queso fresco and green salsa', 'Flautas con crema, queso fresco y salsa verde'], items: [
    { n: 'Tacos estilo México', price: '', d: ['Two corn tortillas, onion and cilantro.', 'Con doble tortilla, cebolla y cilantro.'] },
    { n: 'Gorditas', price: '', d: ['Thick corn cakes, split and stuffed.', 'De maíz, gorditas y bien rellenas.'] },
    { n: 'Sopes', price: '', d: ['Masa with lettuce, tomato, sour cream and queso fresco.', 'Con lechuga, tomate, crema y queso fresco.'] },
    { n: 'Huaraches', price: '', d: ['Long masa base, piled high.', 'Masa larga con todo encima.'] },
    { n: 'Quesadillas', price: '', d: ['Folded, melted and off the griddle.', 'Dobladas, con el queso bien derretido.'] },
    { n: 'Flautas', price: '', d: ['Four to an order, rolled and fried crisp.', 'Orden de cuatro, bien doraditas.'] },
  ] },
  { t: ['Both hands', 'A dos manos'], foto: 'images/a-dos-manos.webp', alt: ['A torta cut in half', 'Una torta partida a la mitad'], items: [
    { n: 'Tortas', price: '', d: ['Mexican sandwich on soft bread.', 'En pan suavecito, con lo que tú quieras.'] },
    { n: 'Torta cubana', price: '', d: ['The big one, with a bit of everything.', 'La grande, con un poco de todo.'] },
    { n: 'Burritos', price: '', d: ['Rice, lettuce, tomato and sour cream inside.', 'Con arroz, lechuga, tomate y crema.'] },
  ] },
  { t: ['Plates', 'Platillos'], foto: 'images/platillos.webp', alt: ['Red enchiladas with rice and beans', 'Enchiladas rojas con arroz y frijoles'], items: [
    { n: 'Bistec encebollado', price: '', d: ['Grilled steak, onions and jalapeños, with rice and beans.', 'Bistec con cebolla y jalapeño, arroz y frijoles.'] },
    { n: 'Chilaquiles rojos o verdes', price: '', d: ['With grilled chicken, steak or eggs.', 'Con pollo, bistec o huevos.'] },
    { n: 'Chile relleno', price: '', d: ['Stuffed pepper in salsa.', 'Relleno y bañado en salsa.'] },
    { n: 'Enchiladas', price: '', d: ['Rolled, sauced and topped.', 'Enrolladas y bañadas en salsa.'] },
    { n: 'Fajitas', price: '', d: ['Peppers and onions, straight off the heat.', 'Con pimientos y cebolla, recién hechas.'] },
  ] },
  { t: ['From the sea', 'Mariscos'], foto: 'images/mariscos.webp', alt: ['Shrimp cocktail with lime and crackers', 'Coctel de camarón con limón y galletas'], items: [
    { n: 'Tostadas de ceviche', price: '', d: ['Shrimp ceviche on a crisp tostada.', 'Ceviche de camarón en tostada.'] },
    { n: 'Coctel de camarón', price: '', d: ['Cold shrimp cocktail, Mexican style.', 'Bien frío, al estilo mexicano.'] },
    { n: 'Caldo de mariscos', price: '', d: ['Seafood soup, served hot.', 'Caldito caliente de mariscos.'] },
  ] },
];
