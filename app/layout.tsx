import "./globals.css";

export const metadata = { title: "PaperTrail" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav>
          <b>PaperTrail</b> <a href="/">Orders</a> <a href="/today">Today’s 10</a>{" "}
          <a href="/status">Customer status</a>
        </nav>
        {children}
      </body>
    </html>
  );
}
