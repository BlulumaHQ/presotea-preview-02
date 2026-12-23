// Every fact on this site comes from the old preview of this repo (branch `legacy`, pages Index,
// Menu, About, Store Locations, Franchise, Contact). Nothing here is invented: no prices, phone
// numbers, street addresses, hours, ratings or customer reviews (the old preview had none that
// were real; its testimonials were placeholders and are not used).

export const FACTS = {
  name: "Presotea",
  nameZh: "鮮茶道",
  tagline: "Fresh tea, fresh made",
  email: "presoteabc@gmail.com",
  since: 2006, // established in Taiwan
  stores: "300+", // "more than 300 franchise stores opened since first launch"
  countries: ["Canada", "China", "Indonesia", "Australia"], // "Presotea is also now in …"
  origin: "Taiwan",
  brewing:
    "Presotea has invented a new brewing technology by using a high-temperature and high-pressure machine to extract the essence of tea.",
  leaves: "Every cup is freshly made with quality tea leaves sourced directly from Taiwan.",
  range:
    "After years of research and development, Presotea has an extensive range of unique tea related beverages to offer to our customers.",
  story:
    "Presotea has been established in Taiwan since 2006. It has become one of the well-known tea shops in Taiwan and around the world.",
};

/** The five tea bases (Menu page, "Our Tea Categories"). Colours are only for the drawings. */
export const TEAS = [
  { key: "green", name: "Green Tea", desc: "Green tea is unfermented tea and is known for its sweet refreshing taste and aroma.", liquid: "#B9C65A", deep: "#8E9F33" },
  { key: "flower", name: "Flower Tea", desc: "Commonly known as Jasmine Tea, made by combining the aroma of flowers with tea leaves.", liquid: "#E2C86B", deep: "#C7A542" },
  { key: "black", name: "Black Tea", desc: "Black tea is fully fermented tea. Darjeeling, a type of black tea, is known as the “king of black tea” and has a distinctive aroma and flavour.", liquid: "#A2552A", deep: "#7A3A1A" },
  { key: "matcha", name: "Matcha", desc: "Made from steaming the buds of tea leaves, then dried and ground into powder.", liquid: "#6E9F3A", deep: "#4E7E27" },
  { key: "sencha", name: "SenCha", desc: "Made by steaming fresh tea leaves to prevent fermentation, then kneaded into a straight, flat shape.", liquid: "#C9C24C", deep: "#A39C2C" },
] as const;

/** "Feature drinks — Check out our all time favorites!" The cups on the page are drawings, not product photos. */
export const FEATURED = [
  { key: "classic", name: "Classic Milk Tea", tea: "#C99A6B", milk: "#EAD6BE", pearls: true },
  { key: "taro", name: "Taro Milk Tea", tea: "#B79BC8", milk: "#E3D4EA", pearls: false },
  { key: "matcha", name: "Matcha Latte", tea: "#86AD4B", milk: "#F2EFE2", pearls: false },
  { key: "brown", name: "Brown Sugar Boba", tea: "#E5CFB2", milk: "#F3E7D6", pearls: true, stripes: true },
] as const;

/** Store Locations page: names and cities only (the old preview gave no street addresses). */
export const STORES = [
  { key: "metrotown", name: "Presotea Metrotown", city: "Burnaby, BC" },
  { key: "richmond", name: "Presotea Richmond", city: "Richmond, BC" },
  { key: "coquitlam", name: "Presotea Coquitlam", city: "Coquitlam, BC" },
];

/** Franchise page: what Presotea provides. */
export const FRANCHISE_SUPPORT = ["Training", "Consultation", "Store management counselling", "Machine maintenance and support"];

export const NAV = [
  { href: "/menu", label: "Menu" },
  { href: "/franchise", label: "Franchise" },
  { href: "/about", label: "About" },
  { href: "/store-locations", label: "Stores" },
  { href: "/contact", label: "Contact" },
];

export const PHOTOS = {
  counter: { src: "/images/presotea-bc-store-counter.webp", alt: "Presotea store counter with the 鮮茶道 Presotea sign on a wood-panelled bar" },
  classic: { src: "/images/presotea-classic-milk-tea-in-store.webp", alt: "Classic milk tea with brown sugar held up inside a green Presotea store" },
  trio: { src: "/images/presotea-milk-tea-matcha-fruit-tea.webp", alt: "Matcha, milk tea and fruit tea in sealed cups on a café counter" },
  lineup: { src: "/images/presotea-bubble-tea-lineup.webp", alt: "Matcha milk tea, milk tea and fruit tea with pearls in a row" },
};
