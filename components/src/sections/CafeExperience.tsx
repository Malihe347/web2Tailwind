import { useState } from "react";
import heroImage from "../assets/img/hero-iced-coffee.jpg";
import icedLatte from "../assets/img/iced-latte.jpg";
import { ScrollExperience } from "../components/shared/ScrollExperience";
import { CoffeeSpill } from "../components/shared/CoffeeSpill";
import { categories, formatPrice, products, type Product } from "../data/products";

const links = ["Home", "Menu", "About", "Delivery", "Contacts"];
const ids: Record<string, string> = { Home: "home", Menu: "menu", About: "about", Delivery: "delivery", Contacts: "contacts" };

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [basket, setBasket] = useState<Product[]>([]);
  const [active, setActive] = useState(categories[0]);
  const [offset, setOffset] = useState(0);
  const shown = Array.from({ length: 8 }, (_, index) => products[(offset + index) % products.length]);
  const add = (product: Product) => setBasket((current) => [...current, product]);
  const shift = (direction: number) => setOffset((value) => (value + direction * 4 + products.length) % products.length);
  return <main>
    <ScrollExperience />
    <CoffeeSpill />
    <section id="home" className="hero">
      <img className="hero-photo" src={heroImage} alt="Iced coffee with cream on a stone block" width="1536" height="1024" fetchPriority="high" />
      <div className="hero-fade" />
      <header className="header"><a href="#home" className="brand">Drinko</a><nav className="desktop-nav">{links.map(link => <a href={`#${ids[link]}`} key={link}>{link}</a>)}</nav><div className="header-actions"><a href="#menu" aria-label="Basket" className="icon-button">⌑{basket.length > 0 && <b>{basket.length}</b>}</a><button className="icon-button mobile-only" aria-expanded={menuOpen} aria-label="Open menu" onClick={() => setMenuOpen(v => !v)}>{menuOpen ? "×" : "☰"}</button></div></header>
      {menuOpen && <nav className="mobile-nav">{links.map(link => <a href={`#${ids[link]}`} onClick={() => setMenuOpen(false)} key={link}>{link}</a>)}</nav>}
      <div className="hero-copy"><span className="welcome">Welcome</span><h1><span>Order</span><span>Coffee</span></h1></div>
      <img className="floating-glass" src={heroImage} alt="" />
    </section>
    <section id="menu" className="menu-section"><div className="section-heading"><h2>Menu <i>/</i> <em>drinks</em></h2><a href="#basket" className="basket-button">⌑ my basket <b>{basket.length}</b></a></div><div className="categories">{categories.map(category => <button className={active === category ? "active" : ""} key={category} onClick={() => setActive(category)}>{category}</button>)}</div><div className="product-grid">{shown.map(product => product && <article className="product-card menu-reveal" key={product.id}><img src={product.image} alt={product.name} loading="lazy"/><h3>{product.name}</h3><p>{product.text}</p><div><strong>{formatPrice(product.price)}</strong><button onClick={() => add(product)}>to cart</button></div></article>)}</div><div className="pagination"><button className="round" onClick={() => shift(-1)} aria-label="Previous">←</button><button className="more" onClick={() => setOffset(0)}>More</button><button className="round" onClick={() => shift(1)} aria-label="Next">→</button></div></section>
    <section className="new-drink" id="about"><div className="new-drink-copy"><span>New drink</span><h2>Iced Latte</h2><p>Double espresso poured over cold milk and crystal ice. Light, creamy and refreshing — our new favourite for warm days.</p><div className="price"><strong>{formatPrice(6.5)}</strong><del>{formatPrice(7.8)}</del></div><dl><div><dt>Volume</dt><dd>350 <small>ml</small></dd></div><div><dt>Energy</dt><dd>140 <small>kcal</small></dd></div><div><dt>Ready in</dt><dd>3 <small>min</small></dd></div></dl></div><div className="new-drink-image"><img src={icedLatte} alt="Iced latte with a striped straw" loading="lazy"/></div></section>
    <footer id="contacts"><div><span className="brand">Drinko</span><p id="delivery">Naturally crafted coffee, delivered with care.</p></div><a href="mailto:hello@drinko.cafe">hello@drinko.cafe</a><p id="basket">{basket.length ? `${basket.length} item${basket.length === 1 ? "" : "s"} in your basket` : "Your basket is waiting."}</p></footer>
  </main>;
}
