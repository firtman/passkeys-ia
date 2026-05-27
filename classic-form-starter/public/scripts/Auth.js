import API from './API.js';
import Router from './Router.js';

const Auth = {
  isLoggedIn: false,
  account: null,

  async init() {
    await Auth.refreshSession();
  },

  async refreshSession() {
    const response = await API.me();
    Auth.isLoggedIn = Boolean(response.user);
    Auth.account = response.user;
    Auth.updateStatus();
  },

  updateStatus() {
    document.querySelectorAll('.logged_out').forEach((element) => {
      element.hidden = Auth.isLoggedIn;
    });
    document.querySelectorAll('.logged_in').forEach((element) => {
      element.hidden = !Auth.isLoggedIn;
    });
    document.querySelectorAll('.account_name').forEach((element) => {
      element.textContent = Auth.account?.name || '';
    });
    document.querySelectorAll('.account_username').forEach((element) => {
      element.textContent = Auth.account?.email || '';
    });
  },

  async register(event) {
    event.preventDefault();
    const response = await API.register({
      name: document.getElementById('register_name').value,
      email: document.getElementById('register_email').value,
      password: document.getElementById('register_password').value,
    });
    Auth.postLogin(response);
  },

  async login(event) {
    event.preventDefault();
    const response = await API.login({
      email: document.getElementById('login_email').value,
      password: document.getElementById('login_password').value,
    });
    Auth.postLogin(response);
  },

  postLogin(response) {
    if (!response.ok) {
      alert(response.message);
      return;
    }
    Auth.isLoggedIn = true;
    Auth.account = response.user;
    Auth.updateStatus();
    Router.go('/account');
  },

  async logout() {
    await API.logout();
    Auth.isLoggedIn = false;
    Auth.account = null;
    Auth.updateStatus();
    Router.go('/');
  },
};

Auth.updateStatus();

export default Auth;
window.Auth = Auth;
