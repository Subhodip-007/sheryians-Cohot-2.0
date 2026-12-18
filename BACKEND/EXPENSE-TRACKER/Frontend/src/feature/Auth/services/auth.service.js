import axios from "axios";


const api  = axios.create({
    baseURL:"http://localhost:3000/api",
    withCredentials:true,
    headers:{
        "Content-Type":"application/json"
    }
})

export const registerService = async (data) =>{
    const response = await api.post("/auth/register",data)
    return response.data
} 
export const loginService = async (data) =>{
    const response = await api.post("/auth/login",data)
    return response.data
} 
export const verifyOTPService = async (data) =>{
    const response = await api.post("/auth/verifyOTP",data)
    return response.data
} 
export const getUserService = async (token) =>{
    const response = await api.get("/auth/getMe",{
        headers:{
            Authorization:`Bearer ${token}`
        }
    })
    
    return response.data
} 
export const tokenRotateServce = async () => {
    const response = await api.get("/auth/rotate");
    return response.data;
};
export const logoutUserService = async (data) => {
    const response = await api.post(
        "/auth/logout",
        {},
        {
            headers: {
                Authorization: `Bearer ${data}`
            }
        }
    );

    return response.data;
};