import "./globals.css";
import CartProvider from "@/components/CartProvider";

export const metadata = {
  title: "Mevagold — Pure Kashmiri Kesar",
  description: "Hand-picked Pampore saffron — deep-crimson Mongra and Lacha kesar from Kashmir, sealed fresh and delivered to your door.",
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Mevagold — Pure Kashmiri Kesar", description: "Kashmir’s red gold, hand-picked in Pampore.", type: "website" }
};
export const viewport = { themeColor: "#0B3C26", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body><CartProvider>{children}</CartProvider></body>
    </html>
  );
}
