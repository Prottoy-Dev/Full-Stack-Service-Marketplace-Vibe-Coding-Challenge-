import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

export function Checkout() {
  const { serviceId } = useParams();
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [service, setService] = useState(null);
  const [cardNumber, setCardNumber] = useState("4242 4242 4242 4242");
  const [result, setResult] = useState(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    api.getServices().then((d) => {
      setService(d.services.find((s) => String(s.id) === serviceId));
    });
  }, [serviceId]);

  async function handlePay(e) {
    e.preventDefault();
    setProcessing(true);
    try {
      const data = await api.checkout(token, {
        service_id: Number(serviceId),
        card_number: cardNumber.replace(/\s/g, ""),
      });
      setResult(data);
    } catch (err) {
      setResult({ success: false, message: err.message });
    } finally {
      setProcessing(false);
    }
  }

  if (!service) return <p>Loading service...</p>;

  return (
    <div className="card narrow">
      <h2>Checkout</h2>
      <div className="checkout-summary">
        <h3>{service.title}</h3>
        <p className="muted">{service.description}</p>
        <p>Vendor: {service.vendor_name}</p>
        <p className="price-large">৳{service.price}</p>
      </div>

      {!result ? (
        <form onSubmit={handlePay}>
          <label>Card number (sandbox — try a test card below)</label>
          <input value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} />
          <div className="test-cards">
            <p><b>Test cards (sandbox, no real charge):</b></p>
            <ul>
              <li><code>4242 4242 4242 4242</code> → approved</li>
              <li><code>4000 0000 0000 0002</code> → declined</li>
              <li><code>4000 0000 0000 9995</code> → insufficient funds</li>
            </ul>
          </div>
          <button type="submit" disabled={processing}>
            {processing ? "Processing payment..." : `Pay ৳${service.price} (sandbox)`}
          </button>
        </form>
      ) : (
        <div className={`payment-result ${result.success ? "success" : "failure"}`}>
          <h3>{result.success ? "✅ Payment approved" : "❌ Payment failed"}</h3>
          <p>{result.message}</p>
          {result.paymentRef && <p className="muted small">Reference: {result.paymentRef}</p>}
          <button onClick={() => navigate(user.role === "end_user" ? "/my-orders" : "/")}>
            {result.success ? "View my orders" : "Back to catalog"}
          </button>
        </div>
      )}
    </div>
  );
}
