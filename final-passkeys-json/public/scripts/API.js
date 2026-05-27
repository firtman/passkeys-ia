const API = {
  endpoint: '/auth/',

  me: () => API.get('me'),
  register: (user) => API.post('register', user),
  login: (user) => API.post('login', user),
  logout: () => API.post('logout', {}),
  checkAuthOptions: (user) => API.post('auth-options', user),

  passkeys: {
    registrationOptions: () => API.post('passkey/registration-options', {}),
    registrationVerification: (data) => API.post('passkey/registration-verification', data),
    loginOptions: (email = '') => API.post('passkey/login-options', { email }),
    loginVerification: (data) => API.post('passkey/login-verification', data),
  },

  async get(path) {
    const response = await fetch(API.endpoint + path);
    return response.json();
  },

  async post(path, data) {
    const response = await fetch(API.endpoint + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return response.json();
  },
};

export default API;
