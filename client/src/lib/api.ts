import axios from 'axios'

export const api = axios.create({
  baseURL: '/',
  withCredentials: true  // sends session cookie with every request
})