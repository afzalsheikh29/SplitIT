import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  ReactNode,
} from "react";
import {
  authAPI,
  AuthResponse,
  LoginData,
  RegisterData,
} from "../api/auth.api";
import toast from "react-hot-toast";

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (data: LoginData) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

// Helper: map backend user (snake_case or camelCase) to our User shape
// This handles different API response formats gracefully
const mapUser = (raw: any): User => {
  if (!raw) {
    return { id: "", email: "", firstName: "", lastName: "" };
  }

  return {
    id: raw.id ?? raw.userId ?? "",
    email: raw.email ?? "",
    firstName:
      raw.firstName ??
      raw.first_name ??
      (raw.name ? String(raw.name).split(" ")[0] : "") ??
      "",
    lastName:
      raw.lastName ??
      raw.last_name ??
      (raw.name ? String(raw.name).split(" ").slice(1).join(" ") : "") ??
      "",
  };
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load from localStorage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem("auth_token");
    const storedUserRaw = localStorage.getItem("user");

    if (storedToken) {
      setToken(storedToken);
    }

    if (storedUserRaw) {
      try {
        const parsed = JSON.parse(storedUserRaw);
        setUser(mapUser(parsed));
      } catch (err) {
        console.warn("Failed to parse stored user:", err);
        localStorage.removeItem("user");
      }
    }

    setIsLoading(false);
  }, []);

  const login = async (data: LoginData) => {
    try {
      setIsLoading(true);
      const response: AuthResponse = await authAPI.login(data);

      // Map response user to our User interface
      const mappedUser = mapUser(response.user ?? response);

      setToken(response.token);
      setUser(mappedUser);

      // Persist using consistent keys
      localStorage.setItem("auth_token", response.token);
      localStorage.setItem("user", JSON.stringify(mappedUser));

      toast.success("Login successful!");
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || "Login failed";
      toast.error(errorMessage);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: RegisterData) => {
    try {
      setIsLoading(true);
      const response: AuthResponse = await authAPI.register(data);

      const mappedUser = mapUser(response.user ?? response);

      setToken(response.token);
      setUser(mappedUser);

      localStorage.setItem("auth_token", response.token);
      localStorage.setItem("user", JSON.stringify(mappedUser));

      toast.success("Registration successful!");
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message || "Registration failed";
      toast.error(errorMessage);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("auth_token");
    localStorage.removeItem("user");
    toast.success("Logged out successfully");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
