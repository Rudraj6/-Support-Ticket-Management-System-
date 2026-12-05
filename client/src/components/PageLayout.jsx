import Navbar from './Navbar';
export default function PageLayout({ children }) {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="main-content">{children}</main>
      <footer className="site-footer">
        Support Desk <span>·</span> Clear help, right on time.
      </footer>
    </div>
  );
}
