import app from "../server.mjs";

// The Express app serves GET /.well-known/walletconnect.txt for WalletConnect
// domain verification. Vercel rewrites that path to this handler.
export default app;
