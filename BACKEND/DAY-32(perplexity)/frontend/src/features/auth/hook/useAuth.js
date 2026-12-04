
import { useDispatch } from "react-redux";
import { getUser, login, register } from "../services/auth.api";
import { setUser, setLoading, setError } from "../auth.slice";

export function useAuth() {
    const dispatch = useDispatch();

    async function handleRegister({ email, username, password }) {
        try {
            dispatch(setLoading(true));

            const data = await register({ email, username, password });

            dispatch(setUser(data.user));
            return data;

        } catch (err) {
            dispatch(setError(
                err.response?.data?.message || "Registration failed"
            ));
            throw err;

        } finally {
            dispatch(setLoading(false));
        }
    }

    // FIXED
   async function handleLogin({ email, password }) {
    try {
        dispatch(setLoading(true));
        dispatch(setError(null));

        const data = await login({ email, password });

        dispatch(setUser(data.user));

        return {
            success: true,
            data
        };

    } catch (err) {
        const message =
            err.response?.data?.message || "Invalid email or password";

        dispatch(setError(message));

        return {
            success: false,
            error: message
        };

    } finally {
        dispatch(setLoading(false));
    }
}

  async function handleGetMe() {
    try {
        dispatch(setLoading(true));
        dispatch(setError(null));

        const data = await getUser();

        dispatch(setUser(data.user));

        return data;

    } catch (err) {
        dispatch(setUser(null));

        // Only show actual server errors
        if (err.response?.status !== 401) {
            dispatch(setError(
                err.response?.data?.message || "Something went wrong"
            ));
        }

        return null;

    } finally {
        dispatch(setLoading(false));
    }
}

    return {
        handleRegister,
        handleLogin,
        handleGetMe
    };
}
