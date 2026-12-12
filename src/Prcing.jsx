
// import React from "react";
// import "./Prcing.css";

function Prcing() {
  return (
    <div className="pricing-container">

      {/* Heading */}
      <section className="pricing-heading">
        <h1>Charges</h1>
        <p>
          Free equity investments and flat fee pricing
          for everything else.
        </p>
      </section>

      {/* Pricing Cards */}
      <section className="pricing-cards">

        <div className="price-card">
          <h2>Free Equity Delivery</h2>
          <h1>₹0</h1>
          <p>
            Invest in stocks with zero brokerage
            charges on equity delivery.
          </p>
        </div>

        <div className="price-card">
          <h2>Intraday & F&O</h2>
          <h1>₹20</h1>
          <p>
            Flat brokerage per executed order,
            subject to applicable charges.
          </p>
        </div>

        <div className="price-card">
          <h2>Mutual Funds</h2>
          <h1>₹0</h1>
          <p>
            Invest in direct mutual funds
            without brokerage charges.
          </p>
        </div>

      </section>

      {/* Other Charges */}
      <section className="other-charges">
        <h1>Other Charges</h1>

        <table>
          <thead>
            <tr>
              <th>Charge Type</th>
              <th>Details</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>Account Opening</td>
              <td>Free for eligible online accounts</td>
            </tr>

            <tr>
              <td>AMC</td>
              <td>Applicable as per account type</td>
            </tr>

            <tr>
              <td>Call & Trade</td>
              <td>Additional charges may apply</td>
            </tr>

            <tr>
              <td>DP Charges</td>
              <td>Applicable on eligible transactions</td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* Footer */}
      <footer className="pricing-footer">
        <h2>Simple. Transparent. Affordable.</h2>
        <p>Invest smarter with transparent pricing.</p>
      </footer>

    </div>
  );
}

export default Prcing;
