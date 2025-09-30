import React, { useState } from "react";
import axios from "axios";

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [cart, setCart] = useState([]);

  const sendMessage = async () => {
    if (!input) return;

    // Add user message
    setMessages(prev => [...prev, { sender: "user", type: "text", text: input }]);

    try {
      const response = await axios.post("http://localhost:8000/chat", {
        user_id: "user1",
        query: input
      });

      // ✅ unwrap if backend returns { reply: {...} }
      const reply = response.data.reply || response.data;
      console.log("Backend reply:", reply);

      if (reply.type === "products") {
        setMessages(prev => [...prev, { sender: "bot", type: "products", items: reply.items }]);
      } else if (reply.type === "text") {
        setMessages(prev => [...prev, { sender: "bot", type: "text", text: reply.content }]);
      } else {
        setMessages(prev => [...prev, { sender: "bot", type: "text", text: "⚠️ Unexpected response format" }]);
      }

      setInput("");
    } catch (err) {
      setMessages(prev => [...prev, { sender: "bot", type: "text", text: "Server error. Try again." }]);
    }
  };

  // 🛒 Add to cart
  const addToCart = (product) => {
    setCart(prev => [...prev, product]);
  };

  // 💰 Calculate total
  const calculateTotal = () => {
    return cart.reduce((sum, item) => sum + item.price, 0);
  };

  const checkout = () => {
    if (cart.length === 0) return alert("Your cart is empty!");
    alert(`✅ Order placed! Total: ₹${calculateTotal()}`);
    setCart([]); // clear cart after checkout
  };

  return (
    <div style={styles.container}>
      <h1 style={{ textAlign: "center" }}>🛒 E-commerce Chatbot</h1>

      <div style={styles.mainArea}>
        {/* Chat Window */}
        <div style={styles.chatBox}>
          {messages.map((msg, idx) => (
            msg.type === "text" ? (
              <div key={idx} style={{
                ...styles.message,
                alignSelf: msg.sender === "user" ? "flex-end" : "flex-start",
                backgroundColor: msg.sender === "user" ? "#007bff" : "#e5e5ea",
                color: msg.sender === "user" ? "white" : "black"
              }}>
                {msg.text}
              </div>
            ) : msg.type === "products" ? (
              <div key={idx} style={styles.productReply}>
                <h3>Recommended Products</h3>
                <div style={styles.productGrid}>
                  {msg.items?.map(p => (
                    <div key={p.id} style={styles.card}>
                      <img src={p.image} alt={p.name} style={styles.image} />
                      <h4>{p.name}</h4>
                      <p style={{ fontSize: "0.9em", color: "#555" }}>{p.desc}</p>
                      <p><b>₹{p.price}</b></p>
                      <button style={styles.addButton} onClick={() => addToCart(p)}>
                        Add to Cart
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : null
          ))}
        </div>

        {/* Cart Sidebar */}
        <div style={styles.cartBox}>
          <h3>🛒 Cart</h3>
          {cart.length === 0 ? (
            <p>No items yet</p>
          ) : (
            <>
              <ul>
                {cart.map((item, idx) => (
                  <li key={idx}>
                    {item.name} - ₹{item.price}
                  </li>
                ))}
              </ul>
              <hr />
              <p><b>Total:</b> ₹{calculateTotal()}</p>
              <button style={styles.checkoutButton} onClick={checkout}>
                Checkout
              </button>
            </>
          )}
        </div>
      </div>

      {/* Input Area (Fixed) */}
      <div style={styles.inputContainer}>
        <input
          style={styles.input}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask me something..."
          onKeyPress={(e) => e.key === "Enter" && sendMessage()}
        />
        <button style={styles.button} onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
}

const styles = {
  container: { display: "flex", flexDirection: "column", height: "100vh" },
  mainArea: { display: "flex", flex: 1, overflow: "hidden" },
  chatBox: { 
    flex: 3, 
    padding: 10, 
    display: "flex", 
    flexDirection: "column", 
    gap: 10, 
    overflowY: "auto", 
    backgroundColor: "#f9f9f9" 
  },
  cartBox: { flex: 1, borderLeft: "1px solid #ddd", padding: 10, backgroundColor: "white", overflowY: "auto" },
  message: { padding: 10, borderRadius: 8, maxWidth: "60%" },

  // ✅ Product replies block
  productReply: { background: "white", padding: "10px", borderRadius: "8px", boxShadow: "0 1px 4px rgba(0,0,0,0.1)" },
  productGrid: { display: "flex", flexWrap: "wrap", gap: "15px" },
  card: { border: "1px solid #ddd", borderRadius: 10, padding: 10, width: 200, background: "white", textAlign: "center", boxShadow: "0 2px 6px rgba(0,0,0,0.1)" },
  image: { width: "100%", height: 120, objectFit: "cover", borderRadius: 8 },
  addButton: { marginTop: 10, padding: "5px 10px", backgroundColor: "#28a745", color: "white", border: "none", borderRadius: 5, cursor: "pointer" },

  checkoutButton: { marginTop: 10, padding: "10px 15px", backgroundColor: "#ff5722", color: "white", border: "none", borderRadius: 5, cursor: "pointer", width: "100%" },

  inputContainer: { position: "sticky", bottom: 0, display: "flex", padding: 10, borderTop: "1px solid #ddd", backgroundColor: "white" },
  input: { flex: 1, padding: 10, border: "1px solid #ddd", borderRadius: 4, marginRight: 10 },
  button: { padding: "10px 15px", border: "none", backgroundColor: "#007bff", color: "white", borderRadius: 4, cursor: "pointer" }
};

export default App;
  