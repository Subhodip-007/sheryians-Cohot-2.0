import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

export const useAuth = ()=>{
    const Context = useContext(AuthContext)
    
    return Context;
}