"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function MerchandiseFinal({ initialCollection = "All" }) {
  const router = useRouter();

  const [cart, setCart] = useState([]);
  const [quantities, setQuantities] = useState({});
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState({});
  const [selectedColor, setSelectedColor] = useState({});
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // HERO SLIDER
  const [slide, setSlide] = useState(0);
  const heroTimerRef = useRef(null);

  // COLLECTION -> page navigation + filtering
  const [activeCollection, setActiveCollection] = useState(initialCollection);

  useEffect(() => {
    setActiveCollection(initialCollection || "All");
  }, [initialCollection]);

  useEffect(() => {
    const savedCart = localStorage.getItem("cart");
    if (savedCart) setCart(JSON.parse(savedCart));
  }, []);

  const toSlug = (s) =>
    encodeURIComponent(
      String(s || "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "-"),
    );

  const normalize = (s) =>
    String(s || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-");

  const goCollection = (c) => {
    if (c === "All") router.push("/merchandise");
    else router.push(`/merchandise/${toSlug(c)}`);
  };

  const page1 = [
    {
      id: 1,
      name: "Crowdfund T-Shirt",
      price: 699,
      desc: "Premium cotton supporter tee",
      category: "T-Shirts",

      sizes: ["S", "M", "L", "XL"],
      colors: ["Black", "White", "Blue"],
      rating: 4.5,
      reviews: 128,
      reviewText: "Super comfortable and premium quality!",
      image: "/merch/tshirt.jpg",
    },
    {
      id: 2,
      name: "Supporter Hoodie",
      price: 1499,
      desc: "Warm hoodie for supporters",
      category: "Hoodies",

      sizes: ["S", "M", "L", "XL"],
      colors: ["Black", "White", "Blue"],
      rating: 4.4,
      reviews: 120,
      reviewText:
        "Super soft and warm. Perfect for daily wear and the design looks amazing.",
      image: "/merch/hoodie.jpg",
    },
    {
      id: 3,
      name: "Crowdfund Mug",
      price: 399,
      desc: "Ceramic mug",
      category: "Mugs",
      rating: 4.4,
      reviews: 132,
      reviewText:
        "The mug feels sturdy and the print is very clear. Using it every day!",
      image: "/merch/mug.jpg",
    },
    {
      id: 4,
      name: "Sticker Pack",
      price: 199,
      desc: "Set of 10 stickers",
      category: "Stickers",
      rating: 4.4,
      reviews: 203,
      reviewText: "Attractive Designs. The design is clean and premium.",
      image: "/merch/stickers.jpg",
    },
    {
      id: 5,
      name: "Supporter Cap",
      price: 299,
      desc: "Adjustable cap",
      category: "Accessories",
      rating: 4.4,
      reviews: 420,
      reviewText:
        "Comfortable to wear and fits well. The design is clean and premium.",
      image: "/merch/cap.jpg",
    },
    {
      id: 6,
      name: "Keychain",
      price: 149,
      desc: "Metal keychain",
      category: "Accessories",
      rating: 4.4,
      reviews: 120,
      reviewText: "High-quality with vibrant colors. Totally loved them!",
      image: "/merch/keychain.jpg",
    },
    {
      id: 7,
      name: "Badge Pack",
      price: 99,
      desc: "Supporter badges",
      category: "Accessories",
      rating: 4.4,
      reviews: 120,
      reviewText: "Attractive and durable. Looks awesome, Love it.",
      image: "/merch/badge.jpg",
    },
    {
      id: 8,
      name: "Notebook",
      price: 249,
      desc: "A5 notebook",
      category: "Accessories",
      rating: 4.4,
      reviews: 120,
      reviewText:
        "Perfect for daily notes and planning. Very neat and professional look.",
      image: "/merch/notebook.jpg",
    },
  ];

  const page2 = [
    {
      id: 9,
      name: "Premium Hoodie",
      price: 1799,
      desc: "Limited edition hoodie",
      category: "Hoodies",
      sizes: ["S", "M", "L", "XL"],
      colors: ["Black", "White", "Blue"],
      rating: 4.4,
      reviews: 120,
      reviewText:
        "Extremely soft and warm. The fabric quality feels truly premium.",
      image: "/merch/premium-hoodie.jpg",
    },
    {
      id: 10,
      name: "Oversized Tee",
      price: 899,
      desc: "Street style tee",
      category: "T-Shirts",
      sizes: ["S", "M", "L", "XL"],
      colors: ["Black", "White", "Blue"],
      rating: 4.4,
      reviews: 120,
      reviewText:
        "The oversized fit is perfect and trendy. Fabric feels breathable and high quality.",
      image: "/merch/oversized-tee.jpg",
    },
    {
      id: 11,
      name: "Travel Mug",
      price: 499,
      desc: "Steel mug",
      category: "Mugs",
      rating: 4.4,
      reviews: 120,
      reviewText:
        "Keeps drinks hot for a long time and doesn’t leak. Perfect for travel.",
      image: "/merch/travel-mug.jpg",
    },
    {
      id: 12,
      name: "Poster Pack",
      price: 299,
      desc: "Motivational posters",
      category: "Accessories",
      rating: 4.4,
      reviews: 120,
      reviewText:
        "Print quality is sharp and colors look vibrant. Instantly upgrades the room.",
      image: "/merch/poster.jpg",
    },
    {
      id: 13,
      name: "Supporter Wristband",
      price: 149,
      desc: "Silicone band",
      category: "Accessories",
      rating: 4.4,
      reviews: 120,
      reviewText: "Comfortable to wear all day and the quality is really good.",
      image: "/merch/wristband.jpg",
    },
    {
      id: 14,
      name: "Phone Stand",
      price: 199,
      desc: "Desk stand",
      category: "Accessories",
      rating: 4.4,
      reviews: 120,
      reviewText:
        "Simple, strong, and useful. Makes watching videos very comfortable.",
      image: "/merch/phone-stand.jpg",
    },
    {
      id: 15,
      name: "Tote Bag",
      price: 349,
      desc: "Eco friendly bag",
      category: "Accessories",
      rating: 4.4,
      reviews: 120,
      reviewText: "Strong material and very spacious. Perfect for daily use.",
      image: "/merch/tote-bag.jpg",
    },
    {
      id: 16,
      name: "Mouse Pad",
      price: 249,
      desc: "Smooth surface pad",
      category: "Accessories",
      rating: 4.4,
      reviews: 120,
      reviewText:
        "Smooth surface and perfect grip. Mouse movement feels very precise.",
      image: "/merch/mousepad.jpg",
    },
  ];

  const allProducts = useMemo(() => [...page1, ...page2], [page1, page2]);
  const mostPopular = useMemo(
    () =>
      [...allProducts]
        .sort((a, b) => (b.reviews || 0) - (a.reviews || 0))
        .slice(0, 8),
    [allProducts],
  );

  const filteredProducts = useMemo(() => {
    if (activeCollection === "All") return allProducts;
    const want = normalize(activeCollection);
    return allProducts.filter((p) => normalize(p.category) === want);
  }, [activeCollection, allProducts]);

  const heroSlides = [
    {
      image: "/merch/hero1.jpg",
      title: "Wear The Chai Energy ",
      subtitle:
        "Official Get Me A Chai merchandise. Every order supports creators and the community.",
    },
    {
      image: "/merch/hero2.jpg",
      title: "Merch That Supports Creators",
      subtitle:
        "Premium hoodies, tees and accessories designed for everyday comfort.",
    },
    {
      image: "/merch/hero3.jpg",
      title: "Small Merch. Big Impact.",
      subtitle:
        "Every purchase helps creators grow and build their communities.",
    },
  ];

  useEffect(() => {
    if (heroTimerRef.current) clearInterval(heroTimerRef.current);
    heroTimerRef.current = setInterval(() => {
      setSlide((s) => (s + 1) % heroSlides.length);
    }, 4500);
    return () => {
      if (heroTimerRef.current) clearInterval(heroTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const collections = [
    {
      id: 1,
      name: "Crowdfund T-Shirt",
      price: 699,
      desc: "Premium cotton supporter tee",
      category: "T-Shirts",

      // ✅ MUST ADD THESE
      sizes: ["S", "M", "L", "XL"],
      colors: ["Black", "White", "Blue"],

      rating: 4.5,
      reviews: 128,

      image: "/merch/tshirt.jpg",
    },
    {
      key: "Hoodies",
      title: "Hoodies",
      sizes: ["S", "M", "L", "XL"],
      colors: ["Black", "White", "Blue"],

      image: "/merch/images/hoodie.jpg",
    },
    {
      key: "Sweatshirts",
      title: "Sweatshirts",
      sizes: ["S", "M", "L", "XL"],
      colors: ["Black", "White", "Blue"],

      image: "/merch/images/sweatshirt.jpg",
    },
    {
      key: "Stickers",
      title: "Stickers",
      image: "/merch/images/stickers.jpg",
    },
    {
      key: "Mugs",
      title: "Mugs",
      image: "/merch/images/mugs.jpg",
    },
    {
      key: "Accessories",
      title: "Accessories",
      image: "/merch/images/accessories.jpg",
    },
  ];

  const reviews = [
    {
      name: "Riya",
      image: "/reviews/riya.jpg",
      stars: 5,
      text: "The tee fabric feels premium. Also love that it supports creators.",
      tag: "T-Shirts",
    },
    {
      name: "Aditya",
      image: "/reviews/aditya.jpg",
      stars: 5,
      text: "Hoodie is super warm and the fit is clean. Looks expensive.",
      tag: "Hoodies",
    },
    {
      name: "Sneha",
      image: "/reviews/sneha.jpg",
      stars: 4,
      text: "Mug print is sharp. Using it daily while coding.",
      tag: "Mugs",
    },
    {
      name: "Harsh",
      image: "/reviews/harsh.jpg",
      stars: 5,
      text: "Stickers are matte and classy. Laptop looks upgraded.",
      tag: "Stickers",
    },
  ];

  const increaseQty = (id) =>
    setQuantities((prev) => ({ ...prev, [id]: (prev[id] || 1) + 1 }));
  const decreaseQty = (id) =>
    setQuantities((prev) => ({
      ...prev,
      [id]: Math.max(1, (prev[id] || 1) - 1),
    }));

  const addToCart = (product, qtyOverride) => {
    if (!product) return;

    const qty = qtyOverride ?? quantities[product.id] ?? 1;

    const size = selectedSize[product.id] || null;
    const color = selectedColor[product.id] || null;

    // ❗ validation for clothes
    if (product.sizes && !size) {
      alert("Please select size");
      return;
    }

    if (product.colors && !color) {
      alert("Please select color");
      return;
    }

    let updatedCart = [];
    const existing = cart.find(
      (item) =>
        item.id === product.id && item.size === size && item.color === color,
    );

    if (existing) {
      updatedCart = cart.map((item) =>
        item.id === product.id && item.size === size && item.color === color
          ? { ...item, qty: item.qty + qty }
          : item,
      );
    } else {
      updatedCart = [...cart, { ...product, qty, size, color }];
    }

    setCart(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));
    setSelectedProduct(null);
    router.push("/cart"); // better than window.open
  };

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (!el) return;

    const yOffset = -90;
    const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;

    window.scrollTo({
      top: y,
      behavior: "smooth",
    });
  };

  const chipCollections = [
    "All",
    "T-Shirts",
    "Hoodies",
    "Stickers",
    "Mugs",
    "Accessories",
  ];

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-gradient-to-br from-[#eaf2ff] via-[#cfe0ff] to-[#9fbfff] text-slate-900">
      {/* TOP BAR */}
      <div className="sticky top-0 z-40 border-b border-black/10 bg-white/35 backdrop-blur-xl">
        <div className="w-full px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-2xl bg-black text-white grid place-items-center font-bold">
              ☕
            </div>
            <div className="leading-tight">
              <p className="text-sm font-semibold">Get Me A Chai</p>
              <p className="text-xs text-slate-600">Official Merchandise</p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={() => scrollTo("most-popular")}
              className="rounded-full px-4 py-2 text-sm font-semibold bg-white/50 hover:bg-white/70 border border-black/10"
            >
              Most Popular
            </button>
            <button
              onClick={() => scrollTo("collections")}
              className="rounded-full px-4 py-2 text-sm font-semibold bg-white/50 hover:bg-white/70 border border-black/10"
            >
              Collections
            </button>
            <button
              onClick={() => scrollTo("reviews")}
              className="rounded-full px-4 py-2 text-sm font-semibold bg-white/50 hover:bg-white/70 border border-black/10"
            >
              Reviews
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/cart"
              className="rounded-full bg-black text-white px-4 py-2 text-sm font-semibold hover:opacity-90 transition"
            >
              Cart ({cart.reduce((sum, item) => sum + item.qty, 0)})
            </Link>
          </div>
        </div>
      </div>

      {/* HERO SLIDER (full bleed) */}
      <section className="w-full pt-6">
        <div className="relative overflow-hidden border border-black/10 bg-white/40 shadow-2xl">
          <div className="relative h-[420px] md:h-[520px] w-full">
            {heroSlides.map((s, idx) => (
              <div
                key={idx}
                className={`absolute inset-0 transition-opacity duration-700 ${
                  idx === slide
                    ? "opacity-100"
                    : "opacity-0 pointer-events-none"
                }`}
              >
                <Image
                  src={s.image}
                  alt="hero image"
                  fill
                  sizes="100vw"
                  className="absolute inset-0 w-full h-full object-cover object-center"
                  priority={idx === 0}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/35 to-transparent" />

                <div className="absolute inset-0 flex items-center">
                  <div className="w-full px-6 md:px-10">
                    <div className="max-w-xl">
                      <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white border border-white/20">
                        <span className="h-2 w-2 rounded-full bg-white" />
                        {s.badge}
                      </div>

                      <h1 className="mt-3 text-3xl md:text-5xl font-extrabold tracking-tight text-white">
                        {s.title}
                      </h1>

                      <p className="mt-3 text-white/85 text-sm md:text-base leading-relaxed">
                        {s.subtitle}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <button
              onClick={() =>
                setSlide((s) => (s - 1 + heroSlides.length) % heroSlides.length)
              }
              className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/20 hover:bg-white/30 border border-white/25 backdrop-blur px-3 py-3 text-white"
              aria-label="Previous slide"
            >
              ‹
            </button>
            <button
              onClick={() => setSlide((s) => (s + 1) % heroSlides.length)}
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/20 hover:bg-white/30 border border-white/25 backdrop-blur px-3 py-3 text-white"
              aria-label="Next slide"
            >
              ›
            </button>

            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
              {heroSlides.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setSlide(i)}
                  className={`h-2.5 rounded-full transition-all ${
                    i === slide
                      ? "w-8 bg-white"
                      : "w-2.5 bg-white/45 hover:bg-white/70"
                  }`}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* MOST POPULAR */}
      <section id="most-popular" className="w-full px-4 pt-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Most Popular
            </p>
            <h2 className="text-2xl md:text-3xl font-extrabold">
              Fan favorites right now
            </h2>
          </div>

          <button
            onClick={() => scrollTo("shop-grid")}
            className="rounded-2xl bg-black text-white px-4 py-2 text-sm font-semibold hover:opacity-90 transition"
          >
            View all
          </button>
        </div>

        <div className="mt-6 -mx-4 px-4 flex gap-5 overflow-x-auto pb-4">
          {mostPopular.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelectedProduct(p)}
              className="min-w-[240px] max-w-[240px] text-left rounded-3xl overflow-hidden border border-black/10 bg-white/55 backdrop-blur-md shadow-xl hover:-translate-y-1 hover:scale-[1.01] transition will-change-transform"
            >
              <div className="relative h-[220px] w-full">
                <Image
                  src={p.image}
                  alt={p.name}
                  fill
                  className="object-cover object-center"
                />
                <div className="absolute left-3 top-3 rounded-full bg-black/65 text-white text-[11px] font-semibold px-3 py-1 border border-white/10">
                  {p.category}
                </div>
              </div>

              <div className="p-4">
                <p className="font-semibold text-sm line-clamp-2">{p.name}</p>
                <div className="mt-2 flex items-center justify-between">
                  <p className="text-lg font-extrabold">₹{p.price}</p>
                  <div className="text-xs text-slate-600 font-semibold">
                    {p.rating} ★{" "}
                    <span className="text-slate-500">({p.reviews})</span>
                  </div>
                </div>
                <p className="mt-2 text-xs text-slate-600 italic line-clamp-2">
                  “{p.reviewText}”
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* SHOP BY COLLECTION */}
      <section id="collections" className="w-full px-4 pt-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Shop by Collection
            </p>
            <h2 className="text-2xl md:text-3xl font-extrabold">
              Pick your vibe
            </h2>
          </div>

          <div className="hidden md:flex items-center gap-2 rounded-2xl bg-white/45 border border-black/10 px-2 py-2">
            {chipCollections.map((c) => (
              <button
                key={c}
                onClick={() => goCollection(c)}
                className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                  normalize(activeCollection) === normalize(c)
                    ? "bg-black text-white"
                    : "bg-transparent hover:bg-white/60"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {collections.slice(0, 6).map((c) => (
            <button
              key={c.key}
              onClick={() => goCollection(c.key)}
              className="group rounded-3xl overflow-hidden border border-black/10 bg-white/55 backdrop-blur-md shadow-xl hover:-translate-y-1 hover:scale-[1.01] transition"
            >
              <div className="relative h-[120px]">
                <Image
                  src={c.image}
                  alt={c.title}
                  fill
                  className="object-contain bg-white group-hover:scale-[1.03] transition"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <p className="text-white font-extrabold text-sm">{c.title}</p>
                  <p className="text-white/80 text-[11px] font-semibold">
                    Shop now
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* PRODUCT GRID */}
      <section id="shop-grid" className="w-full px-4 py-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Our Shop
            </p>
            <h2 className="text-2xl md:text-3xl font-extrabold">
              {activeCollection === "All" ? "All Products" : activeCollection}
            </h2>
          </div>

          <div className="md:hidden">
            <select
              value={activeCollection}
              onChange={(e) => goCollection(e.target.value)}
              className="rounded-2xl border border-black/10 bg-white/60 px-4 py-3 text-sm font-semibold"
            >
              {chipCollections.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
          {filteredProducts.map((p) => (
            <div
              key={p.id}
              className="bg-white/55 backdrop-blur-md border border-black/10 shadow-2xl rounded-3xl overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:scale-[1.01] cursor-pointer group"
              onClick={() => setSelectedProduct(p)}
            >
              <div className="relative h-[240px] w-full">
                <Image
                  src={p.image}
                  alt={p.name}
                  fill
                  className="object-cover"
                />

                <div className="absolute left-3 top-3 rounded-full bg-white/70 backdrop-blur border border-black/10 px-3 py-1 text-[11px] font-semibold">
                  {p.category}
                </div>

                <button
                  className="absolute top-3 right-3 bg-black/70 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition"
                  onClick={(e) => e.stopPropagation()}
                  aria-label="Wishlist"
                >
                  ❤️
                </button>

                <button
                  className="absolute bottom-3 left-3 right-3 rounded-2xl bg-black text-white py-2 text-sm font-semibold opacity-0 group-hover:opacity-100 transition"
                  onClick={(e) => {
                    e.stopPropagation();
                    addToCart(p, 1);
                  }}
                >
                  Quick Add
                </button>
              </div>

              <div className="p-4 text-center space-y-2">
                <h3 className="font-semibold text-base line-clamp-2">
                  {p.name}
                </h3>
                <p className="text-lg font-extrabold">₹{p.price}</p>

                <div className="flex justify-center items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span key={star} className="text-yellow-400 text-sm">
                      {p.rating >= star ? "★" : "☆"}
                    </span>
                  ))}
                  <span className="ml-2 text-xs text-gray-500">
                    ({p.reviews})
                  </span>
                </div>

                <p className="text-xs text-gray-600 italic mt-1 line-clamp-2">
                  “{p.reviewText}”
                </p>

                <div className="flex justify-center items-center gap-3 pt-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      decreaseQty(p.id);
                    }}
                    className="px-3 py-1 bg-white/70 border border-black/10 rounded-xl text-lg hover:bg-white transition"
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>

                  <span className="font-semibold">{quantities[p.id] || 1}</span>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      increaseQty(p.id);
                    }}
                    className="px-3 py-1 bg-white/70 border border-black/10 rounded-xl text-lg hover:bg-white transition"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    addToCart(p);
                  }}
                  className="mt-2 w-full bg-black text-white py-2.5 rounded-2xl text-sm font-semibold hover:opacity-90 transition"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* REVIEWS */}
      <section id="reviews" className="w-full px-4 pb-14">
        <div className="rounded-[2rem] border border-black/10 bg-white/45 backdrop-blur-xl shadow-2xl p-6 md:p-10">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                Reviews
              </p>
              <h2 className="text-2xl md:text-3xl font-extrabold">
                People are sipping happily
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Verified vibes from supporters who actually use the merch daily.
              </p>
            </div>
            <div className="hidden md:flex items-center gap-2 rounded-2xl bg-black text-white px-4 py-2 text-sm font-semibold">
              ★ 4.7 Average
            </div>
          </div>

          <div className="mt-7 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {reviews.map((review, index) => (
              <div
                key={index}
                className="bg-white/80 p-6 rounded-3xl shadow-md w-[320px]"
              >
                {/* Profile Section */}
                <div className="flex items-center gap-4 mb-4">
                  <div className="relative w-12 h-12">
                    <Image
                      src={review.image}
                      alt={review.name}
                      fill
                      className="rounded-full object-cover"
                    />
                  </div>

                  <div>
                    <h3 className="font-semibold text-lg">{review.name}</h3>
                    <div className="text-yellow-500">
                      {"⭐".repeat(review.stars)}
                    </div>
                  </div>
                </div>

                <p className="text-gray-600 mb-4">“{review.text}”</p>

                <span className="bg-black text-white text-sm px-4 py-1 rounded-full">
                  {review.tag}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={() => scrollTo("shop-grid")}
              className="rounded-2xl bg-black text-white px-5 py-3 text-sm font-semibold hover:opacity-90 transition"
            >
              Shop Now
            </button>
          </div>
        </div>
      </section>

      {/* PRODUCT DETAIL MODAL */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-[2rem] overflow-hidden border border-white/10 bg-slate-950 text-white shadow-2xl">
            <div className="relative h-[260px]">
              <Image
                src={selectedProduct.image}
                alt={selectedProduct.name}
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute top-4 right-4 rounded-full bg-white/15 border border-white/20 px-3 py-2 text-sm hover:bg-white/25 transition"
              >
                ✕
              </button>
              <div className="absolute bottom-4 left-4 right-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-white/70">
                      {selectedProduct.category}
                    </p>
                    <h3 className="text-xl md:text-2xl font-extrabold">
                      {selectedProduct.name}
                    </h3>
                  </div>
                  <p className="text-xl font-extrabold">
                    ₹{selectedProduct.price}
                  </p>
                </div>
              </div>
            </div>

            {selectedProduct.sizes && (
              <div className="mt-4">
                <p className="text-sm font-semibold mb-2">Select Size</p>
                <div className="flex gap-2">
                  {selectedProduct.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() =>
                        setSelectedSize((prev) => ({
                          ...prev,
                          [selectedProduct.id]: size,
                        }))
                      }
                      className={`px-4 py-2 rounded-xl border ${
                        selectedSize[selectedProduct.id] === size
                          ? "bg-white text-black"
                          : "bg-white/10 text-white"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {selectedProduct.colors && (
              <div className="mt-4">
                <p className="text-sm font-semibold mb-2">Select Color</p>
                <div className="flex gap-2">
                  {selectedProduct.colors.map((color) => (
                    <button
                      key={color}
                      onClick={() =>
                        setSelectedColor((prev) => ({
                          ...prev,
                          [selectedProduct.id]: color,
                        }))
                      }
                      className={`px-4 py-2 rounded-xl border ${
                        selectedColor[selectedProduct.id] === color
                          ? "bg-white text-black"
                          : "bg-white/10 text-white"
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
              <p className="text-sm font-semibold">Quantity</p>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => decreaseQty(selectedProduct.id)}
                  className="h-10 w-10 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10"
                >
                  −
                </button>
                <span className="min-w-[24px] text-center font-bold">
                  {quantities[selectedProduct.id] || 1}
                </span>
                <button
                  onClick={() => increaseQty(selectedProduct.id)}
                  className="h-10 w-10 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10"
                >
                  +
                </button>
              </div>
            </div>

            <button
              onClick={() => addToCart(selectedProduct)}
              className="mt-4 w-full rounded-2xl bg-white text-black py-3 text-sm font-extrabold hover:opacity-95 transition"
            >
              Add to Cart
            </button>

            <button
              onClick={() => setSelectedProduct(null)}
              className="mt-2 w-full rounded-2xl bg-white/10 border border-white/10 py-3 text-sm font-semibold hover:bg-white/15 transition"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="border-t border-black/10 bg-white/30 backdrop-blur-xl">
        <div className="w-full px-4 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <p className="font-extrabold">Get Me A Chai Merch</p>
            <p className="text-xs text-slate-600 mt-1">
              Clean products. Creator support. Community impact.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => scrollTo("collections")}
              className="rounded-2xl bg-white/55 border border-black/10 px-4 py-2 text-sm font-semibold hover:bg-white/70 transition"
            >
              Collections
            </button>
            <Link
              href="/cart"
              className="rounded-2xl bg-black text-white px-4 py-2 text-sm font-semibold hover:opacity-90 transition"
            >
              Go to Cart
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
