import { createContext, useEffect, useState } from "react";
import Cookies from "js-cookie";
import { path } from "@/constant/paths";
import { cookieOptions } from "@/utils/cookieOptions";

export const UserContext = createContext();

function readStoredUser() {
  const userCookie = Cookies.get(path.user);
  if (!userCookie) return null;
  try {
    return JSON.parse(userCookie);
  } catch {
    // A corrupt cookie must never crash the app — drop it.
    Cookies.remove(path.user);
    return null;
  }
}

export const UserProvider = ({ children }) => {
  const [user, setUserState] = useState(() => readStoredUser());

  const setUser = (nextUser) => {
    setUserState(nextUser);
    if (nextUser) {
      Cookies.set(path.user, JSON.stringify(nextUser), cookieOptions);
    } else {
      Cookies.remove(path.user);
    }
  };

  // Keep the cookie in sync if some other tab/code rewrote it.
  useEffect(() => {
    const stored = readStoredUser();
    if (JSON.stringify(stored) !== JSON.stringify(user)) {
      setUserState(stored);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <UserContext.Provider value={{ user, setUser }}>
      {children}
    </UserContext.Provider>
  );
};
