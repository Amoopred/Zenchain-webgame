import React, { createContext, useState } from "react";

export const BalanceContext = createContext();

export const BalanceProvider = ({ children }) => {
  const [virtualBalance, setVirtualBalance] = useState(0);

  const addBalance = (amount) => {
    setVirtualBalance(prev => prev + amount);
  };

  return (
    <BalanceContext.Provider value={{ virtualBalance, addBalance }}>
      {children}
    </BalanceContext.Provider>
  );
};
