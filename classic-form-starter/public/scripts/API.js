const API = {
  endpoint: '/auth/',

  me: () => API.get('me'),
  register: (user) => API.post('register', user),
  login: (user) => API.post('login', user),
  logout: () => API.post('logout', {}),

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
