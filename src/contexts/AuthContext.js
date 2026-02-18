// import React, { createContext, useContext, useState, useEffect } from 'react';
// import axios from 'axios';

// const AuthContext = createContext();

// export const useAuth = () => {
//   const context = useContext(AuthContext);
//   if (!context) {
//     throw new Error('useAuth must be used within an AuthProvider');
//   }
//   return context;
// };

// export const AuthProvider = ({ children }) => {
//   const [user, setUser] = useState(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     // Add a request interceptor that will attach the token from localStorage
//     const interceptor = axios.interceptors.request.use((config) => {
//       const token = localStorage.getItem('token');
//       if (token) {
//         config.headers = config.headers || {};
//         config.headers.Authorization = `Bearer ${token}`;
//         // Debug: log when interceptor attaches token (partial token shown)
//         try {
//           // avoid printing full token in prod; show prefix for debugging
//           console.debug('AuthInterceptor: attaching token (prefix):', token.substring(0, 10));
//         } catch (e) {
//           // ignore
//         }
//       } else {
//         console.debug('AuthInterceptor: no token found in localStorage');
//       }
//       return config;
//     }, (error) => Promise.reject(error));

//     checkAuthStatus();

//     return () => {
//       axios.interceptors.request.eject(interceptor);
//     };
//   }, []);

//   const checkAuthStatus = async () => {
//     try {
//       const token = localStorage.getItem('token');
//       if (token) {
//         // ensure axios sends the token with all requests
//         axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
//         const response = await axios.get('/api/auth/me', {
//           headers: { Authorization: `Bearer ${token}` }
//         });
//         setUser(response.data);
//       }
//     } catch (error) {
//       console.error('Auth check failed:', error);
//       localStorage.removeItem('token');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const login = async (email, password) => {
//     try {
//       const response = await axios.post('/api/auth/login', {
//         email,
//         password
//       });
      
//       const { token, user: userData } = response.data;
//       localStorage.setItem('token', token);
//       // set default axios header for subsequent requests
//       axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
//       setUser(userData);
//       return { success: true };
//     } catch (error) {
//       return {
//         success: false,
//         error: error.response?.data?.message || 'Login failed'
//       };
//     }
//   };

//   const register = async (userData) => {
//     try {
//       const response = await axios.post('/api/auth/register', userData);
      
//       const { token, user: newUser } = response.data;
//       localStorage.setItem('token', token);
//       axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
//       setUser(newUser);
//       return { success: true };
//     } catch (error) {
//       return {
//         success: false,
//         error: error.response?.data?.message || 'Registration failed'
//       };
//     }
//   };

//   const logout = () => {
//     localStorage.removeItem('token');
//     delete axios.defaults.headers.common['Authorization'];
//     setUser(null);
//   };

//   // Ensure axios default header is set from localStorage (useful if token was set in another tab)
//   const refreshAuthHeader = () => {
//     const token = localStorage.getItem('token');
//     if (token) {
//       axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
//       try { console.debug('refreshAuthHeader: set axios default Authorization (prefix):', token.substring(0,10)); } catch(e){}
//       return token;
//     }
//     delete axios.defaults.headers.common['Authorization'];
//     console.debug('refreshAuthHeader: removed axios default Authorization');
//     return null;
//   };

//   const updateProfile = async (profileData) => {
//     try {
//       const token = localStorage.getItem('token');
//       const response = await axios.put('/api/auth/profile', profileData, {
//         headers: { Authorization: `Bearer ${token}` }
//       });
      
//       setUser(response.data);
//       return { success: true };
//     } catch (error) {
//       return {
//         success: false,
//         error: error.response?.data?.message || 'Profile update failed'
//       };
//     }
//   };

//   const value = {
//     user,
//     loading,
//     login,
//     register,
//     logout,
//     refreshAuthHeader,
//     updateProfile
//   };

//   // Expose to window for modules that can't import the context easily (fallback)
//   if (typeof window !== 'undefined') {
//     window.__refreshAuthHeader = refreshAuthHeader;
//   }

//   return (
//     <AuthContext.Provider value={value}>
//       {children}
//     </AuthContext.Provider>
//   );
// };

// export default AuthProvider;

import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Request interceptor for token
  useEffect(() => {
    const interceptor = axios.interceptors.request.use((config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
        try { console.debug('AuthInterceptor: token (prefix):', token.substring(0, 10)); } catch (e) {}
      } else {
        console.debug('AuthInterceptor: no token in localStorage');
      }
      return config;
    }, (error) => Promise.reject(error));

    // Response interceptor for auto-logout on 401
    const responseInterceptor = axios.interceptors.response.use(
      r => r,
      err => {
        if (err.response && err.response.status === 401) {
          logout();
        }
        return Promise.reject(err);
      }
    );

    checkAuthStatus();

    return () => {
      axios.interceptors.request.eject(interceptor);
      axios.interceptors.response.eject(responseInterceptor);
    };
    // eslint-disable-next-line
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        const { data } = await axios.get('/api/auth/me');
        setUser(data);
      }
    } catch (err) {
      console.error('Auth check failed:', err);
      localStorage.removeItem('token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const { data } = await axios.post('/api/auth/login', { email, password });
      const { token, user: userData } = data;
      localStorage.setItem('token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setUser(userData);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Login failed'
      };
    }
  };

  const register = async (userData) => {
    try {
      const { data } = await axios.post('/api/auth/register', userData);
      const { token, user: newUser } = data;
      localStorage.setItem('token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setUser(newUser);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Registration failed'
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  };

  // Sync token/header across tabs
  const refreshAuthHeader = () => {
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      try { console.debug('refreshAuthHeader: token (prefix):', token.substring(0,10)); } catch(e){}
      return token;
    }
    delete axios.defaults.headers.common['Authorization'];
    console.debug('refreshAuthHeader: removed Authorization');
    return null;
  };

  const updateProfile = async (profileData) => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.put('/api/auth/profile', profileData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser(data);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Profile update failed'
      };
    }
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    refreshAuthHeader,
    updateProfile,
  };

  if (typeof window !== 'undefined') window.__refreshAuthHeader = refreshAuthHeader;

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
