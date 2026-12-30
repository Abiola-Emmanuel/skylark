import Footer from "./Footer";
import Header from "./Header";

// Around every page except the admin area and the portal, which have their own menu.
export default function SiteFrame({ children }) {
  return (
    <>
      <Header />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <Footer />
    </>
  );
}
