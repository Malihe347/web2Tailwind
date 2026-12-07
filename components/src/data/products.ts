import americano from "../assets/img/americano.jpg";
import cappuccino from "../assets/img/cappuccino.jpg";
import coldBrew from "../assets/img/cold-brew.jpg";
import espresso from "../assets/img/espresso.jpg";
import flatWhite from "../assets/img/flat-white.jpg";
import latte from "../assets/img/latte.jpg";
import macchiato from "../assets/img/macchiato.jpg";
import mocha from "../assets/img/mocha.jpg";

import type { Product } from "../types/product";
export type { Product } from "../types/product";
export const categories = ["Coffee", "Iced coffee", "Tea", "Milkshakes", "Desserts"];
export const products: Product[] = [
  { id: "cappuccino", name: "Cappuccino", text: "Espresso with velvety steamed milk foam", price: 4.5, image: cappuccino, category: "Coffee" },
  { id: "espresso", name: "Espresso", text: "Short, rich shot of our house roast", price: 2.9, image: espresso, category: "Coffee" },
  { id: "latte", name: "Latte", text: "Soft milk, light foam and a pinch of cinnamon", price: 4.8, image: latte, category: "Coffee" },
  { id: "americano", name: "Americano", text: "Double espresso topped with hot water", price: 3.6, image: americano, category: "Coffee" },
  { id: "mocha", name: "Mocha", text: "Espresso, chocolate and whipped cream", price: 5.4, image: mocha, category: "Coffee" },
  { id: "macchiato", name: "Caramel Macchiato", text: "Milk, espresso and caramel drizzle", price: 5.2, image: macchiato, category: "Coffee" },
  { id: "flat-white", name: "Flat White", text: "Smooth microfoam over a double ristretto", price: 4.6, image: flatWhite, category: "Coffee" },
  { id: "cold-brew", name: "Cold Brew", text: "Slow steeped for 18 hours, served on ice", price: 4.9, image: coldBrew, category: "Iced coffee" },
];
export const formatPrice = (price: number) => `$${price.toFixed(2)}`;
