import Logo from "../assets/logo.png";
import "../styles/splashScreen.css";

function SplashScreen({ onComplete }) {
  const handleAnimationEnd = (event) => {
    if (event.target !== event.currentTarget) {
      return;
    }

    onComplete();
  };

  return (
    <div
      className="splash-screen"
      onAnimationEnd={handleAnimationEnd}
    >
      <div className="splash-content">
        <div className="splash-logo-wrapper">
          <img
            src={Logo}
            alt="BudgetBuddy logo"
            className="splash-logo"
          />
        </div>

        <h1>BudgetBuddy</h1>

        <p>Track. Manage. Save.</p>

        <div className="splash-loader">
          <span />
        </div>
      </div>
    </div>
  );
}

export default SplashScreen;