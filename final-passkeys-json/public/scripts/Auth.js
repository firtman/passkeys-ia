import API from './API.js';
import Router from './Router.js';

const { startAuthentication, startRegistration, browserSupportsWebAuthnAutofill } = SimpleWebAuthnBrowser;

const Auth = {
  isLoggedIn: false,
  account: null,
  loginStep: 1,

  async init() {
    Auth.loginStep = 1;
    Auth.setHidden('login_section_password', true);
    Auth.setHidden('login_section_passkey', true);
    await Auth.refreshSession();
    Auth.startPasskeyAutofill();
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
    document.querySelectorAll('.passkey_count').forEach((element) => {
      element.textContent = Auth.account?.hasPasskeys ? 'At least one passkey is registered.' : 'No passkeys registered yet.';
    });
  },

  setHidden(id, value) {
    const element = document.getElementById(id);
    if (element) element.hidden = value;
  },

  async register(event) {
    event.preventDefault();
    const user = {
      name: document.getElementById('register_name').value,
      email: document.getElementById('register_email').value,
      password: document.getElementById('register_password').value,
    };
    const response = await API.register(user);
    Auth.postLogin(response);
  },

  async login(event) {
    if (event) event.preventDefault();
    if (Auth.loginStep === 1) {
      return Auth.checkAuthOptions();
    }

    const response = await API.login({
      email: document.getElementById('login_email').value,
      password: document.getElementById('login_password').value,
    });
    Auth.postLogin(response);
  },

  async checkAuthOptions() {
    const response = await API.checkAuthOptions({
      email: document.getElementById('login_email').value,
    });
    Auth.setHidden('login_section_password', !response.password);
    Auth.setHidden('login_section_passkey', !response.passkey);
    Auth.loginStep = 2;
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

  async addPasskey() {
    try {
      const optionsJSON = await API.passkeys.registrationOptions();
      const attestation = await startRegistration({ optionsJSON });
      const response = await API.passkeys.registrationVerification(attestation);
      Auth.postLogin(response);
      if (response.ok) alert('Passkey registered. Open db.json to inspect the stored credential.');
    } catch (error) {
      alert(error.message || error);
    }
  },

  async passkeyLogin() {
    try {
      const email = document.getElementById('login_email').value;
      const optionsJSON = await API.passkeys.loginOptions(email);
      const assertion = await startAuthentication({ optionsJSON });
      const response = await API.passkeys.loginVerification(assertion);
      Auth.postLogin(response);
    } catch (error) {
      alert(error.message || error);
    }
  },

  async startPasskeyAutofill() {
    if (!window.PublicKeyCredential || !(await browserSupportsWebAuthnAutofill())) return;
    try {
      const optionsJSON = await API.passkeys.loginOptions();
      const assertion = await startAuthentication({
        optionsJSON,
        useBrowserAutofill: true,
      });
      const response = await API.passkeys.loginVerification(assertion);
      Auth.postLogin(response);
    } catch {
      // Conditional UI is opportunistic; normal login remains available.
    }
  },
};

Auth.updateStatus();

export default Auth;
window.Auth = Auth;
