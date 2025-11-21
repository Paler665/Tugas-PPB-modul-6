let _token = null;
let _user = null;

export function setAuth(token, user) {
  _token = token;
  _user = user || null;
}

export function clearAuth() {
  _token = null;
  _user = null;
}

export function getToken() {
  return _token;
}

export function getUser() {
  return _user;
}
