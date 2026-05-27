import Router from './Router.js';
import Auth from './Auth.js';

window.addEventListener('DOMContentLoaded', async () => {
  await Auth.refreshSession();
  Router.init();
});
