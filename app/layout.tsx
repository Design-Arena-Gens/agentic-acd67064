export const metadata = {
  title: "Meta Post Automation",
  description: "Automate Facebook & Instagram posts"
};

import "../styles/globals.css";
import React from "react";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="container">
          <header className="header">
            <h1>Meta Post Automation</h1>
          </header>
          <main>{children}</main>
          <footer className="footer">Built for agentic-acd67064</footer>
        </div>
      </body>
    </html>
  );
}
