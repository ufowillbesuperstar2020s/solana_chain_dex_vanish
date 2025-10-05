export function setCookie(name: string, value: string, expiresIn = 24 * 60 * 60 * 1000) {
  let expires = '';
  const date = new Date();
  date.setTime(date.getTime() + expiresIn);
  expires = `; expires=${date.toUTCString()}`;
  document.cookie = `${name}=${value || ''}${expires}; path=/`;
}

export function getCookie(name: string) {
  const cookies = document.cookie.split('; ');
  for (let cookie of cookies) {
    const [key, value] = cookie.split('=');
    if (key === decodeURIComponent(name)) {
      return decodeURIComponent(value);
    }
  }
  return null; // Return null if cookie not found
}

export function deleteCookie(name: string) {
  // Delete cookie with all possible path and domain combinations
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${window.location.hostname}`;
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=.${window.location.hostname}`;
}
