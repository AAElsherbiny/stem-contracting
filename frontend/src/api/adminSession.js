const TOKEN_KEY = "stem.adminToken";

export const getAdminToken = () => sessionStorage.getItem(TOKEN_KEY);
export const saveAdminToken = (token) => sessionStorage.setItem(TOKEN_KEY, token);
export const clearAdminToken = () => sessionStorage.removeItem(TOKEN_KEY);
export const hasAdminSession = () => Boolean(getAdminToken());
