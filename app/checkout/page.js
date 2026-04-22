"use client";
import { useState } from "react";
import { Trash2 } from "lucide-react";

export default function MerchandiseFinal() {

  const products = [
    { id: 1, name: "Crowdfund T-Shirt", price: 699, img: "/images/tshirt.jpg" },
    { id: 2, name: "Supporter Hoodie", price: 1499, img: "/images/hoodie.jpg" },
    { id: 3, name: "Crowdfund Mug", price: 399, img: "/images/mug.jpg" },
    { id: 4, name: "Sticker Pack", price: 199, img: "/images/stickers.jpg" },
  ];

  const [cart, setCart] = useState([]);
  const [view, setView] = useState("shop");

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

      <div className="max-w-6xl mx-auto">

        {/* HEADER */}
        <div className="flex justify-between mb-10">
          <h1 className="text-3xl font-semibold">Official Store</h1>
          <button
            onClick={() => setView("shop")}
            className="text-white/60 hover:text-white">
            Continue Shopping
          </button>
        </div>

        {/* SHOP VIEW */}
        {view === "shop" && (
          <div className="grid lg:grid-cols-3 gap-10">

            {/* PRODUCTS */}
            <div className="grid sm:grid-cols-2 gap-6 lg:col-span-2">
              {products.map(p => (
                <div key={p.id}
                  className="bg-[#0b1120] border border-white/10
                  rounded-3xl p-5 hover:-translate-y-2 transition">

                  <img
                    src={p.img}
                    className="h-40 w-full object-cover rounded-2xl mb-4"
                    alt={p.name}
                  />

                  <h2>{p.name}</h2>
                  <p className="text-indigo-400 font-semibold mt-1">
                    ₹{p.price}
                  </p>

                  <button
                    onClick={() => addToCart(p)}
                    className="mt-4 w-full bg-white text-black py-2 rounded-full">
                    Add to Cart
                  </button>
                </div>
              ))}
            </div>

            {/* CART SUMMARY */}
            <div className="bg-[#0b1120] border border-white/10
            rounded-3xl p-6 h-fit sticky top-10">

              <h2 className="text-xl mb-6">Cart Summary</h2>

              {cart.length === 0 && (
                <p className="text-white/60">Cart is empty</p>
              )}

              {cart.map(item => (
                <div key={item.id}
                  className="flex justify-between mb-4">

                  <div>
                    <p>{item.name}</p>
                    <p className="text-xs text-white/60">
                      ₹{item.price} × {item.qty}
                    </p>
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
                  <div className="border-t border-white/10 pt-4 mt-4">
                    <div className="flex justify-between">
                      <span>Total Items</span>
                      <span>{totalItems}</span>
                    </div>
                    <div className="flex justify-between font-semibold mt-2">
                      <span>Total</span>
                      <span>₹{totalAmount}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => setView("checkout")}
                    className="mt-6 w-full bg-gradient-to-r
                    from-indigo-500 to-blue-500 py-3 rounded-full">
                    Proceed to Checkout
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* CHECKOUT VIEW */}
        {view === "checkout" && (
          <div className="grid lg:grid-cols-2 gap-10">

            {/* ADDRESS FORM */}
            <div className="bg-[#0b1120] border border-white/10
            rounded-3xl p-8">

              <h2 className="text-xl mb-6">Delivery Details</h2>

              <div className="space-y-4">
                <input
                  placeholder="Full Name"
                  className="w-full bg-white/10 p-3 rounded-xl outline-none"
                />

                <input
                  placeholder="Phone Number"
                  className="w-full bg-white/10 p-3 rounded-xl outline-none"
                />

                <input
                  placeholder="Address Line 1"
                  className="w-full bg-white/10 p-3 rounded-xl outline-none"
                />

                <input
                  placeholder="Address Line 2"
                  className="w-full bg-white/10 p-3 rounded-xl outline-none"
                />

                <input
                  placeholder="City"
                  className="w-full bg-white/10 p-3 rounded-xl outline-none"
                />

                <select className="w-full bg-white/10 p-3 rounded-xl outline-none">
                  <option>Cash on Delivery</option>
                  <option>UPI</option>
                  <option>Card</option>
                </select>
              </div>
            </div>

            {/* ORDER SUMMARY */}
            <div className="bg-[#0b1120] border border-white/10
            rounded-3xl p-8 h-fit">

              <h2 className="text-xl mb-6">Order Summary</h2>

              {cart.map(item => (
                <div key={item.id}
                  className="flex justify-between mb-3">
                  <span>{item.name} × {item.qty}</span>
                  <span>₹{item.price * item.qty}</span>
                </div>
              ))}

              <div className="border-t border-white/10 mt-6 pt-6
              flex justify-between font-semibold text-lg">
                <span>Total</span>
                <span>₹{totalAmount}</span>
              </div>

              <button
                onClick={() => {
                  setView("success");
                  setCart([]);
                }}
                className="mt-8 w-full bg-gradient-to-r
                from-indigo-500 to-blue-500 py-3 rounded-full
                font-medium">
                Place Order
              </button>
            </div>
          </div>
        )}

        {/* SUCCESS VIEW */}
        {view === "success" && (
          <div className="text-center mt-20">
            <h2 className="text-3xl font-semibold text-indigo-400">
              🎉 Order Placed Successfully!
            </h2>
            <p className="text-white/60 mt-4">
              Thank you for supporting us 💙
            </p>

            <button
              onClick={() => setView("shop")}
              className="mt-8 bg-white text-black px-6 py-3 rounded-full">
              Back to Store
            </button>
          </div>
        )}

      </div>
    </div>
  );
}