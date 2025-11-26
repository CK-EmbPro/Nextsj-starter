import Cookies from "js-cookie"

/**
 * Cookie storage utility using js-cookie
 * Provides a consistent interface for cookie operations
 */
const setItem = (
  key: string,
  value: string,
  options?: Cookies.CookieAttributes
) => {
  return Cookies.set(key, value, { ...options })
}

const getItem = (key: string) => {
  return Cookies.get(key) || undefined
}

const removeItem = (key: string, options?: Cookies.CookieAttributes) => {
  return Cookies.remove(key, options)
}

const cookieStorage = {
  setItem,
  getItem,
  removeItem,
}

export default cookieStorage

