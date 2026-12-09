export const endPoints = {
  auth: {
    login: "auth/login",
    register: "/auth/register",
    profile: "/auth/profile",
    logout: "/auth/logout",
    refresh: "/auth/refresh",
  },
  accounts: {
    create: "/accounts",
    me: "/accounts/me",
    balance: "/accounts/me/balance",
    qr: "/accounts/me/qr",
    status: "/accounts/me/status",
  },
  transactions: {
    history: "/transactions",
    deposit: "/transactions/deposit",
    transfer: "/transactions/transfer",
  },
};
