"use client";
import { useState } from "react";
import { Trash2 } from "lucide-react";

export default function MerchandiseFinal() {

  const products = [
    { id: 1, name: "Crowdfund T-Shirt", price: 699, badge: "Bestseller", img: "/images/tshirt.jpg" },
    { id: 2, name: "Supporter Hoodie", price: 1499, badge: "Popular", img: "/images/hoodie.jpg" },
    { id: 3, name: "Crowdfund Mug", price: 399, badge: "New", img: "/images/mug.jpg" },
    { id: 4, name: "Sticker Pack", price: 199, badge: "", img: "/images/stickers.jpg" },
  ];

  const [cart, setCart] = useState([]);

  const addToCart = (product) => {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      setCart(cart.map(item =>
        item.id === product.id
          ? { ...item, qty: item.qty + 1 }
          : item
      ));
    } else {
      setCart([...cart, { ...product, qty: 1 }]);
    }
  };

  const totalItems = cart.reduce((a, b) => a + b.qty, 0);
  const totalAmount = cart.reduce((a, b) => a + b.qty * b.price, 0);

  return (
    <div className="min-h-screen bg-[#0b1120] text-white px-8 py-12">

      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex justify-between items-center mb-12">
          <h1 className="text-4xl font-semibold tracking-tight">
            Official Merchandise
          </h1>
        </div>

        <div className="grid lg:grid-cols-3 gap-12">

          {/* PRODUCTS */}
          <div className="grid sm:grid-cols-2 gap-8">

            {products.map(p => (
              <div
                key={p.id}
                className="group bg-[#0b1120] border border-white/10
                rounded-3xl p-5 transition hover:-translate-y-2">

                {p.badge && (
                  <span className="text-xs bg-white text-black px-3 py-1 rounded-full">
                    {p.badge}
                  </span>
                )}

                <img
                  src={p.img}
                  className="h-40 w-full object-cover rounded-2xl my-4"
                  alt={p.name}
                />

                <h2 className="font-medium">{p.name}</h2>

                <p className="mt-1 font-semibold text-indigo-400">
                  ₹{p.price}
                </p>

                <button
                  onClick={() => addToCart(p)}
                  className="mt-4 w-full bg-white text-black py-2 rounded-full
                  hover:scale-105 transition">
                  Add to Cart
                </button>
              </div>
            ))}
          </div>

          {/* CART + ADDRESS SECTION */}
          <div className="bg-[#0b1120] border border-white/10
          rounded-3xl p-6 h-fit sticky top-10">

            <h2 className="text-xl font-semibold mb-6">
              Your Cart
            </h2>

            {cart.length === 0 && (
              <p className="text-white/60 text-sm">
                No items yet.
              </p>
            )}

            {cart.map(item => (
              <div key={item.id}
                className="flex justify-between items-center mb-4">

                <div>
                  <p>{item.name}</p>
                  <p className="text-xs text-white/60">₹{item.price}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setCart(cart.map(p =>
                        p.id === item.id && p.qty > 1
                          ? { ...p, qty: p.qty - 1 }
                          : p
                      ))
                    }
                    className="bg-white/10 px-2 rounded-full">−</button>

                  <span>{item.qty}</span>

                  <button
                    onClick={() =>
                      setCart(cart.map(p =>
                        p.id === item.id
                          ? { ...p, qty: p.qty + 1 }
                          : p
                      ))
                    }
                    className="bg-white/10 px-2 rounded-full">+</button>

                  <Trash2
                    size={16}
                    className="cursor-pointer text-red-400"
                    onClick={() =>
                      setCart(cart.filter(p => p.id !== item.id))
                    }
                  />
                </div>
              </div>
            ))}

            {cart.length > 0 && (
              <>
                <div className="mt-6 border-t border-white/10 pt-6 space-y-3">
                  <div className="flex justify-between text-white/70">
                    <span>Total Items</span>
                    <span>{totalItems}</span>
                  </div>

                  <div className="flex justify-between text-lg font-semibold">
                    <span>Total</span>
                    <span>₹{totalAmount}</span>
                  </div>
                </div>

                {/* ADDRESS FORM */}
                <div className="mt-8 space-y-4 border-t border-white/10 pt-6">
                  <h3 className="text-lg font-semibold">
                    Shipping Address
                  </h3>

                  <input
                    type="text"
                    placeholder="Full Name"
                    className="w-full p-3 rounded-xl bg-[#0b1120] border border-white/10 text-white placeholder-white/50"
                  />

                  <input
                    type="text"
                    placeholder="Address Line 1"
                    className="w-full p-3 rounded-xl bg-[#0b1120] border border-white/10 text-white placeholder-white/50"
                  />

                  <input
                    type="text"
                    placeholder="Address Line 2"
                    className="w-full p-3 rounded-xl bg-[#0b1120] border border-white/10 text-white placeholder-white/50"
                  />

                  <input
                    type="text"
                    placeholder="City"
                    className="w-full p-3 rounded-xl bg-[#0b1120] border border-white/10 text-white placeholder-white/50"
                  />

                  <button className="w-full bg-indigo-500
                  py-3 rounded-full font-medium hover:opacity-90 transition">
                    Proceed to Checkout
                  </button>
                </div>
              </>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}