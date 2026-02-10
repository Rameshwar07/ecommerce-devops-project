import React, { useEffect, useState } from "react";

function App() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetch("/api/products")
      .then(res => res.json())
      .then(data => setProducts(data));
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h1>🛒 E-Commerce Store</h1>
      {products.map(p => (
        <div key={p._id}>
          <b>{p.name}</b> – ₹{p.price}
        </div>
      ))}
    </div>
  );
}

export default App;
