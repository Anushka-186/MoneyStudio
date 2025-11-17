// ---------- GENERIC STORAGE HELPERS ----------
export const getData = (key) => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

export const saveData = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

// ---------- CLIENT FUNCTIONS ----------
export const addClient = (client) => {
  const clients = getData("clients");
  clients.push(client);
  saveData("clients", clients);
};

export const getClients = () => getData("clients");

// ---------- TRANSACTION FUNCTIONS ----------
export const addTransaction = (transaction) => {
  const transactions = getData("transactions");
  transactions.push(transaction);
  saveData("transactions", transactions);
};

export const getTransactions = () => getData("transactions");

// ---------- RECORD PAYMENT ----------
export const recordPayment = (clientId, amount) => {
  const clients = getData("clients");

  const updated = clients.map((client) => {
    if (client.id === clientId) {
      return {
        ...client,
        balance: (client.balance || 0) - amount,
      };
    }
    return client;
  });

  saveData("clients", updated);
};
