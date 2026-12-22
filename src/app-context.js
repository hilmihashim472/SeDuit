import { createContext, useContext } from 'react';
/** The account, plus what every screen needs: cash, say, attempt, openRecord, openCommitment, play. */
export const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);
