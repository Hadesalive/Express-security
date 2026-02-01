import React, { createContext, useContext, useState, ReactNode } from 'react';

interface ScrollContextType {
  isScrollingDown: boolean;
  setScrollingDown: (value: boolean) => void;
}

const ScrollContext = createContext<ScrollContextType | undefined>(undefined);

export const ScrollProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isScrollingDown, setScrollingDown] = useState(false);

  return (
    <ScrollContext.Provider value={{ isScrollingDown, setScrollingDown }}>
      {children}
    </ScrollContext.Provider>
  );
};

export const useScroll = () => {
  const context = useContext(ScrollContext);
  if (!context) {
    throw new Error('useScroll must be used within ScrollProvider');
  }
  return context;
};
