import { createContext,useEffect,useRef,useState } from "react";
import { getUserService, loginService, logoutUserService, registerService, tokenRotateServce, verifyOTPService } from "../services/auth.service";

export const AuthContext = createContext();

export const AuthProvider = ({children})=>{
      const [user, setUser] = useState(null);
    const [accessToken, setAccessToken] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isError, setIsError] = useState(null);
    const hasInit = useRef(false);
        const restoreSession = async ()=>{
            try{
                setIsError(null)
                const tokenResponse = await tokenRotateServce();
                const token = tokenResponse.accessToken;
                if(!token){
                    throw new Error("Access token not received");
                    
                }
                setAccessToken(token);
                const userResponse = await getUserService(token);
                setUser(userResponse.user);
                setIsAuthenticated(true)
            }catch(err){
                setUser(null);
                setAccessToken(null);
                setIsAuthenticated(false);
                // A missing or expired refresh token means
                 // the user is simply not authenticated.
                    if (err.response?.status !== 401) {
                         console.error("Session restoration failed:", err);
                     }

                }finally {
                    setIsLoading(false);
                }
        };
        const loginHandler = async(data)=>{
            try{
                setIsSubmitting(true)
                setIsError(null);
                const response = await loginService(data);
                const {accessToken , ...user} = response.user;
                if (!accessToken) {
                     throw new Error("Access token not received");
                }
                setAccessToken(accessToken);
                setUser(user);
                setIsAuthenticated(true)
                return response;
            }catch(err){
                setIsError(
                     err.response?.data?.message || err.message
                );
                throw err;
            } finally {
                setIsSubmitting(false);
            }
        };
        const registerHandler = async (data)=>{
            try{
                setIsSubmitting(true);
                setIsError(null);
                const response = await registerService(data);
                return response;

            }catch(err){
                setIsError(
                    err.response?.data?.message || err.message
                );
                throw err;

            }finally{
                setIsSubmitting(false);
            }
        };
        const verifyOTPHandler = async (data)=>{
            try{
                setIsSubmitting(true);
                setIsError(null);
                const response = await verifyOTPService(data);
                return response;

            }catch(err){
                setIsError(
                    err.response?.data?.message || err.message
                );
                throw err;

            } finally{
                setIsSubmitting(false);
            }
        };
        const logoutHandler = async () => {
    try {
        setIsSubmitting(true);
        setIsError(null);

        // Call backend logout API
        if (!accessToken) {
            throw new Error("Access token not available");
        }
        const response = await logoutUserService(accessToken);

        // Clear authentication state
        setUser(null);
        setAccessToken(null);
        setIsAuthenticated(false);

        return response;

    } catch (err) {
        setIsError(
            err.response?.data?.message || err.message
        );

        throw err;

    } finally {
        setIsSubmitting(false);
    }
        };
    useEffect(()=>{
        if(hasInit.current) return;
        hasInit.current = true;
        restoreSession()
        
    },[])
     const value = {
        user,
        accessToken,
        isAuthenticated,
        isLoading,
        isError,
        isSubmitting,

        setUser,
        setAccessToken,
        setIsAuthenticated,
        setIsLoading,
        setIsError,
        setIsSubmitting,

        loginHandler,
        registerHandler,
        verifyOTPHandler,
        logoutHandler,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}