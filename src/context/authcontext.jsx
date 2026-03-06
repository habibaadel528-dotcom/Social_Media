import { createContext, useState } from "react";

export const AuthContext = createContext(0);

export default function AuthContextProvider({ children }) {

    const [userToken, setUserToken] = useState(localStorage.getItem("token"));
    const [userId, setUserId] = useState(localStorage.getItem("userId"));
    const [userData, setUserData] = useState(JSON.parse(localStorage.getItem("userData") || "null"));

    const saveUserData = (token, id, data) => {
        localStorage.setItem("token", token);
        localStorage.setItem("userId", id);
        localStorage.setItem("userData", JSON.stringify(data));
        setUserToken(token);
        setUserId(id);
        setUserData(data);
    };

    const clearUserData = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("userId");
        localStorage.removeItem("userData");
        setUserToken(null);
        setUserId(null);
        setUserData(null);
    };

    return <AuthContext.Provider value={{ userToken, userId, userData, saveUserData, clearUserData }}>
        {children}
    </AuthContext.Provider>
}
