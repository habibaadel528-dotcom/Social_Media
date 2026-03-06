import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/authcontext";

export default function ProtectedAuthRoute({ children }) {

  const { userToken } = useContext(AuthContext);
  const isloggedIn=!!userToken

  return isloggedIn ?  <Navigate to={"/"}/> :children;
}