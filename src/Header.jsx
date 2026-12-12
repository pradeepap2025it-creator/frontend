
import { Link } from "react-router-dom";

function Header() {

  let dlmode = () => {
    document.body.classList.toggle("dl");
  };

  return (
    <>
      <header
        style={{
          display: "flex",
          justifyContent: "space-around",
          alignItems: "center",
          padding: "20px"
        }}
      >

        <img
          height={40}
          width={75}
          src="https://zerodha.com/static/images/logo.svg"
          alt="Zerodha"
        />

        <nav
          style={{
            display: "flex",
            gap: "30px",
            alignItems: "center"
          }}
        >

          <Link to="/register">Signup</Link>

          <Link to="/about">About</Link>

          <Link to="/products">Products</Link>

          <Link to="/pricing">Pricing</Link>

          <Link to="/support">Support</Link>

        </nav>

        <button
          onClick={dlmode}
          style={{ borderRadius: 50 }}
        >
          D/L
        </button>

      </header>
    </>
  );
}

export default Header;
